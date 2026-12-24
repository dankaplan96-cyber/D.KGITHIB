// Citadel Island outside the town: harbour, lighthouse, Funfrock's old
// fortress turned into the Joint Project station, the project depot, the
// water main with its three bypass valves, the Whispering Cliffs, signs and
// small props. Called from world.js after the town and the vegetation.
//
// Kit rules (docs/ART_KIT.md): bevelled edges, real thickness, painted
// textures with world-scaled UVs, sculpted geometry for organic shapes,
// instancing/merging for repeated parts, a collider for every solid thing.
import { FENCES } from './fences2412.js';
import { CIT2212 } from './finishcit2212.js';
import { CP2 } from './citadelpolish2.js';
import { W167T, pipeCrossing167 } from './world167t.js';   // (WORLD-167t: the main's crossing of the depot's east fence; ?world167=old)
import { CITPOLISH4 } from './citpolish4.js';   // (CITADEL-POLISH-4: the main's trestle by the depot's east gate stands clear of its open leaf)   // (CITADEL-POLISH-2: the barge's crate on its deck, the mooring bitt clear of the pier's crate)
import * as THREE from 'three';
import { mendNormals } from '../engine/degenerate.js';
import { textures, keyJSON, wallTexture, withWallNormal, stepMat, farMat } from '../engine/textures.js';
import { texround } from '../engine/texround2312.js';
import { sculptRigid } from '../engine/sculpt.js';
import { rng, smoothstep, lerp, fbm, noise2, distToSegment } from '../engine/math.js';
import { rockGeometry, treeGeometry } from './vegetation.js';
import { buildHouse } from './architecture.js';
import { cut203 } from './clutter203.js';   // (P203 CLUTTER-203, ?clutter203=1)
import { PLACE325_OLD } from './place325.js';   // (PLACE-325: the depot's barrels and crates off its path; ?place325=old)
import { loadDome118 } from './dome118.js';   // (ORDER-118: the west islet's top, the Dino-Fly's secret; ?dome209=1 only)
import { geo613, mat613 } from './props613.js';   // (VEHICLES-141: the crane's barge; ?vehicles141=old: the code-built one)
import { KEY141 } from './vehicles141.js';
import { DORANBOAT2112 } from './desertown2112.js';   // (DORANBOAT-2112: one ferry model on every route; ?doranboat2112=old)
import { ferry2112, PUBLIC } from './ferry2112.js';
import { P117, geo117 } from './props117.js';   // (ORDER-117: the harbour's net heap, benches and signposts rebuilt in Blender; ?props117=old: before)
import { buildHarbourShed } from './harbourshed.js';
import { mergeStatic } from '../engine/merge.js';
import { viewCull } from '../engine/viewinst.js';
import { occOf } from '../engine/occlude.js';
import { fitAdd } from './worldfit.js';
import { t } from './i18n.js';
import { PROPS, CLIFFS_TOP } from './citadel-layout.js';
import { streetDist } from './town.js';
import './text/world.js';
import { HATCHES } from './sewers.js';
import { signCol } from './signcol.js';   // (WORLD-SENSE P229: the board's own thin collider)
import { AWNING317, KNOB_IN, knobGeo, site } from './fittings.js';   // (AWNING-317: the gate banners' rod ends)
import { f58, COVER58 } from './fight58.js';
import { STUCK282_OLD, STUCK285_OLD, STUCK288_OLD, STUCK111_OLD, STUCK320_OLD, WATER_FLOOR } from '../engine/physics.js';
import { TOWN_FLAT, PROM, PROM_H, PROM_WALLS, PROM_STAIR, PLAZA, LAWN, PIPE_METER, PROM_EDGE } from './citadel-layout.js';
import { SWEEP318 } from '../engine/sweep318.js';
import { K138 } from './props613.js';   // (PROPS-138B: ORDER-138's depot fence posts and the pier's bitt; ?props138b=old: the code-built ones)
import { CP16 } from './ch1416polish.js';   // (CH1416-POLISH: the station yard's crates against its east wall)
import { DENSE512 } from './dense512.js';   // (DENSE-512: the harbour pictogram post's job went to the lane's HARBOUR board)
import { ST1412, TONE1412 } from './stone1412.js';   // (STONE-1412: one stone family, one tone per role; ?stone1412=old)
import { kitFlight1412 } from './kitsteps1412.js';
import { parapet169 } from './build169.js';   // (BUILD-169: the passage's north door, a landing with a parapet; ?build169=old)
import { ST1512 } from './stone1512.js';   // (STONE-1512: the promenade flight's sides in the walls' stone; ?stone1512=old)
import { BUSY1812, B18, copeStones, COPE18 } from './busy1812.js';   // (BUSY-1812: the copings calm and straight; ?busy1812=old)
import { FINISH2112 } from './finish2112.js';   // (FINISH-2112: the promenade flight's open side, a cheek wall; ?finish2112=old)
import { sized } from '../engine/shapestore2312.js';   // (SHAPESTORE-2312: let go once their area is built; ?shapestore=old)

// ================================================================== layout
// Everything that the vegetation scatter must keep clear of (world.js asks
// keepClear() before placing a tree, bush, rock or grass clump).
// the harbour's design frame (buildHarbour) and where it stands (SHIFT.harbour, below)
const HARBOUR0 = { quayX: -74.5, z: -4, pierLen: 16.5, pierW: 3.2, deck: 1.75 };
// The project's sites stand on the original map's northern plateau (12 years on, the island has changed: the
// station in Funfrock's old fort, the depot, the orchard, the water main). The station and the depot were first
// built further south-east; their builders keep those first (design) coordinates and are shifted as a whole.
// The harbour stands at the west end of the original's pier (its first place was the west shore by the square).
export const SHIFT = { station: { x: -76, z: -101 }, depot: { x: -84, z: -122 }, orchard: { x: -58, z: -87.5 }, harbour: { x: -45.5, z: 47 } };
export const HARBOUR = { ...HARBOUR0, quayX: HARBOUR0.quayX + SHIFT.harbour.x, z: HARBOUR0.z + SHIFT.harbour.z };
// HARBOUR-CUT: the quay's outer corners are rounded to this radius (m): world.js shapes the ground on it, buildHarbour
// its wall, coping and rail
export const QUAY_R = 2;
// CITADEL-ORIG-2 (the user, 16.11: "excellent" to LBA2's paved harbour with the L pier): the wooden pier is now LBA2's
// L-shaped stone pier. Its arm runs west from the quay's face as the old pier's first part did, to the elbow (design
// x ELBOW.x); the leg turns south there, and everything that stood on the pier beyond the elbow — the lift, the barge,
// the pier's end and its moorings, and the ferry's berth alongside — is turned with it, a quarter turn about the elbow
// (three.js rotation.y = +π/2: the old pier's −x, out to sea, is +z, south; its north side is west). pierW() puts a
// point of the old design frame where it stands now; pierOff() turns an offset written along the old pier (x toward its
// root, z toward its south side); pierAng() a facing. The quay and what stands on it are where they were.
// CITADEL-ORIG-2: LBA2's harbour platform, straight-walled (world coordinates): the yard's south face (z zS, from the
// quay's east face to x1), the notch inside the L (the water between the quay and the trading house's ground), that
// ground's west face (x1) and south face (zSE, to x2); level at h, paved (world.js shapes the ground, buildHarbour the walls)
export const HARBOUR_PLAT = { x0: -105.5, x1: -91.3, x2: -79.0, zS: 44.0, zSE: 51.0, h: 2.3, zFar: 57.0 };   // (zFar: the cuts fade out south of it)
export const PIER_L = { elbow: { x: -80, z: -4 }, a: Math.PI / 2 };
export function pierOff(dx, dz) { const c = Math.cos(PIER_L.a), s = Math.sin(PIER_L.a); return { x: dx * c + dz * s, z: -dx * s + dz * c }; }
export function pierW(xd, zd) {
  const E = PIER_L.elbow, o = pierOff(xd - E.x, zd - E.z);
  return { x: E.x + SHIFT.harbour.x + o.x, z: E.z + SHIFT.harbour.z + o.z };
}
export const pierAng = (a) => a + PIER_L.a;
const sh = (k, x, z) => ({ x: x + SHIFT[k].x, z: z + SHIFT[k].z });
export const LIGHTHOUSE = { x: -107.5, z: 90.5, half: 2.35, cottage: { x: -98, z: 99, ry: -Math.PI / 2 - 0.2 } };
const STATION0 = { x: 48, z: 36, half: 13, wall: 2.0 };
export const STATION = { ...STATION0, ...sh('station', STATION0.x, STATION0.z) };
// SHAFT-CITADEL: the bore in the station's yard (design frame) and where it stands. Its collar is the top of the only
// shaft through Twinsun's shell (the user's decision, 2.11.2026: the planets are joined by spaceship only, so the shaft
// starts here, not on Zeelich): Vesk seals it at the end of chapter 3, the network opens it in chapter 10, and the
// underground's lift (c3shaft) comes up beside it.
const BORE0 = { x: 51.5, z: 31.0 };
export const SHAFT_TOP = sh('station', BORE0.x, BORE0.z);
const DEPOT0 = { x0: -1, x1: 19, z0: 44, z1: 60, gateW: [44.0, 48.2], gateE: [45.4, 49.0] };
export const DEPOT = { x0: DEPOT0.x0 + SHIFT.depot.x, x1: DEPOT0.x1 + SHIFT.depot.x, z0: DEPOT0.z0 + SHIFT.depot.z, z1: DEPOT0.z1 + SHIFT.depot.z,
  gateW: DEPOT0.gateW.map((z) => z + SHIFT.depot.z), gateE: DEPOT0.gateE.map((z) => z + SHIFT.depot.z) };
const DEPOT_VALVE = sh('depot', 16.0, 50.6);
const DEPOT_LINE_Z = 49.3;   // (P9: the painted line between the public path, z 44–49, and the staff-only yard)
const DEPOT_LOOP_X = [4.0, 13.0].map((x) => x + SHIFT.depot.x); // where the drones' loop crosses under the main
// the orchard valve: iron cage centre (x,z, half size) and the drop point of the bypass (dx,dz)
export const ORCHARD = { ...sh('orchard', -21.9, 32.55), half: 2.0, dx: -22.4 + SHIFT.orchard.x, dz: 32.6 + SHIFT.orchard.z };
export const ORCHARD_SHOT = sh('orchard', -15.2, 32.0); // where to stand for the magic-ball shot
// the water main: from the station along the plateau, through the depot, past the orchard, then down the
// cliffs by the west shore to the meter at the edge of town (where it dives into the meter portal)
// (POLISH-AUDIT #2/#11: the main no longer runs out of the depot's west fence and doubles back round the bunker, a loop that
// stood between the play camera and Twinsen at the depot shelter's door; it turns south inside the compound and goes
// on to the orchard valve. The trees, bushes and rocks are still drawn with the main's OLD line (PIPE_OLD, keepClear),
// as the scatter's random stream must not shift; keepClearNew then takes away what stands on the new line or in front of
// the shelters, as WORLD-80 does for its new paths)
const PIPE_OLD = [
  [-42.6, -57.3], [-47.5, -61.5], [-55.0, -68.5], [-60.0, -71.4], [-62.4, -71.4], [-64.5, -71.4], [-85.0, -71.4], [-89.5, -73.6],
  [-91.5, -66.0], [-86.0, -58.5], [-80.4, -53.9], [-76.5, -48.0], [-74.2, -38.0], [-73.4, -28.0], [-72.6, -21.0], [-72.4, -18.6],
];
export const PIPE = [
  [-42.6, -57.3], [-47.5, -61.5], [-55.0, -68.5], [-60.0, -71.4], [-62.4, -71.4], [-64.5, -71.4], [-72.0, -71.4], [-76.6, -68.4],
  [-79.0, -62.4], [-79.6, -58.0], [-80.4, -53.9], [-76.5, -48.0], [-74.2, -38.0], [-73.4, -28.0], [-72.6, -21.0], [-72.4, -18.6],
];
const SHELTER_CLEAR = [[-93.3, -73.2, 3.6], [-88.2, -72.8, 3.6], [-50, -71, 3.6], [-49.0, -67.6, 3.6]];
const METER = { x: -72.0, z: -17.0, ry: Math.PI / 2 };   // (its first place: keepClear's, the scatter's view; it stands at PIPE_METER: C66)
// to the reservoir under the Whispering Cliffs (the rock stack on the plateau's rim)
export const BRANCH = [[-33.0, -50.0], [-35.5, -44.5], [-43.5, -37.0], [-51.0, -32.5], [-55.2, -31.9]];
const CLIFF_VALVE = { z: -36.6 };
const POI_PLATEAU = { h: CLIFFS_TOP };
// the old stump where a clover hides (a giver, see world.js)
export const STUMP = { x: -30, z: -33 };

export function keepClear(x, z, pad = 0) {
  if (x > HARBOUR.quayX - 20 && x < HARBOUR.quayX + 14.5 + pad && z > HARBOUR.z - 10 - pad && z < HARBOUR.z + 12 + pad) return true;
  if (Math.hypot(x - LIGHTHOUSE.x, z - LIGHTHOUSE.z) < 7 + pad) return true;
  if (Math.hypot(x - LIGHTHOUSE.cottage.x, z - LIGHTHOUSE.cottage.z) < 6 + pad) return true;
  if (Math.max(Math.abs(x - STATION.x), Math.abs(z - STATION.z)) < STATION.half + 3.5 + pad) return true;
  if (x > DEPOT.x0 - 2 - pad && x < DEPOT.x1 + 2 + pad && z > DEPOT.z0 - 2 - pad && z < DEPOT.z1 + 2 + pad) return true;
  if (Math.hypot(x - ORCHARD.x, z - ORCHARD.z) < 4.0 + pad) return true;
  if (Math.hypot(x - METER.x, z - METER.z) < 2.5 + pad) return true;
  if (polyDist(PIPE_OLD, x, z) < 1.4 + pad || polyDist(BRANCH, x, z) < 1.4 + pad) return true;
  return false;
}
// what the scatter drops after the fact: on the main's new line, on the shelters' earth mounds and in front of their doors
export function keepClearNew(x, z, pad = 0) {
  if (polyDist(PIPE, x, z) < 1.4 + pad) return true;
  for (const [sx, sz, sr] of SHELTER_CLEAR) if (Math.hypot(x - sx, z - sz) < sr + pad) return true;
  return false;
}
function polyDist(P, x, z) {
  let d = 1e9;
  for (let i = 0; i < P.length - 1; i++) d = Math.min(d, distToSegment(x, z, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]));
  return d;
}

// ================================================================== materials
const MC = new Map();
// TEXROUND-2312 (the owner, 23.12; ?texround2312=old-fort): the fort's blocks a plain grey stone, as the original's are; they were
// blue. The colour over the picture only: the blocks, their bevel and the joints stay.
const FORT_STONE = texround('fort') ? '#f0e7d9' : '#e6eaf2';
const TILE = { rubble: 1.7, fortStone: 3.2, stone: 2.2, planks: 2.2, brass: 1.6, teal: 2.2, hazard: 0.9, deck: 2.0, slate: 1.8, concrete: 2.6, pipe: 1.6, wood: 1.3, cliff: 4.5, plasterWall: 2.2, roof: 1.4 };
// textured material; geometry carries world-scaled UVs (1 unit = 1 tile)
function tm(name, opts = {}) {
  const key = name + keyJSON(opts);
  if (MC.has(key)) return MC.get(key);
  const map = textures()[name];
  const m = new THREE.MeshStandardMaterial({ map, color: opts.color || '#ffffff', roughness: opts.rough ?? 0.88, metalness: opts.metal ?? 0, vertexColors: !!opts.vc, emissive: opts.emissive || '#000000', emissiveIntensity: opts.ei ?? 1, side: opts.side ?? THREE.FrontSide, flatShading: !!opts.flat });
  withWallNormal(m);   // (WALL-NORMALS: ?wallnormals)
  // CRAWL-322: the dressed stone (the copings, the quay's paving) with its far mip levels softer (engine/textures.js farMat;
  // ?crawl322=old: as before). Only a material with its normal map, which never folds into the texture arrays anyway: the
  // same pieces, batches and draws, one material for another
  const f = name === 'stone' && m.normalMap ? farMat(m) : m;
  MC.set(key, f);
  return f;
}
function pm(color, rough = 0.8, extra = {}) {
  const key = '_' + color + rough + keyJSON(extra);
  if (MC.has(key)) return MC.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
  MC.set(key, m);
  return m;
}
const VC = () => pm('#ffffff', 0.85, { vertexColors: true });
// BUSY-1812 (busy1812.js): the copings (the quay's, the pier's and platform's, the promenade's and the lawns') one straight
// run of pale dressed stone, UVs in metres, a thin joint every ~2.4 m; ?busy1812=old the dressed brick tile as before
const copeMat = () => (BUSY1812 ? tm(B18.cope.tex, { color: B18.cope.color }) : tm('stone', { color: '#e8e4dc' }));
// a coping slab w across, h high, L along its local z: add(geo, dz) for each stone (dz its centre along z from the slab's)
function copeAdd(w, h, L, r, add) {
  if (!BUSY1812) return add(bbox(w, h, L, r, TILE.stone), 0);
  for (const st of copeStones(L)) { const g = bbox(w, h, st.len, r, B18.cope.tile); g.userData.len18 = st.len; add(g, st.off); }
}
// WALL-LOOK (22.11): candidate faces for the town's built walls, for the user to choose from (?wall=a|b|c; none: the
// quay's rubble as before, the default until the user picks). The walls that take it: the promenade's (sea, south,
// inland behind the stair), the lawns' kerbs and bed walls, the east shore's, and the harbour's pier and platform walls
// (the same material as the sea wall's), and the quay's embankment in the same rubble, its own tint (merged with the
// pier's walls into one draw per cell: a candidate on the pier alone split them, a draw more). Each candidate is one
// material for the sunlit walls and one for those in shade (as the rubble's two: the same draws), its tile per metre
// baked in the walls' UVs. a: pale dressed blocks in courses; b: the houses' pale rubble, larger, in mortar; c: the
// fort's stone (`fortStone`, its scale and tint). `shade`: the emissive lift of the walls facing east (FLAT-TOWN-2's),
// smaller on the pale faces.
// (the user, 23.11: c — the fort's stone — is the default; ?wall=old shows the previous rubble, ?wall=a|b the other two)
const WALL_LOOK = (() => { const m = typeof location !== 'undefined' && /[?&]wall=(a|b|c|old)\b/.exec(location.search); return !m ? 'c' : m[1] === 'old' ? null : m[1]; })();
const WALLS = {
  a: { tex: () => wallTexture('a'), tile: 1.7, color: '#eee6d8', shade: '#4a453e' },
  b: { tex: () => wallTexture('b'), tile: 1.7, color: '#eee6d8', shade: '#4a453e' },
  c: { tex: () => textures().fortStone, tile: TILE.fortStone, color: '#e6eaf2', shade: '#6c7078' },
};
const WALL_TILE = WALL_LOOK ? WALLS[WALL_LOOK].tile : TILE.rubble;
// a wall's box: the rubble's (isotropic: its side faces' UVs run up the height, as ExtrudeGeometry makes them); a
// candidate in courses gets its UVs projected on each face (boxUV: along the face, up the height), a copy of the box
function wallBox(w, h, d, r) {
  if (!WALL_LOOK) return bbox(w, h, d, r, TILE.rubble);
  return cached(`wb${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r}`, () => boxUV(bbox(w, h, d, r, 1).clone(), WALL_TILE));
}
// (a candidate: one material per tint, made where the rubble's was: the draw batches keep pieces in the order of their
//  materials' ids, drawbatch.js `ord`, so a candidate's pieces batch as the rubble's did)
function wallMat(shade = false, tint = '#cfcac8') {
  if (!WALL_LOOK && !shade) return tm('rubble', { color: tint });
  const key = 'wall-' + (WALL_LOOK || '') + (shade ? '-shade' : tint);
  if (MC.has(key)) return MC.get(key);
  const L = WALL_LOOK && WALLS[WALL_LOOK];
  // (FLAT-TOWN-2's shade lift: the walls facing east read near black beside the sunlit sea wall; an emissive map)
  const map = L ? L.tex() : textures().rubble;
  // (STONE-1412: the fort stone's blue taken out, one warm dark tone for every wall, lit or lifted in shade; ?stone1412=old)
  const col = ST1412 && WALL_LOOK === 'c' ? TONE1412.wall : L?.color, shd = ST1412 && WALL_LOOK === 'c' ? TONE1412.wallShade : L?.shade;
  const m = shade ? new THREE.MeshStandardMaterial({ map, color: L ? col : '#d6d2d0', roughness: 0.88, emissive: L ? shd : '#8c8884', emissiveMap: map })
    : new THREE.MeshStandardMaterial({ map, color: col, roughness: 0.88 });
  withWallNormal(m);   // (WALL-NORMALS: ?wallnormals)
  MC.set(key, m);
  return m;
}

// ================================================================== geometry helpers
const GC = new Map();
const cached = (key, fn) => { if (!GC.has(key)) GC.set(key, fn()); return GC.get(key); };

function scaleUV(geo, s) {
  const uv = geo.attributes.uv;
  if (!uv) return geo;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / s, uv.getY(i) / s);
  uv.needsUpdate = true;
  return geo;
}
// box with rounded/bevelled edges and world-scaled UVs (tile metres per texture)
function bbox(w, h, d, r = 0.03, tile = 1) {
  return sized(GC, `bb${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r},${tile}`, () => {
    r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
    const sw = w - 2 * r, sh = h - 2 * r;
    const s = new THREE.Shape();
    const rc = Math.min(r * 0.6, sw / 2.2, sh / 2.2);
    s.moveTo(-sw / 2 + rc, -sh / 2); s.lineTo(sw / 2 - rc, -sh / 2); s.quadraticCurveTo(sw / 2, -sh / 2, sw / 2, -sh / 2 + rc);
    s.lineTo(sw / 2, sh / 2 - rc); s.quadraticCurveTo(sw / 2, sh / 2, sw / 2 - rc, sh / 2); s.lineTo(-sw / 2 + rc, sh / 2);
    s.quadraticCurveTo(-sw / 2, sh / 2, -sw / 2, sh / 2 - rc); s.lineTo(-sw / 2, -sh / 2 + rc); s.quadraticCurveTo(-sw / 2, -sh / 2, -sw / 2 + rc, -sh / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * r), bevelEnabled: r > 0.001, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 2 });
    g.translate(0, 0, -(d - 2 * r) / 2);
    return scaleUV(g, tile);
  });
}
// extruded profile (shape in XY) along Z, world UVs
function extrude(shape, depth, tile = 1, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 8 });
  return scaleUV(g, tile);
}
function lathe(pts, seg = 16, tile = 0) {
  const g = new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg);
  if (tile) {
    // u around (circumference in metres), v along the profile length
    const uv = g.attributes.uv, pos = g.attributes.position;
    let rmax = 0; for (const [a] of pts) rmax = Math.max(rmax, a);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * Math.PI * 2 * rmax) / tile, pos.getY(i) / tile);
  }
  return g;
}
function cyl(rt, rb, h, seg = 12, tile = 0) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1);
  if (tile) {
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * Math.PI * 2 * Math.max(rt, rb)) / tile, (uv.getY(i) * h) / tile);
  }
  return g;
}
// tube along points (open), uv u along length
function tube(points, r, seg = 10, tile = 1, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.1);
  const len = curve.getLength();
  const g = new THREE.TubeGeometry(curve, Math.max(2, Math.ceil(len * 2)), r, seg, closed);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * len) / tile, (uv.getY(i) * Math.PI * 2 * r) / tile);
  return g;
}

// Static batching: collect (geometry, material, transform) and merge per material.
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
class Batch {
  constructor(parent, { cast = true, receive = true } = {}) { this.parent = parent; this.items = new Map(); this.cast = cast; this.receive = receive; }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    _m4.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
    return this.addM(geo, mat, _m4.clone());
  }
  addM(geo, mat, m) {
    if (globalThis.__PLACE_REC) globalThis.__PLACE_REC.bpart(this, geo, m, mat);   // (PLACE-2: tests/place-scan.mjs measures each part; one property read in play)
    if (!this.items.has(mat)) this.items.set(mat, []);
    this.items.get(mat).push([geo, m]);
    return this;
  }
  build() {
    const out = [];
    for (const [mat, list] of this.items) {
      const geo = mergeGeos(list, !!mat.vertexColors);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = this.cast; mesh.receiveShadow = this.receive;
      this.parent.add(mesh);
      out.push(mesh);
    }
    this.items.clear();
    return out;
  }
}
function mergeGeos(list, withColor) {
  let nv = 0, ni = 0;
  for (const [g] of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = withColor ? new Float32Array(nv * 3) : null;
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const nm = new THREE.Matrix3(), p = new THREE.Vector3();
  let vo = 0, io = 0;
  for (const [g, m] of list) {
    nm.getNormalMatrix(m);
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color;
    for (let i = 0; i < P.count; i++) {
      p.fromBufferAttribute(P, i).applyMatrix4(m); pos.set([p.x, p.y, p.z], (vo + i) * 3);
      if (N) { p.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([p.x, p.y, p.z], (vo + i) * 3); }
      if (U) uv.set([U.getX(i), U.getY(i)], (vo + i) * 2);
      if (col) { if (C) col.set([C.getX(i), C.getY(i), C.getZ(i)], (vo + i) * 3); else col.set([1, 1, 1], (vo + i) * 3); }
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[io + i] = g.index.getX(i) + vo;
    else for (let i = 0; i < P.count; i++) idx[io + i] = i + vo;
    vo += P.count; io += g.index ? g.index.count : P.count;
  }
  mendNormals(pos, nor, idx);   // (LEFTOVERS-29: a sliver with a zero normal never drawn: engine/degenerate.js)
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}
// merge a list of [geo, matrix] into one geometry (for instancing composite props)
function compose(parts, withColor = false) { return mergeGeos(parts.map(([g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx]) => [g, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz))]), withColor); }
// paint a geometry with one vertex colour (for composing multi-colour props into one vertex-coloured mesh)
function tint(geo, color) {
  const g = geo.clone(), c = new THREE.Color(color), n = g.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
// HEADING-LOAD: while PIECES is on (the quay and the original props, whose builders merge their group just after), the
// static repeated props are placed as ordinary meshes instead of one InstancedMesh per kind: the group's merge
// (mergeStatic, recolor/retex) then takes them with the rest of the quarter — the static shadow batches and the draw
// batches cut them per cell — where each kind was a draw of its own in the view (casters drawn on their own in the
// main pass; the island-wide ones in full wherever the camera looked). The same geometry, matrices and colours (an
// instance's colour times its material's: the merge folds it into the vertices, as three multiplies the instance colour).
let PIECES = 0;
const _pc = new Map();
const piecesOf = (parent, geo, mat, list, cast, receive) => {
  for (const it of list) {
    let m = mat;
    if (it.color) { const c = new THREE.Color(it.color), k = mat.uuid + c.getHexString(); m = _pc.get(k); if (!m) { m = mat.clone(); m.color.multiply(c); _pc.set(k, m); } }
    const o = new THREE.Mesh(geo, m);
    o.position.set(it.x, it.y, it.z); o.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ');
    if (it.s != null) o.scale.setScalar(it.s); else o.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
    o.castShadow = cast; o.receiveShadow = receive;
    parent.add(o);
  }
  return null;
};
function instances(parent, geo, mat, list, { cast = true, receive = true, keep = false } = {}) {
  if (PIECES > 0 && !keep && list.length) return piecesOf(parent, geo, mat, list, cast, receive);
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
  const o = new THREE.Object3D();
  list.forEach((it, i) => {
    o.position.set(it.x, it.y, it.z); o.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ');
    if (it.s != null) o.scale.setScalar(it.s); else o.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
    o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    if (it.color) im.setColorAt(i, new THREE.Color(it.color));
  });
  im.count = list.length;
  im.castShadow = cast; im.receiveShadow = receive;
  parent.add(im);
  return im;
}
function mesh(parent, geo, mat, x = 0, y = 0, z = 0, ry = 0, { cast = true, rx = 0, rz = 0 } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz, 'YXZ');
  m.castShadow = cast; m.receiveShadow = true;
  parent.add(m);
  return m;
}
// local → world for a frame at (x,z) rotated ry
const frame = (x, z, ry) => (lx, lz) => [x + Math.cos(ry) * lx + Math.sin(ry) * lz, z - Math.sin(ry) * lx + Math.cos(ry) * lz];

// canvas texture helper
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  return tx;
}
// the Joint Project emblem: a cyan ring with two horns and a drop in the middle
let emblemTex = null;
function emblem() {
  emblemTex ??= canvasTex(128, 128, (x) => {
    x.clearRect(0, 0, 128, 128);
    x.strokeStyle = '#bff8ff'; x.fillStyle = '#bff8ff'; x.lineWidth = 11;
    x.beginPath(); x.arc(64, 70, 34, 0, Math.PI * 2); x.stroke();
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64 + s * 26, 46); x.quadraticCurveTo(64 + s * 46, 30, 64 + s * 44, 8); x.quadraticCurveTo(64 + s * 36, 30, 64 + s * 16, 40); x.fill(); }
    x.beginPath(); x.moveTo(64, 50); x.quadraticCurveTo(80, 74, 64, 86); x.quadraticCurveTo(48, 74, 64, 50); x.fill();
  });
  return emblemTex;
}
let emblemMat = null;
function emblemMaterial() {
  emblemMat ??= new THREE.MeshStandardMaterial({ map: emblem(), emissiveMap: emblem(), emissive: '#3fe6ff', emissiveIntensity: 2.2, color: '#9ff0ff', transparent: true, alphaTest: 0.3, depthWrite: false, roughness: 0.4, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, forceSinglePass: true });   // (PERF-CALLS: flat decals on solid things — never a front and a back face on one pixel: both sides in one draw, the same pixels)
  return emblemMat;
}
const glowCyan = () => pm('#9ff4ff', 0.3, { emissive: '#35d8ff', emissiveIntensity: 2.4 });

// ================================================================== shared props
// Citadel street lamp (same design as the town's): stepped base, post, lyre arms, blue globe
function lampGeo() {
  return cached('lamp', () => {
    const metal = [];
    metal.push([cyl(0.2, 0.36, 0.3, 4), 0, 0.15, 0, 0, Math.PI / 4]);
    metal.push([cyl(0.12, 0.2, 0.25, 4), 0, 0.42, 0, 0, Math.PI / 4]);
    metal.push([cyl(0.055, 0.085, 2.2, 8), 0, 1.6, 0]);
    metal.push([cyl(0.1, 0.07, 0.16, 8), 0, 2.72, 0]);
    for (const sx of [-1, 1]) {
      const pts = [[0.04, 2.25], [0.22, 2.42], [0.34, 2.68], [0.33, 2.92], [0.22, 3.0], [0.16, 2.9]].map(([px, py]) => [px * sx, py, 0]);
      metal.push([tube(pts, 0.035, 6, 1)]);
    }
    metal.push([cyl(0.04, 0.06, 0.1, 8), 0, 3.5, 0]);
    return { metal: compose(metal), globe: new THREE.SphereGeometry(0.34, 22, 16).translate(0, 3.12, 0) };
  });
}
const lampMetal = () => pm('#7d8088', 0.55, { metalness: 0.35 });
const lampGlass = () => pm('#2f7fd8', 0.22, { metalness: 0.1, emissive: '#3a8cff', emissiveIntensity: 0.25 });
function lamp(W, parent, x, z, light = false) {
  const y = W.H(x, z), L = lampGeo();
  mesh(parent, L.metal, lampMetal(), x, y, z);
  mesh(parent, L.globe, lampGlass(), x, y, z);
  if (light) { const l = new THREE.PointLight('#9cc8ff', 5, 10, 2); l.position.set(x, y + 3.1, z); parent.add(l); W.lights.push(l); }
  W.physics.add({ type: 'cyl', x, z, r: 0.2, top: y + 3, seeThrough: true });
}

// square white bollard (quay edge, the original's bollard runs)
function bollardGeo() {
  return cached('bollard', () => compose([
    [bbox(0.56, 0.16, 0.56, 0.03, 1), 0, 0.08, 0],
    [bbox(0.4, 0.66, 0.4, 0.03, 1), 0, 0.48, 0],
    [bbox(0.52, 0.12, 0.52, 0.03, 1), 0, 0.86, 0],
    [cyl(0.02, 0.36, 0.2, 4).rotateY(Math.PI / 4), 0, 1.02, 0],
  ]));
}

// lathe barrel with a bulge and iron hoops, as one vertex-coloured geometry
function barrelGeo() {
  return cached('barrel', () => {
    const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push([0.34 + Math.sin(k * Math.PI) * 0.07, k * 0.95]); }
    const body = lathe(pts, 16, 0); const uv = body.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.5, uv.getY(i));
    const top = new THREE.CircleGeometry(0.35, 16).rotateX(-Math.PI / 2).translate(0, 0.93, 0);
    return { body: compose([[body], [top]]), hoops: compose([0.1, 0.36, 0.6, 0.85].map((hy) => [new THREE.TorusGeometry(0.36 + Math.sin(hy / 0.95 * Math.PI) * 0.07, 0.018, 6, 22).rotateX(Math.PI / 2), 0, hy, 0])) };
  });
}
function barrels(W, parent, list, r, cut = null) {
  const B = barrelGeo();
  // (CLUTTER-203: a barrel left out still takes its draws, so nothing after it moves)
  const items = list.map(([x, z, lying, y0]) => ({ x, y: (y0 ?? W.H(x, z)) + (lying ? 0.4 : 0), z, ry: r() * 6, rz: lying ? Math.PI / 2 : (r() - 0.5) * 0.04 })).filter((it) => !cut?.(it.x, it.z));
  instances(parent, B.body, tm('wood', { color: '#c89060' }), items);
  instances(parent, B.hoops, pm('#3a3a3a', 0.5, { metalness: 0.5 }), items);
  for (const it of items) W.physics.add({ type: 'cyl', x: it.x, z: it.z, r: 0.42, top: it.y + 1, noStand: true, seeThrough: true });
}

// Wooden crate: plank faces in a frame of thicker battens with a diagonal brace
function crateGeo() {
  return cached('crate', () => {
    const planks = [], frame = [];
    const s = 0.98, h = s / 2;
    planks.push([bbox(s - 0.06, s - 0.06, s - 0.06, 0.01, 0.5)]);
    // battens along the 12 edges
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      frame.push([bbox(0.09, s, 0.09, 0.015, 0.5), a * (h - 0.04), h, b * (h - 0.04)]);
      frame.push([bbox(s, 0.09, 0.09, 0.015, 0.5), 0, h + a * (h - 0.04), b * (h - 0.04)]);
      frame.push([bbox(0.09, 0.09, s, 0.015, 0.5), a * (h - 0.04), h + b * (h - 0.04), 0]);
    }
    // diagonal braces on four sides
    const diag = Math.hypot(s - 0.16, s - 0.16);
    for (let k = 0; k < 4; k++) {
      const ry = (k * Math.PI) / 2;
      frame.push([bbox(diag, 0.08, 0.04, 0.012, 0.5), Math.sin(ry) * (h + 0.005), h, Math.cos(ry) * (h + 0.005), 0, ry, Math.PI / 4 * (k % 2 ? 1 : -1)]);
    }
    const body = compose(planks); body.translate(0, h, 0);
    return { planks: body, frame: compose(frame) };
  });
}
const crateMats = () => [tm('planks', { color: '#e0b080' }), tm('wood', { color: '#9a6a40' })];
function crateMesh(scale = 1) {
  const C = crateGeo(), [a, b] = crateMats();
  const g = new THREE.Group();
  const m1 = new THREE.Mesh(C.planks, a), m2 = new THREE.Mesh(C.frame, b);
  for (const m of [m1, m2]) { m.castShadow = m.receiveShadow = true; g.add(m); }
  g.scale.setScalar(scale);
  return g;
}
// static crate stacks (instanced)
function crateStack(W, parent, list, r, cut = null) {
  const C = crateGeo(), [a, b] = crateMats();
  const items = [];
  for (const [x, z, n = 1, s = 1, ry0] of list) {
    const ry1 = r() * 0.6, ry = ry0 ?? ry1, y = W.H(x, z);   // (ry0: a stack set square to a fence, STUCK-282; the draw is made either way)
    // (CLUTTER-203: a stack left out still takes its draws, so nothing after it moves)
    const mine = []; for (let k = 0; k < n; k++) mine.push({ x: x + (r() - 0.5) * 0.06, y: y + k * s, z: z + (r() - 0.5) * 0.06, ry: ry + (r() - 0.5) * 0.25, s });
    if (cut?.(x, z)) continue;
    items.push(...mine);
    W.physics.add({ type: 'box', x, z, hw: s / 2, hd: s / 2, rot: ry, top: y + (n - 0.05) * s, seeThrough: n * s < 1.6 });   // (FEET-66B: the top crate's lid, 0.95 of it: 5 cm under the stack's full height, where he stood)
  }
  instances(parent, C.planks, a, items);
  instances(parent, C.frame, b, items);
}

// Zeelich-tech cargo crate: teal steel with brass corners and the glowing emblem
function techCrateGeo() {
  return cached('techcrate', () => {
    const s = 1.0, h = s / 2;
    const corners = [];
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (const yy of [0.06, s - 0.06]) corners.push([bbox(0.2, 0.14, 0.2, 0.03, 0.5), a * (h - 0.08), yy, b * (h - 0.08)]);
    const ribs = [];
    for (const yy of [0.33, 0.66]) ribs.push([bbox(s + 0.03, 0.05, s + 0.03, 0.015, 1), 0, yy, 0]);
    const body = bbox(s - 0.02, s - 0.02, s - 0.02, 0.05, 1.1).clone().translate(0, h, 0);
    return { body, brass: compose(corners.concat(ribs)) };
  });
}
function techCrates(W, parent, list, r, out = []) {
  const C = techCrateGeo();
  const items = [];
  const em = [];
  for (const [x, z, n = 1, s = 1, base = null, ry0] of list) {
    const ry1 = r() * 0.5, y = base ?? W.H(x, z), ry = ry0 ?? ry1;   // (ry0: set square to a fence, STUCK-285; the draw is made either way)
    for (let k = 0; k < n; k++) items.push({ x, y: y + k * s, z, ry: ry + (r() - 0.5) * 0.15, s });
    em.push({ x: x + Math.sin(ry) * (s / 2 + 0.012), y: y + s * 0.55, z: z + Math.cos(ry) * (s / 2 + 0.012), ry, s: s * 0.62 });
    out.push(W.physics.add({ type: 'box', x, z, hw: s / 2, hd: s / 2, rot: ry, top: y + n * s, seeThrough: n * s < 1.6 }));
  }
  const g = new THREE.Group(); parent.add(g);
  instances(g, C.body, tm('teal', { rough: 0.6, metal: 0.3 }), items);
  instances(g, C.brass, tm('brass', { rough: 0.4, metal: 0.7 }), items);
  instances(g, cached('emq', () => new THREE.PlaneGeometry(1, 1)), emblemMaterial(), em, { cast: false });
  return g;
}

// Signpost: rough post, board with painted pictogram + arrow (language-free), frame
function signpost(W, parent, x, z, ry, key, draw) {
  const y = W.H(x, z);
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, 0.05); parent.add(g);
  const wood = tm('wood', { color: '#b88a5a' });
  // (ORDER-117: a chamfered post with a capped top and its foot brace, the board in a moulded frame under a drip cap)
  const S117 = P117 && geo117('signpost', 0, [1, 1]);
  if (S117) mesh(g, S117, wood);
  else {
  mesh(g, bbox(0.13, 2.2, 0.13, 0.03, 1), wood, 0, 1.1, 0);
  mesh(g, bbox(0.1, 0.1, 0.5, 0.02, 1), wood, 0, 0.12, 0, 0, { rz: 0.5 });
  }
  const tex = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#d2ae74'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? 'rgba(120,80,40,0.12)' : 'rgba(255,240,210,0.1)'; c.fillRect(0, i * 32, w, 32); c.fillStyle = 'rgba(80,50,20,0.5)'; c.fillRect(0, i * 32 + 31, w, 1.5); }
    c.strokeStyle = '#6a4424'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#3a2410'; c.strokeStyle = '#3a2410';
    draw(c, w, h);
  });
  const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
  const edge = tm('wood', { color: '#8a5a32' });
  const board = S117 ? mesh(g, geo117('signpost', 1, [1, 1]), edge) : mesh(g, bbox(1.25, 0.62, 0.07, 0.02, 1), [edge], 0.0, 1.78, 0.09);
  board.material = edge;
  const front = mesh(g, cached('signq', () => new THREE.PlaneGeometry(1.2, 0.58)), face, 0, 1.78, 0.13, 0, { cast: false });
  const back = mesh(g, cached('signq', () => new THREE.PlaneGeometry(1.2, 0.58)), face, 0, 1.78, 0.05, Math.PI, { cast: false });
  void front; void back;
  W.physics.add({ type: 'cyl', x, z, r: 0.2, top: y + 2.2, seeThrough: true });
  // (WORLD-SENSE P229: the 1.25 m board at his head's height reached 0.6 m past the post's collider: he walked into it)
  // (release round 1.12, tests/dinofly-stuck.mjs A3: the box 0.09 off the post's middle, 0.07 deep, left the post's 0.2 m
  //  cylinder 4 cm proud of its back face, a bump he caught on walking along the board by the Dino-Fly; centred on the post,
  //  as deep as the post, the faces meet the cylinder flush)
  signCol((c) => W.physics.add(c), x, z, 0.64, 0.2, ry, y + 2.1, { bottom: y + 1.42 });
  W.signs.push({ x, z, key });
  return g;
}
// pictograms for the signs
const PICT = {
  arrow(c, x, y, dir = 1, s = 1) { c.save(); c.translate(x, y); c.scale(dir * s, s); c.beginPath(); c.moveTo(-26, -7); c.lineTo(6, -7); c.lineTo(6, -18); c.lineTo(28, 0); c.lineTo(6, 18); c.lineTo(6, 7); c.lineTo(-26, 7); c.closePath(); c.fill(); c.restore(); },
  anchor(c, x, y) { c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 30, 7, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x, y - 23); c.lineTo(x, y + 26); c.stroke(); c.beginPath(); c.moveTo(x - 16, y - 12); c.lineTo(x + 16, y - 12); c.stroke(); c.beginPath(); c.arc(x, y + 4, 24, 0.25, Math.PI - 0.25); c.stroke(); },
  tower(c, x, y) { c.beginPath(); c.moveTo(x - 12, y + 34); c.lineTo(x - 8, y - 14); c.lineTo(x + 8, y - 14); c.lineTo(x + 12, y + 34); c.fill(); c.fillRect(x - 13, y - 20, 26, 5); c.fillStyle = '#e8a020'; c.fillRect(x - 7, y - 32, 14, 12); c.fillStyle = '#3a2410'; c.beginPath(); c.moveTo(x - 10, y - 32); c.lineTo(x, y - 42); c.lineTo(x + 10, y - 32); c.fill(); },
  cliff(c, x, y) { c.beginPath(); c.moveTo(x - 34, y + 30); c.lineTo(x - 30, y - 6); c.lineTo(x - 14, y - 14); c.lineTo(x - 4, y - 34); c.lineTo(x + 10, y - 30); c.lineTo(x + 14, y + 30); c.fill(); c.fillStyle = '#c03020'; c.beginPath(); c.moveTo(x + 22, y - 8); c.lineTo(x + 38, y + 22); c.lineTo(x + 6, y + 22); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(x + 20, y + 2, 4, 10); c.fillRect(x + 20, y + 15, 4, 4); c.fillStyle = '#3a2410'; },
  gear(c, x, y, r = 26) { c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rr = i % 2 ? r : r + 9; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.fillStyle = '#d2ae74'; c.beginPath(); c.arc(x, y, r * 0.42, 0, 7); c.fill(); c.fillStyle = '#3a2410'; },
  drop(c, x, y) { c.fillStyle = '#2a7ac0'; c.beginPath(); c.moveTo(x, y - 30); c.quadraticCurveTo(x + 24, y + 4, x, y + 26); c.quadraticCurveTo(x - 24, y + 4, x, y - 30); c.fill(); c.fillStyle = '#3a2410'; },
  well(c, x, y) { c.fillRect(x - 24, y + 4, 48, 26); c.beginPath(); c.moveTo(x - 32, y - 10); c.lineTo(x, y - 34); c.lineTo(x + 32, y - 10); c.fill(); c.fillRect(x - 22, y - 12, 5, 18); c.fillRect(x + 17, y - 12, 5, 18); },
  fish(c, x, y) { c.beginPath(); c.ellipse(x, y, 26, 13, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + 20, y); c.lineTo(x + 38, y - 14); c.lineTo(x + 38, y + 14); c.fill(); c.fillStyle = '#d2ae74'; c.beginPath(); c.arc(x - 14, y - 3, 3.5, 0, 7); c.fill(); c.fillStyle = '#3a2410'; },
  cross(c, x, y) { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = '#b02a1a'; c.fillRect(-28, -6, 56, 12); c.fillRect(-6, -28, 12, 56); c.restore(); c.fillStyle = '#3a2410'; },
};

// HARBOUR-CUT: the quay wall's corner, a quarter ring of the straight wall's section (r from the arc's centre, y):
// built round the origin, the arc running from the face (west, s = 0) to the side (north for sign -1, south for +1)
function quayCornerWall(sign, R, QH) {
  const N = 8, P = [[R + 0.2, -3.6], [R - 0.18, QH - 0.18], [R - 1.6, QH - 0.18], [R - 1.6, -3.6]];   // outer foot, outer top, inner top, inner foot
  const pos = [], nor = [], uv = [], idx = [];
  const at = (r, y, phi) => [r * Math.sin(phi), y, r * Math.cos(phi)];
  const quad = (a, b, c, d, n) => {           // four vertices round a face, wound so that it faces along n
    const base = pos.length / 3;
    for (const v of [a, b, c, d]) { pos.push(...v.p); nor.push(...v.n); uv.push(...v.uv); }
    const e1 = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]], e2 = [c.p[0] - a.p[0], c.p[1] - a.p[1], c.p[2] - a.p[2]];
    const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] >= 0) idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    else idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
  };
  const T = WALL_TILE, phiAt = (i) => -Math.PI / 2 + sign * (i / N) * (Math.PI / 2);
  const vtx = (j, i, nrm) => { const phi = phiAt(i), [r, y] = P[j]; return { p: at(r, y, phi), n: nrm(phi), uv: [(r * (Math.PI / 2) * (i / N)) / T, y / T] }; };
  const ey = QH + 3.42, el = Math.hypot(ey, 0.38);
  const outer = (phi) => [(Math.sin(phi) * ey) / el, 0.38 / el, (Math.cos(phi) * ey) / el];   // the battered face leans back: its normal tips up a little
  const up = () => [0, 1, 0];
  for (let i = 0; i < N; i++) {
    quad(vtx(0, i, outer), vtx(0, i + 1, outer), vtx(1, i + 1, outer), vtx(1, i, outer), outer(phiAt(i + 0.5)));   // the face
    quad(vtx(1, i, up), vtx(1, i + 1, up), vtx(2, i + 1, up), vtx(2, i, up), [0, 1, 0]);                             // the top
  }
  {                                                                                                                   // the open end at the quay's side (the other meets the straight wall)
    const phi = phiAt(N), tan = [sign * Math.cos(phi), 0, -sign * Math.sin(phi)];
    const v = (j) => ({ p: at(P[j][0], P[j][1], phi), n: tan, uv: [P[j][0] / T, P[j][1] / T] });
    quad(v(0), v(1), v(2), v(3), tan);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}

// ================================================================== harbour
function buildHarbour(W0, root, r) {
  // built in its design frame (the west shore by the square, where it first stood) and shifted as a whole to
  // the west end of the original's pier: see siteW. What the story reads (pier ends, shed, ferry, lift) is
  // moved to world coordinates at the end.
  const d = SHIFT.harbour, W = siteW(W0, d);
  const { physics, H } = W;
  const g = new THREE.Group(); g.name = 'harbour'; g.position.set(d.x, 0, d.z); root.add(g);
  PIECES++;   // (HEADING-LOAD: the quay's repeated props as pieces of its merge, below)
  const B = new Batch(g);
  const QX = HARBOUR0.quayX, QH = 1.8, Z0 = -13, Z1 = 7;
  const pz = HARBOUR0.z, pw = HARBOUR0.pierW, deck = HARBOUR0.deck, plen = HARBOUR0.pierLen;

  // --- rubble embankment along the quay face, battered, with a dressed coping course
  // (HARBOUR-CUT: the straight run stops where the quay's corners begin; each corner is a quarter ring of the same
  // section round a centre QR m in from the face and the side, and the coping, rail and colliders follow that arc)
  const QR = QUAY_R, zA = Z0 + QR, zB = Z1 - QR;
  const corners = [{ cz: zA, sign: -1 }, { cz: zB, sign: 1 }];   // north-west, south-west: the arc runs from the face (s = 0) to the side (s = π/2)
  const onArc = (c, rho, sArc) => { const phi = -Math.PI / 2 + c.sign * sArc; return { x: QX + QR + rho * Math.sin(phi), z: c.cz + rho * Math.cos(phi), phi }; };
  {
    const s = new THREE.Shape();
    s.moveTo(-0.2, -3.6); s.lineTo(1.6, -3.6); s.lineTo(1.6, QH - 0.18); s.lineTo(0.18, QH - 0.18); s.lineTo(-0.2, -3.6);
    const wallGeo = WALL_LOOK ? boxUV(extrude(s, zB - zA, 1), WALL_TILE) : extrude(s, zB - zA, TILE.rubble);
    // shape is in XY (x outward→inward, y up), extruded along z
    B.add(wallGeo, wallMat(false, '#d8d4dc'), QX, 0, zA);
    for (const c of corners) B.add(quayCornerWall(c.sign, QR, QH), wallMat(false, '#d8d4dc'), QX + QR, 0, c.cz);
    // (no side returns: the quay's ends meet the rock shore; the old returns stood 1.2 m out in the water, OPEN-3 #02)
    // coping stones: individual bevelled blocks with slight jitter
    const cope = [];
    for (let z = zA + 0.45; z < zB; z += 0.9) cope.push({ x: QX + 0.32, y: QH - 0.2, z, ry: (r() - 0.5) * 0.03, sx: 1, sy: 1, sz: 1, color: new THREE.Color().setScalar(0.85 + r() * 0.2) });
    // (SWEEP-318: a corner's stones overlap each other and the straight run's last one, tops in one plane: the corner's
    //  3, 6 and 3 mm higher)
    for (const c of corners) for (let k = 0; k < 3; k++) {
      const p = onArc(c, QR - 0.32, ((k + 0.5) / 3) * (Math.PI / 2));
      cope.push({ x: p.x, y: QH - 0.2 + (SWEEP318 ? (k === 1 ? 0.006 : 0.003) : 0), z: p.z, ry: Math.atan2(Math.cos(p.phi), -Math.sin(p.phi)) + (r() - 0.5) * 0.03, sx: 1, sy: 1, sz: 1, color: new THREE.Color().setScalar(0.85 + r() * 0.2) });
    }
    if (!BUSY1812) instances(g, cached('cope', () => bbox(0.9, 0.24, 0.88, 0.04, TILE.stone).translate(0, 0.12, 0)), tm('stone', { color: '#e8e4dc' }), cope);
    else {   // (BUSY-1812: the straight run one line of dressed stones along the face, each corner three chords; tops as the blocks')
      const cm = copeMat(), L = zB - zA;
      copeAdd(0.88, 0.24, L, 0.04, (geo, dz) => { B.add(geo, cm, QX + 0.32, QH - 0.2 + 0.12, (zA + zB) / 2 + dz); COPE18.push({ run: 'quay', x: QX + 0.32 + d.x, z: (zA + zB) / 2 + dz + d.z, top: QH + 0.04, ry: 0, len: geo.userData.len18 }); });
      for (const c of corners) for (let k = 0; k < 3; k++) {
        const a = onArc(c, QR - 0.32, (k / 3) * (Math.PI / 2)), b = onArc(c, QR - 0.32, ((k + 1) / 3) * (Math.PI / 2));
        const len = Math.hypot(b.x - a.x, b.z - a.z) + 0.3, ry = Math.atan2(b.x - a.x, b.z - a.z);
        B.add(bbox(0.88, 0.24, len, 0.04, B18.cope.tile), cm, (a.x + b.x) / 2, QH - 0.2 + 0.12 + (k === 1 ? 0.006 : 0.003), (a.z + b.z) / 2, 0, ry, 0);
      }
    }
    physics.add({ type: 'box', x: QX + 0.6, z: (zA + zB) / 2, hw: 0.6, hd: (zB - zA) / 2, rot: 0, top: QH + 0.04, seeThrough: true });
    // (the walkable lip round each corner: chords of the arc, a little over their ends so they meet)
    for (const c of corners) for (let k = 0; k < 3; k++) {
      const a = onArc(c, 1.4, (k / 3) * (Math.PI / 2)), b = onArc(c, 1.4, ((k + 1) / 3) * (Math.PI / 2));
      physics.add({ type: 'box', x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, hw: 0.6, hd: Math.hypot(b.x - a.x, b.z - a.z) / 2 + 0.06, rot: Math.atan2(b.x - a.x, b.z - a.z), top: QH + 0.04, seeThrough: true });
    }
  }

  // --- square white bollards with teal rails along the quay edge (#47)
  {
    const bollard = bollardGeo();
    const gapA = pz - pw / 2 - 0.5, gapB = pz + pw / 2 + 0.5;
    const zs = [];
    for (let z = zA; z <= zB + 1e-6; z += 3.0) if (z < gapA || z > gapB) zs.push(z);
    zs.push(gapA, gapB, zB); zs.sort((a, b) => a - b);
    // the rail's route: up round the north-west corner's arc, along the face, round the south-west arc (a post at
    // every chord's end); the gap at the pier stays open
    const route = [];
    for (let k = 3; k >= 1; k--) route.push(onArc(corners[0], QR - 0.45, (k / 3) * (Math.PI / 2)));
    for (const z of [...new Set(zs)]) route.push({ x: QX + 0.45, z, gapA: z === gapA, gapB: z === gapB });
    for (let k = 1; k <= 3; k++) route.push(onArc(corners[1], QR - 0.45, (k / 3) * (Math.PI / 2)));
    // (the old run drew 8 of the quay's random numbers here; the 8 are still drawn, so the rest of the quay's jitter
    // — barrels, crates, tulips — stays as it was, and the extra posts take their twist from a stream of their own)
    for (let i = 0; i < 8; i++) r();
    const rj = rng(4417);
    const posts = route.map((p) => ({ x: p.x, y: QH + 0.04, z: p.z, ry: (rj() - 0.5) * 0.06 }));
    instances(g, bollard, tm('concrete', { color: '#f4f2ee', rough: 0.75 }), posts);
    const teal = pm('#2a9a8a', 0.4, { metalness: 0.5 });
    const runs = [];   // the rail's runs (the pier's gap leaves none)
    for (let i = 0; i < route.length - 1; i++) if (!(route[i].gapA && route[i + 1].gapB)) runs.push([route[i], route[i + 1]]);
    for (const [a, b] of runs) B.add(cyl(0.045, 0.045, Math.hypot(b.x - a.x, b.z - a.z), 8), teal, (a.x + b.x) / 2, QH + 0.55, (a.z + b.z) / 2, Math.PI / 2, Math.atan2(b.x - a.x, b.z - a.z), 0);
    for (const p of posts) physics.add({ type: 'box', x: p.x, z: p.z, hw: 0.3, hd: 0.3, rot: 0, top: QH + 1.1, seeThrough: true });
    // the rail itself blocks (you cannot step off the quay into the basin except over the pier)
    for (const [a, b] of runs) physics.add({ type: 'box', x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, hw: 0.12, hd: Math.hypot(b.x - a.x, b.z - a.z) / 2, rot: Math.atan2(b.x - a.x, b.z - a.z), top: QH + 1.05, seeThrough: true, noStand: true, harbourRail: true });
  }

  // --- CITADEL-ORIG-2: LBA2's L-shaped stone pier (PIER_L): the arm west from the quay's face to the elbow, the leg
  // south from there (built in the turned frame, pg/pc below), on battered rubble walls like the quay's, paved, its
  // edges railed with the quay's white posts and teal rails. (The old plank pier's random draws are still drawn, so the
  // quay's barrels, crates and tulips keep their jitter.)
  const E = PIER_L.elbow, Wl = siteL(W0);
  const pg = new THREE.Group(); pg.position.set(E.x, 0, E.z); pg.rotation.y = PIER_L.a; g.add(pg);
  const pc = new THREE.Group(); pc.position.set(-E.x, 0, -E.z); pg.add(pc);
  const BL = new Batch(pc);
  {
    const x0 = QX + 0.3, x1 = QX - plen;
    for (let x = x0; x > x1; x -= 0.3) { r(); r(); r(); r(); }
    for (let x = x0 - 0.4; x > x1 - 0.2; x -= 2.75) for (let s = 0; s < 2; s++) { r(); r(); r(); }
    const rub = wallMat(), pave = ST1412 ? tm('cobble', { color: TONE1412.deck }) : tm('stone', { color: '#c8c2b8' }), cope = copeMat();   // (STONE-1412: the deck on the quay's own slabs; BUSY-1812: copeMat)
    const deckT = ST1412 ? 3.2 : TILE.stone;   // (STONE-1412: the paving's tile, kit.js TILE.cobble)
    const teal = pm('#2a9a8a', 0.4, { metalness: 0.5 }), post = tm('concrete', { color: '#f4f2ee', rough: 0.75 });
    const ax1 = E.x - pw / 2;   // (the arm's west end: the far side of the leg)
    // a straight run of the quay's wall section in the frame of B2 (land on the run's right), its coping, its posts and
    // rail (a post every ~3 m, 0.45 m in from the face; no rail across a gap [u0, u1], metres along the run)
    // AUDIT-FIX (RELEASE-AUDIT-v96 A-7, A-11): `j`, the run's corners with the runs before and after it (convex, both on
    // the land's side): 1, its start meets the run before it — its coping starts past that run's (the two copings, and the
    // wall tops under them, overlapped in a 0.6 m square and flickered: worldfit's largest z-fighting on the new harbour),
    // its wall top 6 mm lower, and the corner's post is the run before's; 2, its end meets the next run — its last post
    // stands 0.45 m in, where the next run's first would (each stood on the other run's face line, half over the water).
    // A gap's ends make posts only inside the run (the [-1, 99] of an unrailed run put a post a metre before its start
    // and another 99 m along: the lone stone posts in the water by the leg's tip and the quay's south face, A-11)
    // (vo: the wall's face and its coping's outer edge drawn that far out toward the sea (their land sides where they were),
    //  ve: the wall, not its coping, that much longer past its end, WALL-306; its colliders, posts and rails stay on the line)
    // (in: FINISHCIT-2212, the L's inner corner: each leg's wall and coping stopped on the corner's line, though their faces
    //  lean back from it: a slit down to the water between them. 's', the arm's run starts there: its wall 0.3 m further back;
    //  'e', the leg's ends there: its wall 0.3 m on, its coping on over the corner to the arm's)
    const wallRun = (B2, ax, az, bx, bz, top, gaps, posts, j = 0, vo = 0, ve = 0, inn = '') => {
      const len = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az);
      const sh = new THREE.Shape(), wt = top - 0.18 - (j & 1 ? 0.006 : 0), c0 = j & 1 ? 0.62 : inn === 's' ? 0.012 : 0, vs = inn === 's' ? 0.3 : 0, ce = inn === 'e' ? 0.61 : 0; if (inn === 'e') ve = 0.3;
      sh.moveTo(-0.2 - vo, -3.6); sh.lineTo(1.0, -3.6); sh.lineTo(1.0, wt); sh.lineTo(0.18 - vo, wt); sh.lineTo(-0.2 - vo, -3.6);
      { let w = extrude(sh, len + ve + vs, WALL_LOOK ? 1 : TILE.rubble); if (vs) w = w.clone().translate(0, 0, -vs); B2.add(WALL_LOOK ? boxUV(w, WALL_TILE) : w, rub, ax, 0, az, 0, ry, 0); }
      copeAdd(0.62 + vo, 0.22, len - c0 + ce, 0.03, (geo, dz) => B2.add(geo, cope, (ax + bx) / 2 + Math.cos(ry) * (0.3 - vo / 2) + Math.sin(ry) * ((c0 + ce) / 2 + dz), top - 0.09, (az + bz) / 2 - Math.sin(ry) * (0.3 - vo / 2) + Math.cos(ry) * ((c0 + ce) / 2 + dz), 0, ry, 0));   // (bbox is cached: placed by its middle, never translated)
      // (FEET-66B: the coping's top a floor, 0.1 m out past the face as HARBOUR-BRINK's lip: on the pier the deck's floor
      //  held him 7 cm under it)
      (B2 === BL ? Wl.physics : physics).add({ type: 'box', x: (ax + bx) / 2 + Math.cos(ry) * 0.26, z: (az + bz) / 2 - Math.sin(ry) * 0.26, hw: 0.36, hd: len / 2 + 0.1, rot: ry, top: top + 0.02, seeThrough: true });
      const ix = Math.cos(ry) * 0.45, iz = -Math.sin(ry) * 0.45, uA = j & 1 ? 0.45 : 0, uB = j & 2 ? len - 0.45 : len, n = Math.max(1, Math.round((uB - uA) / 3));
      const us = []; for (let i = 0; i <= n; i++) us.push(uA + ((uB - uA) * i) / n);
      for (const [u0, u1] of gaps) for (const u of [u0, u1]) if (u > uA && u < uB) us.push(u);
      us.sort((a, b) => a - b);
      const inGap = (u) => gaps.some(([u0, u1]) => u > u0 + 1e-3 && u < u1 - 1e-3);
      const pts = [];
      for (const u of us) if (!inGap(u) && (!pts.length || u - pts[pts.length - 1].u > 0.3)) pts.push({ u, x: ax + (bx - ax) * u / len + ix, z: az + (bz - az) * u / len + iz });
      for (const p of pts) if (!(j & 1 && p.u === uA)) posts.push({ x: p.x, y: top + 0.04, z: p.z, ry: 0 });
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1]; if (inGap((a.u + b.u) / 2)) continue;
        B2.add(cyl(0.045, 0.045, Math.hypot(b.x - a.x, b.z - a.z), 8), teal, (a.x + b.x) / 2, top + 0.55, (a.z + b.z) / 2, Math.PI / 2, Math.atan2(b.x - a.x, b.z - a.z), 0);
        (B2._rails ||= []).push([a, b]);
      }
    };
    // the arm (the harbour's frame): its north face from the quay to its end, the end, its south face from the leg back
    const armPosts = [], legPosts = [];
    wallRun(B, QX, pz - pw / 2, ax1, pz - pw / 2, deck + 0.05, [], armPosts, 2);
    wallRun(B, ax1, pz - pw / 2, ax1, pz + pw / 2, deck + 0.05, [], armPosts, 1);
    wallRun(B, E.x + pw / 2, pz + pw / 2, QX, pz + pw / 2, deck + 0.05, [[-1, 99]], armPosts, 0, 0, 0, CIT2212.mole ? 's' : '');   // (the L's inner faces have no rail, as LBA2's: the barge and the boat lie there)
    B.add(bbox(QX - ax1 + 0.1, 0.3, pw - 0.1, 0.02, deckT), pave, (QX + 0.5 + ax1) / 2, deck - 0.15, pz);   // (AUDIT-FIX: its west end 0.2 m in from the end wall's face, under the coping: it stood in that face)
    physics.add({ type: 'box', x: (QX + 0.3 + ax1) / 2, z: pz, hw: (QX + 0.3 - ax1) / 2, hd: pw / 2, rot: 0, top: deck, seeThrough: true });
    // the leg (the turned frame pc: its design x runs south, its -z side is west), from the arm's south face to the tip:
    // its west face (the ferry's side: a gap at her gangway), the tip (a gap at the ladder), the east face (inner: no rail)
    const lx0 = E.x - pw / 2, gwx = QX - plen + 4.6 + 2.0;
    wallRun(BL, lx0, pz - pw / 2, x1, pz - pw / 2, deck + 0.05, [[-1, lx0 - gwx + 0.95]], legPosts, 2);   // (open from the elbow to past the gangway: the opening's resident walks to 0.3 m from the edge there)
    wallRun(BL, x1, pz - pw / 2, x1, pz + pw / 2, deck + 0.05, [[0.45, pw - 0.45]], legPosts, 3);
    wallRun(BL, x1, pz + pw / 2, lx0, pz + pw / 2, deck + 0.05, [[-1, 99]], legPosts, 1, 0, 0, CIT2212.mole ? 'e' : '');
    const lm = CIT2212.mole ? 0.09 : 0;   // (FINISHCIT-2212: its paving on to the arm's, 5 cm further, and over the two bevels)
    BL.add(bbox(lx0 - x1 - 0.2 + lm, 0.3, pw - 0.1, 0.02, deckT), pave, (lx0 + x1 + 0.2 + lm) / 2, deck - 0.15, pz);   // (AUDIT-FIX: its tip 0.2 m in from the tip wall's face)
    Wl.physics.add({ type: 'box', x: (lx0 + x1) / 2, z: pz, hw: (lx0 - x1) / 2, hd: pw / 2, rot: 0, top: deck, seeThrough: true });
    const bollard = bollardGeo();
    instances(pc, bollard, post, legPosts);
    for (const p of armPosts) physics.add({ type: 'box', x: p.x, z: p.z, hw: 0.3, hd: 0.3, rot: 0, top: deck + 1.1, seeThrough: true });
    for (const p of legPosts) Wl.physics.add({ type: 'box', x: p.x, z: p.z, hw: 0.3, hd: 0.3, rot: 0, top: deck + 1.1, seeThrough: true });
    for (const [a, b] of B._rails || []) physics.add({ type: 'box', x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, hw: 0.12, hd: Math.hypot(b.x - a.x, b.z - a.z) / 2, rot: Math.atan2(b.x - a.x, b.z - a.z), top: deck + 1.05, seeThrough: true, noStand: true, harbourRail: true });
    B._rails = [];
    for (const [a, b] of BL._rails || []) Wl.physics.add({ type: 'box', x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, hw: 0.12, hd: Math.hypot(b.x - a.x, b.z - a.z) / 2, rot: Math.atan2(b.x - a.x, b.z - a.z), top: deck + 1.05, seeThrough: true, noStand: true, harbourRail: true });
    // mooring posts at the tip, a ladder down to the water (as the plank pier's end had)
    const wood = tm('wood', { color: '#8a6a4a' });
    for (const s of [-1, 1]) {
      const mx = x1 + 0.6, mz = pz + s * (pw / 2 - 0.3);
      BL.add(cyl(0.12, 0.14, 0.75, 9, TILE.wood), wood, mx, deck + 0.37, mz);
      BL.add(new THREE.TorusGeometry(0.15, 0.04, 6, 14), pm('#c8b07a', 0.95), mx, deck + 0.42, mz, Math.PI / 2, 0, 0);
      Wl.physics.add({ type: 'cyl', x: mx, z: mz, r: 0.18, top: deck + 0.75, seeThrough: true, noStand: true });
    }
    for (const yy of [0.2, 0.6, 1.0, 1.4]) BL.add(bbox(0.06, 0.06, 0.6, 0.01, 1), pm('#5a5a5a', 0.5, { metalness: 0.5 }), x1 - 0.22, yy - 0.2, pz);
    for (const s of [-1, 1]) BL.add(bbox(0.06, 2.0, 0.06, 0.01, 1), pm('#5a5a5a', 0.5, { metalness: 0.5 }), x1 - 0.22, 0.6, pz + s * 0.3);
    // the platform's straight sea walls (HARBOUR_PLAT; in this frame: world − d): the quay's south and east faces, the
    // yard's south face (LBA2's own posts and rails stand along it: citadel-layout.js PROPS), the trading house ground's
    // west and south faces, railed
    {
      const P = HARBOUR_PLAT, qx1 = QX + 13, z1 = Z1, platPosts = [];
      // HARBOUR-BRINK: each run's walkable top (the wall's top, 1 m in from the face; at the coping's height, 2 cm over
      // the paving), 0.1 m out past the face and its ends, as the quay's west face has: the terrain grid can't step at
      // the face (world.js keeps the last grid row inside level and sinks the first one out, so the bank between them
      // meets the sea 0.1 m past the face), so this holds the paving's level out to the face
      // (FEET-66B: the coping's top, 0.62 m, then the wall's own top behind it, 0.18 m lower, to 1 m in: one box at the
      //  coping's height held him 20 cm over the wall top where the land behind lies lower than the coping (the quay's
      //  south face); where the paving is at the coping's level the ground there is higher than the wall top and wins. The
      //  two overlap 0.1 m: physics reads a box 5 cm in from its edges, and a seam would read the land under them)
      const lip = (ax, az, bx, bz, top) => {
        const len = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az);
        // HARBOUR-304 (a tester, 2.12: "an invisible wall in the harbour: moving forward I'm stuck; a jump gets me over"):
        // where the land behind the wall top lies higher than it (the trading house's south face: land 1.78-1.80, the
        // wall top 1.64), he stepped down into that 0.38 m trough and not out: the land's edge, 0.16 m up from a brick, read
        // as a cliff. There the wall top is a floor at the land's lowest level along the run (never over the coping).
        // `?harbour304=old`: 0.18 m under the coping everywhere, as before
        if (!HARBOUR304_OLD) {
          // (in pieces of about a metre, each at its own land; neighbours at the same height are one box, and the boxes
          //  overlap 0.15 m: physics reads a box 5 cm in from its edges, so a joint of 0.1 m read the land under it)
          const n = Math.max(1, Math.round(len / 1.0)), o = 0.76, hw = 0.24, cx = Math.cos(ry), sz = Math.sin(ry), ys = [];
          for (let k = 0; k < n; k++) {
            const a = (k / n) * len, b = ((k + 1) / n) * len, m = (a + b) / 2;
            let land = Infinity;
            for (const u of [a + 0.1, m, b - 0.1]) { const f = u / len; land = Math.min(land, H(ax + (bx - ax) * f + cx * 1.2, az + (bz - az) * f - sz * 1.2)); }   // (H: this frame's heights, siteW)
            ys.push(+(land > top - 0.13 && land < top + 0.3 ? Math.min(top, land) : top - 0.18).toFixed(3));
          }
          for (let k = 0; k < n;) {
            let k2 = k; while (k2 + 1 < n && ys[k2 + 1] === ys[k]) k2++;
            const a = (k / n) * len, b = ((k2 + 1) / n) * len, e0 = k === 0 ? 0.1 : 0.15, e1 = k2 === n - 1 ? 0.1 : 0.15, mid = ((a - e0) + (b + e1)) / 2 - len / 2;
            const px = (ax + bx) / 2 + cx * o + ((bx - ax) / len) * mid, pz = (az + bz) / 2 - sz * o + ((bz - az) / len) * mid;
            physics.add({ type: 'box', x: px, z: pz, hw, hd: (b - a + e0 + e1) / 2, rot: ry, top: ys[k], seeThrough: true });
            k = k2 + 1;
          }
          return;
        }
        for (const [u0, u1, y] of [[0.52, 1.0, top - 0.18]]) { const o = (u0 + u1) / 2;   // (the coping's: wallRun)
          physics.add({ type: 'box', x: (ax + bx) / 2 + Math.cos(ry) * o, z: (az + bz) / 2 - Math.sin(ry) * o, hw: (u1 - u0) / 2, hd: len / 2 + 0.1, rot: ry, top: y, seeThrough: true }); }
      };
      // WALL-306 (found 2.12: the platform's south face, z 44, a solid black band from the coping to the water): the
      // terrain grid's last row inside that face lies only 0.14 m in (rows at z −114 + k × 260/280: 43.857, 44.786), so
      // world.js HARBOUR-BRINK's bank from it (the paving's 2.3 m) to the sunk first row out (−8.0 m) is near vertical and
      // stands 0.05-0.11 m out in front of the wall's battered face (0.18 m back at its top) from the water to the coping:
      // the camera saw that bank, not the wall. That face's wall face and coping reach 0.15 m further out (0.115 m needed,
      // as measured; tools/harbour306-probe.js), over the bank, their land sides as they were; its colliders, the lip and
      // FENCE-305 stay on the line. Its wall runs on 0.25 m into the east face's (the face out alone left a dark slit at
      // that inner corner); at the west inner
      // corner, against the quay's east face, the grid's cell lays a triangle of the quay's ground (1.8 m) across the
      // corner, 0.3-0.45 m out past both faces: a corner piece of the same masonry fills it (below). The other faces'
      // last rows lie 0.44-0.86 m in: their banks pass behind the face but for a thin rock line at the water (not
      // changed). `?wall306=old`: as before
      const vo306 = WALL306_OLD ? 0 : 0.15, ve306 = WALL306_OLD ? 0 : 0.25;
      for (const [ax, az, bx, bz, top, gaps, j, vo = 0, ve = 0] of [
        [QX + QUAY_R, z1, qx1, z1, QH, [[-1, 99]], 0],
        [qx1, z1, qx1, P.zS - d.z, QH, [[-1, 99]], 1],
        [qx1, P.zS - d.z, P.x1 - d.x, P.zS - d.z, P.h, [[-1, 99]], 0, vo306, ve306],
        [P.x1 - d.x, P.zS - d.z, P.x1 - d.x, P.zSE - d.z, P.h, [], 2],
        [P.x1 - d.x, P.zSE - d.z, P.x2 - d.x, P.zSE - d.z, P.h, [], 1],
      ]) { wallRun(B, ax, az, bx, bz, top, gaps, platPosts, j, vo, ve); lip(ax, az, bx, bz, top); }
      // (WALL-306: the west corner's piece, drawn only: a vertical prism from the walls' foot to 1 cm under the quay's
      //  coping top, its face across the corner 0.55 m out along both faces (x + z = −62.45 in the world: the ground's
      //  triangle reaches −62.57 at the water, −62.79 at its top), its other sides inside the two walls and under the
      //  quay's coping, never in the open ground behind them (u east, w south of the corner))
      if (!WALL306_OLD) {
        const cs = new THREE.Shape(), Y0 = -3.6, YT = QH + 0.01;   // (the quay's coping: QH − 0.2 to QH + 0.02)
        [[-0.3, 0.85], [0.85, -0.3], [0.02, -0.3], [0.02, 0.02], [-0.3, 0.02]].forEach(([u, w], i) => (i ? cs.lineTo(u, -w) : cs.moveTo(u, -w)));
        const cg = new THREE.ExtrudeGeometry(cs, { depth: YT - Y0, bevelEnabled: false }).rotateX(-Math.PI / 2);   // (shape (u, −w), its depth up: (u, y, w))
        B.add(boxUV(cg, WALL_TILE), rub, qx1, Y0, P.zS - d.z);
      }
      // FENCE-305 (the user, 2.12, after HARBOUR-304: "a small, thin fence that goes on round this whole area"): the
      // platform's three unrailed faces (the trading house's front, the quay's east face, the platform's south face) get
      // a low thin fence on the coping, 0.3 m in from the face: posts every ~1.5 m, two rails, the harbour rails' teal;
      // it blocks as it looks (a thin box, see-through for the camera, never stood on; not a harbourRail, so no lip guard
      // is laid behind it). `?fence305=old`: the open coping, as before
      if (!FENCE305_OLD) {
        const fm = pm('#2a9a8a', 0.45, { metalness: 0.5 }), FH = 0.78, U = 0.3;
        for (const [ax, az, bx, bz, top] of [[QX + QUAY_R, z1, qx1, z1, QH], [qx1, z1, qx1, P.zS - d.z, QH], [qx1, P.zS - d.z, P.x1 - d.x, P.zS - d.z, P.h]]) {
          const len = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az), ix = Math.cos(ry) * U, iz = -Math.sin(ry) * U, y0 = top + 0.02;
          const pt = (u) => ({ x: ax + (bx - ax) * u / len + ix, z: az + (bz - az) * u / len + iz });
          // RAIL-613 (the user, 7.12, a picture on the platform's south quay: "a double fence, unclear"): there the
          //  original's two bollard runs (citadel-layout.js PROPS.bollards, two posts and a teal rail at z 43.0) stand
          //  0.7 m from this fence: two rails side by side, the thin one through the posts. The fence leaves out what a
          //  bollard run along its line already closes (its posts' width, 0.35 m, past each end); `?rail613=old` as before
          const cuts = [];
          if (RAIL613) for (const [wx, wz, f] of PROPS.bollards) {
            const x = wx - d.x, z = wz - d.z;   // (the layout's world point in this frame: world − d)
            const rr = f * Math.PI / 2, ux = (bx - ax) / len, uz = (bz - az) / len;
            if (Math.abs(Math.abs(Math.cos(rr) * ux - Math.sin(rr) * uz) - 1) > 0.02) continue;   // (not along this face)
            const u = (x - ax) * ux + (z - az) * uz, off = Math.abs((x - ax) * uz - (z - az) * ux);
            if (off < 1.2 && u > -2.6 && u < len + 2.6) cuts.push([u - 2.2 - 0.35, u + 2.2 + 0.35]);
          }
          cuts.sort((p, q) => p[0] - q[0]);
          const pieces = []; let u0 = 0.15;
          for (const [c0, c1] of cuts) { if (c0 - u0 >= 0.6) pieces.push([u0, Math.min(c0, len - 0.15)]); u0 = Math.max(u0, c1); }
          if (len - 0.15 - u0 >= 0.6) pieces.push([u0, len - 0.15]);
          for (const [pa, pb] of pieces) {
            const pl = pb - pa, n = Math.max(1, Math.round(pl / 1.5));
            for (let i = 0; i <= n; i++) { const p0 = pt(pa + (pl * i) / n); B.add(cyl(0.032, 0.036, FH, 6), fm, p0.x, y0 + FH / 2, p0.z); }
            const a0 = pt(pa), b0 = pt(pb), L = Math.hypot(b0.x - a0.x, b0.z - a0.z);
            for (const yy of [0.38, FH - 0.04]) B.add(cyl(0.022, 0.022, L, 6), fm, (a0.x + b0.x) / 2, y0 + yy, (a0.z + b0.z) / 2, Math.PI / 2, ry, 0);
            physics.add({ type: 'box', x: (a0.x + b0.x) / 2, z: (a0.z + b0.z) / 2, hw: 0.06, hd: L / 2, rot: ry, top: y0 + FH, seeThrough: true, noStand: true, fence305: true });
          }
        }
      }
      instances(g, bollard, post, [...armPosts, ...platPosts]);   // (the arm's and the platform's posts: one draw)
      for (const p of platPosts) physics.add({ type: 'box', x: p.x, z: p.z, hw: 0.3, hd: 0.3, rot: 0, top: P.h + 1.1, seeThrough: true });
      for (const [a, b] of B._rails || []) physics.add({ type: 'box', x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, hw: 0.12, hd: Math.hypot(b.x - a.x, b.z - a.z) / 2, rot: Math.atan2(b.x - a.x, b.z - a.z), top: P.h + 1.05, seeThrough: true, noStand: true, harbourRail: true });
    }
    W.pierEnd = { x: x1 + 1.8, z: pz, y: deck };
    W.pierStart = { x: QX + 2.0, z: pz };
    W.pierElbow = { x: E.x, z: pz };
  }

  // --- Doran's harbour shed: rubble walls, plank roof, a door that stays shut
  {
    // (AUDIT-FIX A-7: 0.45 m north of where it stood: CITADEL-ORIG-2's straight cut before the quay's south face drops the
    //  ground from 0.6 m behind its back wall, and its back stood 0.21 m over that slope)
    const sx = -67.2, sz = 3.95, ry = Math.PI;
    // (WORLD-FIX: h 2.65, was 2.5: the door's surround ran into the eave beam)
    const shed = buildHouse({ w: 4.8, d: 3.6, h: 2.65, pitch: 0.5, overhang: 0.3, wall: BUSY1812 ? B18.shedWall : 'rubbleHouse', tint: BUSY1812 ? (ST1412 ? TONE1412.wall : '#e6eaf2') : '#e8e4e8', roof: 'planks', door: { x: 1.1, arch: false }, doorColor: '#7a5a3a', shutters: '#2a8a7a', chimney: false, seed: 41,
      windows: [{ side: 'front', x: -1.0, y: 1.2, w: 0.7, h: 0.75 }, { side: 'right', x: 0, y: 1.25, w: 0.6, h: 0.6 }] });
    const y = H(sx, sz);
    shed.group.position.set(sx, y - 0.05, sz); shed.group.rotation.y = ry;
    g.add(shed.group);
    fitAdd({ region: 'citadel', name: "Doran's harbour shed", x: sx + d.x, z: sz + d.z, ry, oy: y - 0.05, ...shed.fit });
    for (const c of shed.colliders) physics.add({ type: 'box', x: sx, z: sz, hw: c.hw, hd: c.hd, rot: ry, top: y + 4 });
    for (const c of shed.steps) physics.add({ type: 'box', x: sx + Math.cos(ry) * c.x + Math.sin(ry) * c.z, z: sz - Math.sin(ry) * c.x + Math.cos(ry) * c.z, hw: c.hw, hd: c.hd, rot: ry, top: y - 0.05 + c.top, seeThrough: true });   // (FEET-66B: its door step)
    W.harbourShed = { x: sx, z: sz, door: { x: sx - 1.1, z: sz - 3.6 / 2 - 0.75 } };
    // fishing tools against the wall: oars, a net on a rack, lobster pots
    const at = frame(sx, sz, ry);
    const [ox, oz] = at(-2.0, 2.4);
    const rack = new THREE.Group(); rack.position.set(ox, H(ox, oz), oz); rack.rotation.y = ry; g.add(rack);
    const wood = tm('wood', { color: '#a07a50' });
    for (const s of [-1, 1]) mesh(rack, bbox(0.1, 1.9, 0.1, 0.02, 1), wood, s * 1.0, 0.95, 0);
    mesh(rack, cyl(0.04, 0.04, 2.3, 8).rotateZ(Math.PI / 2), wood, 0, 1.85, 0);
    mesh(rack, netGeo(2.0, 1.6), netMat(), 0, 1.83, 0.02, 0, { cast: false });
    physics.add({ type: 'box', x: ox, z: oz, hw: 1.1, hd: 0.25, rot: ry, top: H(ox, oz) + 1.9, seeThrough: true });
  }

  // --- the harbour master's shed at the pier's foot (I-3: planks, a framed door, windows, a roof with an overhang, a
  // barrel and crates; src/game/harbourshed.js. It was a box and a slab drawn by the prologue after the area's batches
  // were made: built here, with the quay, it is merged with it below. Same footprint and collider as that box: 2.6 m
  // east-west by 2.0 north-south, the door facing east, to the quay's open side)
  {
    const sx = W.pierStart.x, sz = W.pierStart.z + 4.4, sry = Math.PI / 2, y = H(sx, sz);
    const shed = buildHarbourShed(g, sry);
    shed.group.position.set(sx, y, sz);
    physics.add({ type: 'box', x: sx, z: sz, hw: 1.3, hd: 1, rot: 0, top: y + 3 });
    // the barrel and the crates against the front: solid, low enough to see over
    const at = frame(sx, sz, sry);
    { const [bx, bz] = at(shed.barrel.x, shed.barrel.z); physics.add({ type: 'cyl', x: bx, z: bz, r: shed.barrel.r, top: y + 0.8, seeThrough: true }); }
    for (const c of shed.crates) if (!c.y) { const [cx, cz] = at(c.x, c.z); physics.add({ type: 'box', x: cx, z: cz, hw: c.s / 2, hd: c.s / 2, rot: 0, top: y + (c.s > 0.6 ? 1.12 : c.s), seeThrough: true }); }
  }

  // --- Doran's fishing boat and the project ferry
  {
    // (CITADEL-ORIG-2: in the leg's turned frame, beyond the barge in the water between the leg and the quay, her bow
    //  to the north, moored to a bitt on the leg's east edge)
    const boat = fishingBoat();
    boat.position.set(-89.8, 0.28, -0.4);
    boat.rotation.y = 0.04;
    pc.add(boat);
    const boatX = boat.position.x;
    W.boatSurge = 0; // (the opening pulls the boat against its mooring line)
    // (it rides 0.28 m higher than its hull's waterline: the sea's calm swell reaches ~0.2 m, and with the floor
    // boards at the waterline the water showed inside the boat as if it had sunk)
    const RIDE = 0.28;
    W.updaters.push((dt, tt) => { boat.position.x = boatX + W.boatSurge; boat.position.y = RIDE + Math.sin(tt * 1.3) * 0.06 * (0.6 + W.storm); boat.rotation.z = Math.sin(tt * 1.1) * 0.025 * (0.5 + W.storm * 2); });
    Wl.physics.add({ type: 'box', x: boat.position.x, z: boat.position.z, hw: 2.8, hd: 1.05, rot: 0, top: 1.2, noStand: true });
    W.fishingBoat = boat;

    const ferry = buildFerry(Wl, pc, QX - plen + 4.6, pz - pw / 2 - 2.6);   // (her berth along the leg's west face)
    W.ferry = ferry;
  }

  // --- the quay: lamps, bench, tulip beds, barrels, crates, nets, cleats, sign
  lamp(W, g, -70.5, -9.6, true);
  lamp(W, g, -70.5, 1.8);
  lamp(W, g, -63.2, -11.2);
  { const tacc = { list: [], cups: [], parent: g }; tulipBed(W, g, -64.8, -9.0, 4.2, 1.4, 0, r, tacc); tulipBed(W, g, -63.6, 1.2, 1.4, 3.4, 0, r, tacc); tulipFlush(tacc); }
  bench(W, g, -65.0, -6.6, Math.PI, r);   // (BENCHES-1: 0.4 m back from the tulip bed before it: 1.2 m clear for the sitter's feet)
  barrels(W, g, [[-73.1, 5.6], [-72.3, 6.1], [-73.2, 4.7], [-70.3, 6.2, true, QH]], r, (x, z) => cut203('harbourBarrels', x, z));   // (CLUTTER-203: two of the four with the switch)   // (PLACE-2: the lying one 0.5 m off the harbour master's shed: its end was 21 cm in the wall. HARBOUR-BRINK: it lies on the south face's top, at the quay's level, QH: the terrain under it is the bank inside the face)
  W.givers.push({ id: 'quay-barrels', x: -72.6 + d.x, z: 5.4 + d.z, r: 1.8, top: 1.1, kinds: ['money', 'life'], n: 2 });
  crateStack(W, g, [[-71.6, -11.6, 2], [-70.5, -12.0, 1], [-72.6, -10.6, 1, 0.8]], r, (x, z) => cut203('harbourCrates', x, z));   // (CLUTTER-203: one stack of the three with the switch)
  netHeap(W, g, -73.0, 2.2, r);
  // iron mooring bitts at the quay edge
  for (const z of [-11.0, 3.6]) {
    const x = QX + 1.0, y = QH;
    for (const s of [-0.22, 0.22]) B.add(lathe([[0, 0], [0.13, 0], [0.11, 0.08], [0.09, 0.32], [0.14, 0.38], [0.14, 0.44], [0, 0.46]], 12), pm('#2e3238', 0.45, { metalness: 0.6 }), x, y, z + s);
    B.add(bbox(0.42, 0.06, 0.82, 0.02, 1), pm('#2e3238', 0.45, { metalness: 0.6 }), x, y + 0.03, z);
    physics.add({ type: 'box', x, z, hw: 0.2, hd: 0.4, rot: 0, top: y + 0.46, seeThrough: true, noStand: true, block: true });
  }
  // Esmer cargo stack waiting for the ferry (toggled by the story)
  {
    const cargoCols = [];
    // (STUCK-285: the three stood askew 0.3-0.4 m apart round a pocket narrower than him, held him at its mouth (-116.96,
    //  38.76): square now, side by side 8 cm apart (more than the draw's own turn swings a corner), the stack in the middle. ?stuck285=old: as before)
    const CARGO = STUCK285_OLD ? [[-71.4, -7.6, 2, 0.9], [-72.4, -8.4, 1, 0.9], [-70.4, -8.3, 1, 0.8]] : [[-71.4, -7.6, 2, 0.9, null, 0], [-72.38, -7.75, 1, 0.9, null, 0], [-70.47, -7.9, 1, 0.8, null, 0]];
    PIECES--; const cargo = techCrates(W, g, CARGO, r, cargoCols); PIECES++;   // (keep: instanced, as before)
    W.harbour = { cargo, setCargo(on) { cargo.visible = on; cargoCols.forEach((c) => (c.enabled = on)); } };
    cargo.userData.keep = true;
  }
  B.build(); BL.build();
  cargoLift(Wl, pc, r);
  mooringLine(W, pc, CP2 ? -87.25 : -87.6, -2.55);
  // everything else on the quay is static: one mesh per material (≈335 → ≈60 draw calls with shadows)
  // (the boat and the ferry bob as a whole, so each is merged within its own group)
  W.fishingBoat.userData.keep = true; W.ferry.group.userData.keep = true;
  // (PERF-2: plain and simply textured materials folded by colour, per 64 m cell — see merge.js recolor/retex; none of
  // the quay's static materials changes at runtime, the animated and toggled parts above are `keep`)
  PIECES--;
  // (HEADING-LOAD: the boat and the ferry bob, so each is drawn on its own, as a whole — now with its pieces folded by
  //  texture as the quay's are (recolor/retex: colour, roughness and metalness into the vertices; the glowing and
  //  see-through materials, whose look is animated, stay as they are): 3 draws fewer on the street facing the quay)
  mergeStatic(g, { recolor: true, retex: true, cell: 64 }); mergeStatic(W.fishingBoat, { recolor: true, retex: true }); mergeStatic(W.ferry.group, { recolor: true, retex: true });
  // to world coordinates: what the story and the tests read (the ferry's group stays in the harbour's frame)
  movePt(d, W.pierStart, W.harbourShed, W.harbourShed.door, W.pierElbow);
  movePtL(W.pierEnd, W.ferry, W.ferry.gangway);   // (CITADEL-ORIG-2: the leg's turned frame)
  W.ferry.heading = PIER_L.a;   // (her heading at the berth: north; the arrival turns her group in the leg's frame)
  const L = W.cargoLift; g.updateMatrixWorld(true); L.cratePierW = pc.localToWorld(L.cratePier.clone());
  if (!STUCK288_OLD) lipGuards(W0, W0.physics);
}

// STUCK-288: every railed sea wall of the harbour (the pier's arm and leg, the quay's face and corners, the platform's
// faces) keeps the coping's lip outside its rail: 0.4-0.5 m of floor between the rail and the sea, the posts standing
// across it 0.15 m from the face. Walked off a post's top, or jumped over the rail (1.05 m over the deck, under the
// Athletic jump's 1.19 m), he came down on it: the rail on one side, the sea on the other, a post at each end. A push
// off a post ends over the sea and is refused, so he could not walk along it past one, and the last net counts the sea
// a step away as his way off (actors.js boxedIn): out only by an Athletic jump back over the rail, or into the sea.
// Now each rail with that lip (floor 0.4 m out, none at its level 0.8 and 1.0 m out, the sea bed under it) has an
// unseen guard over it, from the rail's inner face to 0.3 m past the wall's face (short of the ferry's side), from 0.3
// to 4.2 m over the deck (over a jump off the pier's crates and the hop-pack's 2.4 m; nothing at the wall's foot, 1.4 m
// or more below, is in it), never stood on, along the rail and over the posts at its ends (not past an end that meets a
// rail without a guard). Its one way out is landward
// (physics.js pushX), so a hero found inside it goes back over the rail. The posts' tops go with it: he cannot stand on
// them any more. A rail with land beyond it (the quay's corner ends by the shore) keeps its lip. A save's spot inside a
// guard loads on the deck (W.lipSpot, main.js applySave: read from the top, a spot at the coping's very edge is the sea
// bed at the wall's foot). ?stuck288=old: open, as before
const RAIL613 = typeof location === 'undefined' || !/[?&]rail613=old\b/.test(location.search);   // (RAIL-613: FENCE-305 leaves out what a bollard run closes)
const FENCE305_OLD = typeof location !== 'undefined' && /[?&]fence305=old\b/.test(location.search);
const WALL306_OLD = typeof location !== 'undefined' && /[?&]wall306=old\b/.test(location.search);
const HARBOUR304_OLD = typeof location !== 'undefined' && /[?&]harbour304=old\b/.test(location.search);
function lipGuards(W, P) {
  const rails = P.colliders.filter((q) => q.harbourRail), guarded = [];
  for (const c of rails) {
    const y0 = c.top - 1.05, ux = c.cos, uz = -c.sin;   // (the rail's floor; its local x, across it)
    const at = (s, u) => P.groundInfo(c.x + ux * s * u, c.z + uz * s * u, y0 + 0.6);
    const floor = (s, u) => { const gi = at(s, u); return gi.brick && Math.abs(gi.h - y0) < 0.15; };
    const drop = (s, u) => at(s, u).h < y0 - 0.6;   // (past the lip: no floor at its level; the ferry at her berth lies 0.65 m off the leg's face, 1.1 m from the rail)
    const sea = (s, u) => P.terrain.heightAt(c.x + ux * s * u, c.z + uz * s * u) < WATER_FLOOR;   // (the sea bed, not the shore: the deck stands over the sea too)
    const out = [1, -1].filter((s) => floor(s, 0.4) && drop(s, 0.8) && drop(s, 1.0) && sea(s, 1.0));
    if (out.length === 1) guarded.push([c, out[0], y0]);
  }
  // (an end meeting a rail without a guard, by the quay's corners: no further than the rail's end, so the guard does
  //  not stand over the bank beside the corner, where he walks down to the beach)
  const end = (c, t) => [c.x + c.sin * c.hd * t, c.z + c.cos * c.hd * t];
  const open = (c, t) => { const [x, z] = end(c, t); return rails.some((q) => q !== c && !guarded.some((g) => g[0] === q) && [1, -1].some((u) => { const [qx, qz] = end(q, u); return Math.hypot(qx - x, qz - z) < 0.6; })); };
  for (const [c, s, y0] of guarded) {
    const ux = c.cos, uz = -c.sin, ea = open(c, 1) ? 0 : 0.35, eb = open(c, -1) ? 0 : 0.35, k = (ea - eb) / 2;
    const x0 = -0.12, x1 = 0.75, m = (x0 + x1) / 2;   // (across, seaward: the rail's inner face to 0.3 m past the wall's face)
    P.add({ type: 'box', x: c.x + ux * s * m + c.sin * k, z: c.z + uz * s * m + c.cos * k, hw: (x1 - x0) / 2, hd: c.hd + (ea + eb) / 2, rot: c.rot, top: y0 + 4.2, bottom: y0 + 0.3, noStand: true, seeThrough: true, noBall: true, camSkip: true, noCamOcc: true, pushX: -s, lipGuard: true });
  }
  W.lipSpot = (at) => {
    if (!at) return at;
    let x = at.x, z = at.z;
    for (let i = 0; i < 2; i++) {
      const c = P.near(x, z).find((q) => q.lipGuard && P._inside(q, x, z, 0));
      if (!c) break;
      const q = P._push(c, x, z, 0.45); x += q.x; z += q.z;
    }
    return x === at.x && z === at.z ? at : { ...at, x, z };
  };
}

// ------------------------------------------------------------------ the Joint Project's cargo lift
// A slewing lift on the pier that unloads the project barge moored beside the fishing boat. pose(u) runs one unload
// cycle (0: hook up over the barge, crate aboard → 1: crate set down on the pier, hook raised); shake(k) is the faint
// vibration the opening shows (the hook and the lantern tremble, the puddle on the deck ripples).
// HARBOUR-ONE (the cacophony order, CLUTTER_AUDIT.md): the opening needs it (13–29 s), so it stays where it was, the
// same shapes and sizes; only its look changed. It was a teal column and arm with a brass housing, and the barge a teal
// hull with a brass rim: the project's modules beside Citadel's old harbour. Now it is a harbour derrick in the quay's
// own materials (a tarred timber mast and boom on the pier's iron, like the piles and the bitts), and the barge a plank
// lighter; the project shows only in its details: the emblem on the iron winch housing, on the barge's side and on
// the crates, and a brass lantern.
function cargoLift(W, parent, r) {
  // (HEADING-LOAD: the lift's own group is no longer `keep`: its column, base and bracket never move, so they join the
  //  quay's static shadow and draw batches; what moves stays `keep`, below)
  const g = new THREE.Group(); g.name = 'cargoLift'; parent.add(g);
  const deck = HARBOUR0.deck, mx = -85.0, mz = -2.75, ARM = 2.0;
  const timber = pm('#6e5238', 0.85), brassM = pm('#d8b060', 0.3, { metalness: 0.8 }), dark = pm('#2e3238', 0.45, { metalness: 0.6 });
  const housingM = pm('#4c5660', 0.55, { metalness: 0.4 });   // (the winch housing: painted iron, a slate grey)
  // the mast on a bolted iron base, three iron straps round it
  mesh(g, cyl(0.46, 0.52, 0.12, 16), dark, mx, deck + 0.06, mz);
  for (let i = 0; i < 6; i++) mesh(g, cyl(0.03, 0.03, 0.05, 6), dark, mx + Math.cos(i * 1.047) * 0.4, deck + 0.14, mz + Math.sin(i * 1.047) * 0.4);
  mesh(g, cyl(0.15, 0.2, 3.1, 12), timber, mx, deck + 1.66, mz);
  for (const y of [0.6, 1.6, 2.6]) mesh(g, cyl(0.17, 0.17, 0.05, 12), dark, mx, deck + y, mz);
  // a lantern on a bracket (it trembles with the vibration)
  mesh(g, bbox(0.5, 0.05, 0.05, 0.01), dark, mx - 0.25, deck + 2.3, mz, 0);
  const lantern = new THREE.Group(); lantern.position.set(mx - 0.46, deck + 2.27, mz); g.add(lantern);
  mesh(lantern, cyl(0.006, 0.006, 0.16, 4), dark, 0, -0.08, 0, 0, { cast: false });
  mesh(lantern, cyl(0.07, 0.09, 0.2, 6), brassM, 0, -0.26, 0);
  mesh(lantern, cyl(0.06, 0.06, 0.13, 6), pm('#fff1c8', 0.3, { emissive: '#ffd890', emissiveIntensity: 1.2 }), 0, -0.26, 0, 0, { cast: false });
  // (NO-AIR, the user 10.11: "the actions they do in the air": the worker's hand was "on the lift's control", and there
  //  was none.) The control: an iron box strapped to the mast's landward face, at a standing man's chest, with one lever
  //  in a slot across it: toward the sea (off), upright (hoist), toward the pier's end (swing over and lower). pose(u)
  //  puts the lever where the cycle is. (On that face the opening's two pier shots both see it, and the hand on it.)
  const CTRL = { a: Math.PI / 2, out: 0.24, y: deck + 0.9 };
  const ctrl = new THREE.Group(); ctrl.position.set(mx + Math.sin(CTRL.a) * CTRL.out, CTRL.y, mz + Math.cos(CTRL.a) * CTRL.out); ctrl.rotation.y = CTRL.a; g.add(ctrl);
  mesh(ctrl, bbox(0.26, 0.26, 0.18, 0.02, 1), housingM, 0, 0, 0.04);
  mesh(ctrl, bbox(0.3, 0.03, 0.22, 0.01, 1), dark, 0, 0.135, 0.04);
  mesh(ctrl, bbox(0.2, 0.012, 0.05, 0.004, 1), dark, 0, 0.152, 0.05);       // (the lever's slot plate)
  const lever = new THREE.Group(); lever.name = 'liftLever'; lever.position.set(0, 0.13, 0.05); ctrl.add(lever);
  mesh(lever, cyl(0.011, 0.013, 0.24, 6), dark, 0, 0.12, 0);
  mesh(lever, new THREE.SphereGeometry(0.03, 10, 8), brassM, 0, 0.255, 0);
  const knob = new THREE.Object3D(); knob.position.set(0, 0.255, 0); lever.add(knob);   // (where a hand holds it)
  const LEVER = [0.42, 0.0, -0.42];   // (rad from upright, about the box's own depth: off, hoist, swing and lower)
  // the slewing head: the winch housing with the emblem (the project's mark), the boom, the pulley
  const turret = new THREE.Group(); turret.position.set(mx, deck + 3.2, mz); g.add(turret);
  mesh(turret, bbox(0.62, 0.48, 0.7, 0.06, 1), housingM, 0, 0.12, -0.15);
  mesh(turret, bbox(0.66, 0.08, 0.74, 0.03, 1), dark, 0, 0.4, -0.15);
  for (const s2 of [-1, 1]) {
    const em = mesh(turret, new THREE.PlaneGeometry(0.34, 0.34), emblemMaterial(), s2 * 0.315, 0.12, -0.15, s2 * Math.PI / 2, { cast: false });
    em.renderOrder = 1;
  }
  mesh(turret, bbox(0.16, 0.14, ARM + 0.2, 0.03, 1), timber, 0, 0.32, ARM / 2 - 0.05);
  for (let i = 0; i < 4; i++) mesh(turret, bbox(0.02, 0.1, 0.02, 0.005, 1), dark, 0.085, 0.32, 0.2 + i * 0.5);
  mesh(turret, cyl(0.09, 0.09, 0.06, 12).rotateZ(Math.PI / 2), dark, 0, 0.26, ARM);
  // cable (scaled to length), hook block, hook
  const cable = mesh(turret, cyl(0.012, 0.012, 1, 4).translate(0, -0.5, 0), dark, 0, 0.2, ARM, 0, { cast: false });
  const hook = new THREE.Group(); turret.add(hook);
  mesh(hook, bbox(0.14, 0.18, 0.1, 0.03, 1), dark, 0, -0.09, 0);
  mesh(hook, new THREE.TorusGeometry(0.06, 0.014, 6, 12, Math.PI * 1.4), dark, 0, -0.24, 0, 0, { rz: Math.PI * 0.8 });
  // the barge: a flat plank lighter with a rubbing strake and fenders, one crate staying aboard, the emblem on its side
  const barge = new THREE.Group(); barge.position.set(-85.3, 0, -0.6); g.add(barge);
  // (VEHICLES-141: ORDER-141's citadelBarge in the old lighter's frame, along x, its deck at 0.39: tarred planks, a
  //  rubbing strake, rope fenders, mooring cleats; the emblem and the crate aboard stay the game's, at its spots.
  //  ?vehicles141=old: the box, the strake and the three fenders)
  const kb141 = geo613(KEY141, 'citadelBarge');
  if (kb141) mesh(barge, kb141, mat613(), 0, 0, 0);
  else {
    mesh(barge, bbox(2.4, 0.45, 1.7, 0.08, 1), tm('planks', { color: '#8a6c52' }), 0, 0.12, 0);   // (the crates' planks, tarred darker: one texture, folded with them)
    mesh(barge, bbox(2.46, 0.06, 1.76, 0.02, 1), timber, 0, 0.36, 0);
    for (const [x, z] of [[-1.0, -0.88], [0.0, -0.88], [1.0, -0.88]]) mesh(barge, cyl(0.09, 0.09, 0.32, 8), dark, x, 0.2, z);
  }
  const bem = mesh(barge, new THREE.PlaneGeometry(0.4, 0.4), emblemMaterial(), 0.6, 0.15, 0.861, 0, { cast: false }); bem.renderOrder = 1;
  const crateGeo = bbox(0.8, 0.8, 0.8, 0.04, 1), crateMat = tm('planks', { color: '#c89a68' });
  const mkCrate = (p2) => {
    const c = new THREE.Group(); p2.add(c);
    mesh(c, crateGeo, crateMat, 0, 0, 0);
    for (const s2 of [-1, 1]) for (const t2 of [-1, 1]) mesh(c, bbox(0.06, 0.82, 0.06, 0.01, 1), dark, s2 * 0.39, 0, t2 * 0.39);
    for (const s2 of [-1, 1]) { const e2 = mesh(c, new THREE.PlaneGeometry(0.3, 0.3), emblemMaterial(), 0, 0.05, s2 * 0.405, s2 > 0 ? 0 : Math.PI, { cast: false }); e2.renderOrder = 1; }
    return c;
  };
  const second = mkCrate(barge); second.position.set(-0.6, CP2 ? 0.8 : 0.76, 0.1); second.rotation.y = 0.15;
  const crate = mkCrate(g);
  // a puddle on the deck by the column, with two ripple rings
  const pud = new THREE.Group(); pud.position.set(-84.75, deck + 0.012, -4.2); g.add(pud);
  const pmat = new THREE.MeshStandardMaterial({ color: '#4a5a68', roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.78 });
  const pmesh = mesh(pud, new THREE.CircleGeometry(0.34, 20), pmat, 0, 0, 0, 0, { rx: -Math.PI / 2, cast: false }); pmesh.scale.set(1.5, 1, 1);
  const rings = [0, 1].map(() => { const m = mesh(pud, new THREE.RingGeometry(0.06, 0.075, 24), new THREE.MeshBasicMaterial({ color: '#dce8f0', transparent: true, opacity: 0, depthWrite: false }), 0, 0.003, 0, 0, { rx: -Math.PI / 2, cast: false }); return m; });
  W.physics.add({ type: 'cyl', x: mx, z: mz, r: 0.5, top: deck + 3.6, seeThrough: true });
  W.physics.add({ type: 'box', x: -85.3, z: -0.6, hw: 1.2, hd: 0.85, rot: 0, top: 0.4, noStand: true });

  // ---- one unload cycle
  const yaw1 = Math.atan2(1.81, -0.85);           // over the pier, clear of the cargo at the pier end
  const BARGE_C = 0.76 + 0.36, PIER_C = deck + 0.41; // crate centre heights aboard / on the deck
  const tipY = 3.2 + 0.2;                          // pulley height above the turret base (turret-local 0.2)
  const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const seg = (u, a, b) => sm((u - a) / (b - a));
  const cratePier = new THREE.Vector3(mx + Math.sin(yaw1) * ARM, PIER_C, mz + Math.cos(yaw1) * ARM);
  const L = {
    group: g, crate, barge, turret, hook, lantern, puddle: pud, mast: { x: mx, z: mz }, cratePier, yaw1, lever, knob,
    shakeK: 0, u: 1,
    pose(u, hold = false) {   // (hold: the lever stays where the cycle left it — the opening: nobody is at it at the end)
      this.u = u;
      // hook drop below the pulley (m): down to the crate, up with it, over, down to the deck, then up again
      const dCrate = (deck + tipY) - (BARGE_C + 0.4 + 0.27);
      const dHigh = 1.5, dPier = (deck + tipY) - (PIER_C + 0.4 + 0.27), dRest = 1.1;
      let drop, yaw = 0, carry = false;
      if (u < 0.16) drop = dRest + (dCrate - dRest) * seg(u, 0, 0.16);
      else if (u < 0.22) drop = dCrate;
      else if (u < 0.45) { drop = dCrate + (dHigh - dCrate) * seg(u, 0.22, 0.45); carry = true; }
      else if (u < 0.7) { drop = dHigh; yaw = yaw1 * seg(u, 0.45, 0.7); carry = true; }
      else if (u < 0.88) { drop = dHigh + (dPier - dHigh) * seg(u, 0.7, 0.88); yaw = yaw1; carry = true; }
      else { drop = dPier + (dRest - dPier) * seg(u, 0.92, 1.0); yaw = yaw1; }
      turret.rotation.y = yaw;
      // the control's lever: thrown to hoist as the crate leaves the barge, on to swing-and-lower as the boom turns, and
      // back to off when the hook is up again (the cycle's end)
      lever.rotation.z = LEVER[0] + (LEVER[1] - LEVER[0]) * seg(u, 0.22, 0.234) + (LEVER[2] - LEVER[1]) * seg(u, 0.44, 0.45) + (hold ? 0 : (LEVER[0] - LEVER[2]) * seg(u, 0.985, 1.0));
      cable.scale.y = drop;
      hook.position.set(0, 0.2 - drop, ARM);
      if (carry) {
        // hangs under the hook (a little swing from the turn)
        const p3 = crate.parent.worldToLocal(hook.getWorldPosition(new THREE.Vector3()));
        crate.position.set(p3.x, p3.y - 0.27 - 0.4, p3.z);
        crate.rotation.y = yaw + 0.1;
      } else if (u < 0.22) {
        barge.updateMatrixWorld(); const p3 = crate.parent.worldToLocal(new THREE.Vector3(0.3, 0.76, -0.15).applyMatrix4(barge.matrixWorld));
        crate.position.copy(p3); crate.rotation.y = 0;
      } else { crate.position.copy(cratePier); crate.rotation.y = yaw1 + 0.1; }
    },
    shake(k) { this.shakeK = k; },
  };
  void r;
  // PERF-CALLS: each rigid part's pieces in one mesh per material, in that part's own space (the column on its base,
  // the turret, the barge with the crate aboard, the hanging crate): 51 → 23 draws in each pass where the lift shows,
  // the same materials, the same triangles where they were. What moves on its own stays a group (the lantern, the
  // turret, the hook, the cable, the barge, the crate, the puddle's rings).
  for (const o of [lantern, turret, barge, crate, pud, hook, cable, lever]) o.userData.keep = true;
  mergeStatic(g); for (const o of [turret, barge, crate, lever]) mergeStatic(o, { recolor: true, retex: true });   // (HEADING-LOAD: folded by texture)
  L.pose(1);
  // STUCK-288: the crate it unloads had no collider: he walked through it where it stands on the pier. Now one follows it
  // wherever pose() or the story puts it (the opening's unload, Missing Deliveries' hoist and swing, hidden while the
  // shelters hold it: wave7.js), from its foot to its lid, so it stops him only where it is: hanging over his head it
  // does not, set down by him it pushes him off its spot (move()'s push, as any solid). Never stood on: on its top he
  // would ride the hook out over the sea. Synced only when it moved or was shown or hidden. ?stuck288=old: none
  if (!STUCK288_OLD) {
    const P = W.physics, col = P.add({ type: 'box', x: 0, z: 0, hw: 0.4, hd: 0.4, rot: 0, top: 0, bottom: 0, enabled: false, noStand: true, seeThrough: true, liftCrate: true });
    const v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), was = { x: NaN, y: NaN, z: NaN, r: NaN, on: null };
    const sync = () => {
      const p = crate.position, on = crate.visible;
      if (on === was.on && p.x === was.x && p.y === was.y && p.z === was.z && crate.rotation.y === was.r) return;
      was.on = on; was.x = p.x; was.y = p.y; was.z = p.z; was.r = crate.rotation.y;
      col.enabled = on;
      if (!on) return;
      crate.getWorldPosition(v); crate.getWorldQuaternion(q); e.setFromQuaternion(q, 'YXZ');
      col.x = v.x; col.z = v.z; col.rot = e.y; col.top = v.y + 0.4; col.bottom = v.y - 0.4;
      P.update(col);
    };
    sync(); W.updaters.push(sync); L.crateCol = col;
  }
  let ripT = 0;
  W.updaters.push((dt, tt) => {
    barge.position.y = Math.sin(tt * 1.1 + 0.7) * 0.03 * (0.6 + W.storm);
    const k = L.shakeK;
    lantern.rotation.z = Math.sin(tt * 1.3) * 0.02 + Math.sin(tt * 37) * 0.05 * k;
    lantern.rotation.x = Math.sin(tt * 29) * 0.03 * k;
    hook.rotation.z = Math.sin(tt * 41) * 0.04 * k;
    // ripples: two rings expanding from the middle while it trembles
    ripT += dt * (0.6 + k * 1.4);
    rings.forEach((m, i) => {
      const ph = (ripT * 0.8 + i * 0.5) % 1;
      m.scale.setScalar(1 + ph * 3.2);
      m.material.opacity = k * (1 - ph) * 0.55;
    });
    pmat.roughness = 0.04 + k * 0.12;
  });
  W.cargoLift = L;
}

// Doran's boat is moored to the pier by a bow line that sags and pulls tight as the boat moves
function mooringLine(W, parent, bx = -77.7, bz = -2.5) {
  const boat = W.fishingBoat, deck = HARBOUR0.deck;
  // (PROPS-138B: ORDER-138's double bitt, two posts on a base plate, the line made fast at its `rope` spot (0.18 m along
  //  it, 0.22 up): there, where the old single post stood; a low solid over its plate)
  const kb = geo613(K138.citadel, 'bitt');
  const bitt = new THREE.Vector3(bx, deck + (kb ? 0.22 : 0.28), bz);
  if (kb) {
    mesh(parent, kb, mat613(), bx - 0.18, deck, bz);
    parent.updateMatrixWorld(true);
    const w = parent.localToWorld(new THREE.Vector3(bx - 0.18, deck, bz)), w1 = parent.localToWorld(new THREE.Vector3(bx + 0.82, deck, bz));
    W.physics.add({ type: 'box', x: w.x, z: w.z, hw: 0.31, hd: 0.15, rot: Math.atan2(-(w1.z - w.z), w1.x - w.x), top: w.y + 0.34, noStand: true, seeThrough: true, p138: true });
  } else mesh(parent, cyl(0.07, 0.09, 0.3, 8), pm('#2e3238', 0.45, { metalness: 0.6 }), bitt.x, deck + 0.15, bitt.z);
  const ropeMat = pm('#d8c8a0', 0.9);
  let rope = null;
  const bowLocal = new THREE.Vector3(2.45, 0.86, -0.2), bow = new THREE.Vector3();
  boat.updateMatrixWorld(true);
  parent.updateMatrixWorld(true);
  const L0 = parent.worldToLocal(bow.copy(bowLocal).applyMatrix4(boat.matrixWorld)).distanceTo(bitt) + 0.35;
  const line = { taut: 0 };
  const pts = Array.from({ length: 14 }, () => new THREE.Vector3());
  let acc = 0;
  const bittW = parent.localToWorld(bitt.clone());
  W.updaters.push((dt) => {
    acc += dt;
    if (acc < 1 / 30 && rope) return;
    // (FRAME-1: a rope 4 cm thick is under a pixel from a camera beyond ~90 m: not reshaped then. This ran 30 times a second
    // anywhere on Citadel, each time with a new tube geometry: new GPU buffers, and garbage every frame)
    const c = W._cam?.position;
    if (rope && c && (c.x - bittW.x) ** 2 + (c.y - bittW.y) ** 2 + (c.z - bittW.z) ** 2 > 90 * 90) return;
    acc = 0;
    boat.updateMatrixWorld(true);
    parent.worldToLocal(bow.copy(bowLocal).applyMatrix4(boat.matrixWorld));
    const d = bow.distanceTo(bitt);
    const sag = Math.sqrt(Math.max(0, L0 * L0 - d * d)) * 0.42;
    line.taut = Math.max(0, 1 - sag / 0.3);
    for (let i = 0; i < pts.length; i++) {
      const u = i / (pts.length - 1);
      pts[i].copy(bow).lerp(bitt, u);
      pts[i].y -= Math.sin(u * Math.PI) * sag;
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.022, 5, false);
    if (!rope) { rope = mesh(parent, geo, ropeMat, 0, 0, 0); rope.userData.keep = true; rope.visible = !line.hidden; return; }
    // the same vertex count every time: the new shape goes into the rope's own buffers (no reallocation)
    const G = rope.geometry;
    for (const k of ['position', 'normal']) { G.attributes[k].array.set(geo.attributes[k].array); G.attributes[k].needsUpdate = true; }
    G.computeBoundingSphere();
    geo.dispose();
  });
  // (VEHICLES-2, P191: the line goes with the boat while Doran's boat is away in a film: story/vehicles2.js)
  line.setHidden = (on) => { line.hidden = !!on; if (rope) rope.visible = !on; };
  W.mooring = line;
}

// ------------------------------------------------------------------ hull
// A proper boat hull: stations along the length with a rounded U section,
// raised sheer at the bow, a transom at the stern, real plank thickness.
function hullGeometry({ L, B, D, sheer = 0.3, transom = 0.75, nu = 28, nv = 16, t = 0.07, paint }) {
  const hb = (u) => {
    if (u < 0.55) return (B / 2) * lerp(transom, 1, smoothstep(0, 0.45, u));
    const k = (u - 0.55) / 0.45;
    return (B / 2) * Math.pow(Math.max(0, Math.cos(k * Math.PI / 2)), 0.75);
  };
  const dep = (u) => D * (0.82 + 0.18 * Math.sin(Math.PI * Math.min(1, u * 1.1))) * (u > 0.85 ? lerp(1, 0.75, (u - 0.85) / 0.15) : 1);
  const top = (u) => sheer * Math.pow(Math.abs(2 * u - 1), 2) * (u > 0.5 ? 1.6 : 0.5);
  const P = [], N = [], C = [], UV = [], I = [];
  const col = new THREE.Color();
  const pushSurf = (inner) => {
    const base = P.length / 3;
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, w = Math.max(0.001, hb(u) - (inner ? t : 0)), d = Math.max(0.001, dep(u) - (inner ? t : 0)), y0 = top(u);
      for (let j = 0; j <= nv; j++) {
        const v = -1 + (2 * j) / nv, a = v * Math.PI / 2;
        const x = L * (u - 0.5), y = y0 - d * Math.pow(Math.cos(a), 0.85), z = w * Math.sin(a);
        P.push(x, y, z);
        UV.push(x / 2.2, (v * (w + d)) / 2.2);
        paint(col, y, u, v, inner); C.push(col.r, col.g, col.b);
      }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = base + i * (nv + 1) + j, b = a + nv + 1;
      if (inner) I.push(a, a + 1, b, b, a + 1, b + 1); else I.push(a, b, a + 1, b, b + 1, a + 1);
    }
    return base;
  };
  const o = pushSurf(false), n = pushSurf(true);
  // gunwale rims (top edges) joining outer and inner
  for (const j of [0, nv]) for (let i = 0; i < nu; i++) {
    const a = o + i * (nv + 1) + j, b = o + (i + 1) * (nv + 1) + j, c = n + i * (nv + 1) + j, d = n + (i + 1) * (nv + 1) + j;
    if (j === 0) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c);
  }
  // transom: fan over the stern section, outer and inner
  for (const [s, flip] of [[o, false], [n, true]]) {
    const cx = P[s * 3], cy = P[(s + nv / 2) * 3 + 1] * 0.3, cz = 0;
    const ci = P.length / 3; P.push(cx, top(0) * 0.6 + cy * 0, cz); UV.push(0, 0); paint(col, -0.1, 0, 0, flip); C.push(col.r, col.g, col.b);
    for (let j = 0; j < nv; j++) { const a = s + j, b = s + j + 1; if (flip) I.push(ci, a, b); else I.push(ci, b, a); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return { geo: g, hb, top, dep };
}

export function fishingBoat() {   // (exported for #68 stage 1: Port-Belooga's moored boats, principal68s1.js)
  const grp = new THREE.Group();
  const H0 = 0.62; // gunwale height above the water amidships
  const hull = cached('fishhull', () => hullGeometry({ L: 5.4, B: 2.0, D: 1.0, sheer: 0.32, transom: 0.7, t: 0.06,
    paint: (c, y, u, v, inner) => {
      if (inner) c.set('#b08a60');
      else if (y < -0.32) c.set('#7a2a22');
      else if (y > -0.08) c.set(y > 0.0 ? '#f2ece0' : '#2a6aa8');
      else c.set('#c8402e');
    } }));
  const hm = mesh(grp, hull.geo, tm('planks', { vc: true, rough: 0.8 }), 0, H0, 0);
  void hm;
  const wood = tm('wood', { color: '#b08458' });
  // top rail, thwarts, floor boards, a small cuddy at the bow, mast with a furled sail, oars, nets
  const ins = (u) => Math.max(0.05, hull.hb(u) - 0.08);
  for (const u of [0.25, 0.5]) mesh(grp, bbox(0.22, 0.05, ins(u) * 2, 0.015, 1), wood, 5.4 * (u - 0.5), H0 - 0.25, 0);
  mesh(grp, bbox(3.6, 0.04, 1.0, 0.01, TILE.planks), tm('planks', { color: '#d8b890' }), -0.3, H0 - 0.62, 0);
  const cuddy = new THREE.Group(); cuddy.position.set(1.35, H0, 0); grp.add(cuddy);
  mesh(cuddy, bbox(1.2, 0.55, 1.3, 0.05, 1), tm('planks', { color: '#f2ece0' }), 0, 0.12, 0);
  mesh(cuddy, bbox(1.35, 0.08, 1.45, 0.03, 1), tm('wood', { color: '#2a6aa8' }), 0, 0.43, 0);
  for (const s of [-1, 1]) mesh(cuddy, new THREE.CircleGeometry(0.1, 12), pm('#203040', 0.2, { metalness: 0.2 }), -0.15, 0.15, s * 0.661, s > 0 ? 0 : Math.PI, { cast: false });
  mesh(grp, cyl(0.05, 0.065, 3.4, 8, 1), wood, 0.7, H0 + 1.5, 0);
  mesh(grp, cyl(0.035, 0.035, 2.2, 6).rotateZ(Math.PI / 2), wood, -0.3, H0 + 0.75, 0);
  // furled sail: a sculpted roll along the boom
  mesh(grp, cached('furl', () => sculptRigid({ key: 'furl', prims: [
    { type: 'cone', a: [-1.05, 0, 0], b: [1.0, 0, 0], r1: 0.13, r2: 0.09, mat: 'c', group: 'a', wobble: (x, y, z) => Math.sin(x * 9) * 0.02 + Math.sin(x * 23 + y * 9) * 0.008 },
    { type: 'ell', c: [-0.2, -0.05, 0], r: [0.5, 0.16, 0.16], mat: 'c', group: 'a' },
  ], groups: { a: 0.08 }, colors: { c: '#efe6d2' }, bounds: { min: [-1.3, -0.3, -0.3], max: [1.3, 0.3, 0.3] }, cell: 0.035 })), VC(), -0.3, H0 + 0.88, 0);
  // oars resting across the thwarts
  for (const s of [-0.25, 0.25]) mesh(grp, compose([[cyl(0.025, 0.025, 2.6, 6).rotateZ(Math.PI / 2)], [bbox(0.5, 0.02, 0.14, 0.01, 1), -1.35, 0, 0]]), wood, -0.5, H0 - 0.18, s, 0.08 * s * 4);
  // a heap of net in the stern
  mesh(grp, netHeapGeo(1), VC(), -1.7, H0 - 0.55, 0.1, 0.3);
  grp.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return grp;
}

// The Joint Project ferry: Zeelich-tech motor ship, teal hull with a brass
// band, white-and-brass superstructure, a funnel and the glowing emblem.
function buildFerry(W, parent, x, z) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); parent.add(grp);
  const L = 12.5, Bm = 4.4, H0 = 1.95; // gunwale above water
  const vg = DORANBOAT2112 ? new THREE.Group() : grp;   // (DORANBOAT-2112, ?doranboat2112=old: this look; else it is not shown and ferry2112.js's is)
  const hull = cached('ferryhull', () => hullGeometry({ L, B: Bm, D: 2.9, sheer: 0.55, transom: 0.82, t: 0.1, nu: 34, nv: 18,
    paint: (c, y, u, v, inner) => {
      if (inner) c.set('#6a7480');
      else if (y < -1.95) c.set('#5a2c26');        // antifouling below the waterline
      else if (y < -1.7) c.set('#e8e2d0');
      else if (y > -0.32) c.set(y > -0.12 ? '#e0b860' : '#c89a48'); // brass sheer band
      else c.set('#2f8c8a');                         // teal hull
    } }));
  mesh(vg, hull.geo, tm('teal', { vc: true, color: '#ffffff', rough: 0.55, metal: 0.25 }), 0, H0, 0);
  const deckY = H0 - 0.22;
  // deck: outline of the inner hull at deck height
  {
    const s = new THREE.Shape();
    const n = 24, pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push([L * (u - 0.5) * 0.996, Math.max(0.02, hull.hb(u) - 0.12)]); }   // (WORLD-FIX: its ends a hair inside the transom, whose plane they shared)
    pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
    for (let i = n; i >= 0; i--) s.lineTo(pts[i][0], -pts[i][1]);
    const dg = extrude(s, 0.12, TILE.deck); dg.rotateX(Math.PI / 2);
    mesh(vg, dg, tm('deck', { color: '#c8c4d4', rough: 0.7, metal: 0.2 }), 0, deckY, 0);
  }
  const teal = tm('teal', { rough: 0.55, metal: 0.3 }), brass = tm('brass', { rough: 0.38, metal: 0.75 }), white = tm('concrete', { color: '#f4f0e8', rough: 0.6 });
  // cabin with portholes
  const cab = new THREE.Group(); cab.position.set(-1.6, deckY, 0); vg.add(cab);
  mesh(cab, bbox(5.2, 2.0, 3.0, 0.12, 2), white, 0, 1.0, 0);
  mesh(cab, bbox(5.5, 0.16, 3.3, 0.06, 1.5), brass, 0, 2.06, 0);
  mesh(cab, bbox(5.25, 0.3, 3.05, 0.04, 1), teal, 0, 0.15, 0);
  const port = cached('porthole', () => new THREE.TorusGeometry(0.2, 0.05, 8, 18));
  const glass = pm('#a8f0ff', 0.15, { emissive: '#3ad0ff', emissiveIntensity: 0.6, metalness: 0.3 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const px = -1.9 + i * 1.25;
    mesh(cab, port, brass, px, 1.15, s * 1.52, 0, { cast: false });
    mesh(cab, new THREE.CircleGeometry(0.18, 16), glass, px, 1.15, s * 1.515, s > 0 ? 0 : Math.PI, { cast: false });
  }
  // wheelhouse on top
  const wh = new THREE.Group(); wh.position.set(-0.4, deckY + 2.14, 0); vg.add(wh);
  mesh(wh, bbox(2.4, 1.5, 2.4, 0.1, 2), white, 0, 0.75, 0);
  mesh(wh, bbox(2.7, 0.18, 2.7, 0.06, 1.5), brass, 0, 1.58, 0);
  const win = pm('#2a5a70', 0.1, { metalness: 0.4, emissive: '#2a9ac0', emissiveIntensity: 0.25 });
  mesh(wh, bbox(0.05, 0.62, 2.0, 0.02, 1), win, 1.21, 0.95, 0);
  for (const s of [-1, 1]) mesh(wh, bbox(1.7, 0.62, 0.05, 0.02, 1), win, 0, 0.95, s * 1.21);
  mesh(wh, cyl(0.04, 0.04, 1.2, 6, 1), brass, -0.6, 2.2, 0);
  mesh(wh, new THREE.SphereGeometry(0.11, 12, 8), glowCyan(), -0.6, 2.85, 0, 0, { cast: false });
  // funnel (brass, teal band, emblem)
  mesh(vg, lathe([[0.62, 0], [0.62, 0.15], [0.55, 0.2], [0.58, 1.9], [0.66, 2.0], [0.66, 2.12], [0.5, 2.12]], 20, 1.2), brass, -3.4, deckY + 2.1, 0);
  mesh(vg, cyl(0.6, 0.59, 0.42, 20, 1.2), teal, -3.4, deckY + 3.2, 0);
  for (const s of [-1, 1]) mesh(vg, cached('emq', () => new THREE.PlaneGeometry(1, 1)), emblemMaterial(), -3.4, deckY + 3.15, s * 0.6, s > 0 ? 0 : Math.PI, { cast: false }).scale.setScalar(0.62);
  // big emblem on the cabin sides
  for (const s of [-1, 1]) {
    const e = mesh(vg, cached('emq', () => new THREE.PlaneGeometry(1, 1)), emblemMaterial(), 1.25 - 1.6, deckY + 1.15, s * 1.53, s > 0 ? 0 : Math.PI, { cast: false });
    e.scale.setScalar(1.25);
  }
  for (const s of [-1, 1]) { const e = mesh(vg, cached('emq', () => new THREE.PlaneGeometry(1, 1)), emblemMaterial(), 3.6, H0 - 0.95, s * (hull.hb(0.79) + 0.04), s > 0 ? 0 : Math.PI, { cast: false, rz: 0 }); e.scale.setScalar(0.95); }
  // bow: hatch, bitts, mast with a lamp
  mesh(vg, bbox(1.4, 0.35, 1.4, 0.06, 1), teal, 2.6, deckY + 0.17, 0);
  mesh(vg, bbox(1.5, 0.08, 1.5, 0.03, 1), tm('hazard', { rough: 0.6 }), 2.6, deckY + 0.38, 0);
  mesh(vg, cyl(0.07, 0.09, 3.2, 8, 1), brass, 4.4, deckY + 1.6, 0);
  mesh(vg, new THREE.SphereGeometry(0.12, 12, 8), glowCyan(), 4.4, deckY + 3.25, 0, 0, { cast: false });
  // railing following the deck edge (teal posts, brass top rail)
  {
    const n = 22, top = [], mid = [];
    const posts = [];
    for (const s of [-1, 1]) {
      const pts1 = [], pts2 = [];
      for (let i = 0; i <= n; i++) {
        const u = 0.04 + (i / n) * 0.9, px = L * (u - 0.5), pzz = s * (hull.hb(u) - 0.16), py = hull.top(u) + H0 - 0.22;
        pts1.push([px, py + 0.95, pzz]); pts2.push([px, py + 0.5, pzz]);
        if (i % 2 === 0 && !(px > -0.3 && px < 1.3 && s < 0)) posts.push({ x: px, y: py, z: pzz });
      }
      top.push(pts1); mid.push(pts2);
    }
    for (const p of top) mesh(vg, tube(p, 0.04, 6, 1), brass, 0, 0, 0, 0, { cast: false });
    for (const p of mid) mesh(vg, tube(p, 0.025, 6, 1), teal, 0, 0, 0, 0, { cast: false });
    instances(vg, cached('rpost', () => cyl(0.03, 0.03, 0.95, 6).translate(0, 0.475, 0)), teal, posts, { cast: false });
  }
  // lifebuoys
  const buoy = cached('buoy', () => { const g = new THREE.TorusGeometry(0.3, 0.09, 8, 20); const c = []; const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); const red = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8) % 2; const cc = new THREE.Color(red ? '#d8402a' : '#f4f0e8'); c.push(cc.r, cc.g, cc.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; });
  for (const s of [-1, 1]) mesh(vg, buoy, VC(), -0.2, deckY + 1.15, s * 1.62, s > 0 ? 0 : Math.PI);
  if (DORANBOAT2112) ferry2112(grp);   // (DORANBOAT-2112: the one ferry model of every route, ferry2112.js, its sizes this one's: the gangway and the colliders below fit it as before)
  // gangway from the pier to the deck
  const gw = new THREE.Group(); gw.position.set(2.0, 0, 2.05); grp.add(gw);
  const gwLen = 1.6;
  const plank = mesh(gw, bbox(0.9, 0.07, gwLen, 0.02, 1), tm('planks', { color: '#d8c0a0' }), 0, (deckY + HARBOUR.deck) / 2, 0, 0, { rx: (HARBOUR.deck - deckY) / gwLen * -1 });
  void plank;
  for (const s of [-1, 1]) mesh(gw, tube([[s * 0.45, deckY + 0.8, -gwLen / 2], [s * 0.45, HARBOUR.deck + 0.8, gwLen / 2]], 0.025, 6, 1), brass, 0, 0, 0);
  grp.traverse((m) => { if (m.isMesh) { m.receiveShadow = true; } });

  // colliders: hull (walkable deck), cabin, wheelhouse, funnel, gangway
  const P = W.physics, cols = [];
  cols.push(P.add({ type: 'box', x: x - 0.2, z, hw: L / 2 - 1.2, hd: Bm / 2 - 0.25, rot: 0, top: deckY + 0.06, seeThrough: true }));
  cols.push(P.add({ type: 'box', x: x + 5.0, z, hw: 0.7, hd: 0.9, rot: 0, top: deckY + 0.06, seeThrough: true }));
  cols.push(P.add({ type: 'box', x: x - 1.6, z, hw: 2.65, hd: 1.55, rot: 0, top: deckY + 4.0 }));
  cols.push(P.add({ type: 'box', x: x + 2.6, z, hw: 0.72, hd: 0.72, rot: 0, top: deckY + 0.42, seeThrough: true }));
  cols.push(P.add({ type: 'box', x: x + 2.0, z: z + 2.05, hw: 0.45, hd: gwLen / 2 + 0.25, rot: 0, top: Math.max(deckY, HARBOUR.deck) + 0.02, seeThrough: true }));
  // rails along the deck edge keep people aboard
  for (const s of [-1, 1]) cols.push(P.add({ type: 'box', x: x - 0.2, z: z + s * (Bm / 2 - 0.12), hw: L / 2 - 1.0, hd: 0.08, rot: 0, top: deckY + 1.0, noStand: true, seeThrough: true, gap: s < 0 ? null : 1 }));
  // the starboard rail has the gangway gap: split it
  const sb = cols.pop();
  sb.enabled = false;
  cols.push(P.add({ type: 'box', x: x - 2.4, z: z + (Bm / 2 - 0.12), hw: 4.0, hd: 0.08, rot: 0, top: deckY + 1.0, noStand: true, seeThrough: true }));
  cols.push(P.add({ type: 'box', x: x + 4.0, z: z + (Bm / 2 - 0.3), hw: 1.4, hd: 0.08, rot: -0.25, top: deckY + 1.0, noStand: true, seeThrough: true }));

  const glow = new THREE.PointLight(PUBLIC ? '#ffd9a0' : '#5ae0ff', PUBLIC ? 1.6 : 2.5, 7, 2); glow.position.set(-1.6, deckY + 1.2, 2.6); grp.add(glow);
  W.updaters.push((dt, tt) => {
    if (!grp.visible) return;
    grp.position.y = Math.sin(tt * 0.9) * 0.04 * (0.6 + W.storm);
    grp.rotation.x = Math.sin(tt * 0.7) * 0.008 * (0.5 + W.storm * 2);
    emblemMaterial().emissiveIntensity = 1.8 + Math.sin(tt * 2.2) * 0.5;
  });
  return {
    group: grp, x, z, y: deckY, gangway: { x: x + 2.0, z: z + 2.05 },
    setVisible(on) { grp.visible = on; cols.forEach((c) => (c.enabled = on)); sb.enabled = false; },
  };
}

// ------------------------------------------------------------------ nets, tulips, bench
let netTex = null;
function netMat() {
  netTex ??= canvasTex(64, 64, (x) => {
    x.clearRect(0, 0, 64, 64); x.strokeStyle = '#d8cfb0'; x.lineWidth = 2;
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(0, i * 16 + 8); x.lineTo(64, i * 16 + 8); x.stroke(); x.beginPath(); x.moveTo(i * 16 + 8, 0); x.lineTo(i * 16 + 8, 64); x.stroke(); }
    x.fillStyle = '#b0a080'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 16 + 6, j * 16 + 6, 4, 4);
  });
  netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping; netTex.repeat.set(5, 4);
  return pm('#ffffff', 0.95, { map: netTex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
}
function netGeo(w, h) {
  return cached('net' + w + h, () => {
    const g = new THREE.PlaneGeometry(w, h, 12, 8);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), k = (h / 2 - y) / h;
      p.setZ(i, Math.sin(x * 3.1) * 0.06 * k + k * k * 0.1);
      p.setY(i, y - h / 2 - Math.cos((x / w) * Math.PI) * 0.12 * k);
    }
    g.computeVertexNormals();
    return g;
  });
}
function netHeapGeo(s = 1) {
  return cached('netheap' + s, () => sculptRigid({ key: 'netheap' + s, prims: [
    { type: 'ell', c: [0, 0.12, 0], r: [0.55 * s, 0.22 * s, 0.45 * s], mat: 'n', group: 'a', wobble: (x, y, z) => Math.sin(x * 21) * Math.sin(z * 19) * 0.025 + Math.sin(x * 40 + z * 33) * 0.01 },
    { type: 'ell', c: [0.25 * s, 0.2 * s, 0.1], r: [0.32 * s, 0.18 * s, 0.3 * s], mat: 'n', group: 'a', wobble: (x, y, z) => Math.sin(x * 25 + y * 17) * 0.02 },
    { type: 'ell', c: [-0.3 * s, 0.1, -0.1], r: [0.12, 0.12, 0.12], mat: 'f', group: 'b' },
    { type: 'ell', c: [0.1, 0.32 * s, -0.15], r: [0.1, 0.1, 0.1], mat: 'f', group: 'b' },
  ], groups: { a: 0.1, b: 0 }, joinK: 0.02, colors: { n: '#a89a78', f: '#e8702a' },
  paint: (p, m, c) => { if (m === 'n') c.offsetHSL(0, 0, Math.sin(p.x * 30) * Math.sin(p.z * 27) * 0.06); },
  bounds: { min: [-0.8 * s, -0.12, -0.7 * s], max: [0.8 * s, 0.5 * s, 0.7 * s] }, cell: 0.035 }));
}
function netHeap(W, parent, x, z, r) {
  // (ORDER-117: a folded net with its knotted lines, cork floats, a rope coil; the same vertex-coloured material)
  mesh(parent, (P117 && geo117('netheap', 0)) || netHeapGeo(1), VC(), x, W.H(x, z), z, r() * 6);
  W.physics.add({ type: 'cyl', x, z, r: 0.6, top: W.H(x, z) + 0.45, seeThrough: true, noStand: true, block: true });
}

// tulip: stem, two leaves and a cup (instanced; colour per instance)
function tulipGeo() {
  return cached('tulip', () => {
    const stem = cyl(0.008, 0.011, 0.34, 4).translate(0, 0.17, 0);
    const leafA = new THREE.SphereGeometry(0.05, 6, 4).scale(0.35, 2.2, 0.12).translate(0.03, 0.09, 0).rotateZ(-0.25);
    const leafB = leafA.clone().rotateY(2.4);
    const cup = lathe([[0, 0], [0.03, 0.005], [0.042, 0.03], [0.04, 0.065], [0.028, 0.085], [0.034, 0.095]], 8).translate(0, 0.33, 0);
    return { green: compose([[stem], [leafA], [leafB]]), cup };
  });
}
function tulipBed(W, parent, x, z, w, d, ry, r, acc = null) {
  const y = W.H(x, z);
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  // dressed stone curb around dark soil
  const stone = tm('stone', { color: '#e0dcd4' });
  for (const s of [-1, 1]) { mesh(g, bbox(w + 0.3, 0.26, 0.16, 0.03, TILE.stone), stone, 0, 0.1, s * (d / 2 + 0.07)); mesh(g, bbox(0.16, 0.26, d, 0.03, TILE.stone), stone, s * (w / 2 + 0.07), 0.1, 0); }
  mesh(g, bbox(w, 0.16, d, 0.04, 1), tm('dirt', { color: '#6a4a30' }), 0, 0.07, 0, 0, { cast: false });
  const T = tulipGeo(), list = [], cups = [];
  const cols = ['#e8302a', '#f08a1a', '#f4d020', '#e8302a', '#ff5a8a'];
  for (let i = 0; i < w * d * 14; i++) {
    const lx = (r() - 0.5) * (w - 0.2), lz = (r() - 0.5) * (d - 0.2);
    const it = { x: lx, y: 0.14, z: lz, ry: r() * 6, s: 0.9 + r() * 0.4 };
    list.push(it); cups.push({ ...it, color: cols[Math.floor((lx + w) * 1.3) % cols.length] });
  }
  // (PERF-CALLS: with an accumulator, the beds of one place share two instanced meshes, made by tulipFlush: the same
  //  tulips, placed in the parent's space — 2 draws for all of them instead of 2 a bed)
  if (acc) {
    const c = Math.cos(ry), sn = Math.sin(ry), to = (it) => ({ ...it, x: x + c * it.x + sn * it.z, y: y + it.y, z: z - sn * it.x + c * it.z, ry: it.ry + ry });
    for (const it of list) acc.list.push(to(it));
    for (const it of cups) acc.cups.push(to(it));
    acc.parent = parent;
  } else {
    instances(g, T.green, pm('#4f8f3a', 0.8), list, { cast: false });
    instances(g, T.cup, pm('#ffffff', 0.6), cups, { cast: false });
  }
  // (FEET-66B: the curb's top and the soil's, each its own floor: one box at the curb's level held him 9 cm over the soil)
  const P = W.physics, c = Math.cos(ry), sn = Math.sin(ry), at = (lx, lz) => [x + c * lx + sn * lz, z - sn * lx + c * lz];
  P.add({ type: 'box', x, z, hw: w / 2 + 0.1, hd: d / 2 + 0.1, rot: ry, top: y + 0.15, seeThrough: true });   // (under the curb's inner half: no seam)
  for (const s of [-1, 1]) {
    { const [cx, cz] = at(0, s * (d / 2 + 0.07)); P.add({ type: 'box', x: cx, z: cz, hw: w / 2 + 0.15, hd: 0.08, rot: ry, top: y + 0.23, seeThrough: true }); }
    { const [cx, cz] = at(s * (w / 2 + 0.07), 0); P.add({ type: 'box', x: cx, z: cz, hw: 0.08, hd: d / 2, rot: ry, top: y + 0.23, seeThrough: true }); }
  }
}
// (HEADING-LOAD: the rows of a whole quarter in two instanced meshes, drawn in full wherever the camera looked — the
//  original props' rows 56k triangles on the street, none of them in view facing east: drawn only where the view can
//  show them, engine/viewinst.js; they cast no shadow)
function tulipFlush(acc) {
  if (!acc.list.length) return;
  const T = tulipGeo();
  viewCull(instances(acc.parent, T.green, pm('#4f8f3a', 0.8), acc.list, { cast: false, keep: true }));
  viewCull(instances(acc.parent, T.cup, pm('#ffffff', 0.6), acc.cups, { cast: false, keep: true }));
}
function bench(W, parent, x, z, ry) {
  const y = W.H(x, z);
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const wood = tm('wood', { color: '#e0503e' });
  // (ORDER-117: bevelled slats on cast-iron sides with scrolled arms; the same two materials)
  if (P117 && geo117('bench', 0)) { mesh(g, geo117('bench', 0, [1, 1]), wood); mesh(g, geo117('bench', 1), pm('#2f3236', 0.5, { metalness: 0.5 })); }
  else {
  for (let i = 0; i < 3; i++) mesh(g, bbox(1.7, 0.05, 0.13, 0.015, 1), wood, 0, 0.46, -0.16 + i * 0.16);
  for (let i = 0; i < 2; i++) mesh(g, bbox(1.7, 0.05, 0.12, 0.015, 1), wood, 0, 0.72 + i * 0.16, -0.31, 0, { rx: -0.18 });
  const iron = pm('#2f3236', 0.5, { metalness: 0.5 });
  for (const sx of [-0.7, 0.7]) {
    mesh(g, bbox(0.06, 0.46, 0.06, 0.01, 1), iron, sx, 0.23, 0.12);
    mesh(g, bbox(0.06, 0.95, 0.06, 0.01, 1), iron, sx, 0.47, -0.27, 0, { rx: -0.18 });
    mesh(g, bbox(0.06, 0.06, 0.5, 0.01, 1), iron, sx, 0.44, -0.06);
  }
  }
  W.physics.add({ type: 'box', x, z, hw: 0.85, hd: 0.3, rot: ry, top: y + 0.5, noStand: true, block: true, seeThrough: true });   // (block: SOLID-NPC, not walked through)
  // WORLD-LIFE: a resident may sit here. (BENCHES-1: in world coordinates — a site's W shifts the collider and the
  // ground but not this list: the quay's bench was listed at the harbour's design place, on a roof 60 m away)
  const d = W._shift || { x: 0, z: 0 };
  (W.seats ||= []).push({ x: x + d.x, z: z + d.z, ry });
}

// ================================================================== more geometry helpers
// box-projected UVs in the geometry's own space (1 texture tile per `tile` metres):
// faces pointing up get (x,z), faces pointing sideways get (x|z, y)
function boxUV(geo, tile = 1) {
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal;
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2));
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ay > ax && ay > az) { u = p.getX(i); v = p.getZ(i); }
    else if (ax > az) { u = p.getZ(i) * Math.sign(n.getX(i) || 1); v = p.getY(i); }
    else { u = -p.getX(i) * Math.sign(n.getZ(i) || 1); v = p.getY(i); }
    uv.setXY(i, u / tile, v / tile);
  }
  uv.needsUpdate = true;
  return geo;
}
// a straight structural member (square section, bevelled) from a to b
const _ux = new THREE.Vector3(1, 0, 0);
function memberMatrix(a, b, roll = 0) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(_ux, d.normalize());
  if (roll) q.multiply(new THREE.Quaternion().setFromAxisAngle(_ux, roll));
  return { m: new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)), len };
}
function member(batch, a, b, w, mat, tile = 1, round = 0.02) {
  const { m, len } = memberMatrix(a, b);
  batch.addM(bbox(+len.toFixed(2), w, w, round, tile), mat, m);
}
// a cylinder between two points (pipes, rods)
const _uy = new THREE.Vector3(0, 1, 0);
function rodMatrix(a, b) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(_uy, d.normalize());
  return { m: new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)), len, q };
}
// wall panel in XY (x along, y up) extruded toward +z by t, with holes [{x,y,w,h,arch|round}]
function panelGeo(len, h, t, holes = [], tile = 2.2) {
  const s = new THREE.Shape();
  s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2, h); s.lineTo(-len / 2, h); s.lineTo(-len / 2, 0);
  for (const o of holes) {
    const p = new THREE.Path();
    if (o.round) { p.absarc(o.x, o.y + o.h / 2, o.w / 2, 0, Math.PI * 2, true); s.holes.push(p); continue; }
    const x0 = o.x - o.w / 2, x1 = o.x + o.w / 2, y0 = o.y, y1 = o.y + o.h;
    p.moveTo(x0, y0); p.lineTo(x1, y0);
    if (o.arch) { p.lineTo(x1, y1 - o.w / 2); p.absarc(o.x, y1 - o.w / 2, o.w / 2, 0, Math.PI, false); }
    else { p.lineTo(x1, y1); p.lineTo(x0, y1); }
    p.lineTo(x0, y0);
    s.holes.push(p);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 14 });
  return boxUV(g, tile);
}
// steam puffs: a small pool of soft sprites that rise, grow and fade
let puffTex = null;
function steamSystem(parent, n = 40) {
  puffTex ??= canvasTex(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.45, 'rgba(240,248,255,0.45)'); g.addColorStop(1, 'rgba(240,248,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  });
  const pool = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#f4f8ff', transparent: true, opacity: 0, depthWrite: false, fog: true }));
    s.visible = false; parent.add(s); pool.push({ s, life: 0, max: 1, vx: 0, vy: 0, vz: 0, size: 1 });
  }
  let k = 0;
  return {
    emit(x, y, z, { vx = 0, vy = 1.4, vz = 0, size = 0.8, life = 1.6, spread = 0.25 } = {}) {
      const p = pool[k++ % n];
      p.s.position.set(x + (Math.random() - 0.5) * spread, y, z + (Math.random() - 0.5) * spread);
      p.vx = vx + (Math.random() - 0.5) * 0.4; p.vy = vy * (0.8 + Math.random() * 0.4); p.vz = vz + (Math.random() - 0.5) * 0.4;
      p.life = 0; p.max = life * (0.8 + Math.random() * 0.4); p.size = size; p.s.visible = true;
    },
    update(dt) {
      for (const p of pool) {
        if (!p.s.visible) continue;
        p.life += dt;
        const k2 = p.life / p.max;
        if (k2 >= 1) { p.s.visible = false; continue; }
        p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
        p.vy *= 1 - dt * 0.6;
        p.s.scale.setScalar(p.size * (0.5 + k2 * 1.6));
        p.s.material.opacity = Math.sin(Math.min(1, k2 * 3) * Math.PI / 2) * (1 - k2) * 0.75;
      }
    },
  };
}
// The fortress walls, towers and gatehouse and the project buildings stay solid, as in LBA2 (the town's houses
// too, town.js): each gives the camera its shape (addOccluder below; src/engine/occlude.js), and a shot that would
// look through one rises over it instead.
// A builder written in a site's design coordinates runs in a frame: its meshes go into a group moved by d, and
// this stand-in for W looks heights up and places colliders at the moved spot (everything else is W itself).
function siteW(W, d) {
  const P = new Proxy(W.physics, { get: (t, k) => (k === 'add' ? (c) => { c.x += d.x; c.z += d.z; return t.add(c); } : typeof t[k] === 'function' ? t[k].bind(t) : t[k]) });
  return new Proxy(W, {
    get: (t, k) => (k === 'H' ? (x, z) => t.H(x + d.x, z + d.z) : k === 'physics' ? P : k === '_shift' ? d : t[k]),
    set: (t, k, v) => { t[k] = v; return true; },
  });
}
const movePt = (d, ...pts) => { for (const p of pts) if (p) { p.x += d.x; p.z += d.z; } };
// CITADEL-ORIG-2: the pier's turned part (PIER_L), as siteW: colliders and heights given in the old design frame
function siteL(W) {
  const P = new Proxy(W.physics, { get: (t, k) => (k === 'add' ? (c) => { const q = pierW(c.x, c.z); c.x = q.x; c.z = q.z; if (c.type === 'box') c.rot = (c.rot || 0) + PIER_L.a; return t.add(c); } : typeof t[k] === 'function' ? t[k].bind(t) : t[k]) });
  return new Proxy(W, {
    get: (t, k) => (k === 'H' ? (x, z) => { const q = pierW(x, z); return t.H(q.x, q.z); } : k === 'physics' ? P : t[k]),
    set: (t, k, v) => { t[k] = v; return true; },
  });
}
const movePtL = (...pts) => { for (const p of pts) if (p) { const q = pierW(p.x, p.z); p.x = q.x; p.z = q.z; } };

// a scenery volume for the play camera (src/engine/occlude.js), in this site's design coordinates (siteW's shift);
// the colliders given are marked camSkip: the camera reads this shape instead of their taller boxes
function addOccluder(W, v, ...cols) {
  const d = W._shift;
  if (d) { v.x += d.x; v.z += d.z; }
  for (const c of cols) if (c) c.camSkip = true;
  return occOf(W).add(v);
}

// ================================================================== the Joint Project station
// Funfrock's old fortress (grey-blue ashlar, battered walls with a walk-top
// and merlons, round towers with slate cones, a gatehouse with a portcullis),
// taken over by the Joint Project: a drill derrick over a glowing shaft,
// riveted tanks, flanged pipes, deck plates, an office, a control building
// and the transit beam pad (Otringal's horned ring arch).
const FW = { H: 4.2, T: 2.0 };          // walk-top height, wall thickness
const GATE = { z: STATION.z, w: 3.6, h: 4.0, x0: STATION.x - 15.1, x1: STATION.x - 10.7, half: 4.3, top: 6.9 };

function fortWallGeo(L) {
  return cached('fwall' + L, () => {
    const H = FW.H, s = new THREE.Shape();
    s.moveTo(-1.0, -2.6); s.lineTo(1.42, -2.6); s.lineTo(1.42, 0.0);
    s.lineTo(1.06, H - 0.5); s.lineTo(1.24, H - 0.32); s.lineTo(1.24, H - 0.06); s.lineTo(1.08, H - 0.06);
    s.lineTo(1.08, H + 0.55); s.lineTo(0.42, H + 0.55); s.lineTo(0.42, H); s.lineTo(-0.92, H); s.lineTo(-1.0, H - 0.08);
    s.lineTo(-1.0, -2.6);
    const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false });
    g.rotateY(-Math.PI / 2); g.translate(L / 2, 0, 0);
    return boxUV(g, TILE.fortStone);
  });
}
function towerGeo() {
  return cached('ftower', () => {
    const H = FW.H;
    const body = lathe([[0, -2.6], [3.25, -2.6], [3.25, 0], [2.88, H + 1.3], [3.12, H + 1.55], [3.12, H + 1.85], [2.92, H + 1.9], [2.92, H + 2.5], [0, H + 2.5]], 30, TILE.fortStone);
    const roof = lathe([[0, 0], [3.62, 0], [3.62, 0.16], [3.36, 0.34], [2.6, 1.2], [1.7, 2.35], [0.85, 3.5], [0.28, 4.4], [0.0, 4.6]], 30, TILE.slate);
    roof.translate(0, H + 2.45, 0);
    const fin = lathe([[0, 0], [0.16, 0], [0.12, 0.25], [0.06, 0.5], [0.13, 0.62], [0.06, 0.74], [0.02, 1.25], [0, 1.3]], 10);
    fin.translate(0, H + 2.45 + 4.45, 0);
    return { body, roof, fin };
  });
}
function bannerTex() {
  return cached('bannerTex', () => canvasTex(128, 320, (x, w, h) => {
    x.fillStyle = '#1f6e6c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`; x.fillRect(0, Math.random() * h, w, 2); }
    x.strokeStyle = '#d8b060'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 40);
    x.drawImage(emblem().image, 14, 70, 100, 100);
    x.fillStyle = '#d8b060';
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(i * 26 + 4, h - 30); x.lineTo(i * 26 + 17, h); x.lineTo(i * 26 + 30, h - 30); x.fill(); }
    x.fillStyle = '#1f6e6c'; x.fillRect(0, h - 34, w, 6);
  }));
}
function bannerGeo() {
  return cached('banner', () => {
    const g = new THREE.PlaneGeometry(1.1, 2.75, 6, 10), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, Math.sin(x * 4.5 + y * 1.3) * 0.05 + (1.375 - y) * 0.02); }
    g.computeVertexNormals(); g.translate(0, -1.375, 0);
    return g;
  });
}

function buildFortress(W, root, g) {
  const F = STATION, S = F.half, H = FW.H;
  const stoneM = tm('fortStone', { color: FORT_STONE });
  const slateM = tm('slate', { color: '#c8d0e0', rough: 0.7 });
  const ironM = pm('#2a2d33', 0.45, { metalness: 0.6 });
  const slitM = pm('#14161a', 0.9);
  const merlonGeo = cached('merlon', () => boxUV(bbox(0.95, 0.82, 0.62, 0.05, 1).translate(0, 0.41, 0), TILE.fortStone));
  const P = W.physics;
  // --- curtain walls: one fader group per side
  const sides = [
    { id: 'N', x: F.x, z: F.z - S, ry: Math.PI, L: 2 * S, box: [F.x - S, F.z - S - 1.6, F.x + S, F.z - S + 1.2] },
    { id: 'S', x: F.x, z: F.z + S, ry: 0, L: 2 * S, box: [F.x - S, F.z + S - 1.2, F.x + S, F.z + S + 1.6] },
    { id: 'E', x: F.x + S, z: F.z, ry: Math.PI / 2, L: 2 * S, box: [F.x + S - 1.2, F.z - S, F.x + S + 1.6, F.z + S] },
  ];
  const wz0 = F.z - S, wz1 = GATE.z - GATE.half, wz2 = GATE.z + GATE.half, wz3 = F.z + S;
  sides.push({ id: 'W1', x: F.x - S, z: (wz0 + wz1) / 2, ry: -Math.PI / 2, L: wz1 - wz0, box: [F.x - S - 1.6, wz0, F.x - S + 1.2, wz1] });
  sides.push({ id: 'W2', x: F.x - S, z: (wz2 + wz3) / 2, ry: -Math.PI / 2, L: wz3 - wz2, box: [F.x - S - 1.6, wz2, F.x - S + 1.2, wz3] });
  for (const sd of sides) {
    const grp = new THREE.Group(); root.add(grp);
    const B = new Batch(grp);
    // (WORLD-FIX: the walls running east–west 12 mm higher: where two walls cross at a corner their walk-tops z-fought)
    B.add(fortWallGeo(+sd.L.toFixed(2)), stoneM, sd.x, g + (Math.abs(Math.sin(sd.ry)) > 0.5 ? 0 : 0.012), sd.z, 0, sd.ry, 0);
    const n = Math.floor(sd.L / 1.75), list = [];
    const at = frame(sd.x, sd.z, sd.ry);
    for (let i = 0; i < n; i++) {
      const lx = -sd.L / 2 + (i + 0.5) * (sd.L / n);
      if (Math.abs(lx) > sd.L / 2 - 0.9 && sd.L > 20) continue; // the towers cover the ends
      const [x, z] = at(lx, 0.75);
      list.push({ x, y: g + H + 0.55, z, ry: sd.ry + (Math.sin(i * 7.3) * 0.02), sy: 0.94 + Math.abs(Math.sin(i * 3.1)) * 0.12 });
    }
    instances(grp, merlonGeo, stoneM, list);
    // arrow slits on the outer face, the odd drain spout
    for (let i = 1; i < n - 1; i += 3) {
      const lx = -sd.L / 2 + (i + 0.5) * (sd.L / n);
      const [x, z] = at(lx, 1.09);
      B.add(bbox(0.16, 0.95, 0.12, 0.02, 1), slitM, x, g + H - 1.9, z, 0, sd.ry, 0);
    }
    B.build();
    const [x0, z0, x1, z1] = sd.box;
    const wc = P.add({ type: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, rot: 0, top: g + H + 1.4 });
    addOccluder(W, { kind: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, y0: g - 3, y1: g + H + 1.4, name: 'fort wall ' + sd.id }, wc);   // (to the merlons' tops)
  }
  // --- corner towers
  const T = towerGeo();
  for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = F.x + cx * S, z = F.z + cz * S;
    const grp = new THREE.Group(); root.add(grp);
    const B = new Batch(grp);
    B.add(T.body, stoneM, x, g, z, 0, cx * 0.7 + cz, 0);
    B.add(T.roof, slateM, x, g, z);
    B.add(T.fin, ironM, x, g, z);
    for (let k = 0; k < 4; k++) {
      const a = Math.atan2(cx, cz) + (k - 1.5) * 0.55;
      B.add(bbox(0.16, 0.9, 0.2, 0.02, 1), slitM, x + Math.sin(a) * 3.0, g + 2.6 + (k % 2) * 1.6, z + Math.cos(a) * 3.0, 0, a, 0);
    }
    B.build();
    const tc = P.add({ type: 'cyl', x, z, r: 3.25, top: g + H + 7 });
    // the body and the slate cone (towerGeo's profiles; the iron finial is too thin to hide anyone)
    const rt = H + 2.45;
    addOccluder(W, { kind: 'rev', x, z, y0: g - 3, base: g, profile: [[0, rt + 4.6], [0.28, rt + 4.4], [0.85, rt + 3.5], [1.7, rt + 2.35], [2.6, rt + 1.2], [3.36, rt + 0.34], [3.62, rt + 0.16]], name: 'fort tower' }, tc);
  }
  // --- gatehouse with an arched passage
  const gh = new THREE.Group(); root.add(gh);
  {
    const B = new Batch(gh);
    const D = GATE.x1 - GATE.x0, Wd = GATE.half * 2, top = GATE.top;
    const s = new THREE.Shape();
    s.moveTo(-GATE.half, -2.6); s.lineTo(GATE.half, -2.6); s.lineTo(GATE.half, top); s.lineTo(-GATE.half, top); s.lineTo(-GATE.half, -2.6);
    const hole = new THREE.Path(), hw = GATE.w / 2;
    // (the user, 5.11: "two kinds of floor one on the other under the gate": the opening began at the ground's height, so
    //  the masonry under the passage made a second floor in the very plane of the paving and the two flickered. It
    //  starts 0.4 m down now: the paving is the passage's only floor)
    hole.moveTo(-hw, -0.4); hole.lineTo(hw, -0.4); hole.lineTo(hw, GATE.h - hw); hole.absarc(0, GATE.h - hw, hw, 0, Math.PI, false); hole.lineTo(-hw, -0.4);
    s.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 16 });
    geo.rotateY(Math.PI / 2);
    boxUV(geo, TILE.fortStone);
    B.add(geo, stoneM, GATE.x0, g, GATE.z);
    // arch voussoirs and a plinth course on the outer face
    const ring = new THREE.Shape();
    ring.absarc(0, GATE.h - hw, hw + 0.42, 0, Math.PI, false); ring.lineTo(-hw, GATE.h - hw); ring.absarc(0, GATE.h - hw, hw, Math.PI, 0, true); ring.lineTo(hw + 0.42, GATE.h - hw);
    const rg = new THREE.ExtrudeGeometry(ring, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: 16 });
    rg.rotateY(-Math.PI / 2); boxUV(rg, 1.4);
    B.add(rg, tm('stone', { color: '#c8ccd4' }), GATE.x0 + 0.02, g, GATE.z);
    for (const sz of [-1, 1]) {
      B.add(bbox(0.5, 0.7, Wd / 2 - hw + 0.1, 0.05, 1), stoneM, GATE.x0 - 0.15, g + 0.25, GATE.z + sz * (hw + (Wd / 2 - hw) / 2 + 0.05));
      B.add(bbox(0.16, 1.0, 0.12, 0.02, 1), slitM, GATE.x0 - 0.01, g + 3.2, GATE.z + sz * (hw + 1.3));
    }
    // corbelled parapet with merlons on three sides
    B.add(bbox(D + 0.5, 0.3, Wd + 0.5, 0.05, 1), stoneM, (GATE.x0 + GATE.x1) / 2, g + top - 0.11, GATE.z);   // (WORLD-FIX: 4 cm proud of the body's top, which lay in the same plane and z-fought)
    const list = [];
    for (let i = 0; i < 5; i++) list.push({ x: GATE.x0 + 0.12, y: g + top, z: GATE.z - GATE.half + 0.6 + i * ((Wd - 1.2) / 4), ry: Math.PI / 2 });
    for (const sz of [-1, 1]) for (let i = 1; i < 3; i++) list.push({ x: GATE.x0 - 0.05 + i * (D / 2.6), y: g + top, z: GATE.z + sz * (GATE.half - 0.18), ry: 0 });
    instances(gh, merlonGeo, stoneM, list);
    // the project's banners on the old gate
    for (const sz of [-1, 1]) {
      const bm = new THREE.MeshStandardMaterial({ map: bannerTex(), roughness: 0.85, side: THREE.DoubleSide });
      const b = mesh(gh, bannerGeo(), bm, GATE.x0 - 0.12, g + top - 0.35, GATE.z + sz * (hw + 1.35), -Math.PI / 2, { cast: false });
      void b;
      B.add(cyl(0.035, 0.035, 1.3, 6).rotateX(Math.PI / 2), tm('brass', { rough: 0.4, metal: 0.7 }), GATE.x0 - 0.14, g + top - 0.3, GATE.z + sz * (hw + 1.35));
      // (AWNING-317: the banner's rod ended bare 10 cm past the cloth each side; a brass knob on each end now)
      if (AWNING317) for (const e of [-1, 1]) B.add(knobGeo(0.035, 0.055), tm('brass', { rough: 0.4, metal: 0.7 }), GATE.x0 - 0.14, g + top - 0.3, GATE.z + sz * (hw + 1.35) + e * (0.65 - KNOB_IN * 0.055), e * Math.PI / 2, 0, 0);
      if (AWNING317) site('citadel', 'gate banner rod', [GATE.x0 - 0.14, g + top - 0.3, GATE.z + sz * (hw + 1.35)], gh);
    }
    B.build();
  }
  P.add({ type: 'box', x: (GATE.x0 + GATE.x1) / 2, z: GATE.z - GATE.w / 2 - (GATE.half - GATE.w / 2) / 2, hw: (GATE.x1 - GATE.x0) / 2, hd: (GATE.half - GATE.w / 2) / 2, rot: 0, top: g + GATE.top + 0.8, camSkip: true });
  P.add({ type: 'box', x: (GATE.x0 + GATE.x1) / 2, z: GATE.z + GATE.w / 2 + (GATE.half - GATE.w / 2) / 2, hw: (GATE.x1 - GATE.x0) / 2, hd: (GATE.half - GATE.w / 2) / 2, rot: 0, top: g + GATE.top + 0.8, camSkip: true });
  // portcullis: an iron grid in a slot, spiked at the bottom; rises into the gatehouse
  const pc = new THREE.Group(); root.add(pc);
  {
    const gw = GATE.w + 0.3, gh2 = GATE.h + 0.2, parts = [];
    for (let i = 0; i < 9; i++) {
      const z = -gw / 2 + 0.15 + i * ((gw - 0.3) / 8);
      parts.push([bbox(0.1, gh2, 0.1, 0.02, 1), 0, gh2 / 2 + 0.1, z]);
      parts.push([cyl(0.0, 0.07, 0.24, 6), 0, 0.02, z, Math.PI, 0, 0]);
    }
    for (let j = 0; j < 6; j++) parts.push([bbox(0.08, 0.09, gw, 0.02, 1), 0.02, 0.45 + j * 0.72, 0]);
    mesh(pc, compose(parts), ironM, 0, 0, 0);
    pc.position.set(GATE.x0 + 1.15, g, GATE.z);
  }
  const pcCol = P.add({ type: 'box', x: GATE.x0 + 1.15, z: GATE.z, hw: 0.25, hd: GATE.w / 2 + 0.1, rot: 0, top: g + GATE.h + 0.2 });
  // its two solid sides and the masonry over the arched passage (with the parapet's merlons); under that, in the
  // passage, no camera height can show Twinsen (occlude.js leaves out a volume he stands under)
  {
    const gx = (GATE.x0 + GATE.x1) / 2 - 0.12, ghw = (GATE.x1 - GATE.x0) / 2 + 0.37, side = (GATE.half + 0.25 - GATE.w / 2) / 2, top = g + GATE.top + 0.82;
    for (const sz of [-1, 1]) addOccluder(W, { kind: 'box', x: gx, z: GATE.z + sz * (GATE.w / 2 + side), hw: ghw, hd: side, y0: g - 3, y1: top, name: 'fort gatehouse' });
    addOccluder(W, { kind: 'box', x: gx, z: GATE.z, hw: ghw, hd: GATE.w / 2, y0: g + GATE.h - GATE.w / 2, y1: top, name: 'fort gate arch' });
  }
  const gate = { mesh: pc, c: pcCol, open: false, t: 0, x: GATE.x0 - 1.9, z: GATE.z, y0: g };
  W.gate = gate;
  W.updaters.push((dt) => {
    const want = gate.open ? 1 : 0;
    if (gate.t === want) return;
    gate.t = gate.open ? Math.min(1, gate.t + dt * 0.55) : Math.max(0, gate.t - dt * 0.8);
    pc.position.y = gate.y0 + smoothstep(0, 1, gate.t) * 2.5;
    pcCol.enabled = gate.t < 0.6;
  });
  W.arena = { x: F.x, z: F.z, half: S - 1 };
}

// ------------------------------------------------------------------ project kit
const brassM = () => tm('brass', { rough: 0.38, metal: 0.75 });
const tealM = () => tm('teal', { rough: 0.55, metal: 0.3 });
const darkSteel = () => pm('#3a4048', 0.5, { metalness: 0.55 });
// a flanged pipe run through points [x,y,z]: straight lengths, ball fittings at the bends, flanges
function pipeRun(B, pts, r, { mat = tm('pipe', { rough: 0.5, metal: 0.35 }), flange = brassM(), every = 2.6 } = {}) {
  const fl = cached('flange' + r, () => { const g = cyl(r * 1.42, r * 1.42, 0.09, 14); return g; });
  const bolt = cached('fbolt' + r, () => compose(Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [cyl(0.025, 0.025, 0.13, 5), Math.cos(a) * r * 1.22, 0, Math.sin(a) * r * 1.22]; })));
  for (let i = 0; i < pts.length - 1; i++) {
    const { m, len, q } = rodMatrix(pts[i], pts[i + 1]);
    B.addM(cyl(r, r, +len.toFixed(2), 14, TILE.pipe), mat, m);
    const n = Math.max(1, Math.round(len / every));
    for (let k = 0; k <= n; k++) {
      if ((k === 0 && i > 0) || (k === n && i < pts.length - 2)) continue; // bends get a fitting instead
      const t2 = k / n;
      const p = new THREE.Vector3(...pts[i]).lerp(new THREE.Vector3(...pts[i + 1]), Math.min(0.985, Math.max(0.015, t2)));
      const fm = new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1));
      B.addM(fl, flange, fm); B.addM(bolt, darkSteel(), fm);
    }
  }
  for (let i = 1; i < pts.length - 1; i++) {
    B.add(cached('fit' + r, () => new THREE.SphereGeometry(r * 1.22, 14, 10)), mat, ...pts[i]);
  }
}
// riveted tank: concrete plinth, teal shell with brass bands, dome, ladder, gauge, emblem
function dialTex() {
  return cached('dialTex', () => canvasTex(64, 64, (x) => {
    x.fillStyle = '#f4efe0'; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill();
    x.strokeStyle = '#3a3020'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = Math.PI * 0.75 + (i / 8) * Math.PI * 1.5; x.beginPath(); x.moveTo(32 + Math.cos(a) * 22, 32 + Math.sin(a) * 22); x.lineTo(32 + Math.cos(a) * 28, 32 + Math.sin(a) * 28); x.stroke(); }
    x.strokeStyle = '#d03020'; x.lineWidth = 5; x.beginPath(); x.arc(32, 32, 25, Math.PI * 0.05, Math.PI * 0.25); x.stroke();
  }));
}
function gauge(B, parent, x, y, z, ry, s = 1) {
  B.add(cached('gaugeBody', () => lathe([[0, 0], [0.16, 0], [0.17, 0.03], [0.17, 0.09], [0.15, 0.1], [0, 0.1]], 16)), brassM(), x, y, z, Math.PI / 2, ry, 0, s);
  const face = mesh(parent, cached('dialq', () => new THREE.CircleGeometry(0.14, 20)), pm('#ffffff', 0.4, { map: dialTex() }), x + Math.sin(ry) * 0.101 * s, y, z + Math.cos(ry) * 0.101 * s, ry, { cast: false });
  face.scale.setScalar(s);
  const needle = mesh(parent, cached('needle', () => bbox(0.02, 0.12, 0.01, 0.004, 1).translate(0, 0.05, 0)), pm('#202020', 0.5), x + Math.sin(ry) * 0.11 * s, y, z + Math.cos(ry) * 0.11 * s, ry, { cast: false });
  needle.scale.setScalar(s); needle.rotation.z = 1.2;
  return needle;
}
function tankGeo(r, h) {
  return cached(`tank${r},${h}`, () => {
    const shell = lathe([[0, 0], [r + 0.02, 0], [r, 0.5], [r, h - 0.5], [r * 0.93, h - 0.22], [r * 0.72, h + 0.02], [r * 0.38, h + 0.2], [0, h + 0.25]], 32, TILE.teal);
    const plinth = lathe([[0, -0.2], [r + 0.42, -0.2], [r + 0.42, 0.18], [r + 0.34, 0.26], [0, 0.26]], 32, TILE.concrete);
    const bands = compose([0.55, h * 0.38, h * 0.7, h - 0.5].map((y) => [new THREE.TorusGeometry(r + 0.025, 0.055, 6, 40).rotateX(Math.PI / 2), 0, y, 0]).concat([[lathe([[0, 0], [0.42, 0], [0.42, 0.1], [0.34, 0.16], [0.3, 0.22], [0, 0.24]], 16), 0, h + 0.18, 0]]));
    const rail = [], rungs = [];
    for (const s of [-0.24, 0.24]) rail.push([cyl(0.03, 0.03, h - 0.2, 6), r + 0.2, 0.3 + (h - 0.2) / 2, s]);
    for (let y = 0.6; y < h; y += 0.32) rungs.push([cyl(0.02, 0.02, 0.48, 5).rotateX(Math.PI / 2), r + 0.2, y, 0]);
    for (const y of [0.8, h - 0.4]) for (const s of [-0.24, 0.24]) rail.push([cyl(0.025, 0.025, 0.22, 5).rotateZ(Math.PI / 2), r + 0.09, y, s]);
    return { shell, plinth, bands, ladder: compose(rail.concat(rungs)) };
  });
}
function tank(W, root, B, x, z, r, h, ry, face, g, vents) {
  const T = tankGeo(r, h);
  B.add(T.plinth, tm('concrete', { color: '#d8d4cc' }), x, g, z);
  B.add(T.shell, tealM(), x, g + 0.26, z, 0, ry, 0);
  B.add(T.bands, brassM(), x, g + 0.26, z, 0, ry, 0);
  B.add(T.ladder, darkSteel(), x, g + 0.26, z, 0, ry, 0);
  // curved emblem decal facing the yard
  const th = 1.3 / r, ea = face;
  const dec = mesh(root, cached('tdec' + r, () => new THREE.CylinderGeometry(r + 0.012, r + 0.012, 1.3, 10, 1, true, -th / 2, th)), emblemMaterial(), x, g + 0.26 + h * 0.55, z, ea, { cast: false });
  void dec;
  W.physics.add({ type: 'cyl', x, z, r: r + 0.42, top: g + h + 0.6 });
  vents.push({ x, y: g + h + 0.55, z });
}
// Zeelich-tech module building: riveted teal walls with real openings, brass
// corner posts and cornice, a brass barrel roof, round windows, a hazard-
// framed sliding door. Door on the local +z face. Returns the group.
function techBuilding(W, root, x, z, ry, { w, d, h, wins = [], picto = null, roofKit = 'vent', key }) {
  const g = W.H(x, z);
  const grp = new THREE.Group(); grp.position.set(x, g, z); grp.rotation.y = ry; root.add(grp);
  const B = new Batch(grp);
  const t = 0.24, base = 0.32;
  const wallM = tm('teal', { rough: 0.6, metal: 0.25, color: '#e8f4f2' }), brass = brassM();
  const conc = tm('concrete', { color: '#cfcac0' });
  B.add(boxUV(bbox(w + 0.36, base, d + 0.36, 0.05, 1), TILE.concrete), conc, 0, base / 2 - 0.02, 0);
  const door = { x: 0, y: 0, w: 1.2, h: 2.25 };
  const holes = { front: [door], back: [], left: [], right: [] };
  for (const o of wins) holes[o.side].push(o);
  const sides = [
    { n: 'front', len: w, pos: [0, base, d / 2 - t], ry: 0 },
    { n: 'back', len: w, pos: [0, base, -d / 2 + t], ry: Math.PI },
    { n: 'left', len: d - 2 * t, pos: [-w / 2 + t, base, 0], ry: -Math.PI / 2 },
    { n: 'right', len: d - 2 * t, pos: [w / 2 - t, base, 0], ry: Math.PI / 2 },
  ];
  const glass = pm('#7fd8e8', 0.12, { metalness: 0.3, emissive: '#3ab8d0', emissiveIntensity: 0.35 });
  for (const sd of sides) {
    const geo = panelGeo(+sd.len.toFixed(3), h, t, holes[sd.n], TILE.teal);
    const m4 = new THREE.Matrix4().compose(new THREE.Vector3(...sd.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, sd.ry, 0)), new THREE.Vector3(1, 1, 1));
    B.addM(geo, wallM, m4);
    const at = (lx, ly, lz) => new THREE.Vector3(lx, ly, lz).applyMatrix4(m4);
    for (const o of holes[sd.n]) {
      if (o.round) {
        const c = at(o.x, o.y + o.h / 2, t + 0.03);
        B.add(cached('porth' + o.w, () => new THREE.TorusGeometry(o.w / 2 + 0.04, 0.07, 8, 24)), brass, c.x, c.y, c.z, 0, sd.ry, 0);
        const c2 = at(o.x, o.y + o.h / 2, t * 0.4);
        B.add(cached('portg' + o.w, () => new THREE.CircleGeometry(o.w / 2, 20)), glass, c2.x, c2.y, c2.z, 0, sd.ry, 0);
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, c3 = at(o.x + Math.cos(a) * (o.w / 2 + 0.04), o.y + o.h / 2 + Math.sin(a) * (o.w / 2 + 0.04), t + 0.09); B.add(cached('rivet', () => new THREE.SphereGeometry(0.03, 6, 4)), brass, c3.x, c3.y, c3.z); }
      } else if (o.win) {
        const c = at(o.x, o.y + o.h / 2, t * 0.4);
        B.add(bbox(o.w, o.h, 0.04, 0.01, 1), glass, c.x, c.y, c.z, 0, sd.ry, 0);
        for (const [fx, fy, fw, fh] of [[0, -o.h / 2 - 0.06, o.w + 0.3, 0.12], [0, o.h / 2 + 0.06, o.w + 0.3, 0.12], [-o.w / 2 - 0.06, 0, 0.12, o.h], [o.w / 2 + 0.06, 0, 0.12, o.h], [0, 0, 0.05, o.h]]) {
          const c4 = at(o.x + fx, o.y + o.h / 2 + fy, t + 0.03);
          B.add(bbox(fw, fh, 0.1, 0.02, 1), brass, c4.x, c4.y, c4.z, 0, sd.ry, 0);
        }
      } else {
        // sliding door (dark teal, brass bands, a porthole) in a hazard-striped frame
        const c = at(o.x, base * 0 + 1.12, t * 0.35);
        B.add(bbox(1.16, 2.22, 0.08, 0.02, TILE.teal), tm('teal', { rough: 0.5, metal: 0.35, color: '#8ab4b4' }), c.x, c.y, c.z, 0, sd.ry, 0);
        for (const yy of [0.35, 1.9]) { const c5 = at(o.x, yy, t * 0.35 + 0.05); B.add(bbox(1.1, 0.07, 0.03, 0.01, 1), brass, c5.x, c5.y, c5.z, 0, sd.ry, 0); }
        const c6 = at(o.x, 1.45, t * 0.35 + 0.05);
        B.add(cached('dporth', () => new THREE.TorusGeometry(0.17, 0.035, 6, 18)), brass, c6.x, c6.y, c6.z, 0, sd.ry, 0);
        B.add(cached('dportg', () => new THREE.CircleGeometry(0.16, 16)), glass, c6.x, c6.y, c6.z - 0.01 * 0, 0, sd.ry, 0);
        const haz = tm('hazard', { rough: 0.6 });
        for (const [fx, fy, fw, fh] of [[-0.68, 1.15, 0.16, 2.42], [0.68, 1.15, 0.16, 2.42], [0, 2.38, 1.52, 0.16]]) {
          const c7 = at(o.x + fx, fy, t + 0.04);
          B.add(boxUV(bbox(fw, fh, 0.1, 0.02, 1), TILE.hazard), haz, c7.x, c7.y, c7.z, 0, sd.ry, 0);
        }
        // canopy and emblem over the door, a step
        const c8 = at(o.x, 2.72, t + 0.35);
        B.add(cached('canopy', () => { const s = new THREE.Shape(); s.moveTo(-0.95, 0); s.quadraticCurveTo(0, 0.5, 0.95, 0); s.lineTo(0.95, -0.08); s.quadraticCurveTo(0, 0.42, -0.95, -0.08); s.lineTo(-0.95, 0); const gg = new THREE.ExtrudeGeometry(s, { depth: 0.75, bevelEnabled: false }); gg.translate(0, 0, -0.375); return boxUV(gg, TILE.brass); }), brass, c8.x, c8.y, c8.z, 0, sd.ry, 0);
        const c9 = at(o.x, -base + 0.1, t + 0.45);
        B.add(boxUV(bbox(1.7, 0.2, 0.7, 0.04, 1), TILE.deck), tm('deck', { rough: 0.6, metal: 0.3 }), c9.x, c9.y, c9.z, 0, sd.ry, 0);
        if (picto) {
          const cp = at(o.x + 1.02, 1.55, t + 0.04);
          B.add(bbox(0.5, 0.5, 0.04, 0.02, 1), brass, cp.x, cp.y, cp.z, 0, sd.ry, 0);
          const pq = mesh(grp, cached('pictq', () => new THREE.PlaneGeometry(0.42, 0.42)), pm('#ffffff', 0.6, { map: picto }), cp.x + Math.sin(sd.ry) * 0.025, cp.y, cp.z + Math.cos(sd.ry) * 0.025, sd.ry, { cast: false });
          void pq;
        }
      }
    }
  }
  // brass corner posts, base band and cornice
  for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.add(bbox(0.36, h + 0.1, 0.36, 0.06, 1), brass, cx * (w / 2 - 0.05), base + h / 2, cz * (d / 2 - 0.05));
  for (const sz of [-1, 1]) { B.add(boxUV(bbox(w + 0.34, 0.28, 0.32, 0.05, 1), TILE.brass), brass, 0, base + h, sz * (d / 2)); B.add(boxUV(bbox(w + 0.04, 0.2, 0.3, 0.04, 1), TILE.teal), tm('teal', { color: '#80a8a8', rough: 0.6 }), 0, base + 0.1, sz * (d / 2 + 0.02)); }
  for (const sx of [-1, 1]) { B.add(boxUV(bbox(0.32, 0.28, d + 0.34, 0.05, 1), TILE.brass), brass, sx * (w / 2), base + h, 0); B.add(boxUV(bbox(0.3, 0.2, d, 0.04, 1), TILE.teal), tm('teal', { color: '#80a8a8', rough: 0.6 }), sx * (w / 2 + 0.02), base + 0.1, 0); }
  // barrel roof along x with closed ends
  const rise = 0.75, a = w / 2 + 0.35;
  const roof = cached(`broof${w},${d}`, () => {
    const s = new THREE.Shape();
    s.moveTo(-a, 0); s.quadraticCurveTo(0, 2 * rise, a, 0); s.lineTo(a, -0.16); s.quadraticCurveTo(0, 2 * rise - 0.16, -a, -0.16); s.lineTo(-a, 0);
    const gg = new THREE.ExtrudeGeometry(s, { depth: d + 0.7, bevelEnabled: false, curveSegments: 16 });
    gg.translate(0, 0, -(d + 0.7) / 2);
    return boxUV(gg, TILE.brass);
  });
  B.add(roof, tm('brass', { rough: 0.45, metal: 0.6, color: '#d8c8a8' }), 0, base + h + 0.12, 0);
  const endG = cached(`broofE${w}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(0, 2 * (rise - 0.1), w / 2, 0); s.lineTo(-w / 2, 0); const gg = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 16 }); gg.translate(0, 0, -d / 2); return boxUV(gg, TILE.teal); });
  B.add(endG, wallM, 0, base + h + 0.1, 0);
  const em = mesh(grp, cached('emq', () => new THREE.PlaneGeometry(1, 1)), emblemMaterial(), 0, base + h + 0.12 + rise * 0.42, d / 2 + 0.012, 0, { cast: false });
  em.scale.setScalar(0.56);
  // seam ribs over the roof
  for (let k = -2; k <= 2; k++) B.add(cached(`rib${w}`, () => { const pts = []; for (let i = 0; i <= 12; i++) { const u = -1 + i / 6; pts.push([u * a, (1 - u * u) * rise + 0.02, 0]); } return tube(pts, 0.04, 6, 1); }), brass, 0, base + h + 0.12, k * (d + 0.5) / 5);
  // roof kit
  const ry0 = base + h + 0.12 + rise;
  if (roofKit === 'vent') {
    B.add(boxUV(bbox(1.0, 0.5, 0.9, 0.06, 1), TILE.teal), tealM(), -w * 0.22, ry0 - 0.05, 0);
    B.add(cached('fanring', () => new THREE.TorusGeometry(0.34, 0.05, 6, 20).rotateX(Math.PI / 2)), brass, -w * 0.22, ry0 + 0.22, 0);
    B.add(cyl(0.02, 0.02, 1.6, 5, 1), darkSteel(), w * 0.3, ry0 + 0.6, 0.2);
    B.add(cached('antball', () => new THREE.SphereGeometry(0.07, 8, 6)), glowCyan(), w * 0.3, ry0 + 1.42, 0.2);
  } else {
    // dish antenna on a tripod and a beacon cupola
    const dish = cached('dish', () => lathe([[0, 0], [0.3, 0.02], [0.6, 0.12], [0.75, 0.24], [0.73, 0.26], [0.58, 0.15], [0.29, 0.06], [0, 0.04]], 20));
    B.add(dish, tm('concrete', { color: '#f0eee8', rough: 0.5 }), w * 0.22, ry0 + 0.75, 0, -0.7, 0.6, 0);
    B.add(cyl(0.05, 0.07, 0.8, 8, 1), darkSteel(), w * 0.22, ry0 + 0.3, 0);
    B.add(cyl(0.02, 0.02, 0.5, 5, 1), brass, w * 0.22 + 0.15, ry0 + 0.95, 0.12, -0.7, 0.6, 0);
    B.add(lathe([[0, 0], [0.42, 0], [0.42, 0.2], [0.34, 0.24], [0.34, 0.6], [0.4, 0.62], [0.3, 0.82], [0.08, 0.9], [0, 0.92]], 16), brass, -w * 0.25, ry0 - 0.1, 0);
    B.add(cached('beacon', () => new THREE.SphereGeometry(0.22, 14, 10)), glowCyan(), -w * 0.25, ry0 + 0.32, 0);
  }
  B.build();
  const bc = W.physics.add({ type: 'box', x, z, hw: w / 2 + 0.2, hd: d / 2 + 0.2, rot: ry, top: g + base + h + 1.0 });
  {   // (WORLD-FIX, src/game/worldfit.js: in the walls' own coordinates, y up from the panels' foot)
    const sh = W._shift || { x: 0, z: 0 }, ops = [];
    for (const [side, list] of Object.entries(holes)) for (const o of list) {
      if (o === door) {
        ops.push({ side, kind: 'door', x0: o.x - 0.76, x1: o.x + 0.76, y0: 0, y1: 2.46 }, { side, kind: 'sign', x0: o.x - 0.95, x1: o.x + 0.95, y0: 2.6, y1: 3.1 }, { side, kind: 'step', x0: o.x - 0.85, x1: o.x + 0.85, y0: -base, y1: -base + 0.2 });
        if (picto) ops.push({ side, kind: 'sign', x0: o.x + 0.77, x1: o.x + 1.27, y0: 1.3, y1: 1.8 });
      } else ops.push({ side, kind: 'window', x0: o.x - o.w / 2 - (o.round ? 0.11 : 0.12), x1: o.x + o.w / 2 + (o.round ? 0.11 : 0.12), y0: o.y - (o.round ? 0.11 : 0.12), y1: o.y + o.h + (o.round ? 0.11 : 0.12) });
    }
    fitAdd({ region: 'citadel', name: 'project building ' + key, x: x + sh.x, z: z + sh.z, ry, oy: g + base, w, d, base: -base - 0.02, plinth: -0.02, floor: 0, steps: base + 0.25,
      sides: { front: w / 2 - 0.23, back: w / 2 - 0.23, left: d / 2 - 0.23, right: d / 2 - 0.23 }, top: { front: h - 0.14, back: h - 0.14, left: h - 0.14, right: h - 0.14 }, openings: ops });
  }
  const f = frame(x, z, ry);
  const [dx, dz] = f(0, d / 2 + 1.0);
  // walls and the barrel roof (its crown along local z, falling to the eaves across x; the roof kit is too slight)
  addOccluder(W, { kind: 'box', x, z, rot: ry, hw: a, hd: d / 2 + 0.35, y0: g - 1, y1: g + base + h + 0.12 + rise + 0.06, slope: rise / a, name: 'project building ' + key }, bc);
  void key;
  return { grp, door: { x: dx, z: dz } };
}
function pictoTex(kind) {
  return cached('picto' + kind, () => canvasTex(64, 64, (x) => {
    x.fillStyle = '#16403f'; x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#bff8ff'; x.strokeStyle = '#bff8ff'; x.lineWidth = 3;
    if (kind === 'office') { x.fillRect(16, 12, 26, 34); x.fillStyle = '#16403f'; for (let i = 0; i < 4; i++) x.fillRect(20, 18 + i * 7, 18, 2.5); x.fillStyle = '#bff8ff'; x.fillRect(22, 18, 26, 34); x.fillStyle = '#16403f'; for (let i = 0; i < 4; i++) x.fillRect(26, 24 + i * 7, 18, 2.5); }
    else { x.beginPath(); x.arc(32, 36, 20, Math.PI, 0); x.stroke(); x.beginPath(); x.moveTo(32, 36); x.lineTo(46, 22); x.stroke(); x.beginPath(); x.arc(32, 36, 4, 0, 7); x.fill(); x.fillRect(10, 44, 44, 6); }
  }));
}

// glow textures for the shaft and the transit beam
function radialTex(stops) {
  return cached('radial' + stops.join(), () => canvasTex(128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(([k, c]) => g.addColorStop(k, c));
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  }));
}
function beamTex() {
  return cached('beamTex', () => {
    const t = canvasTex(64, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, 'rgba(220,255,255,1)'); g.addColorStop(0.25, 'rgba(120,240,255,0.7)'); g.addColorStop(1, 'rgba(60,200,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 18; i++) { x.fillStyle = `rgba(0,0,0,${0.15 + Math.random() * 0.3})`; x.fillRect(Math.random() * w, 0, 2 + Math.random() * 6, h); }
    });
    t.wrapS = THREE.RepeatWrapping;
    return t;
  });
}
// Otringal's horned ring arch, sculpted as one smooth piece (ring in the YZ plane)
function archGeo() {
  return cached('arch', () => {
    const Rc = 1.75, tr = 0.27, cy = 1.62;
    const prims = [];
    const N = 22;
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2;
      prims.push({ type: 'cone', a: [0, cy + Math.sin(a0) * Rc, Math.cos(a0) * Rc], b: [0, cy + Math.sin(a1) * Rc, Math.cos(a1) * Rc], r1: tr, r2: tr, mat: 'r', group: 'ring' });
    }
    for (const s of [-1, 1]) {
      const p0 = [0, cy + Math.sin(0.95) * Rc, s * Math.cos(0.95) * Rc];
      const chain = [p0, [0, cy + 2.05, s * 1.62], [0, cy + 2.75, s * 2.02], [0, cy + 3.4, s * 2.0], [0, cy + 3.85, s * 1.62]];
      const rr = [0.33, 0.27, 0.19, 0.11, 0.035];
      for (let k = 0; k < chain.length - 1; k++) prims.push({ type: 'cone', a: chain[k], b: chain[k + 1], r1: rr[k], r2: rr[k + 1], mat: k > 2 ? 't' : 'h', group: 'horn' + s, sz: 0.85 });
      // feet clasping the ring
      prims.push({ type: 'box', c: [0, 0.32, s * 1.32], h: [0.42, 0.34, 0.5], round: 0.12, mat: 'f', group: 'foot' + s });
      prims.push({ type: 'cone', a: [0, 0.5, s * 1.25], b: [0, cy + Math.sin(-0.75) * Rc, s * Math.cos(-0.75) * Rc], r1: 0.3, r2: 0.22, mat: 'f', group: 'foot' + s });
    }
    return sculptRigid({ key: 'arch', prims, groups: { ring: 0.05, horn1: 0.12, 'horn-1': 0.12, foot1: 0.1, 'foot-1': 0.1 }, joinK: 0.14,
      colors: { r: '#2f8c8a', h: '#2a8280', t: '#1f6664', f: '#c89a48' },
      paint: (p, m, c) => { c.offsetHSL(0, 0, Math.sin(p.y * 7 + p.z * 5) * 0.025 + (m === 'r' ? Math.max(0, p.x) * 0.15 : 0)); },
      bounds: { min: [-0.5, -0.05, -2.45], max: [0.5, cy + 4.0, 2.45] }, cell: 0.055 });
  });
}

function buildStation(W0, root, r) {
  const g = W0.H(STATION.x, STATION.z);
  buildFortress(W0, root, g);
  // (design coordinates from here on: see siteW)
  const d = SHIFT.station, W = siteW(W0, d), F = STATION0;
  const P = W.physics;
  const grp = new THREE.Group(); grp.name = 'station'; grp.position.set(d.x, 0, d.z); root.add(grp);
  const B = new Batch(grp);
  const vents = [];
  const anim = { drill: null, block: null, needles: [], pistons: [], fans: [] };
  const haz = tm('hazard', { rough: 0.6 }), deck = tm('deck', { rough: 0.6, metal: 0.3 });
  const conc = tm('concrete', { color: '#d8d4cc' });

  // --- the bore: concrete pad, deck plates with hazard borders, the shaft collar, the derrick
  const BX = BORE0.x, BZ = BORE0.z;
  {
    B.add(boxUV(bbox(9.6, 0.26, 9.6, 0.06, 1), TILE.concrete), conc, BX, g + 0.11, BZ);
    B.add(boxUV(bbox(8.8, 0.06, 8.8, 0.02, 1), TILE.deck), deck, BX, g + 0.26, BZ);
    for (const s of [-1, 1]) {
      B.add(boxUV(bbox(8.8, 0.07, 0.32, 0.02, 1), TILE.hazard), haz, BX, g + 0.27, BZ + s * 4.25);
      B.add(boxUV(bbox(0.32, 0.07, 8.2, 0.02, 1), TILE.hazard), haz, BX + s * 4.25, g + 0.27, BZ);
    }
    P.add({ type: 'box', x: BX, z: BZ, hw: 4.8, hd: 4.8, rot: 0, top: g + 0.29, seeThrough: true });
    // shaft collar: teal steel ring with a brass lip and bolted flange
    // (OVERLAP-1: up the outside and down the inside, so its faces look out of the steel, as the pad's below)
    const collar = lathe([[2.82, 0.0], [2.82, 0.3], [2.62, 0.4], [2.66, 1.06], [2.62, 1.16], [2.12, 1.16], [2.0, 1.05], [2.0, 0.0]], 40, TILE.teal);
    B.add(collar, tealM(), BX, g + 0.28, BZ);
    B.add(cached('lip', () => new THREE.TorusGeometry(2.38, 0.07, 6, 48).rotateX(Math.PI / 2)), brassM(), BX, g + 0.28 + 1.17, BZ);
    const bolts = [];
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; bolts.push({ x: BX + Math.cos(a) * 2.72, y: g + 0.28 + 0.34, z: BZ + Math.sin(a) * 2.72 }); }
    instances(grp, cached('hexbolt', () => cyl(0.06, 0.06, 0.1, 6)), darkSteel(), bolts, { cast: false });
    // inside: dark walls glowing from below, the cyan core
    const inner = new THREE.CylinderGeometry(1.98, 1.98, 1.06, 32, 4, true);
    { const c = [], p = inner.attributes.position; for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + 0.53) / 1.06; const col = new THREE.Color('#5ff0ff').lerp(new THREE.Color('#0c1a20'), Math.pow(k, 0.6)); c.push(col.r, col.g, col.b); } inner.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
    mesh(grp, inner, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }), BX, g + 0.28 + 0.53, BZ, 0, { cast: false });
    const coreMat = new THREE.MeshBasicMaterial({ map: radialTex([[0, '#ffffff'], [0.18, '#c8ffff'], [0.45, '#2ad8f0'], [0.8, '#0a4a5a'], [1, '#081820']]), toneMapped: false });
    const core = mesh(grp, new THREE.CircleGeometry(1.99, 40).rotateX(-Math.PI / 2), coreMat, BX, g + 0.3, BZ, 0, { cast: false });
    core.receiveShadow = false;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex([[0, 'rgba(160,250,255,0.9)'], [0.4, 'rgba(60,210,255,0.35)'], [1, 'rgba(0,120,200,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    halo.position.set(BX, g + 1.4, BZ); halo.scale.set(5.5, 3.2, 1); grp.add(halo);
    const coreLight = new THREE.PointLight('#5ae8ff', 6, 12, 2); coreLight.position.set(BX, g + 1.2, BZ); grp.add(coreLight);
    anim.core = { coreMat, halo, coreLight };
    // AUDIT-FIX (the user's P52, "it's hollow": the collar read as a drum with no top, its inside open to the camera): a
    // steel grating over the shaft at the lip, a ring and bars every 0.3 m with the drill string's hole in the middle; the
    // core's glow shows between the bars. (The collider was always whole: nobody walked in)
    {
      const gy = g + 0.28 + 1.1, R = 2.06, bars = [];
      for (let u = -R + 0.25; u < R - 0.1; u += 0.3) {
        const half = Math.sqrt(R * R - u * u);
        for (const [a, b] of Math.abs(u) < 0.42 ? [[-half, -0.42], [0.42, half]] : [[-half, half]]) {
          const len = b - a, mid = (a + b) / 2;
          bars.push([len, u, mid]);
        }
      }
      for (const [len, u, mid] of bars) {
        B.add(bbox(0.05, 0.06, len, 0.01, 1), darkSteel(), BX + u, gy, BZ + mid);
        B.add(bbox(len, 0.04, 0.04, 0.01, 1), darkSteel(), BX + mid, gy + 0.045, BZ + u);
      }
      B.add(cached('grateRing', () => new THREE.TorusGeometry(R, 0.05, 6, 48).rotateX(Math.PI / 2)), darkSteel(), BX, gy, BZ);
      B.add(cached('grateHole', () => new THREE.TorusGeometry(0.42, 0.04, 6, 20).rotateX(Math.PI / 2)), darkSteel(), BX, gy + 0.02, BZ);
    }
    // cross beams carrying the rotary table
    for (const ry of [0, Math.PI / 2]) B.add(boxUV(bbox(5.4, 0.22, 0.3, 0.03, 1), TILE.teal), tealM(), BX, g + 0.28 + 1.27, BZ, 0, ry, 0);
    B.add(lathe([[0, 0], [0.75, 0], [0.78, 0.06], [0.78, 0.18], [0.6, 0.24], [0.2, 0.26], [0, 0.26]], 24), brassM(), BX, g + 0.28 + 1.36, BZ);
    P.add({ type: 'cyl', x: BX, z: BZ, r: 2.85, top: g + 0.28 + 1.4 });
    // derrick: four brass legs tapering to the crown, teal girts and X braces
    const y0 = g + 0.29, Ht = 11.5, b0 = 2.85, b1 = 0.72;
    const hwAt = (y) => b0 + (b1 - b0) * (y / Ht);
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const [cx, cz] of corners) member(B, [BX + cx * b0, y0, BZ + cz * b0], [BX + cx * b1, y0 + Ht, BZ + cz * b1], 0.24, brassM(), 1.2);
    const lv = [0.15, 2.6, 5.0, 7.3, 9.5, 11.3];
    for (let i = 0; i < lv.length; i++) {
      const y = lv[i], hw = hwAt(y);
      for (let k = 0; k < 4; k++) {
        const [ax, az] = corners[k], [bx, bz] = corners[(k + 1) % 4];
        member(B, [BX + ax * hw, y0 + y, BZ + az * hw], [BX + bx * hw, y0 + y, BZ + bz * hw], i === 0 ? 0.2 : 0.14, tealM(), 1.2);
        // (FEET-66B: the bottom girt lies 15 cm over the deck: its top a floor, stepped over, his feet were through it)
        if (i === 0) P.add({ type: 'box', x: BX + (ax + bx) / 2 * hw, z: BZ + (az + bz) / 2 * hw, hw: az === bz ? hw + 0.1 : 0.1, hd: az === bz ? 0.1 : hw + 0.1, rot: 0, top: y0 + y + 0.1, seeThrough: true });
        if (i < lv.length - 1) {
          const y2 = lv[i + 1], hw2 = hwAt(y2);
          member(B, [BX + ax * hw, y0 + y, BZ + az * hw], [BX + bx * hw2, y0 + y2, BZ + bz * hw2], 0.09, tealM(), 1.2);
          member(B, [BX + bx * hw, y0 + y, BZ + bz * hw], [BX + ax * hw2, y0 + y2, BZ + az * hw2], 0.09, tealM(), 1.2);
        }
      }
    }
    // feet plates, a hazard-striped band at the working platform, the crown block
    for (const [cx, cz] of corners) {
      B.add(boxUV(bbox(0.7, 0.14, 0.7, 0.03, 1), TILE.brass), brassM(), BX + cx * b0, y0 + 0.07, BZ + cz * b0);
      P.add({ type: 'cyl', x: BX + cx * b0, z: BZ + cz * b0, r: 0.4, top: g + Ht, seeThrough: true });
    }
    const wy = 5.0, whw = hwAt(wy) + 0.35;
    for (const s of [-1, 1]) {
      B.add(boxUV(bbox(whw * 2, 0.08, 0.7, 0.02, 1), TILE.deck), deck, BX, y0 + wy + 0.12, BZ + s * (whw - 0.35));
      B.add(boxUV(bbox(0.7, 0.08, whw * 2 - 1.4, 0.02, 1), TILE.deck), deck, BX + s * (whw - 0.35), y0 + wy + 0.12, BZ);
      B.add(boxUV(bbox(whw * 2 + 0.06, 0.16, 0.06, 0.02, 1), TILE.hazard), haz, BX, y0 + wy + 0.1, BZ + s * whw);
      B.add(boxUV(bbox(0.06, 0.16, whw * 2, 0.02, 1), TILE.hazard), haz, BX + s * whw, y0 + wy + 0.1, BZ);
      for (const yy of [0.55, 1.05]) { B.add(cyl(0.03, 0.03, whw * 2, 6).rotateZ(Math.PI / 2), brassM(), BX, y0 + wy + 0.15 + yy, BZ + s * whw); B.add(cyl(0.03, 0.03, whw * 2, 6).rotateX(Math.PI / 2), brassM(), BX + s * whw, y0 + wy + 0.15 + yy, BZ); }
    }
    B.add(boxUV(bbox(2.1, 0.75, 2.1, 0.1, 1), TILE.teal), tealM(), BX, y0 + Ht + 0.3, BZ);
    B.add(boxUV(bbox(2.3, 0.14, 2.3, 0.05, 1), TILE.brass), brassM(), BX, y0 + Ht + 0.72, BZ);
    for (const s of [-0.35, 0.35]) B.add(cached('sheave', () => new THREE.TorusGeometry(0.42, 0.09, 8, 22)), brassM(), BX + s, y0 + Ht + 1.05, BZ);
    B.add(cyl(0.025, 0.025, 2.2, 5, 1), darkSteel(), BX + 0.7, y0 + Ht + 1.8, BZ + 0.7);
    B.add(cached('antball', () => new THREE.SphereGeometry(0.07, 8, 6)), glowCyan(), BX + 0.7, y0 + Ht + 2.9, BZ + 0.7);
    B.add(cached('beacon', () => new THREE.SphereGeometry(0.22, 14, 10)), glowCyan(), BX, y0 + Ht + 0.95, BZ, 0, 0, 0, 0.7);
    for (const s of [-1, 1]) { const e = mesh(grp, cached('emq', () => new THREE.PlaneGeometry(1, 1)), emblemMaterial(), BX, y0 + Ht + 0.3, BZ + s * 1.06, s > 0 ? 0 : Math.PI, { cast: false }); e.scale.setScalar(0.66); }
    // drill string, travelling block on its cables
    const drill = new THREE.Group(); drill.position.set(BX, 0, BZ); grp.add(drill);
    mesh(drill, cyl(0.13, 0.13, Ht - 1.6, 10, 1), tm('brass', { rough: 0.3, metal: 0.8, color: '#e0d0b0' }), 0, y0 + 0.6 + (Ht - 1.6) / 2, 0);
    mesh(drill, bbox(0.42, 0.9, 0.42, 0.05, 1), tealM(), 0, y0 + 2.6, 0);
    for (let k = 0; k < 3; k++) mesh(drill, cyl(0.2, 0.2, 0.12, 12), brassM(), 0, y0 + 1.7 + k * 2.6, 0);
    anim.drill = drill;
    const block = new THREE.Group(); block.position.set(BX, y0 + 8.4, BZ); grp.add(block);
    mesh(block, bbox(0.75, 1.0, 0.5, 0.1, 1), tm('teal', { color: '#f0c040', rough: 0.5 }), 0, 0, 0);
    mesh(block, boxUV(bbox(0.78, 0.22, 0.53, 0.04, 1), TILE.hazard), haz, 0, -0.42, 0);
    for (const s of [-0.25, 0.25]) mesh(block, cyl(0.02, 0.02, 2.6, 4), darkSteel(), s, 1.8, 0);
    anim.block = block;
    // SHAFT-CITADEL: the blast doors Vesk shuts at the end of chapter 3 (st.setSealed): two dark steel leaves across the
    // collar under the rotary table, a hazard band where they meet, a red lamp on the lip. Open (slid apart into the
    // collar wall, hidden) in every other chapter; they part when the network's code goes out (chapter 10)
    const lid = new THREE.Group(); lid.position.set(BX, g + 0.28 + 0.98, BZ); lid.visible = false; grp.add(lid);
    const leafM = darkSteel(), leaves = [];
    for (const s of [-1, 1]) {
      const leaf = new THREE.Group(); lid.add(leaf); leaves.push({ leaf, s });
      const half = new THREE.CylinderGeometry(1.97, 1.97, 0.14, 32, 1, false, s > 0 ? 0 : Math.PI, Math.PI);
      mesh(leaf, half, leafM, 0, 0, 0, 0, { cast: false });
      mesh(leaf, boxUV(bbox(0.22, 0.03, 3.9, 0.01, 1), TILE.hazard), haz, s * 0.11, 0.085, 0, 0, { cast: false });
      for (const z of [-1.1, 0, 1.1]) mesh(leaf, cyl(0.07, 0.07, 0.05, 8), brassM(), s * 0.9, 0.09, z, 0, { cast: false });
    }
    const redM = new THREE.MeshBasicMaterial({ color: '#ff3020', toneMapped: false });
    const red = mesh(lid, cached('sealLamp', () => new THREE.SphereGeometry(0.2, 12, 8)), redM, 0, 1.05, 2.45, 0, { cast: false });
    mesh(lid, cyl(0.05, 0.05, 0.9, 6), darkSteel(), 0, 0.5, 2.45, 0, { cast: false });
    anim.lid = { lid, leaves, red, redM, sealed: false, k: 0 };   // (no light of its own: a light more in the scene recompiles every material)
  }

  // --- tanks along the north wall, pipes to the bore and across the gate lane to the pump
  tank(W, grp, B, 40.2, 27.9, 2.0, 5.0, Math.PI * 0.5, Math.PI * 0.8, g, vents);
  tank(W, grp, B, 44.6, 27.0, 1.45, 3.7, Math.PI * 0.62, Math.PI * 0.95, g, vents);
  anim.needles.push(gauge(B, grp, 42.18, g + 1.7, 28.4, Math.PI / 2));
  pipeRun(B, [[42.1, g + 0.75, 27.5], [43.3, g + 0.75, 27.5]], 0.22);
  pipeRun(B, [[46.0, g + 0.75, 27.0], [47.4, g + 0.75, 27.0], [47.4, g + 0.75, 29.6], [49.1, g + 0.75, 29.6]], 0.22);
  for (const [x, z] of [[47.4, 28.2]]) { B.add(boxUV(bbox(0.5, 0.55, 0.5, 0.04, 1), TILE.concrete), conc, x, g + 0.27, z); }
  P.add({ type: 'box', x: 47.4, z: 28.3, hw: 0.4, hd: 1.4, rot: 0, top: g + 1.0, noStand: true, seeThrough: true });
  // the big main: up from tank 1, over the gate lane on a trestle bridge, down to the pump
  const yB = g + 4.3;
  const MX = 39.4;
  pipeRun(B, [[MX, g + 1.0, 29.6], [MX, yB, 29.6], [MX, yB, 41.4], [MX, g + 0.85, 41.4], [MX, g + 0.85, 43.7], [38.75, g + 0.85, 43.7]], 0.26);
  for (const z of [32.6, 39.6]) {
    for (const s of [-1, 1]) member(B, [MX + s * 1.1, g, z], [MX + s * 0.2, yB - 0.3, z], 0.18, tealM(), 1.2);
    B.add(boxUV(bbox(2.0, 0.18, 0.3, 0.03, 1), TILE.teal), tealM(), MX, yB - 0.32, z);
    B.add(cached('saddle', () => new THREE.TorusGeometry(0.29, 0.05, 6, 16, Math.PI).rotateZ(Math.PI)), brassM(), MX, yB, z, 0, 0, 0);
    for (const s of [-1, 1]) { B.add(boxUV(bbox(0.5, 0.12, 0.5, 0.02, 1), TILE.brass), brassM(), MX + s * 1.1, g + 0.06, z); P.add({ type: 'cyl', x: MX + s * 1.05, z, r: 0.22, top: yB, seeThrough: true }); }
  }
  // a project sign hung under the bridge over the lane
  {
    B.add(boxUV(bbox(0.12, 1.1, 2.6, 0.03, 1), TILE.brass), brassM(), MX, yB - 1.0, 36.0);
    for (const s of [-1, 1]) B.add(cyl(0.02, 0.02, 0.55, 5, 1), darkSteel(), MX, yB - 0.42, 36.0 + s * 1.1);
    for (const s of [-1, 1]) { const e = mesh(grp, cached('emq', () => new THREE.PlaneGeometry(1, 1)), emblemMaterial(), MX + s * 0.07, yB - 1.0, 36.0, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cast: false }); e.scale.setScalar(0.9); }
  }
  P.add({ type: 'cyl', x: MX, z: 29.6, r: 0.4, top: yB, seeThrough: true });
  P.add({ type: 'box', x: MX, z: 42.5, hw: 0.35, hd: 1.3, rot: 0, top: g + 1.2, noStand: true, seeThrough: true });
  // pump: concrete bed, pump casing, ribbed motor, flywheel; the main leaves through the west wall
  {
    const PX = 38.0, PZ = 43.9;
    B.add(boxUV(bbox(2.6, 0.3, 2.2, 0.05, 1), TILE.concrete), conc, PX, g + 0.13, PZ);
    B.add(lathe([[0, -0.55], [0.5, -0.55], [0.58, -0.4], [0.58, 0.4], [0.5, 0.55], [0, 0.55]], 20, TILE.teal).rotateZ(Math.PI / 2), tealM(), PX + 0.2, g + 0.85, PZ - 0.2);
    const motor = cached('motor', () => { const pts = [[0, -0.45]]; for (let i = 0; i <= 12; i++) pts.push([i % 2 ? 0.4 : 0.44, -0.45 + i * 0.075]); pts.push([0, 0.45]); return lathe(pts, 18).rotateX(Math.PI / 2); });
    B.add(motor, brassM(), PX + 0.2, g + 0.85, PZ + 0.75);
    const fly = mesh(grp, cached('flywheel', () => compose([[new THREE.TorusGeometry(0.42, 0.07, 8, 24)], ...[0, 1, 2].map((k) => [bbox(0.84, 0.06, 0.05, 0.01, 1), 0, 0, 0, 0, 0, (k * Math.PI) / 3]), [cyl(0.1, 0.1, 0.12, 10).rotateX(Math.PI / 2)]])), darkSteel(), PX + 0.2, g + 0.85, PZ + 1.32);
    anim.fans.push(fly);
    anim.needles.push(gauge(B, grp, PX - 0.45, g + 1.45, PZ - 0.2, -Math.PI / 2, 1.2));
    pipeRun(B, [[PX - 0.35, g + 0.85, PZ - 0.2], [PX - 1.0, g + 0.85, PZ - 0.2], [PX - 1.0, g + 2.9, PZ - 0.2], [33.4, g + 2.9, PZ - 0.2]], 0.26);
    P.add({ type: 'box', x: PX, z: PZ, hw: 1.35, hd: 1.15, rot: 0, top: g + 1.6, noStand: true, seeThrough: true });
    vents.push({ x: PX + 0.2, y: g + 1.5, z: PZ - 0.2, small: true });
    // P58-HW (the user, 17.11, "Twinsen is hidden" at the station; found on the GTX 1050, 21.11): the big main and the pump's
    // riser gave the camera no shape, so a shot stood behind them with him only as his outline — in the corner between the
    // main's drop, the barrels and the fort wall (Follow: up to 4 s), and along the main and the riser in the Fixed view
    // (up to 16 s). Their shapes now, as the huts': the camera rises over them by LBA2's rule. The bridge over the gate lane
    // is passed through while he walks under it (occlude.js: volumes he stands under are left out).
    addOccluder(W, { kind: 'box', x: MX, z: 35.5, hw: 0.4, hd: 6.2, y0: yB - 0.4, y1: yB + 0.35, name: 'station main, the bridge' });
    // (FIX-PASS 22.11: the project's sign hung under the bridge over the lane (1.1 × 2.6 m, 2.75 m over the paving) had no
    //  shape: the Follow camera came to rest a hand's breadth behind it with him on the far side, and in the Fixed view
    //  it stood in front of him a step west of the bridge. Its own volume, under the bridge's, as the huts': a shot rises
    //  over it and the camera keeps out of it; under it he is under the bridge, which is left out as before)
    addOccluder(W, { kind: 'box', x: MX, z: 36.0, hw: 0.14, hd: 1.35, y0: yB - 1.6, y1: yB - 0.4, name: 'station main, the lane sign' });
    addOccluder(W, { kind: 'box', x: MX, z: 41.4, hw: 0.4, hd: 0.4, y0: g, y1: yB + 0.35, name: 'station main, the drop' });
    // (CAM-FIXTOP, 22.11: the bridge's two A-frame trestles as the camera's own volumes — occlude.js camOnly: LBA2's rule
    //  passes through them, as OVERLAP-3 wanted (a solid one tipped the Fixed shot to its top-down limit over an open
    //  frame), but the strict lines see them, so the Fixed view's last resort does not stand behind a leg or the cap beam.
    //  Each leaning leg as three steps of its lean, the cap beam whole)
    for (const z of [32.6, 39.6]) {
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const xa = MX + s * (1.1 - 0.3 * i), xb = MX + s * (1.1 - 0.3 * (i + 1)), y0 = g + ((yB - 0.3 - g) * i) / 3, y1 = g + ((yB - 0.3 - g) * (i + 1)) / 3;
        addOccluder(W, { kind: 'box', camOnly: true, x: (xa + xb) / 2, z, hw: 0.15 + 0.12, hd: 0.12, y0, y1, name: 'station main, a trestle leg' });
      }
      addOccluder(W, { kind: 'box', camOnly: true, x: MX, z, hw: 1.0, hd: 0.15, y0: yB - 0.41, y1: yB - 0.23, name: 'station main, a trestle cap' });
    }
    addOccluder(W, { kind: 'box', x: PX - 1.0, z: PZ - 0.2, hw: 0.35, hd: 0.35, y0: g, y1: g + 3.2, name: 'pump riser' });
    addOccluder(W, { kind: 'box', x: (PX - 1.0 + 33.4) / 2, z: PZ - 0.2, hw: (PX - 1.0 - 33.4) / 2 + 0.3, hd: 0.35, y0: g + 2.55, y1: g + 3.25, name: 'pump riser, the run west' });
  }

  // --- office and control buildings, doors facing the yard (north)
  const office = techBuilding(W, grp, 43.2, 45.5, Math.PI, { key: 'office', w: 6.2, d: 4.4, h: 3.0, picto: pictoTex('office'), roofKit: 'vent',
    wins: [{ side: 'front', x: -1.9, y: 1.0, w: 0.85, h: 0.85, round: true }, { side: 'front', x: 1.9, y: 1.0, w: 0.85, h: 0.85, round: true }, { side: 'left', x: 0, y: 1.0, w: 0.85, h: 0.85, round: true }, { side: 'right', x: 0, y: 1.0, w: 0.85, h: 0.85, round: true }, { side: 'back', x: -1.5, y: 1.0, w: 0.85, h: 0.85, round: true }, { side: 'back', x: 1.5, y: 1.0, w: 0.85, h: 0.85, round: true }] });
  const control = techBuilding(W, grp, 50.3, 45.6, Math.PI, { key: 'control', w: 5.0, d: 4.2, h: 3.0, picto: pictoTex('control'), roofKit: 'dish',
    wins: [{ side: 'front', x: -1.6, y: 1.0, w: 0.75, h: 1.0, win: true }, { side: 'front', x: 1.8, y: 1.0, w: 0.6, h: 1.0, win: true }, /* (WORLD-FIX: 1.75 × 0.75 put the frame under the door's sign) */ { side: 'right', x: 0, y: 1.0, w: 0.8, h: 0.8, round: true }, { side: 'left', x: 0, y: 1.0, w: 0.8, h: 0.8, round: true }] });

  // --- transit beam pad: stepped round platform, hazard ring, emitter, the horned arch, the light column
  const BP = { x: 56.4, z: 40.4 };
  const padTop = g + 0.48;
  {
    // (OVERLAP-1: the profile runs from the foot up, so the faces look out: drawn from the top down it was inside out —
    //  the top and the steps were not drawn from above and its floor, facing up at the ground's very height, flickered
    //  with the ground)
    const plat = boxUV(lathe([[0, 0.0], [3.12, 0.0], [3.08, 0.2], [3.0, 0.26], [2.55, 0.26], [2.45, 0.44], [2.35, 0.48], [0, 0.48]], 48), TILE.deck);
    B.add(plat, deck, BP.x, g, BP.z);
    B.add(cached('padring', () => { const gg = new THREE.RingGeometry(1.95, 2.3, 48, 1); gg.rotateX(-Math.PI / 2); return boxUV(gg, 0.9); }), haz, BP.x, padTop + 0.005, BP.z);
    B.add(cached('padedge', () => new THREE.TorusGeometry(2.42, 0.07, 6, 48).rotateX(Math.PI / 2)), brassM(), BP.x, padTop - 0.03, BP.z);
    B.add(cached('emitRing', () => new THREE.TorusGeometry(1.0, 0.09, 8, 36).rotateX(Math.PI / 2)), brassM(), BP.x, padTop + 0.02, BP.z);
    const emit = new THREE.MeshBasicMaterial({ map: radialTex([[0, '#ffffff'], [0.3, '#bff8ff'], [0.75, '#2ac8e8'], [1, '#0a5060']]), toneMapped: false });
    mesh(grp, new THREE.CircleGeometry(0.98, 32).rotateX(-Math.PI / 2), emit, BP.x, padTop + 0.012, BP.z, 0, { cast: false });
    P.add({ type: 'cyl', x: BP.x, z: BP.z, r: 2.5, top: padTop, seeThrough: true });
    P.add({ type: 'cyl', x: BP.x, z: BP.z, r: 3.1, top: g + 0.26, seeThrough: true });
    // (FEET-66B: the emitter's brass ring lies 11 cm over the pad and the edge's torus 4 cm: rings he steps over, each a
    //  ring collider at its top (physics.js ri))
    P.add({ type: 'cyl', x: BP.x, z: BP.z, r: 1.09, ri: 0.91, top: padTop + 0.11, seeThrough: true, stair: true });
    P.add({ type: 'cyl', x: BP.x, z: BP.z, r: 2.49, ri: 2.35, top: padTop + 0.04, seeThrough: true, stair: true });
    // the arch stands across the pad: its ring faces west, toward the gate
    const arch = mesh(grp, archGeo(), VC(), BP.x, padTop - 0.12, BP.z, 0);
    void arch;
    B.add(cached('archInner', () => new THREE.TorusGeometry(1.48, 0.06, 8, 48).rotateY(Math.PI / 2)), tm('brass', { rough: 0.3, metal: 0.8, color: '#d06040' }), BP.x, padTop - 0.12 + 1.62, BP.z);
    for (const s of [-1, 1]) P.add({ type: 'cyl', x: BP.x, z: BP.z + s * 1.5, r: 0.5, top: padTop + 5, seeThrough: true });
    // (G1-CAM: the ring and its horns as the camera's own volumes — occlude.js camOnly —: the Follow camera keeps out of
    // them, a dialogue's two-shot frames no face through them, and a view through them to his feet counts against it as
    // the pipeline's does; the ring's opening stays open. Boxes round the ring (Rc 1.75, tube 0.27, centre padTop + 1.5):
    // its sides with the horns over them, its shoulders, its top)
    // (P58, the station walk after P58-HW: the longest hidden spot left was 5 m south of the pad, 8.2 s in the Fixed view,
    //  behind the arch's south side and horn: a camOnly volume is passed through by the search and the hidden test, so
    //  no shot rose over it. The sides with their horns, 6 m tall, are scenery as the huts are: a shot rises over them.
    //  The shoulders and the top over the ring's opening stay the camera's own)
    for (const s of [-1, 1]) {
      addOccluder(W, { kind: 'box', x: BP.x, z: BP.z + s * 1.735, hw: 0.34, hd: 0.515, y0: padTop - 0.5, y1: padTop + 5.4, name: 'beam pad arch side' });
      addOccluder(W, { kind: 'box', camOnly: true, x: BP.x, z: BP.z + s * 1.125, hw: 0.34, hd: 0.175, y0: padTop + 2.35, y1: padTop + 3.4, name: 'beam pad arch shoulder' });
    }
    addOccluder(W, { kind: 'box', camOnly: true, x: BP.x, z: BP.z, hw: 0.34, hd: 0.95, y0: padTop + 2.75, y1: padTop + 3.6, name: 'beam pad arch top' });
    // light column
    const colM = new THREE.MeshBasicMaterial({ map: beamTex(), color: '#9ff4ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false });
    const col1 = mesh(grp, new THREE.CylinderGeometry(1.15, 1.25, 26, 28, 1, true).translate(0, 13, 0), colM, BP.x, padTop, BP.z, 0, { cast: false });
    const colM2 = colM.clone(); colM2.color.set('#ffffff');
    const col2 = mesh(grp, new THREE.CylinderGeometry(0.45, 0.55, 26, 18, 1, true).translate(0, 13, 0), colM2, BP.x, padTop, BP.z, 0, { cast: false });
    col1.visible = col2.visible = false;
    const beamLight = new THREE.PointLight('#7af0ff', 0, 14, 2); beamLight.position.set(BP.x, padTop + 1.5, BP.z); grp.add(beamLight);
    anim.beam = { colM, colM2, col1, col2, beamLight, emit, k: 0, on: false };
  }

  // --- floodlight masts, crates, barrels, deck walkway from the gate
  for (const [x, z] of [[58.2, 25.8], [37.6, 47.0]]) {
    B.add(lathe([[0, 0], [0.42, 0], [0.42, 0.12], [0.16, 0.2], [0.11, 7.0], [0.16, 7.1], [0, 7.15]], 12, TILE.teal), tealM(), x, g, z);
    B.add(boxUV(bbox(1.8, 0.12, 0.16, 0.03, 1), TILE.brass), brassM(), x, g + 7.0, z, 0, Math.atan2(48 - x, 36 - z) + Math.PI / 2, 0);
    for (const s of [-0.65, 0.65]) {
      const a = Math.atan2(48 - x, 36 - z);
      const lx = x + Math.cos(a) * s, lz = z - Math.sin(a) * s;
      B.add(cached('flood', () => lathe([[0, 0], [0.2, 0], [0.3, 0.3], [0.3, 0.36], [0, 0.36]], 14).rotateX(Math.PI / 2 + 0.5)), darkSteel(), lx, g + 7.25, lz, 0, a, 0);
      B.add(cached('floodL', () => new THREE.CircleGeometry(0.27, 16).translate(0, 0, 0.37).rotateX(0.5)), pm('#fffbe8', 0.3, { emissive: '#fff4c8', emissiveIntensity: 2.0 }), lx, g + 7.25, lz, 0, a, 0);
    }
    P.add({ type: 'cyl', x, z, r: 0.42, top: g + 7, seeThrough: true });
  }
  // (CH1416-POLISH: the five stacks stood 0.4-1 m off the east wall (its face at x 59.8), each turned its own way: a strip
  //  behind them that he squeezed into and was held in (four spots, three of them gaps narrower than him). They stand in
  //  one row against the wall, square to it, the small crate before the row with a walking width between)
  if (CP16) {
    crateStack(W, grp, [[59.28, 31.4, 2, 1, 0], [59.28, 32.42, 1, 1, 0], [57.2, 32.2, 1, 0.8]], r);
    techCrates(W, grp, [[59.3, 33.5, 2, 0.95, null, 0], [59.3, 34.56, 1, 0.95, null, 0]], r);   // (0.1 m apart: each crate of a stack is drawn a few degrees off)
  } else {
    crateStack(W, grp, [[58.3, 31.4, 2], [58.6, 32.6, 1], [57.2, 32.2, 1, 0.8]], r);
    techCrates(W, grp, [[57.8, 34.6, 2, 0.95], [58.4, 36.0, 1, 0.95]], r);
  }
  // (PLACE-2: out of the station's corner and its downpipe, which went through them; 1 m apart, not 15 cm into each other)
  // (P58's leftover: the third stood at (37.8, 40.6) and left a nook west of the main's drop, between it, the drop and
  //  the bridge's west trestle leg: there the drop stood between him and the Fixed view's eastern shots (and the leg in
  //  its north-eastern ones), and the camera, which reads its volumes and not that thin pipe, held the shot up to 3.8 s.
  //  One barrel stands in that nook now, and the third moves up between the fort wall and the leg, so the strip behind
  //  the leg is closed too (pushing into it, he stood hidden behind the leg 3.2 s when only the nook was filled). Instances:
  //  no draw added. The fourth takes its turn from a stream of its own: the island's shared one, r, goes on unchanged
  //  to the depot, the pipeline and the dressing)
  // (C66, ORDER 66.4: the third stood with its hoops (0.44 m) 14–17 cm into the fort wall's corner (its collider's face,
  //  x −38.7 in the world): 0.16 m east and 0.55 m north, 2 cm off the wall and clear of the bridge leg's brass foot (the
  //  gap between the wall and that foot, 0.75 m, is narrower than a barrel). Its collider leaves no way past it between
  //  the wall and the leg: the strip behind the leg stays closed)
  { let k = 0; const r4 = () => (k++ < 6 ? r() : 0.31); barrels(W, grp, [[37.5, 41.6], [38.45, 42.0], [37.76, 40.25, false], [38.75, 40.8]], r4); }
  // walkway plates from the gate passage to the pad
  // (WORLD-FIX: every other plate 5 mm higher: where the walk turns, two plates overlap and their tops z-fought)
  // (FEET-66B: each plate its top a floor, 5 cm along past its ends so the next one's meets it: he walked 5 cm under them)
  for (let x = 38.0, i = 0; x < 53.4; x += 1.6, i++) {
    const px = x + 0.8, py = g + 0.025 + (i % 2) * 0.005, pz = 36.0 + (x > 47 ? (x - 47) * 0.62 : 0), pr = x > 47 ? -0.55 : 0;
    B.add(boxUV(bbox(1.55, 0.05, 2.2, 0.02, 1), TILE.deck), deck, px, py, pz, 0, pr, 0);
    P.add({ type: 'box', x: px, z: pz, hw: 0.825, hd: 1.1, rot: pr, top: py + 0.025, seeThrough: true });
  }
  B.build();

  // --- machinery animation and steam (setActive), the beam (setBeam)
  const steam = steamSystem(grp, 48);
  let active = false, emitT = 0;
  const st = {
    x: F.x, z: F.z,
    office: { door: office.door }, control: { door: control.door },
    beamPad: { x: BP.x, y: padTop, z: BP.z }, bore: { x: BX, z: BZ },
    active: false, beam: false, sealed: false,
    setActive(on) { active = !!on; st.active = active; },
    // the blast doors over the shaft (SHAFT-CITADEL): instant on a load, sliding apart when opened in play
    setSealed(on, instant = false) { const L = anim.lid; L.sealed = !!on; st.sealed = L.sealed; if (instant || on) L.k = L.sealed ? 1 : 0; L.lid.visible = L.k > 0.001; },
    setBeam(on) { anim.beam.on = !!on; st.beam = !!on; if (on) { anim.beam.col1.visible = anim.beam.col2.visible = true; } },
  };
  movePt(d, st, st.office.door, st.control.door, st.beamPad, st.bore);
  W.station = st;
  W.updaters.push((dt, t) => {
    steam.update(dt);
    const run = active ? 1 : 0.15;
    anim.drill.rotation.y += dt * (active ? 2.6 : 0.0);
    anim.block.position.y = g + 0.29 + 8.4 + (active ? Math.sin(t * 0.6) * 0.5 : 0);
    for (const f of anim.fans) f.rotation.z += dt * (active ? 5 : 0);
    anim.needles.forEach((n, i) => { n.rotation.z = (active ? -0.4 : 1.1) + Math.sin(t * (2 + i) + i) * (active ? 0.12 : 0.02); });
    const pulse = 0.8 + Math.sin(t * (active ? 3.2 : 1.1)) * 0.2;
    // (the shut blast doors hold the glow down: a red lamp blinks on the lip; the leaves slide apart when opened)
    const L = anim.lid;
    if (!L.sealed && L.k > 0) { L.k = Math.max(0, L.k - dt / 1.6); }
    L.lid.visible = L.k > 0.001;
    if (L.lid.visible) {
      const open = 1 - L.k;
      for (const { leaf, s } of L.leaves) { leaf.position.x = s * 1.97 * open; leaf.scale.x = Math.max(0.001, 1 - open); }   // (each leaf draws back into the collar wall)
      const blink = L.sealed ? (Math.sin(t * 4.2) > 0 ? 1 : 0.15) : 0;
      L.redM.color.setRGB(0.25 + 0.75 * blink, 0.06 + 0.12 * blink, 0.04);
    }
    const shut = L.lid.visible ? L.k : 0;
    anim.core.coreLight.intensity = (active ? 9 : 4) * pulse * (1 - 0.85 * shut);
    anim.core.halo.material.opacity = (active ? 0.95 : 0.55) * pulse * (1 - 0.85 * shut);
    if (active) {
      emitT -= dt;
      if (emitT <= 0) {
        emitT = 0.12;
        const v = vents[Math.floor(Math.random() * vents.length)];
        steam.emit(v.x, v.y, v.z, { size: v.small ? 0.5 : 0.9, vy: 1.6, life: 1.8 });
        if (Math.random() < 0.5) steam.emit(BX + (Math.random() - 0.5) * 2.4, g + 1.6, BZ + (Math.random() - 0.5) * 2.4, { size: 1.1, vy: 1.1, life: 2.2 });
      }
    }
    // the transit beam fades in and out
    const B2 = anim.beam;
    B2.k += ((B2.on ? 1 : 0) - B2.k) * (1 - Math.exp(-dt * 3));
    const flick = 0.9 + Math.sin(t * 23) * 0.05 + Math.sin(t * 7.1) * 0.05;
    B2.colM.opacity = B2.k * 0.55 * flick; B2.colM2.opacity = B2.k * 0.8 * flick;
    B2.colM.map.offset.x = t * 0.15;
    B2.beamLight.intensity = B2.k * 18;
    if (B2.k < 0.01 && !B2.on) B2.col1.visible = B2.col2.visible = false;
    void run;
  });
  // a lamp-light over the yard so the station reads at dusk

}

// ================================================================== the project depot (the old camp)
// A fenced yard: chain-link panels on teal posts with two wide open gates,
// containers, crate stacks, a handcart, floodlight masts, Funfrock's old
// chest, the depot bypass valve and the drones' patrol loop.
function chainMat() {
  return cached('chainMat', () => {
    const map = textures().chain.clone(); map.needsUpdate = true; map.wrapS = map.wrapT = THREE.RepeatWrapping;
    const m = new THREE.MeshStandardMaterial({ map, color: '#c8d0d4', roughness: 0.5, metalness: 0.5, alphaTest: 0.35, side: THREE.DoubleSide });
    return m;
  });
}
function chainGeo(len, h) {
  return cached(`chain${len.toFixed(2)},${h}`, () => { const g = new THREE.PlaneGeometry(len, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 0.32, uv.getY(i) * h / 0.32); return g; });
}
// fence from a to b on posts (every ~2.6 m), top + bottom rail, chain-link panels
function meshFence(W, root, B, a, b, h = 2.2) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(len / 2.6));
  const ry = Math.atan2(b[0] - a[0], b[1] - a[1]) - Math.PI / 2;
  const post = cached('fpost' + h, () => compose([[cyl(0.06, 0.06, h + 0.1, 8, 1), 0, (h + 0.1) / 2, 0], [cyl(0.09, 0.09, 0.08, 8), 0, h + 0.12, 0], [cyl(0.16, 0.2, 0.25, 8), 0, 0.05, 0]]));
  // (PROPS-138B: ORDER-138's post: a cast foot, a ringed tube and a capped top, its teal in its vertices; its foot 3 cm in the
  //  ground (the old cone's was 7.5), its cap at the top rail (h: 2.2 m, the piece's own)
  const kp = geo613(K138.citadel, 'fencePost', { count: false });
  for (let i = 0; i <= n; i++) {
    const x = a[0] + (b[0] - a[0]) * (i / n), z = a[1] + (b[1] - a[1]) * (i / n);
    if (kp) B.add(geo613(K138.citadel, 'fencePost'), mat613(), x, W.H(x, z) - 0.03, z, 0, ry, 0, 1, h / 2.2, 1);
    else B.add(post, tealM(), x, W.H(x, z) - 0.08, z);
  }
  for (let i = 0; i < n; i++) {
    const x0 = a[0] + (b[0] - a[0]) * (i / n), z0 = a[1] + (b[1] - a[1]) * (i / n);
    const x1 = a[0] + (b[0] - a[0]) * ((i + 1) / n), z1 = a[1] + (b[1] - a[1]) * ((i + 1) / n);
    const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, y = (W.H(x0, z0) + W.H(x1, z1)) / 2;
    const sl = len / n;
    B.add(chainGeo(sl - 0.1, h - 0.15), chainMat(), xm, y + 0.08 + (h - 0.15) / 2, zm, 0, ry, 0);
    for (const yy of [0.08, h]) B.add(cyl(0.035, 0.035, sl, 6, 1).rotateZ(Math.PI / 2), darkSteel(), xm, y + yy, zm, 0, ry, 0);
  }
  W.physics.add({ type: 'box', x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hw: len / 2, hd: 0.12, rot: ry, top: W.H(a[0], a[1]) + h + 0.1, seeThrough: true, noStand: true });
}
// an open gate leaf (frame + mesh) hinged at `hinge`, swung to angle ry
function gateLeaf(W, root, B, hinge, ry, len, h = 2.1) {
  const [x, z] = hinge, y = W.H(x, z);
  const f = frame(x, z, ry);
  const pts = [[0, 0.1], [len, 0.1], [len, h], [0, h]];
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % 4];
    const [wx0, wz0] = f(ax, 0), [wx1, wz1] = f(bx, 0);
    member(B, [wx0, y + ay, wz0], [wx1, y + by, wz1], 0.07, tealM(), 1, 0.015);
  }
  const [dx0, dz0] = f(0, 0), [dx1, dz1] = f(len, 0);
  member(B, [dx0, y + 0.1, dz0], [dx1, y + h, dz1], 0.05, tealM(), 1, 0.01);
  const [mx, mz] = f(len / 2, 0);
  B.add(chainGeo(len - 0.12, h - 0.15), chainMat(), mx, y + 0.1 + (h - 0.1) / 2, mz, 0, ry, 0);
  B.add(cyl(0.1, 0.1, h + 0.3, 8, 1), darkSteel(), x, y + (h + 0.3) / 2, z);
  // a yellow-black stripe plate on the leaf
  const [px, pz] = f(len * 0.5, 0.05);
  B.add(boxUV(bbox(len * 0.6, 0.18, 0.03, 0.01, 1), TILE.hazard), tm('hazard', { rough: 0.6 }), px, y + 1.1, pz, 0, ry, 0);
  W.physics.add({ type: 'box', x: mx, z: mz, hw: len / 2, hd: 0.1, rot: ry, top: y + h, seeThrough: true, noStand: true });
}
// steel shipping container: frame, corrugated sides (ribs), doors with locking bars
function containerGeo() {
  return cached('container', () => {
    const L = 6.0, Wd = 2.44, Hh = 2.6;
    const body = [], frameP = [], ribs = [];
    body.push([boxUV(bbox(L - 0.2, Hh - 0.24, Wd - 0.12, 0.02, 1), 2.6), 0, Hh / 2, 0]);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      frameP.push([bbox(0.16, Hh, 0.16, 0.02, 1), sx * (L / 2 - 0.08), Hh / 2, sz * (Wd / 2 - 0.08)]);
      frameP.push([bbox(0.2, 0.16, 0.2, 0.02, 1), sx * (L / 2 - 0.09), 0.08, sz * (Wd / 2 - 0.09)]);
      frameP.push([bbox(0.2, 0.16, 0.2, 0.02, 1), sx * (L / 2 - 0.09), Hh - 0.08, sz * (Wd / 2 - 0.09)]);
    }
    for (const s of [-1, 1]) for (const y of [0.1, Hh - 0.1]) frameP.push([bbox(L - 0.3, 0.14, 0.1, 0.02, 1), 0, y, s * (Wd / 2 - 0.05)]);
    for (const s of [-1, 1]) for (const y of [0.1, Hh - 0.1]) frameP.push([bbox(0.1, 0.14, Wd - 0.3, 0.02, 1), s * (L / 2 - 0.05), y, 0]);
    for (let x = -L / 2 + 0.3; x < L / 2 - 0.25; x += 0.27) for (const s of [-1, 1]) ribs.push([boxUV(bbox(0.13, Hh - 0.38, 0.06, 0.015, 1), 2.6), x, Hh / 2, s * (Wd / 2 - 0.04)]);
    for (let z = -Wd / 2 + 0.3; z < Wd / 2 - 0.2; z += 0.27) ribs.push([boxUV(bbox(0.06, Hh - 0.38, 0.13, 0.015, 1), 2.6), -L / 2 + 0.04, Hh / 2, z]);
    // doors on +x: two leaves with locking bars and handles
    const door = [];
    for (const s of [-1, 1]) door.push([boxUV(bbox(0.06, Hh - 0.36, Wd / 2 - 0.16, 0.015, 1), 2.6), L / 2 - 0.02, Hh / 2, s * (Wd / 4 - 0.02)]);
    for (const zz of [-0.85, -0.35, 0.35, 0.85]) {
      door.push([cyl(0.025, 0.025, Hh - 0.3, 6), L / 2 + 0.05, Hh / 2, zz]);
      door.push([bbox(0.05, 0.05, 0.22, 0.01, 1), L / 2 + 0.08, 1.1, zz + 0.1]);
    }
    return { body: compose(body.concat(ribs, door)), frame: compose(frameP) };
  });
}
function container(W, root, B, x, z, ry, color) {
  const C = containerGeo(), y = W.H(x, z);
  B.add(C.body, tm('metal', { color, rough: 0.6, metal: 0.25 }), x, y, z, 0, ry, 0);
  B.add(C.frame, tm('metal', { color: new THREE.Color(color).multiplyScalar(0.7).getStyle(), rough: 0.55, metal: 0.3 }), x, y, z, 0, ry, 0);
  const f = frame(x, z, ry);
  for (const s of [-1, 1]) { const [ex, ez] = f(0.4, s * 1.245); const e = mesh(root, cached('emq', () => new THREE.PlaneGeometry(1, 1)), emblemMaterial(), ex, y + 1.4, ez, ry + (s > 0 ? 0 : Math.PI), { cast: false }); e.scale.setScalar(1.1); }
  W.physics.add({ type: 'box', x, z, hw: 3.05, hd: 1.25, rot: ry, top: y + 2.6 });
}
// two-wheeled handcart loaded with crates
function handcart(W, root, B, x, z, ry, r) {
  const y = W.H(x, z), f = frame(x, z, ry);
  const wood = tm('wood', { color: '#b08458' });
  const at = (lx, ly, lz) => { const [wx, wz] = f(lx, lz); return [wx, y + ly, wz]; };
  B.add(boxUV(bbox(1.9, 0.08, 1.15, 0.02, 1), TILE.planks), tm('planks', { color: '#e0c8a8' }), ...at(0, 0.62, 0), 0, ry, 0);
  for (const s of [-1, 1]) {
    B.add(boxUV(bbox(1.9, 0.3, 0.06, 0.02, 1), TILE.wood), wood, ...at(0, 0.8, s * 0.58), 0, ry, 0);
    member(B, at(0.95, 0.66, s * 0.45), at(2.1, 0.92, s * 0.32), 0.07, wood, 1, 0.015);
    const wheel = cached('cartwheel', () => compose([[new THREE.TorusGeometry(0.42, 0.05, 6, 22)], ...[0, 1, 2, 3].map((k) => [bbox(0.84, 0.04, 0.04, 0.01, 1), 0, 0, 0, 0, 0, (k * Math.PI) / 4]), [cyl(0.07, 0.07, 0.14, 8).rotateX(Math.PI / 2)]]));
    B.add(wheel, darkSteel(), ...at(-0.2, 0.44, s * 0.66), 0, ry, 0);
  }
  member(B, at(-0.2, 0.44, -0.7), at(-0.2, 0.44, 0.7), 0.06, darkSteel(), 1, 0.01);
  B.add(bbox(0.06, 0.6, 0.06, 0.01, 1), wood, ...at(0.85, 0.32, 0), 0, ry, 0);
  const [cx, cz] = f(-0.1, 0.0);
  const C = crateGeo(), [ma, mb] = crateMats();
  const items = [{ x: cx, y: y + 0.66, z: cz, ry: ry + 0.1, s: 0.7 }, { x: f(0.55, 0.15)[0], y: y + 0.66, z: f(0.55, 0.15)[1], ry: ry - 0.2, s: 0.55 }, { x: f(-0.05, 0.05)[0], y: y + 1.36, z: f(-0.05, 0.05)[1], ry: ry + 0.35, s: 0.5 }];
  instances(root, C.planks, ma, items); instances(root, C.frame, mb, items);
  W.physics.add({ type: 'box', x, z, hw: 1.2, hd: 0.75, rot: ry, top: y + 1.4, seeThrough: true, noStand: true });
}
function floodMast(W, B, x, z, ax, az, h = 7) {
  const g = W.H(x, z), a = Math.atan2(ax - x, az - z);
  B.add(lathe([[0, 0], [0.42, 0], [0.42, 0.12], [0.16, 0.2], [0.11, h], [0.16, h + 0.1], [0, h + 0.15]], 12, TILE.teal), tealM(), x, g, z);
  B.add(boxUV(bbox(1.8, 0.12, 0.16, 0.03, 1), TILE.brass), brassM(), x, g + h, z, 0, a + Math.PI / 2, 0);
  for (const s of [-0.65, 0.65]) {
    const lx = x + Math.cos(a) * s, lz = z - Math.sin(a) * s;
    B.add(cached('flood', () => lathe([[0, 0], [0.2, 0], [0.3, 0.3], [0.3, 0.36], [0, 0.36]], 14).rotateX(Math.PI / 2 + 0.5)), darkSteel(), lx, g + h + 0.25, lz, 0, a, 0);
    B.add(cached('floodL', () => new THREE.CircleGeometry(0.27, 16).translate(0, 0, 0.37).rotateX(0.5)), pm('#fffbe8', 0.3, { emissive: '#fff4c8', emissiveIntensity: 2.0 }), lx, g + h + 0.25, lz, 0, a, 0);
  }
  W.physics.add({ type: 'cyl', x, z, r: 0.42, top: g + h, seeThrough: true });
}

// Funfrock's old strongbox: dark planks, iron bands and corner irons, a domed lid
function chestGeo() {
  return cached('chest', () => {
    const wood = [], iron = [];
    // (CHEST-1: an open box under the lid, four walls and a floor, so the chest shows its inside once opened; the
    // straps run down its front and back only, not over the opening)
    for (const z of [-0.345, 0.345]) wood.push([boxUV(bbox(1.24, 0.66, 0.07, 0.02, 1), 0.9), 0, 0.37, z]);
    for (const x of [-0.585, 0.585]) wood.push([boxUV(bbox(0.07, 0.66, 0.62, 0.02, 1), 0.9), x, 0.37, 0]);
    wood.push([boxUV(bbox(1.12, 0.06, 0.64, 0.01, 1), 0.9), 0, 0.12, 0]);
    for (const x of [-0.42, 0, 0.42]) for (const z of [-0.39, 0.39]) iron.push([bbox(0.08, 0.7, 0.025, 0.008, 1), x, 0.37, z]);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) iron.push([bbox(0.16, 0.7, 0.16, 0.02, 1), sx * 0.58, 0.37, sz * 0.34]);
    iron.push([bbox(1.3, 0.06, 0.82, 0.015, 1), 0, 0.06, 0]);
    iron.push([bbox(0.24, 0.26, 0.05, 0.02, 1), 0, 0.56, 0.4]);
    iron.push([cyl(0.04, 0.04, 0.03, 8).rotateX(Math.PI / 2), 0, 0.52, 0.43]);
    for (const s of [-1, 1]) iron.push([new THREE.TorusGeometry(0.09, 0.022, 6, 12, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2), s * 0.66, 0.5, 0]);
    // domed lid, built in pivot space (hinge at the back top edge)
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.8, 0); s.quadraticCurveTo(0.82, 0.3, 0.4, 0.34); s.quadraticCurveTo(-0.02, 0.3, 0, 0);
    const lidW = extrude(s, 1.24, 0.9); lidW.rotateY(-Math.PI / 2); lidW.translate(0.62, 0, -0.02); boxUV(lidW, 0.9);
    const lidI = [];
    for (const x of [-0.42, 0, 0.42]) { const sb = new THREE.Shape(); sb.moveTo(-0.02, -0.02); sb.lineTo(0.83, -0.02); sb.quadraticCurveTo(0.85, 0.33, 0.4, 0.37); sb.quadraticCurveTo(-0.05, 0.33, -0.02, -0.02); const gb = extrude(sb, 0.08); gb.rotateY(-Math.PI / 2); gb.translate(x + 0.04, 0, -0.02); lidI.push([gb]); }
    return { wood: compose(wood), iron: compose(iron), lidWood: lidW, lidIron: compose(lidI) };
  });
}

function buildDepot(W0, root, r) {
  // (design coordinates: see siteW)
  const d = SHIFT.depot, W = siteW(W0, d), D = DEPOT0, P = W.physics;
  const grp = new THREE.Group(); grp.name = 'depot'; grp.position.set(d.x, 0, d.z); root.add(grp);
  const B = new Batch(grp);
  // fence with two wide open gates where the path runs through
  meshFence(W, grp, B, [D.x0, D.z0], [D.x1, D.z0]);
  meshFence(W, grp, B, [D.x0, D.z1], [D.x1, D.z1]);
  meshFence(W, grp, B, [D.x0, D.gateW[1]], [D.x0, D.z1]);
  meshFence(W, grp, B, [D.x1, D.z0], [D.x1, D.gateE[0]]);
  meshFence(W, grp, B, [D.x1, D.gateE[1]], [D.x1, D.z1]);
  gateLeaf(W, grp, B, [D.x0, D.gateW[0]], Math.PI - 0.3, 2.0);
  gateLeaf(W, grp, B, [D.x0, D.gateW[1]], -Math.PI + 0.3, 2.0);
  gateLeaf(W, grp, B, [D.x1, D.gateE[0]], 0.3, 1.75);
  gateLeaf(W, grp, B, [D.x1, D.gateE[1]], -0.3, 1.75);
  // containers, crates, cart, masts
  container(W, grp, B, 14.6, 58.2, 0, '#c8503a');
  container(W, grp, B, 1.8, 55.4, Math.PI / 2, '#3a8a86');
  // (STUCK-282: the two by the south fence stood askew 0.46-0.48 m from it, a slot narrower than him that held him at its
  //  mouths (STUCK-SWEEP 4b, -72.5, -77.7): set square against it now, 8 cm off its collider)
  const fz = D.z0 + 0.12 + 0.08;
  crateStack(W, grp, [[17.6, 53.6, 2], [17.5, 54.8, 1], [17.9, 52.6, 1, 0.8], ...(STUCK282_OLD ? [[11.0, 45.2, 1, 0.9], [12.0, 45.0, 2, 0.8]] : [[11.0, fz + 0.45, 1, 0.9, 0], [12.0, fz + 0.4, 2, 0.8, 0]])], r);
  // (STUCK-285: the two teal ones by the north fence stood askew 0.5-0.9 m off it, a slot narrower than him with the yard
  //  beyond, held him at its mouths (-76.55, -62.27; -78.56, -62.51): square against it now, 8 cm off its collider, the
  //  emblem to the yard. ?stuck285=old: as before)
  const nz = D.z1 - 0.12 - 0.08 - 0.475;
  techCrates(W, grp, [...(STUCK285_OLD ? [[6.0, 58.6, 2, 0.95], [7.2, 58.9, 1, 0.95]] : [[6.0, nz, 2, 0.95, null, Math.PI], [7.2, nz, 1, 0.95, null, Math.PI]]), [17.6, 56.0, 1, 0.9]], r);
  // (PLACE-325, PLACE-324 #6: the third lay on its side across the public path's middle, the other two 0.16-0.26 m off
  //  the south fence, a gap narrower than him. All three upright now: two side by side square against the fence, 8 cm
  //  off its collider, the west one 4 cm from the piece west of them; the third touching both, in front. A metre to the ORDER-111
  //  stack (a row of three ran up to it, 9 cm off, and the sweep found a slot between that stack and the fence). As many
  //  draws, so nothing after them moves. ?place325=old)
  const bz = D.z0 + 0.12 + 0.08 + 0.42;
  barrels(W, grp, PLACE325_OLD ? [[8.4, 44.8], [9.2, 44.7], [8.7, 45.8, true]] : [[8.29, bz], [9.13, bz], [8.71, bz + 0.74]], r);
  // (#58 ?fight58=b: a cover stack in the yard, and the barrels on the public path give a heart when searched: fight58.js)
  if (f58('b')) {
    crateStack(W, grp, COVER58.citadel.map(([x, z, n]) => [x, z, n, 1]), r);
    W0.depotCover = COVER58.citadel.map(([x, z]) => sh('depot', x, z));
  }
  if (f58('b') || f58('h')) W0.givers.push({ id: 'depot-barrels', ...(PLACE325_OLD ? sh('depot', 8.8, 45.1) : sh('depot', 8.71, bz + 0.35)), r: 1.9, top: 1.0, kinds: ['life'], n: 1 });
  handcart(W, grp, B, 6.4, 45.7, 0.2, r);
  floodMast(W, B, -0.4, 59.4, 9, 52);
  floodMast(W, B, 18.4, 44.6, 9, 52);
  // P9 (the user, 7.11): the public path runs through the depot between its two gates; past this yellow-and-black
  // line painted across the yard is the project's ground, its staff-only store (story/depotwatch.js keeps the watch
  // to it). Paint only: nothing to bump into.
  {
    const haz = tm('hazard', { rough: 0.7 }), n = 12, xa = -0.6, xb = 18.6, z = DEPOT_LINE_Z;
    for (let i = 0; i < n; i++) {
      const x0 = xa + ((xb - xa) * i) / n, x1 = xa + ((xb - xa) * (i + 1)) / n, h0 = W.H(x0, z), h1 = W.H(x1, z), len = Math.hypot(x1 - x0, h1 - h0);
      B.add(boxUV(bbox(len + 0.02, 0.025, 0.22, 0.005, 1), TILE.hazard), haz, (x0 + x1) / 2, (h0 + h1) / 2 + 0.015, z, 0, 0, Math.atan2(h1 - h0, x1 - x0));
    }
  }
  // Funfrock's chest, half-buried among the project crates
  {
    const K = { x: 9, z: 57 }, kg = W.H(K.x, K.z);
    const chest = new THREE.Group(); chest.position.set(K.x, kg, K.z); chest.rotation.y = Math.PI; grp.add(chest);
    const C = chestGeo();
    const darkWood = tm('planks', { color: '#9a7a62' }), iron = pm('#30333a', 0.45, { metalness: 0.6 });
    mesh(chest, C.wood, darkWood); mesh(chest, C.iron, iron);
    const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.7, -0.4); chest.add(lidPivot);
    mesh(lidPivot, C.lidWood, darkWood); mesh(lidPivot, C.lidIron, iron);
    // Funfrock's red emblem on the lock plate
    const em = mesh(chest, cached('ffq', () => new THREE.CircleGeometry(0.07, 12)), pm('#a02020', 0.5, { emissive: '#400000' }), 0, 0.58, 0.43, 0, { cast: false });
    void em;
    P.add({ type: 'box', x: K.x, z: K.z, hw: 0.7, hd: 0.45, rot: 0, top: kg + 1.0, noStand: true, seeThrough: true });
    W.chest = { ...sh('depot', K.x, K.z), lidPivot, open: false, openT: 0 };
    W.updaters.push((dt) => { if (W.chest.open) { W.chest.openT = Math.min(1, W.chest.openT + dt * 2); lidPivot.rotation.x = -W.chest.openT * 1.9; } });
  }
  // the drones' patrol loop (walkable, clear of every prop by > 1 m)
  W.depot = { ...sh('depot', (D.x0 + D.x1) / 2, (D.z0 + D.z1) / 2), patrol: [[4.0, 48.6], [8.6, 48.0], [13.0, 48.6], [13.0, 55.2], [8.6, 55.6], [4.0, 55.2]].map(([x, z]) => [x + d.x, z + d.z]), valve: { ...DEPOT_VALVE },
    // (P9: the staff-only yard past the painted line, and the path's two gates: in, and out on the path beyond them)
    yard: { x0: D.x0 + d.x, x1: D.x1 + d.x, z0: DEPOT_LINE_Z + d.z, z1: D.z1 + d.z },
    gates: [{ in: sh('depot', D.x0 + 1.6, (D.gateW[0] + D.gateW[1]) / 2), out: sh('depot', D.x0 - 2.4, (D.gateW[0] + D.gateW[1]) / 2), a: -Math.PI / 2 },
      { in: sh('depot', D.x1 - 1.6, (D.gateE[0] + D.gateE[1]) / 2), out: sh('depot', D.x1 + 2.4, (D.gateE[0] + D.gateE[1]) / 2), a: Math.PI / 2 }] };
  B.build();
}

// ================================================================== the water main and the three bypass valves
// Funfrock's old pipeline, refitted by the project: riveted teal sections
// with brass flanges on A-frame trestles (high enough to walk under), from
// the station's west wall past the depot and the old orchard to the edge of
// town, where it dives into a concrete portal with a flow meter. A branch
// leaves the station's north wall for the reservoir on the Whispering Cliffs.
function chaikin(P, n = 2) {
  let pts = P.map((p) => p.slice());
  for (let k = 0; k < n; k++) {
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      out.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  return pts;
}
// sample a plan route every ds and lift it clear of the ground
function pipeProfile(W, route, { clear = 2.75, y0 = null, fix = [], bury = [], ds = 0.5 } = {}) {
  const P = chaikin(route, 2);
  const xs = [], zs = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / ds));
    for (let k = 0; k < n; k++) { xs.push(ax + (bx - ax) * (k / n)); zs.push(az + (bz - az) * (k / n)); }
  }
  xs.push(P[P.length - 1][0]); zs.push(P[P.length - 1][1]);
  const n = xs.length, gr = xs.map((x, i) => W.H(x, zs[i]));
  const R = 6;
  let y = gr.map((_, i) => { let m = -1e9; for (let k = Math.max(0, i - R); k <= Math.min(n - 1, i + R); k++) m = Math.max(m, gr[k]); return m + clear; });
  for (let pass = 0; pass < 4; pass++) {
    y = y.map((_, i) => { let s = 0, c = 0; for (let k = Math.max(0, i - 5); k <= Math.min(n - 1, i + 5); k++) { s += y[k]; c++; } return s / c; });
    y = y.map((v, i) => Math.max(v, gr[i] + clear - 0.3));
  }
  // pinned heights (where the main meets a wall or a valve)
  for (const f of fix) {
    let bi = 0, bd = 1e9;
    for (let i = 0; i < n; i++) { const d = Math.hypot(xs[i] - f.x, zs[i] - f.z); if (d < bd) { bd = d; bi = i; } }
    const span = f.span ?? 8;
    for (let i = 0; i < n; i++) { const d = Math.abs(i - bi) * ds; if (d < span) y[i] = lerp(y[i], f.y, smoothstep(span, span * 0.35, d)); }
  }
  if (y0 != null) for (let i = 0; i < n; i++) { const d = i * ds; if (d < 6) y[i] = lerp(y0, y[i], smoothstep(0, 6, d)); }
  // buried runs (POLISH-AUDIT #11: a high main between the play camera and Twinsen along the plateau route): from the
  // sample nearest b.a to the one nearest b.b the pipe runs under the ground (b.depth below it), diving and rising over b.ramp m
  for (const b of bury) {
    const near = (p) => { let bi = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = Math.hypot(xs[i] - p[0], zs[i] - p[1]); if (d < bd) { bd = d; bi = i; } } return bi; };
    const ia = near(b.a), ib = near(b.b), R = Math.round((b.ramp ?? 6) / ds);
    for (let i = 0; i < n; i++) {
      const w = smoothstep(ia - R, ia, i) * (1 - smoothstep(ib, ib + R, i));
      if (w > 0) y[i] = lerp(y[i], gr[i] - (b.depth ?? 0.8), w);
    }
  }
  return { xs, zs, y, gr, n, ds };
}
function supportGeo() {
  return cached('psupport', () => ({ pad: boxUV(bbox(0.5, 0.18, 0.5, 0.04, 1), TILE.concrete) }));
}
// draw a profile as a pipe: tube, flanges, trestles; returns sampled points
function drawPipe(W, B, prof, { r = 0.3, every = 3.2, supEvery = 4.6, avoid = () => false, legBlocked = null, from = 0, to = null, cover = () => true, vents = true, camFrames = () => false } = {}) {
  const { xs, zs, y, gr, ds } = prof;
  const i1 = to ?? prof.n - 1;
  const pts = [];
  for (let i = from; i <= i1; i += 2) pts.push([xs[i], y[i], zs[i]]);
  if ((i1 - from) % 2) pts.push([xs[i1], y[i1], zs[i1]]);
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const len = curve.getLength();
  const tg = new THREE.TubeGeometry(curve, Math.ceil(len * 1.6), r, 14, false);
  const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * len) / TILE.pipe, (uv.getY(i) * Math.PI * 2 * r) / TILE.pipe);
  B.add(tg, tm('pipe', { rough: 0.5, metal: 0.35 }), 0, 0, 0);
  const fl = cached('flange' + r, () => cyl(r * 1.42, r * 1.42, 0.09, 14));
  const bolt = cached('fbolt' + r, () => compose(Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [cyl(0.025, 0.025, 0.13, 5), Math.cos(a) * r * 1.22, 0, Math.sin(a) * r * 1.22]; })));
  const q = new THREE.Quaternion();
  for (let s = every * 0.5; s < len - 0.5; s += every) {
    const u = s / len, p = curve.getPointAt(u), t = curve.getTangentAt(u);
    if (p.y < W.H(p.x, p.z) - 0.1) continue;   // (a buried run: no flanges)
    q.setFromUnitVectors(_uy, t);
    const m = new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1));
    B.addM(fl, brassM(), m); B.addM(bolt, darkSteel(), m);
  }
  // A-frame trestles
  let last = -1e9, placed = -1e9;
  // (CITADEL-POLISH-4: legBlocked(x, z) names a leg's spot that would make a corner with something beside it. Such a
  //  trestle is set back along the run, up to 2.5 m, to where both legs are clear, and the next keeps the spacing it had:
  //  only that one moves. None clear: it is left out)
  const legsAt = (k) => { const tx = xs[Math.min(i1, k + 1)] - xs[k - 1], tz = zs[Math.min(i1, k + 1)] - zs[k - 1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
    return [[xs[k] + nx * 0.9, zs[k] + nz * 0.9], [xs[k] - nx * 0.9, zs[k] - nz * 0.9]]; };
  const legsOk = (k) => !legBlocked || !legsAt(k).some(([lx, lz]) => legBlocked(lx, lz));
  for (let i0 = from + 4; i0 <= i1 - 4; i0++) {
    const s0 = (i0 - from) * ds;
    if (s0 - last < supEvery) continue;
    if (avoid(xs[i0], zs[i0])) continue;
    if (y[i0] - gr[i0] < 1.7) continue;          // (diving into or running under the ground: no trestle)
    last = s0;
    let i = i0;
    if (!legsOk(i0)) {
      i = -1;
      for (let k = i0 - 1; k >= Math.max(from + 4, i0 - Math.round(2.5 / ds)); k--) {
        if ((k - from) * ds - placed < 2.0) break;
        if (!avoid(xs[k], zs[k]) && y[k] - gr[k] >= 1.7 && legsOk(k)) { i = k; break; }
      }
      if (i < 0) continue;
    }
    placed = (i - from) * ds;
    const x = xs[i], z = zs[i];
    const tx = xs[Math.min(i1, i + 1)] - xs[i - 1], tz = zs[Math.min(i1, i + 1)] - zs[i - 1], tl = Math.hypot(tx, tz) || 1;
    const nx = -tz / tl, nz = tx / tl, py = y[i] - r - 0.04;
    const ga = W.H(x + nx * 0.95, z + nz * 0.95), gb = W.H(x - nx * 0.95, z - nz * 0.95);
    member(B, [x + nx * 0.95, ga - 0.1, z + nz * 0.95], [x + nx * 0.22, py, z + nz * 0.22], 0.16, tealM(), 1.2, 0.03);
    member(B, [x - nx * 0.95, gb - 0.1, z - nz * 0.95], [x - nx * 0.22, py, z - nz * 0.22], 0.16, tealM(), 1.2, 0.03);
    member(B, [x + nx * 0.62, (ga + py) * 0.45, z + nz * 0.62], [x - nx * 0.62, (gb + py) * 0.45, z - nz * 0.62], 0.1, tealM(), 1.2, 0.02);
    member(B, [x + nx * 0.45, py - 0.06, z + nz * 0.45], [x - nx * 0.45, py - 0.06, z - nz * 0.45], 0.14, brassM(), 1, 0.02);
    B.add(cached('saddle' + r, () => new THREE.TorusGeometry(r + 0.03, 0.045, 6, 16, Math.PI).rotateZ(Math.PI)), brassM(), x, py + r + 0.04, z, 0, Math.atan2(tx, tz) + Math.PI / 2, 0);
    const pad = supportGeo().pad;
    B.add(pad, tm('concrete', { color: '#d0ccc4' }), x + nx * 0.95, ga - 0.02, z + nz * 0.95);
    B.add(pad, tm('concrete', { color: '#d0ccc4' }), x - nx * 0.95, gb - 0.02, z - nz * 0.95);
    for (const sgn of [-1, 1]) W.physics.add({ type: 'cyl', x: x + sgn * nx * 0.9, z: z + sgn * nz * 0.9, r: 0.24, top: py, seeThrough: true });
    // (C66, ORDER 66.2: an A-frame where people walk under the main — camFrames, the promenade's walk — as the camera's own
    //  volumes, as CAM-FIXTOP made the station bridge's: occlude.js camOnly, so LBA2's rule passes through the open frame
    //  but the Fixed view's last resort does not stand behind a leg or the cap. Each leaning leg as three steps of its
    //  lean, the cap whole. The tube is the camera's already (pipeVolumes; PIPE-CAM, 30.11: no longer an outline under it —
    //  the Follow view looks round the tube))
    if (camFrames(x, z)) {
      const occ = occOf(W), rot = Math.atan2(-nz, nx);
      for (const sgn of [-1, 1]) {
        const g0 = (sgn > 0 ? ga : gb) - 0.1;
        for (let k = 0; k < 3; k++) {
          const da = 0.95 - (0.73 * k) / 3, db = 0.95 - (0.73 * (k + 1)) / 3, d = sgn * (da + db) / 2;
          occ.add({ kind: 'box', camOnly: true, x: x + nx * d, z: z + nz * d, rot, hw: (da - db) / 2 + 0.1, hd: 0.1, y0: g0 + ((py - g0) * k) / 3, y1: g0 + ((py - g0) * (k + 1)) / 3, name: 'water main, a trestle leg' });
        }
      }
      occ.add({ kind: 'box', camOnly: true, x, z, rot, hw: 0.55, hd: 0.1, y0: py - 0.15, y1: py + 0.04, name: 'water main, a trestle cap' });
    }
  }
  // (the user, 5.11, a photo: "the pipe is hollow": the tube has no ends, and where it dives into the ground or comes up
  //  out of it the ground cut it at a slant and the camera saw into it.) A concrete collar where the line crosses the
  //  ground, and a closed end where the tube ends in the open
  {
    const collar = cached('pcollar' + r, () => cyl(r * 1.45, r * 1.45, 0.5, 16)), cap = cached('pcap' + r, () => cyl(r * 1.02, r * 1.02, 0.04, 14));
    const steps = Math.ceil(len / 0.25);
    let prev = null;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps, p = curve.getPointAt(u), under = p.y + r * 0.2 < W.H(p.x, p.z);
      if (prev != null && under !== prev) {
        const t2 = curve.getTangentAt(u);
        q.setFromUnitVectors(_uy, t2);
        B.addM(collar, tm('concrete', { color: '#cfcac0' }), new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1)));
      }
      prev = under;
    }
    for (const u of [0, 1]) {
      const p = curve.getPointAt(u);
      if (p.y + r < W.H(p.x, p.z)) continue;
      q.setFromUnitVectors(_uy, curve.getTangentAt(u));
      B.addM(cap, tm('pipe', { rough: 0.5, metal: 0.35 }), new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1)));
    }
  }
  // a buried run: round access covers over the line and a vent standpipe (so the main is known to be there)
  {
    let k = 0, lastM = -1e9;
    for (let i = from + 2; i <= i1 - 2; i++) {
      const s = (i - from) * ds;
      if (y[i] - gr[i] > -0.35 || s - lastM < 5.5 || avoid(xs[i], zs[i]) || !cover(xs[i], zs[i])) continue;
      lastM = s; k++;
      const x = xs[i], z = zs[i], g = W.H(x, z);
      B.add(cached('pcover', () => cyl(0.46, 0.5, 0.1, 14)), darkSteel(), x, g + 0.03, z);
      B.add(cached('pcoverr', () => new THREE.TorusGeometry(0.34, 0.025, 5, 14).rotateX(Math.PI / 2)), darkSteel(), x, g + 0.1, z);
      W.physics.add({ type: 'cyl', x, z, r: 0.5, top: g + 0.08, seeThrough: true });   // (FEET-66B: the cover's top a floor: he walked 8 cm into it)
      if (vents && k % 2 === 0) {   // (a vent standpipe beside it)
        const vx = x + 0.9, vz = z + 0.2, vg = W.H(vx, vz);
        B.add(cyl(0.12, 0.12, 1.0, 10), tealM(), vx, vg + 0.5, vz);
        B.add(cyl(0.2, 0.0, 0.2, 10), darkSteel(), vx, vg + 1.08, vz);
        W.physics.add({ type: 'cyl', x: vx, z: vz, r: 0.2, top: vg + 1.0, seeThrough: true });
      }
    }
  }
  return { curve, pts };
}
// BUG-WALL: a run of pipe as the camera's own volumes (src/engine/occlude.js camOnly: the play camera keeps out of
// the tube, but the view does not rise over it as it does over a house); pts: [x, y, z] along it, r: its radius.
// (PIPE-CAM, 30.11: marked `pipe`: a Follow view whose lines to his head and chest pass through the tube does not count
//  as seeing him, and the view looks round it — camera.js CH_K_PIPE_HIDE —: under the main he is no longer an outline)
function pipeVolumes(W, pts, r) {
  const occ = occOf(W), R = r * 1.42;   // (the flanges)
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay, az] = pts[i], [bx, by, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
    if (Math.max(ay, by) + R < Math.min(W.H(ax, az), W.H(bx, bz))) continue;   // (under the ground)
    occ.add({ kind: 'box', camOnly: true, pipe: true, x: (ax + bx) / 2, z: (az + bz) / 2, hw: L / 2 + R, hd: R, rot: L > 1e-4 ? Math.atan2(-dz, dx) : 0,
      y0: Math.min(ay, by) - R, y1: Math.max(ay, by) + R });
  }
}
// index of the profile sample nearest to (x,z)
function nearestSample(prof, x, z) { let bi = 0, bd = 1e9; for (let i = 0; i < prof.n; i++) { const d = Math.hypot(prof.xs[i] - x, prof.zs[i] - z); if (d < bd) { bd = d; bi = i; } } return bi; }

// ------------------------------------------------------------------ valve
// globe valve body with flanges (axis = local Y), a bonnet and a stem, a big
// red hand-wheel on the stem; a little lamp turns from red to cyan when open
function valveParts() {
  return cached('valveParts', () => ({
    body: lathe([[0, -0.5], [0.3, -0.5], [0.3, -0.41], [0.2, -0.39], [0.22, -0.3], [0.36, -0.14], [0.38, 0], [0.36, 0.14], [0.22, 0.3], [0.2, 0.39], [0.3, 0.41], [0.3, 0.5], [0, 0.5]], 22),
    bolts: compose([-0.455, 0.455].flatMap((yy) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [cyl(0.028, 0.028, 0.14, 6), Math.cos(a) * 0.25, yy, Math.sin(a) * 0.25]; }))),
    bonnet: lathe([[0, 0], [0.2, 0], [0.2, 0.06], [0.13, 0.1], [0.12, 0.34], [0.16, 0.36], [0.16, 0.42], [0.06, 0.46], [0, 0.46]], 16),
    stem: cyl(0.035, 0.035, 1, 8),
    wheel: compose([[new THREE.TorusGeometry(0.44, 0.05, 8, 30).rotateX(Math.PI / 2)], ...[0, 1, 2, 3, 4].map((k) => [bbox(0.86, 0.045, 0.06, 0.012, 1), 0, 0, 0, 0, (k * Math.PI) / 5, 0]), [cyl(0.09, 0.09, 0.12, 12)]]),
    grip: compose(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return [new THREE.SphereGeometry(0.06, 8, 6).scale(1, 1.3, 1), Math.cos(a) * 0.44, 0, Math.sin(a) * 0.44]; })),
  }));
}
// body at `b` with the pipe along `axis`; stem from the body along `dir` (unit) for `stem` m
function makeValve(W, root, B, id, kind, b, axis, dir, stem = 0.65) {
  const V = valveParts();
  const qa = new THREE.Quaternion().setFromUnitVectors(_uy, new THREE.Vector3(...axis).normalize());
  const mb = new THREE.Matrix4().compose(new THREE.Vector3(...b), qa, new THREE.Vector3(1, 1, 1));
  const bodyM = tm('metal', { color: '#5a6a74', rough: 0.5, metal: 0.5 });
  B.addM(V.body, bodyM, mb); B.addM(V.bolts, darkSteel(), mb);
  const qd = new THREE.Quaternion().setFromUnitVectors(_uy, new THREE.Vector3(...dir).normalize());
  const vg = new THREE.Group(); vg.position.set(...b); vg.quaternion.copy(qd); root.add(vg);
  mesh(vg, V.bonnet, bodyM, 0, 0.3, 0);
  mesh(vg, V.stem, brassM(), 0, 0.3 + stem / 2, 0).scale.y = stem;
  const pivot = new THREE.Group(); pivot.position.y = 0.3 + stem; vg.add(pivot);
  mesh(pivot, V.wheel, pm('#c8382a', 0.5, { metalness: 0.3 }));
  mesh(pivot, V.grip, pm('#2a2a2a', 0.7));
  const lampM = pm('#ff4a3a', 0.4, { emissive: '#ff2a1a', emissiveIntensity: 1.6 }).clone();
  mesh(vg, cached('vlamp', () => new THREE.SphereGeometry(0.075, 12, 8)), lampM, 0.24, 0.46, 0, { cast: false });
  mesh(vg, cached('vlampc', () => cyl(0.05, 0.06, 0.08, 10)), darkSteel(), 0.24, 0.39, 0);
  const wc = new THREE.Vector3(0, 0.3 + stem, 0).applyQuaternion(qd).add(new THREE.Vector3(...b));
  const v = {
    id, kind, x: wc.x, y: wc.y, z: wc.z, open: false, spin: 0,
    setOpen(instant = false) {
      if (v.opened) return;
      v.opened = true; v.open = true;
      lampM.color.set('#7af0ff'); lampM.emissive.set('#20c8ff');
      if (instant) { pivot.rotation.y = -Math.PI * 4; return; }
      v.spin = 1.1;
    },
  };
  v.body = { x: b[0], y: b[1], z: b[2] };
  v.pivot = pivot;
  return v;
}

// ------------------------------------------------------------------ the iron cage in the old orchard
function cage(W, root, B, cx, cz, half, gateSide = 'E') {
  const y = W.H(cx, cz), h = 2.45;
  const iron = pm('#2c2f34', 0.45, { metalness: 0.6 });
  const bar = cached('cagebar', () => compose([[cyl(0.022, 0.022, h - 0.05, 6), 0, (h - 0.05) / 2, 0], [cyl(0.0, 0.05, 0.16, 6), 0, h + 0.03, 0]]));
  const sides = [[[-half, -half], [half, -half]], [[half, -half], [half, half]], [[half, half], [-half, half]], [[-half, half], [-half, -half]]];
  const bars = [];
  sides.forEach(([a, b2], si) => {
    const L = Math.hypot(b2[0] - a[0], b2[1] - a[1]), n = Math.round(L / 0.15);
    for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; bars.push({ x: cx + a[0] + (b2[0] - a[0]) * k, y: y - 0.05, z: cz + a[1] + (b2[1] - a[1]) * k }); }
    const ry = Math.atan2(b2[0] - a[0], b2[1] - a[1]) - Math.PI / 2, mx = cx + (a[0] + b2[0]) / 2, mz = cz + (a[1] + b2[1]) / 2;
    for (const yy of [0.18, 1.3, h - 0.12]) B.add(bbox(L, 0.06, 0.07, 0.012, 1), iron, mx, y + yy, mz, 0, ry, 0);
    B.add(boxUV(bbox(L + 0.3, 0.3, 0.32, 0.04, 1), TILE.stone), tm('stone', { color: '#d0ccc4' }), mx, y + 0.1, mz, 0, ry, 0);
    W.physics.add({ type: 'box', x: mx, z: mz, hw: L / 2 + 0.1, hd: 0.14, rot: ry, top: y + 2.42, seeThrough: true, noStand: true });
    void si;
  });
  instances(root, bar, iron, bars);
  for (const [px, pz] of [[-half, -half], [half, -half], [half, half], [-half, half]]) {
    B.add(boxUV(bbox(0.22, h + 0.25, 0.22, 0.03, 1), TILE.stone), tm('stone', { color: '#d8d4cc' }), cx + px, y + (h + 0.25) / 2, cz + pz);
    B.add(cached('postcap', () => lathe([[0, 0], [0.17, 0], [0.17, 0.06], [0.1, 0.12], [0.06, 0.2], [0, 0.24]], 8)), tm('stone', { color: '#d8d4cc' }), cx + px, y + h + 0.25, cz + pz);
  }
  // padlocked gate (chain + lock) on one side
  const gx = gateSide === 'E' ? cx + half + 0.05 : cx, gz = cz;
  B.add(cached('chainlink', () => compose(Array.from({ length: 7 }, (_, i) => [new THREE.TorusGeometry(0.035, 0.012, 5, 8), 0, -i * 0.055, 0, 0, (i % 2) * Math.PI / 2, 0]))), pm('#8a8a90', 0.4, { metalness: 0.7 }), gx, y + 1.42, gz);
  B.add(bbox(0.1, 0.13, 0.05, 0.015, 1), pm('#c8a040', 0.35, { metalness: 0.8 }), gx + 0.02, y + 1.0, gz);
  B.add(new THREE.TorusGeometry(0.035, 0.012, 5, 10, Math.PI).rotateY(Math.PI / 2), pm('#9a9aa0', 0.4, { metalness: 0.7 }), gx + 0.02, y + 1.07, gz);
}

// ------------------------------------------------------------------ the water meter where the main dives
function waterTex() {
  return cached('waterTex', () => {
    const t = canvasTex(64, 128, (x, w, h) => {
      x.fillStyle = '#2a7ac8'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(${200 + Math.random() * 55},${230 + Math.random() * 25},255,${0.25 + Math.random() * 0.4})`; const y = Math.random() * h; x.beginPath(); x.ellipse(Math.random() * w, y, 2 + Math.random() * 10, 1 + Math.random() * 3, 0, 0, 7); x.fill(); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });
}
function buildMeter(W, root, B, x, z, ry, yIn) {
  const g = W.H(x, z), f = frame(x, z, ry);
  const conc = tm('concrete', { color: '#d8d4cc' });
  // concrete portal block the main dives into, with a brass coping
  B.add(boxUV(bbox(2.2, 1.6, 2.0, 0.08, 1), TILE.concrete), conc, x, g + 0.7, z, 0, ry, 0);
  B.add(boxUV(bbox(2.4, 0.16, 2.2, 0.05, 1), TILE.brass), brassM(), x, g + 1.55, z, 0, ry, 0);
  B.add(boxUV(bbox(1.7, 0.08, 1.5, 0.03, 1), TILE.deck), tm('deck', { rough: 0.6, metal: 0.3 }), x, g + 1.66, z, 0, ry, 0);
  // the flow meter: a big dial and a glass sight tube in a brass frame, facing +z (local)
  const [mx, mz] = f(0, 1.02);
  const dial = mesh(root, cached('bigdial', () => new THREE.CircleGeometry(0.34, 28)), pm('#ffffff', 0.4, { map: dialTex() }), mx, g + 0.95, mz, ry, { cast: false });
  void dial;
  B.add(cached('dialring', () => new THREE.TorusGeometry(0.36, 0.05, 8, 28)), brassM(), mx, g + 0.95, mz, 0, ry, 0);
  const needle = mesh(root, cached('bigneedle', () => bbox(0.035, 0.3, 0.012, 0.005, 1).translate(0, 0.12, 0)), pm('#1a1a1a', 0.5), mx + Math.sin(ry) * 0.012, g + 0.95, mz + Math.cos(ry) * 0.012, ry, { cast: false });
  const [sx, sz] = f(0.78, 1.04);
  const glassM = pm('#d8f4ff', 0.05, { transparent: true, opacity: 0.35, metalness: 0.2, depthWrite: false });
  mesh(root, cyl(0.12, 0.12, 1.2, 14), glassM, sx, g + 0.95, sz, 0, { cast: false });
  const waterM = new THREE.MeshStandardMaterial({ map: waterTex(), color: '#ffffff', roughness: 0.2, emissive: '#1a5a9a', emissiveIntensity: 0.4, transparent: true, opacity: 0.0 });
  const water = mesh(root, cyl(0.1, 0.1, 1.15, 12), waterM, sx, g + 0.95, sz, 0, { cast: false });
  for (const yy of [0.33, 1.57]) B.add(cyl(0.17, 0.17, 0.1, 14), brassM(), sx, g + yy, sz);
  const lampM = pm('#304050', 0.4, { emissive: '#000000' }).clone();
  const [lx, lz] = f(-0.78, 1.03);
  mesh(root, cached('mlamp', () => new THREE.SphereGeometry(0.12, 12, 8)), lampM, lx, g + 1.2, lz, 0, { cast: false });
  B.add(cyl(0.09, 0.11, 0.12, 12).rotateX(Math.PI / 2), darkSteel(), lx, g + 1.2, lz - 0.0, 0, ry, 0);
  // (C66, ORDER 66.2: the collider is the drawn cabinet's outline — the brass coping, 2.4 × 2.2 m, and on its front
  //  (local +z) the dial's ring, the lamp and the sight tube's brass rings out to 1.21 m. It was 2.3 × 2.1 round the
  //  middle: the coping and the front fittings stood 5–16 cm past it)
  const fz = (1.21 - 1.1) / 2;
  W.physics.add({ type: 'box', x: x + Math.sin(ry) * fz, z: z + Math.cos(ry) * fz, hw: 1.2, hd: 1.1 + fz, rot: ry, top: g + 1.7 });
  let k = 0, goal = 0, off = 0;
  W.updaters.push((dt) => {
    k += (goal - k) * (1 - Math.exp(-dt * 1.5));
    needle.rotation.z = 2.2 - k * 4.0 + Math.sin(performance.now() * 0.013) * 0.02 * k;
    off += dt * k * 1.4;
    waterTex().offset.y = -off;
    waterM.opacity = Math.min(1, k * 2.5) * 0.9;
    water.scale.y = Math.max(0.02, Math.min(1, k * 1.4));
    water.position.y = g + 0.375 + 0.575 * water.scale.y;
    lampM.emissive.set(k > 0.05 ? '#20c8ff' : '#000000'); lampM.emissiveIntensity = 1.5 * Math.min(1, k * 3);
  });
  return (v) => { goal = Math.max(0, Math.min(1, v)); };
}

function buildPipeline(W, root, r) {
  const grp = new THREE.Group(); grp.name = 'pipeline'; root.add(grp);
  const B = new Batch(grp);
  const gSt = W.H(STATION.x, STATION.z);
  const pathDist = W.pathDist || (() => 99);
  const D = DEPOT;
  const avoid = (x, z) => {
    if (x > D.x0 - 2 && x < D.x1 + 2 && z > D.z0 - 1 && z < D.z1 + 1) {
      if (Math.abs(x - D.x0) < 0.9 || Math.abs(x - D.x1) < 0.9 || Math.abs(z - D.z0) < 0.9 || Math.abs(z - D.z1) < 0.9) return true;
      for (const px of DEPOT_LOOP_X) if (Math.abs(x - px) < 1.4) return true;
      if (x > DEPOT_VALVE.x - 2.4 && x < DEPOT_VALVE.x + 2.4) return true;
    }
    if (Math.hypot(x - ORCHARD.x, z - ORCHARD.z) < ORCHARD.half + 1.4) return true;
    if (Math.max(Math.abs(x - STATION.x), Math.abs(z - STATION.z)) < STATION.half + 1.6) return true;
    return pathDist(x, z) < 1.7;
  };
  // --- the main
  // (over the orchard the main runs high: the ball's lob to the caged valve must pass under it)
  const prof = pipeProfile(W, PIPE, { y0: gSt + 2.9, bury: [{ a: [-48.5, -62.5], b: [-54.0, -67.4], ramp: 6, depth: 0.85 }], fix: [{ x: DEPOT_VALVE.x, z: DEPOT_VALVE.z, y: W.H(DEPOT_VALVE.x, DEPOT_VALVE.z) + 3.0, span: 7 },
    { x: ORCHARD.dx, z: ORCHARD.dz + 1, y: W.H(ORCHARD.x, ORCHARD.z) + 5.6, span: 9 }] });
  // (C66: its A-frames on the promenade's walk as the camera's own volumes, CAM-FIXTOP's way for the station's bridge)
  const onProm = (x, z) => x > PROM.xo - 0.5 && x < PROM.xi + 0.5 && z > PROM.z0 - 2.5 && z < PROM.z1;
  // (CITADEL-POLISH-4, row 344: the trestle east of the depot's east gate had its south leg against the gate's open north
  //  leaf (the leaf's collider 5 cm into the leg's), an inner corner that held him against every turn up to 60°
  //  (tests/citadel-polish3-corners.mjs, -64.33, -72.16). A leg within 1.3 m of an open leaf's line (the leg's 0.24, the
  //  leaf's 0.1 and a clear metre) sets that trestle back. The leaves as buildDepot opens them. Here no spot within 2.5 m
  //  is clear (the path from the gate crosses under the main just east of it), so that trestle is left out: the main
  //  spans 10 m from the trestle at (-56.9, -69.6) to the bypass loop's drop and its block at (-66.4, -71.4), 7.3 m before)
  const leaves = [[D.x1, D.gateE[0], 0.3, 1.75], [D.x1, D.gateE[1], -0.3, 1.75], [D.x0, D.gateW[0], Math.PI - 0.3, 2.0], [D.x0, D.gateW[1], -Math.PI + 0.3, 2.0]]
    .map(([x, z, ry, len]) => [x, z, ...frame(x, z, ry)(len, 0)]);
  const segDist = (px, pz, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - ax - dx * k, pz - az - dz * k); };
  const legBlocked = CITPOLISH4 ? (x, z) => leaves.some((l) => segDist(x, z, l) < 1.3) : null;
  pipeVolumes(W, drawPipe(W, B, prof, { avoid, legBlocked, camFrames: onProm }).pts, 0.3);
  // (WORLD-167t: where the main crosses the depot's east fence, 0.5 m over its rail with nothing under it, a framed
  //  crossing in the fence's line carries it: world167t.js; ?world167=old none)
  if (W167T) { const i = nearestSample(prof, D.x1, -71.4); pipeCrossing167(B, D.x1, prof.zs[i], prof.y[i], 0.3, { H: W.H, tealM, brassM }); }
  const valves = [];
  // depot: a bypass loop hanging under the main, valve in the middle
  {
    const V = DEPOT_VALVE, g = W.H(V.x, V.z), i = nearestSample(prof, V.x, V.z), ym = prof.y[i], zl = prof.zs[i];
    const yl = g + 0.72;
    pipeRun(B, [[V.x - 1.6, ym, zl], [V.x - 1.6, yl, zl], [V.x - 0.5, yl, zl]], 0.17);
    pipeRun(B, [[V.x + 0.5, yl, zl], [V.x + 1.6, yl, zl], [V.x + 1.6, ym, zl]], 0.17);
    for (const s of [-1, 1]) {
      B.add(cached('tee', () => new THREE.SphereGeometry(0.36, 14, 10)), tm('pipe', { rough: 0.5, metal: 0.35 }), V.x + s * 1.6, ym, zl);
      B.add(boxUV(bbox(0.42, 0.42, 0.42, 0.04, 1), TILE.concrete), tm('concrete', { color: '#d0ccc4' }), V.x + s * 1.6, g + 0.2, zl);
      member(B, [V.x + s * 1.6, g + 0.38, zl], [V.x + s * 1.6, yl - 0.18, zl], 0.1, tealM(), 1, 0.02);
    }
    const v = makeValve(W, grp, B, 'depot', 'use', [V.x, yl, zl], [1, 0, 0], [0, 1, 0], 0.42);
    valves.push(v);
    W.physics.add({ type: 'box', x: V.x, z: zl, hw: 1.85, hd: 0.36, rot: 0, top: yl + 0.6, noStand: true, seeThrough: true, noBall: true });
    // (POINT-BLANK, 8.11.2026: for the ball that one box stood 0.4 m over the loop's pipe, an unseen wall where Twinsen
    // fights at the valve: a throw down at the dog beside him met it. The ball meets the pipe, the wheel and the two
    // risers as drawn, all inside the box above, so walking is unchanged)
    W.physics.add({ type: 'box', x: V.x, z: zl, hw: 1.85, hd: 0.36, rot: 0, top: yl + 0.26, noStand: true, seeThrough: true });
    W.physics.add({ type: 'cyl', x: V.x, z: zl, r: 0.36, top: yl + 0.82, noStand: true, seeThrough: true });
    for (const s of [-1, 1]) W.physics.add({ type: 'cyl', x: V.x + s * 1.6, z: zl, r: 0.2, top: ym + 0.36, noStand: true, seeThrough: true });
    // a hazard-striped kerb plate under it and a warning plate
    B.add(boxUV(bbox(3.9, 0.06, 1.2, 0.02, 1), TILE.hazard), tm('hazard', { rough: 0.6 }), V.x, g + 0.03, zl);
    W.physics.add({ type: 'box', x: V.x, z: zl, hw: 1.95, hd: 0.6, rot: 0, top: g + 0.06, seeThrough: true });   // (FEET-66B: the plate's top a floor: he walked 6 cm into it)
    // P17 (the user, 12.11.2026: "you can turn the pipe without crossing the line that makes them attack"): the valve stood
    // 1.3 m past the yard's painted line and its wheel answered the key from the public path, 0.3 m short of the line. A
    // waist-high hazard rail on the line in front of it: the wheel is reached only from inside the yard (story/depotwatch.js);
    // its east end leaves the short way in past the line from the east gate (1.6 m to the fence)
    {
      const lz = V.z - 1.3 - 0.15, xa = V.x - 1.6, xb = V.x + 1.4, top = 0.95, haz = tm('hazard', { rough: 0.6 });
      for (const x of [xa, (xa + xb) / 2, xb]) member(B, [x, W.H(x, lz), lz], [x, W.H(x, lz) + top, lz], 0.08, tealM(), 1, 0.02);
      for (const y of [top - 0.06, top * 0.5]) {
        const ga = W.H(xa, lz) + y, gb = W.H(xb, lz) + y, len = Math.hypot(xb - xa, gb - ga);
        B.add(boxUV(bbox(len, 0.07, 0.07, 0.01, 1), TILE.hazard), haz, (xa + xb) / 2, (ga + gb) / 2, lz, 0, 0, Math.atan2(gb - ga, xb - xa));
      }
      W.physics.add({ type: 'box', x: (xa + xb) / 2, z: lz, hw: (xb - xa) / 2 + 0.04, hd: 0.2, rot: 0, top: Math.max(W.H(xa, lz), W.H(xb, lz)) + top, noStand: true, seeThrough: true });
      W.depotRail = { x0: xa, x1: xb, z: lz };
    }
  }
  // orchard: a stub from the main drops into an iron cage; the wheel faces the path
  {
    const O = ORCHARD, g = W.H(O.x, O.z), i = nearestSample(prof, O.dx, O.dz + 1.0), ym = prof.y[i];
    const vy = g + 2.95; // (well above the cage's top bar, so a lob over the bars reaches it)
    pipeRun(B, [[prof.xs[i], ym, prof.zs[i]], [O.dx, ym, O.dz], [O.dx, vy + 0.5, O.dz]], 0.2);
    B.add(cached('tee', () => new THREE.SphereGeometry(0.36, 14, 10)), tm('pipe', { rough: 0.5, metal: 0.35 }), prof.xs[i], ym, prof.zs[i]);
    pipeRun(B, [[O.dx, vy - 0.5, O.dz], [O.dx, g - 0.2, O.dz]], 0.2);
    // (CAM-STUB, camclear: the stub and the column under the valve had no camera volume, only the main had: the play camera
    //  stood 0.15 m from the column's side, 5 m over the cliffs' path below. Both as the camera's own volumes, as the main)
    pipeVolumes(W, [[prof.xs[i], ym, prof.zs[i]], [O.dx, ym, O.dz], [O.dx, vy + 0.5, O.dz]], 0.2);
    pipeVolumes(W, [[O.dx, vy - 0.5, O.dz], [O.dx, g - 0.2, O.dz]], 0.2);
    B.add(lathe([[0, 0], [0.48, 0], [0.48, 0.22], [0.4, 0.28], [0, 0.28]], 18, TILE.concrete), tm('concrete', { color: '#d0ccc4' }), O.dx, g - 0.05, O.dz);
    // a bracket from the old column steadies the tall valve
    member(B, [O.dx - 0.9, g, O.dz], [O.dx - 0.18, vy - 0.7, O.dz], 0.1, darkSteel(), 1, 0.02);
    const v = makeValve(W, grp, B, 'orchard', 'ball', [O.dx, vy, O.dz], [0, 1, 0], [1, 0, 0], 0.5);
    valves.push(v);
    W.physics.add({ type: 'cyl', x: O.dx, z: O.dz, r: 0.4, top: vy + 0.6, seeThrough: true });
    cage(W, grp, B, O.x, O.z, O.half, 'E');
  }
  // the dive into the meter portal at the edge of town (C66: PIPE_METER, on the promenade's inland edge)
  {
    const last = prof.n - 1, ex = prof.xs[last], ez = prof.zs[last], ey = prof.y[last], M = PIPE_METER;
    const g = W.H(M.x, M.z);
    pipeRun(B, [[ex, ey, ez], [M.x, ey, M.z], [M.x, g + 1.62, M.z]], 0.3);
    // (FULL-TEST 23.11: its slant to the cabinet as the camera's own volume too, as the rest of the tube: since C66 moved
    //  the cabinet 0.8 m east the slant runs 0.4 m nearer the plateau's edge, and the Follow camera behind him there
    //  stood 0.12 m from it — camclear)
    pipeVolumes(W, [[ex, ey, ez], [M.x, ey, M.z]], 0.3);
    W.setWaterFlow = buildMeter(W, grp, B, M.x, M.z, M.ry, ey);
  }
  // --- the branch to the reservoir on the Whispering Cliffs
  {
    // (P5/P10's leftover, 11.11: it rose 3.4 m at the station's wall and swung across the fort climb's top landing in mid-air,
    //  2.4 m over its north-west corner post with no support. It leaves the station under the ground now, under the
    //  climb, and comes up out of the shelf's grass west of the landing and its path through a concrete collar, onto its
    //  trestles: nothing over the walkway (1.6 m down: at 0.85 the shelf's step cut through it beside the landing). BRANCH and the scatter's clearance along it are unchanged)
    const bp = pipeProfile(W, BRANCH, { clear: 2.6, bury: [{ a: BRANCH[0], b: [-40.2, -40.1], ramp: 6, depth: 1.6 }] });
    // (its access covers only on level ground — one sat tilted half in the air on the shelf's step beside the landing —
    //  and no vent standpipes: one stood in the landing's cheek wall, the next would stand on the shelf's path)
    const flat = (x, z) => { const g = W.H(x, z); return [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].every(([dx, dz]) => Math.abs(W.H(x + dx, z + dz) - g) < 0.12); };
    pipeVolumes(W, drawPipe(W, B, bp, { r: 0.24, avoid, cover: flat, vents: false }).pts, 0.24);
    // where it comes up out of the ground lower than a man, it is solid (the trestles are; a pipe at knee height walked
    // through is not built)
    for (let i = 0; i < bp.n - 2; i += 2) {
      const ya = bp.y[i], yb2 = bp.y[i + 2], ga = bp.gr[i], gb = bp.gr[i + 2];
      if ((ya + 0.24 < ga && yb2 + 0.24 < gb) || Math.min(ya - ga, yb2 - gb) - 0.24 > 1.8) continue;
      const ax = bp.xs[i], az = bp.zs[i], bx = bp.xs[i + 2], bz = bp.zs[i + 2];
      W.physics.add({ type: 'box', x: (ax + bx) / 2, z: (az + bz) / 2, hw: 0.3, hd: Math.hypot(bx - ax, bz - az) / 2 + 0.05, rot: Math.atan2(bx - ax, bz - az), top: Math.max(ya, yb2) + 0.27, noStand: true, seeThrough: true });
    }
    const last = bp.n - 1, rx = bp.xs[last], rz = bp.zs[last], ry0 = bp.y[last];
    const top = POI_PLATEAU.h + 0.85, vz = CLIFF_VALVE.z;
    pipeRun(B, [[rx, ry0, rz], [rx, top, rz], [rx, top, vz + 0.55]], 0.24);
    pipeVolumes(W, [[rx, ry0, rz], [rx, top, rz], [rx, top, vz + 0.55]], 0.24);   // (the riser up the Whispering Cliffs)
    // riser clamps into the rock
    for (let yy = ry0 + 1.8; yy < top - 0.8; yy += 2.2) member(B, [rx, yy, rz], [rx, yy, rz - 0.9], 0.1, darkSteel(), 1, 0.02);
    const v = makeValve(W, grp, B, 'cliff', 'use', [rx, top, vz], [0, 0, 1], [0, 1, 0], 0.4);
    valves.push(v);
    const cg = W.H(rx, vz - 3.2);
    pipeRun(B, [[rx, top, vz - 0.55], [rx, top, vz - 2.3], [rx, cg + 1.35, vz - 2.3]], 0.24);
    // a small cistern: stone drum, brass rim, a teal lid
    const cx = rx, cz = vz - 3.1;
    B.add(lathe([[0, 0], [1.0, 0], [1.0, 1.1], [1.08, 1.16], [1.08, 1.26], [0.9, 1.26], [0.9, 1.2], [0, 1.2]], 24, TILE.stone), tm('stone', { color: '#d8d4cc' }), cx, cg - 0.1, cz);
    B.add(cached('cisrim', () => new THREE.TorusGeometry(1.05, 0.05, 6, 32).rotateX(Math.PI / 2)), brassM(), cx, cg + 1.08, cz);
    B.add(lathe([[0, 0], [0.92, 0], [0.7, 0.18], [0.2, 0.28], [0, 0.3]], 20, TILE.teal), tealM(), cx, cg + 1.18, cz);
    W.physics.add({ type: 'cyl', x: cx, z: cz, r: 1.08, top: cg + 1.45 });
    W.physics.add({ type: 'box', x: rx, z: (vz + 0.6 + vz - 2.3) / 2, hw: 0.3, hd: (2.9) / 2, rot: 0, top: top + 0.3, noStand: true, seeThrough: true });
  }
  W.valves = valves;
  // turning a wheel: two turns over ~1.1 s and a hiss of steam
  const steam = steamSystem(grp, 30);
  let hiss = 0;
  W.updaters.push((dt) => {
    steam.update(dt);
    for (const v of valves) {
      if (v.spin > 0) {
        v.spin = Math.max(0, v.spin - dt);
        v.pivot.rotation.y -= dt * (Math.PI * 4 / 1.1);
        v.hiss = 1.8;
      }
      if (v.hiss > 0) {
        v.hiss -= dt; hiss -= dt;
        if (hiss <= 0) { hiss = 0.07; steam.emit(v.body.x, v.body.y + 0.2, v.body.z, { size: 0.55, vy: 1.6, life: 1.2, spread: 0.4 }); }
      }
    }
  });
  B.build();
  for (const v of valves) v.pivot.userData.keep = true;   // (the wheels turn)
  mergeStatic(grp, { cell: 24 });   // (PERF-IGPU; the valve lamps keep their own materials, whose colour changes)
}

// ================================================================== dressing: crates, signposts, the stump
// Breakable crates keep their order in W.crates (saves store broken ones by index).
// (PLACE-2: the first two stood inside the square's shop (its walls round them, out of reach): by its north wall now,
//  outside; their places in the list kept)
// (STUCK-282: the third stood 20 cm into the outer ring of the square's steps, sunk in its brick: out on the ground by it)
// (ORDER-111: the fifth stood askew 1.3 m off the depot's south fence, east of the two squared stacks: a lane along the fence
//  between them, a dead end that held him in its corners (STUCK-HAND-108, -71.2, -77.43). Square against the fence now,
//  8 cm off its collider and against the east stack, so the lane's mouth is shut and the fence beyond it is open yard; its
//  place in the list kept (saves store broken crates by index). ?stuck111=old: as before)
// (STUCK-320: the ninth stood askew 0.35 m off the stone house's south wall, a 17° wedge he was held in (-27.3, -26.1):
//  the full Citadel sweep reached it once the street pieces were refitted (it had not reached it before). Square against
//  the wall now, 3 cm off. ?stuck320=old: as before)
// (PLACE-325, PLACE-324 #7, #8: the fourth and sixth stood on the depot path's middle: square against the depot's south
//  fence now, 8 cm off its collider, as the fifth. #13: the tenth stood alone on the open grass west of the plateau path,
//  no wall within 7 m: not built now (no wall near, no goods to join), its place in the list kept — `gone`, never alive,
//  so a save's broken-crate index still names the same crates. ?place325=old: as before)
const CRATES = [[-30.4, 4.9], [-28.8, 4.9], STUCK282_OLD ? [-52, -2] : [-52.5, -1.9], PLACE325_OLD ? [-81, -76] : [-81, -77.3, 0], STUCK111_OLD ? [-70, -76] : [-71.1, -77.3, 0], PLACE325_OLD ? [-68, -75.6] : [-68, -77.3, 0], [-86, -64], [-38, -71], STUCK320_OLD ? [-27, -27] : [-27, -26.56, 0.05], PLACE325_OLD ? [-46, -26] : [-46, -26, null, 'gone']];
function buildDressing(W, root, r) {
  const grp = new THREE.Group(); grp.name = 'dressing'; root.add(grp);
  for (const [x, z, ry0, gone] of CRATES) {
    if (gone) { W.crates.push({ mesh: new THREE.Group(), c: { enabled: false }, x, z, y: W.H(x, z) + 0.5, alive: false, gone: true }); continue; }
    const g = W.H(x, z), ry = ry0 ?? x * 0.3;
    const m = crateMesh(1); m.position.set(x, g - 0.02, z); m.rotation.y = ry; grp.add(m);
    const c = W.physics.add({ type: 'box', x, z, hw: 0.5, hd: 0.5, rot: ry, top: g - 0.02 + 0.95, seeThrough: true });   // (FEET-66B: at its lid, the crate set 2 cm into the ground: he stood 7 cm over it)
    W.crates.push({ mesh: m, c, x, z, y: g + 0.5, alive: true });
  }
  // signposts (language-free pictograms; the text shows when read)
  const A = PICT;
  signpost(W, grp, -27.0, -8.2, -Math.PI / 2 + 0.2, 'w_sign_town', (c) => { A.well(c, 150, 66); A.arrow(c, 70, 64, -1, 1.1); });
  signpost(W, grp, -58.5, 71.0, 0.6, 'w_sign_lighthouse', (c) => { A.tower(c, 90, 66); A.arrow(c, 175, 64, 1, 1.1); });
  // (WORLD-80: by the west street's new line round Bug Street's pair; it stood where the pair's north house is now)
  signpost(W, grp, -60.5, -21.8, 0.0, 'w_sign_cliffs', (c) => { A.cliff(c, 100, 66); A.arrow(c, 190, 64, 1, 0.9); });
  signpost(W, grp, -62.0, -79.0, -0.9, 'w_sign_depot', (c) => { A.gear(c, 128, 64, 30); });
  // (P9: at the painted line inside each gate, facing the path: the yard beyond it is staff only)
  for (const [x, z] of [[-83.2, -72.2], [-73.4, -72.25]]) signpost(W, grp, x, z, Math.PI, 'w_sign_yard', (c) => { A.gear(c, 92, 64, 24); A.cross(c, 172, 64); });
  signpost(W, grp, -47.4, -60.4, -0.6, 'w_sign_station', (c) => { A.gear(c, 90, 64, 26); A.arrow(c, 180, 64, 1, 1.0); });
  signpost(W, grp, -73.5, -58.5, Math.PI / 2 + 0.25, 'w_sign_orchard', (c) => { A.drop(c, 96, 64); A.cross(c, 166, 64); });
  signpost(W, grp, -53.4, -54.2, -0.5, 'w_sign_pipe', (c) => { A.drop(c, 80, 64); c.fillRect(110, 52, 110, 24); c.fillStyle = '#d2ae74'; for (let i = 0; i < 4; i++) c.fillRect(124 + i * 26, 50, 5, 28); c.fillStyle = '#3a2410'; });
  // (DENSE-512: it stood 7 m from the lane's four-arm junction post and its HARBOUR notice board, three signs for one turn;
  //  the board stands here now (citydress.js) and says what this said. ?dense512=old: as before)
  if (!DENSE512) signpost(W, grp, -50.5, 30.0, -Math.PI / 2 - 0.3, 'w_sign_harbour', (c) => { A.anchor(c, 150, 70); A.arrow(c, 70, 64, -1, 1.1); });
  // the stump where a clover hides: sculpted roots and bark, a cut top with rings
  {
    const x = STUMP.x, z = STUMP.z, g = W.H(x, z);
    const geo = cached('stump', () => sculptRigid({ key: 'stump', prims: [
      { type: 'ccone', c: [0, 0.32, 0], h: 0.36, rb: 0.62, rt: 0.5, round: 0.05, mat: 'b', group: 'a', wobble: (px, py, pz) => Math.sin(Math.atan2(pz, px) * 9) * 0.025 + Math.sin(py * 13 + px * 5) * 0.01 },
      ...[0, 1.3, 2.4, 3.6, 4.9].map((a, i) => ({ type: 'cone', a: [Math.cos(a) * 0.35, 0.22, Math.sin(a) * 0.35], b: [Math.cos(a) * (0.95 + (i % 2) * 0.2), -0.08, Math.sin(a) * (0.95 + (i % 2) * 0.2)], r1: 0.2, r2: 0.06, mat: 'b', group: 'a' })),
      { type: 'ell', c: [0, 0.69, 0], r: [0.5, 0.04, 0.5], mat: 'w', group: 'top', cutBelow: 0.66 },
      { type: 'cone', a: [0.28, 0.6, 0.1], b: [0.36, 0.95, 0.16], r1: 0.07, r2: 0.04, mat: 'b', group: 'a' },
    ], groups: { a: 0.1, top: 0.02 }, joinK: 0.03, colors: { b: '#6a4a30', w: '#d8b888' },
    paint: (p, m, c) => { if (m === 'w' || p.y > 0.66) { const rr = Math.hypot(p.x, p.z); c.set(rr > 0.44 ? '#6a4a30' : '#d8b888').offsetHSL(0, 0, Math.sin(rr * 60) * 0.06); } else c.offsetHSL(0, 0, Math.sin(Math.atan2(p.z, p.x) * 23 + p.y * 9) * 0.05); },
    bounds: { min: [-1.3, -0.15, -1.3], max: [1.3, 1.05, 1.3] }, cell: 0.04 }));
    mesh(grp, geo, VC(), x, g - 0.05, z, 0.7);
    W.physics.add({ type: 'cyl', x, z, r: 0.65, top: g + 0.68, seeThrough: true });
  }
  for (const c of W.crates) c.mesh.userData.keep = true;   // (they break: hidden one by one)
  mergeStatic(grp, { cell: 24 });   // (the signposts and the stump. PERF-IGPU)
}

// ================================================================== WORLD-80: the original's old places
// Where the original island has a landmark or a door we had not built (docs/WORLD_SIMILARITY.md): the 4.4 m figure on
// the west islet (its great dome, LBA2's scene 26 door, was cut by DECLUTTER, 3.11.2026: skyline only, a door to nowhere); the plateau's
// door (scene 2) in the bank behind the depot; the two ends of the passage through the plateau (scene 51): a cellar
// trapdoor in the fort's yard and a tunnel mouth in the north face. Places and sizes from the original's numbers
// only (tools/worldscore/ref/citadel.json, LAYOUT applied), built in the fort's kit and materials. Every door is
// shut: W.shutDoors (the story's base interactions answer "Locked."). The islet's raised top and the dome's floor
// are the terrain's (world.js).
export const ISLET = { dome: { x: -159.7, z: -10.0, r: 9.55, h: 12.9 }, figure: { x: -156.4, z: 4.0, ry: Math.PI / 2 } };   // (the figure 0.8 m in from the rim)
// the tunnel mouths: the door's face (x, z), the way it faces (ry: its outward normal is (sin ry, cos ry)), how far
// back into the slope the vault runs; the trapdoor in the fort's yard (its middle)
export const OLD_DOORS = {
  plateau: { x: -80.7, z: -82.0, ry: Math.PI, back: 3.0, y: 12.94, balcony: true },   // (CAVE-STAIR: y, the sill where the ground set it before the bank under the landing was cut; balcony: PLATEAU_STAIR)
  passageN: { x: -25.9, z: -84.6, ry: Math.PI, back: 4.6, bars: 'kc' },   // (KEYS-CLOVER: its bars a gate of their own with a small lock, story/keysclover.js keyrooms.js barGate)
  passageS: { x: -27.8, z: -61.6, ry: Math.PI / 2 },   // (3.6 m west of the original's: off the yard's deck-plate walk)
};
// (the shut doors' spots: the place before each door, for the interaction and tools/worldscore)
function shutDoor(W, id, x, y, z, ry, out = 0.8) { (W.shutDoors ||= []).push({ id, x: x + Math.sin(ry) * out, y, z: z + Math.cos(ry) * out, ry }); }

function buildWestIslet(W, root) {
  const P = W.physics;
  const grp = new THREE.Group(); grp.name = 'west-islet'; root.add(grp);
  const B = new Batch(grp);
  // (the town's warm stone, not the fort's cold ashlar: an old figure of the island's own)
  const stoneM = tm('stone', { color: '#e8e4dc' }), trimM = tm('stone', { color: '#d8d4cc' });
  const slitM = pm('#14161a', 0.9), woodM = tm('wood', { color: '#8a5a32' });
  // (DECLUTTER, 3.11.2026: the great dome and its door that never opened are cut; the figure stays on the skyline)

  // the figure on the islet's rim: a robed stone figure with a staff on a square plinth, facing the town (4.4 m)
  {
    const F = ISLET.figure, fg = W.H(F.x, F.z), f = frame(F.x, F.z, F.ry), ph = 0.9;
    B.add(bbox(1.7, ph + 0.4, 1.7, 0.06, 1), trimM, F.x, fg + (ph - 0.4) / 2, F.z, 0, F.ry, 0);
    B.add(bbox(1.85, 0.14, 1.85, 0.04, 1), trimM, F.x, fg + ph - 0.05, F.z, 0, F.ry, 0);
    const y0 = fg + ph + 0.02;
    // (the robe flares to the hem, narrows at the waist; broader across the shoulders than deep)
    B.add(lathe([[0, 0], [0.7, 0], [0.72, 0.12], [0.6, 0.7], [0.46, 1.45], [0.5, 1.95], [0.58, 2.28], [0.4, 2.5], [0.15, 2.6], [0, 2.62]], 14, TILE.stone), stoneM, F.x, y0, F.z, 0, F.ry, 0, 1, 1, 0.72);
    B.add(cached('w80-head', () => new THREE.SphereGeometry(0.25, 10, 8)), stoneM, F.x, y0 + 2.84, F.z);
    // the hood round the head (set back a little from the face), then the arm and the staff on the figure's right
    { const [hx0, hz0] = f(0, -0.06); B.add(lathe([[0.36, 0], [0.37, 0.2], [0.31, 0.44], [0.18, 0.7], [0.06, 0.92], [0, 0.97]], 10, TILE.stone), trimM, hx0, y0 + 2.58, hz0, 0, F.ry, 0); }
    // (the shadow of the face in the hood's opening)
    { const [fx, fz] = f(0, 0.255); B.add(cached('w80-face', () => new THREE.CircleGeometry(0.17, 10).scale(1, 1.25, 1)), slitM, fx, y0 + 2.86, fz, 0, F.ry, 0); }
    const [sx, sz] = f(-0.58, 0.18);
    B.add(cyl(0.045, 0.05, 3.42, 6), woodM, sx, y0 + 1.71 - 0.02, sz);
    B.add(cached('w80-staff', () => new THREE.OctahedronGeometry(0.13, 0)), trimM, sx, y0 + 3.48, sz);
    const [ax, az] = f(-0.42, 0.12), [hx, hz] = f(-0.55, 0.2);
    B.add(tube([[ax, y0 + 2.28, az], [(ax + hx) / 2 - 0.02, y0 + 1.95, (az + hz) / 2], [hx, y0 + 1.72, hz]], 0.13, 6, TILE.stone), stoneM);
    // the other arm folded across the chest
    { const [a1x, a1z] = f(0.5, 0.05), [a2x, a2z] = f(0.42, 0.32), [a3x, a3z] = f(-0.05, 0.38); B.add(tube([[a1x, y0 + 2.25, a1z], [a2x, y0 + 1.8, a2z], [a3x, y0 + 1.82, a3z]], 0.12, 6, TILE.stone), stoneM); }
    B.build();
    P.add({ type: 'box', x: F.x, z: F.z, hw: 0.85, hd: 0.85, rot: F.ry, top: fg + 4.4 });
    W.isletFigure = { x: F.x, z: F.z };
  }
}

// a tunnel mouth in a slope: a barrel vault coming out of the bank, its face with an arched, shut door (bars before
// it for the passage's north end), a landing slab before it to stand on
function tunnelMouth(W, root, id, o) {
  const P = W.physics, grp = new THREE.Group(); grp.name = 'old-door-' + id; root.add(grp);
  const B = new Batch(grp);
  const stoneM = tm('fortStone', { color: FORT_STONE }), trimM = tm('stone', { color: '#d8d4cc' });
  const ironM = pm('#2a2d33', 0.45, { metalness: 0.6 }), slitM = pm('#14161a', 0.9), woodM = tm('wood', { color: '#8a5a32' });
  const f = frame(o.x, o.z, o.ry), nx = Math.sin(o.ry), nz = Math.cos(o.ry);
  // the sill: the ground just before the face (o.y: a sill fixed where the ground first set it)
  const y = o.y ?? W.H(o.x + nx * 0.6, o.z + nz * 0.6) + 0.1;
  const W2 = 1.7, wall = 2.0, dw = 1.3, dh = 2.25;
  // the vault: its section (a wall height and a half-round top) run back into the slope
  const sec = new THREE.Shape();
  sec.moveTo(-W2, -1.8); sec.lineTo(W2, -1.8); sec.lineTo(W2, wall); sec.absarc(0, wall, W2, 0, Math.PI, false); sec.lineTo(-W2, -1.8);
  // (FINISHCIT-2212: the round top's courses: TEX-1712 lays each strip of an extrusion by its own dominant axis, so the
  //  stones broke from strip to strip. The walls as before (its measure of this stone round here), the half round a mesh of
  //  its own till the draw batches merge it, laid once: along the vault, and up round its section by the metre)
  const run = (shape, bevel) => { const g = extrude(shape, o.back, TILE.fortStone, bevel); g.translate(0, 0, -o.back); return g; };   // (along +z from the face: rotate so it runs into the bank)
  // (by the metre in the world's own frame, as boxUV lays the walls: one lay from the ground over the crown)
  const lay = (g) => { const q = g.attributes.position, m = g.attributes.normal, uv = g.attributes.uv, t = TILE.fortStone, c = Math.cos(o.ry), sn = Math.sin(o.ry);
    for (let i = 0; i < q.count; i++) { const px = q.getX(i), py = q.getY(i), along = (Math.abs(c) > 0.7 ? o.z + q.getZ(i) * c : o.x + q.getZ(i) * sn) / t;
      if (Math.abs(m.getZ(i)) > 0.7) uv.setXY(i, px / t, (y + py) / t); else if (py <= wall) uv.setXY(i, along, (Math.abs(m.getY(i)) > 0.7 ? px : y + py) / t); else uv.setXY(i, along, (y + wall + W2 * Math.atan2(py - wall, Math.abs(px))) / t); }
    return g; };
  if (CIT2212.vault) {
    const low = new THREE.Shape(); low.moveTo(-W2, -1.8); low.lineTo(W2, -1.8); low.lineTo(W2, wall); low.lineTo(-W2, wall); low.lineTo(-W2, -1.8);
    B.add(lay(run(low, 0)), stoneM, o.x, y, o.z, 0, o.ry, 0);
    const top = new THREE.Shape(); top.moveTo(W2, wall); top.absarc(0, wall, W2, 0, Math.PI, false); top.lineTo(W2, wall);
    const V = new Batch(grp); V.add(lay(run(top, 0)), stoneM, o.x, y, o.z, 0, o.ry, 0); for (const k of V.build()) k.userData.tex1712 = false;
  } else B.add(run(sec, 0.03), stoneM, o.x, y, o.z, 0, o.ry, 0);
  // the face's arch ring and jambs, the door leaves (or the dark of an open grille's passage), a keystone
  const hw = dw / 2, sp = dh - hw;
  const ring = new THREE.Shape();
  ring.absarc(0, sp, hw + 0.3, 0, Math.PI, false); ring.lineTo(-hw, sp); ring.absarc(0, sp, hw, Math.PI, 0, true); ring.lineTo(hw + 0.3, sp);
  B.add(extrude(ring, 0.12, 1.4, 0.02), trimM, o.x + nx * 0.02, y, o.z + nz * 0.02, 0, o.ry, 0);
  for (const s of [-1, 1]) { const [jx, jz] = f(s * (hw + 0.15), 0.08); B.add(bbox(0.3, sp, 0.14, 0.03, 1), trimM, jx, y + sp / 2, jz, 0, o.ry, 0); }
  { const [kx, kz] = f(0, 0.1); B.add(bbox(0.34, 0.42, 0.18, 0.03, 1), trimM, kx, y + dh + 0.12, kz, 0, o.ry, 0); }
  const leaf = new THREE.Shape(); leaf.moveTo(-hw, 0); leaf.lineTo(hw, 0); leaf.lineTo(hw, sp); leaf.absarc(0, sp, hw, 0, Math.PI, false); leaf.lineTo(-hw, 0);
  { const [lx, lz] = f(0, 0.005); B.add(extrude(leaf, 0.08, TILE.wood), woodM, lx, y, lz, 0, o.ry, 0); }
  for (const hy of [0.5, 1.5]) { const [bx, bz] = f(0, 0.1); B.add(bbox(dw - 0.08, 0.07, 0.03, 0.01, 1), ironM, bx, y + hy, bz, 0, o.ry, 0); }
  { const [rx2, rz2] = f(0.3, 0.12); B.add(cached('w80-ring', () => new THREE.TorusGeometry(0.1, 0.02, 4, 10)), ironM, rx2, y + 1.05, rz2, 0, o.ry, 0); }
  if (o.bars === true) {
    for (let i = -2; i <= 2; i++) { const [bx, bz] = f(i * 0.26, 0.2); B.add(cyl(0.03, 0.03, dh + 0.1, 5), ironM, bx, y + (dh + 0.1) / 2, bz); }
    for (const hy of [0.6, 1.6]) { const [bx, bz] = f(0, 0.2); B.add(bbox(dw + 0.1, 0.06, 0.05, 0.01, 1), ironM, bx, y + hy, bz, 0, o.ry, 0); }
  }
  // a landing slab before the door, level with the sill, and two steps down off its front; (o.balcony, CAVE-STAIR: the
  // plateau's door over the sea cliff: no steps off its front, which led down into a 1–2 m drop to the slope; the slab
  // the whole depth its collider has, 1.9 m, and as deep as the ground falls under it, its parapets plateauStair's)
  // (BUILD-169: the passage's north door: its step off the landing's front led into a 2-4 m fall to the sea cliff; no
  //  step, a parapet with a coping along the landing's front edge instead; it is reached from either side; build169.js)
  const p169 = parapet169(id);
  if (o.balcony) {
    let lo = Infinity;
    for (let a = -1.3; a <= 1.31; a += 0.65) for (let b = 0.1; b <= 2.0; b += 0.475) lo = Math.min(lo, W.H(...f(a, b)));
    const D = Math.min(4, Math.max(1.4, y - lo + 0.4)), [lx, lz] = f(-0.075, 1.04);
    B.add(bbox(2.75, D, 2.02, 0.04, 1), trimM, lx, y - 0.02 - D / 2, lz, 0, o.ry, 0);
  } else {
    { const [lx, lz] = f(0, 0.75); B.add(bbox(2.6, 1.4, 1.4, 0.04, 1), trimM, lx, y - 0.72, lz, 0, o.ry, 0); }
    if (p169) {
      const [qx, qz] = f(0, 1.3);
      B.add(bbox(2.6, 0.7, 0.26, 0.03, 1), trimM, qx, y + 0.33, qz, 0, o.ry, 0);
      B.add(bbox(2.72, 0.08, 0.36, 0.02, 1), stoneM, qx, y + 0.72, qz, 0, o.ry, 0);
    } else { const [lx, lz] = f(0, 1.65); B.add(bbox(2.2, 1.2, 0.5, 0.04, 1), trimM, lx, y - 0.85, lz, 0, o.ry, 0); }
  }
  B.build();
  // colliders: the vault (as far as it stands out of the slope), the landing to stand on
  const [cx, cz] = f(0, -o.back / 2);
  P.add({ type: 'box', x: cx, z: cz, hw: W2, hd: o.back / 2, rot: o.ry, top: y + wall + W2, camSkip: true });
  // (FEET-66B: without a balcony, the landing to its drawn front, 1.45 m, and its step a floor of its own 0.23 m lower:
  //  the one box at the landing's level held him 23 cm over the step)
  if (o.balcony) { const [lx, lz] = f(0, 0.95); P.add({ type: 'box', x: lx, z: lz, hw: 1.3, hd: 0.95, rot: o.ry, top: y - 0.02 }); }
  else {
    { const [lx, lz] = f(0, 0.725); P.add({ type: 'box', x: lx, z: lz, hw: 1.3, hd: 0.725, rot: o.ry, top: y - 0.02 }); }
    if (p169) { const [qx, qz] = f(0, 1.3); P.add({ type: 'box', x: qx, z: qz, hw: 1.36, hd: 0.18, rot: o.ry, top: y + 0.76, noStand: true }); }
    else { const [lx, lz] = f(0, 1.625); P.add({ type: 'box', x: lx, z: lz, hw: 1.1, hd: 0.275, rot: o.ry, top: y - 0.25 }); }
  }
  addOccluder(W, { kind: 'box', x: cx, z: cz, rot: o.ry, hw: W2, hd: o.back / 2, y0: y - 2, y1: y + wall + W2, name: 'old door ' + id });
  shutDoor(W, id, o.x, y, o.z, o.ry, 1.0);
}

// a cellar trapdoor flush with the fort yard's paving (nothing to trip over in the yard's fights): a stone frame, two
// leaves with iron bands, a ring and a padlock
function cellarHatch(W, root, id, o) {
  const grp = new THREE.Group(); grp.name = 'old-door-' + id; root.add(grp);
  const B = new Batch(grp);
  const trimM = tm('stone', { color: '#d8d4cc' }), woodM = tm('wood', { color: '#8a5a32' }), ironM = pm('#2a2d33', 0.45, { metalness: 0.6 });
  const g = W.H(o.x, o.z);
  for (const [w, d, x, z] of [[2.3, 0.22, 0, -1.29], [2.3, 0.22, 0, 1.29], [0.22, 2.36, -1.04, 0], [0.22, 2.36, 1.04, 0]]) {
    const [px, pz] = frame(o.x, o.z, o.ry)(x, z); B.add(bbox(w, 0.2, d, 0.03, 1), trimM, px, g - 0.02, pz, 0, o.ry, 0);
  }
  for (const s of [-1, 1]) {
    const [px, pz] = frame(o.x, o.z, o.ry)(s * 0.465, 0); B.add(bbox(0.9, 0.1, 2.34, 0.02, 1), woodM, px, g + 0.04, pz, 0, o.ry, 0);
    for (const bz of [-0.75, 0.75]) { const [qx, qz] = frame(o.x, o.z, o.ry)(s * 0.465, bz); B.add(bbox(0.86, 0.03, 0.09, 0.01, 1), ironM, qx, g + 0.1, qz, 0, o.ry, 0); }
  }
  { const [px, pz] = frame(o.x, o.z, o.ry)(0, 0.95); B.add(bbox(0.16, 0.12, 0.08, 0.01, 1), ironM, px, g + 0.14, pz, 0, o.ry, 0); }
  // (FEET-66B: the leaves' top a floor, the trim's 1 cm lower within it: he walked 9 cm into the boards)
  W.physics.add({ type: 'box', x: o.x, z: o.z, hw: 1.15, hd: 1.4, rot: o.ry, top: g + 0.09, seeThrough: true });
  B.build();
  shutDoor(W, id, o.x, g, o.z, o.ry, 1.0);
}

// CAVEKERB-613 (KNOWN-613 #8, tests/cave-stair.mjs): the flight's south kerb a floor, stepped over from the bank onto the
// treads; ?cavekerb613=old: FEET-66B's block, which stopped him on the bank
const CAVEKERB613 = typeof location === 'undefined' || !/[?&]cavekerb613=old\b/.test(location.search);
// REVIEW-CITADEL-ART (d): the way between the plateau's door (Tralu's cave) and the plateau. Its landing stands on the
// north face over the sea, 0.9–1.7 m over the slope on the west and the north, and the one way back up was a gap on
// the west no one read as a way. A flight of steps west from the landing's west edge up the slope to where it meets
// the ground below the plateau's rim; dressed cheeks each side, their copings straight along the flight: on the north (the slope falls
// to the sea cliff) a parapet 0.45 m over them, on the south (the bank stands at or over them) a retaining kerb. In the
// door's frame (frame(): lx along the face, + to the west here; lz out of the face): from lx0 to lx1, centred on lz, w wide.
// (top: the top tread's level, where the ground first set it: CAVE-STAIR fixed it with the sill, OLD_DOORS.plateau.y)
export const PLATEAU_STAIR = { lx0: 1.3, lx1: 5.5, lz: 0.85, w: 1.8, n: 12, top: 15.52 };   // (1.8 m between the cheeks: his body is 0.9 m across)
const plateauLocal = (x, z) => { const o = OLD_DOORS.plateau, c = Math.cos(o.ry), s = Math.sin(o.ry), dx = x - o.x, dz = z - o.z; return [c * dx - s * dz, s * dx + c * dz]; };
// the stair's corridor in world coordinates (the cliff rocks there go: world.js dropRocks); with y (a rock's corner),
// also a rock standing up through the landing or its parapets (CAVE-STAIR: one stood in the doorway, on the landing)
export function plateauStairAt(x, z, m = 0, y = -Infinity) {
  const S = PLATEAU_STAIR, [lx, lz] = plateauLocal(x, z);
  if (lx > S.lx0 - 0.2 - m && lx < S.lx1 + 0.3 + m && Math.abs(lz - S.lz) < S.w / 2 + 0.35 + m) return true;
  if (y > OLD_DOORS.plateau.y - 0.3 && lx > -1.75 && lx < S.lx0 + 0.2 && lz > -1.0 && lz < 2.35) return true;
  // (and one against the north parapet standing over its coping, which hid him on the flight from the slope below)
  const yl = OLD_DOORS.plateau.y - 0.02, line = yl + Math.max(0, Math.min(1, (lx - S.lx0) / (S.lx1 - S.lx0))) * (S.top - yl);
  return lx > -1.75 && lx < S.lx1 && lz >= S.lz + S.w / 2 + 0.35 && lz < 3.3 && y > line + 0.5;
}
// CAVE-STAIR (P69, the user: "the stairs are in the air and not connected properly"): the ground under the flight. The
// bank south of it rose over the treads' south third (up to 0.3 m: grass through the steps, and he walked on the
// slope over them: the trap filler's fill, the island's own ground there being the sea cliff) and over the landing's back by the door; the plateau dipped 0.5 m just past the top, and fell 0.6 m
// off the top's north half (a ledge he stuck at). Here (world.js islandHeight) the ground under the landing and the
// flight lies 0.3 m under their line, and behind the south kerb (the terrain's next row of points, 0.15 m behind it)
// at most 0.1 m over it; past the top an apron 2 cm under the top tread, 1.5 m deep, easing back to the land by 1.5 m.
// The stair is laid on its own line (the sill and the top fixed where the ground first set them), so the cut moves
// no step. (world.js buildHeightGrid: on the terrain's points, after its trap filler; scatterGround keeps the old ones)
export const PLATEAU_STAIR_BOX = [-88.9, -85.3, -79.1, -80.9];
export function plateauStairGround(x, z, h) {
  const B = PLATEAU_STAIR_BOX;
  if (x < B[0] || x > B[2] || z < B[1] || z > B[3]) return h;
  const S = PLATEAU_STAIR, [lx, lz] = plateauLocal(x, z), yl = OLD_DOORS.plateau.y - 0.02, hw = S.w / 2;
  if (lx > S.lx1 - 0.1) {
    const ex = Math.max(S.lx1 - lx, lx - (S.lx1 + 1.5)), ez = Math.abs(lz - S.lz) - hw, d = ex > 0 && ez > 0 ? Math.hypot(ex, ez) : Math.max(ex, ez);
    if (d < 1.5) h += (S.top - 0.02 - h) * (1 - smoothstep(0, 1.5, d));   // (2 cm under the top tread)
  }
  if (lx > -1.5 && lx < S.lx1 - 0.02) {   // (the terrain's points: the column past the top, 1.4 cm out, is the apron's)
    const line = lx <= S.lx0 ? yl : yl + Math.min(1, (lx - S.lx0) / (S.lx1 - S.lx0)) * (S.top - yl);
    if (lz > -0.25 && lz < 2.1) h = Math.min(h, line - 0.3);
    else if (lz > -0.75 && lz <= -0.25) h = Math.min(h, line + 0.1);
  }
  return h;
}
function plateauStair(W, root, o) {
  const P = W.physics, T = W.H, S = PLATEAU_STAIR, grp = new THREE.Group(); grp.name = 'old-door-plateau-stair'; root.add(grp);
  const B = new Batch(grp);
  const stoneM = tm('fortStone', { color: FORT_STONE }), trimM = tm('stone', { color: '#d8d4cc' });
  const f = frame(o.x, o.z, o.ry), nx = Math.sin(o.ry), nz = Math.cos(o.ry);
  const yl = o.y - 0.02;   // (the landing's top: tunnelMouth's sill − 2 cm)
  const run = (S.lx1 - S.lx0) / S.n, hw = S.w / 2, oN = S.lz + hw + 0.15, oS = S.lz - hw - 0.15;
  const gAt = (lx, lz) => T(...f(lx, lz));
  const yEnd = S.top, rise = (yEnd - yl) / S.n;   // (CAVE-STAIR: the top fixed; the apron past it is the ground's, plateauStairGround)
  let prev = yl;
  const steps = [];
  for (let i = 0; i < S.n; i++) {
    const a = S.lx0 + i * run, b = a + run, m = (a + b) / 2;
    let lo = Infinity, gc = -Infinity, gb = -Infinity;
    for (let t = a; t <= b + 1e-6; t += run / 2) {
      for (const lz of [oS - 0.15, S.lz - hw, S.lz, S.lz + hw, oN + 0.15]) lo = Math.min(lo, gAt(t, lz));
      if (t < S.lx1 - 0.01) gc = Math.max(gc, gAt(t, S.lz));   // (not the apron past the top, level with the top tread)
      gb = Math.max(gb, gAt(t, oS - 0.15));
    }
    const top = Math.min(prev + 0.3, Math.max(yl + (i + 1) * rise, gc + 0.03)), bot = Math.min(lo, prev) - 0.4, rise1 = top - prev;
    prev = top;
    steps.push({ m, top, bot, gb });
    // the step (one stone from below the ground, 2 cm into each cheek: no face shared with it); its collider runs on
    // under the steps above it to the top (no seam between two: physics.js reads a brick 5 cm in from its edges), the
    // first one's from 15 cm back over the landing
    const [px, pz] = f(m, S.lz), [fx, fz] = f(a, S.lz), [gx, gz] = f(b, S.lz);
    // (STONE-1412: the step from ORDER-153's stone family, as the town's; its collider below as before)
    if (!kitFlight1412(B, mat613(), { dir: [(gx - fx) / run, (gz - fz) / run], width: S.w + 0.04, bottom: bot, steps: [{ front: [fx, fz], tread: run, top, rise: rise1 }] }))
      B.add(bbox(run + 0.02, top - bot, S.w + 0.04, 0.03, 1), stepMat(trimM), px, (top + bot) / 2, pz, 0, o.ry, 0);   // (P139a: ?fortstairs=calm)
    // (CAVE-STAIR: and 0.3 m on over the apron past the top, 2 cm under the top tread: the terrain's slope from the
    //  cut under the last tread up to the apron, one point to the next, stopped him at the tread's edge)
    { const c0 = i ? a : a - 0.15, c1 = S.lx1 + 0.3, [cx, cz] = f((c0 + c1) / 2, S.lz); P.add({ type: 'box', x: cx, z: cz, hw: (c1 - c0) / 2, hd: hw, rot: o.ry, top }); }
  }
  // the cheeks: each one dressed wall the stair's length, its coping a straight line along the flight (the wall sheared
  // to it, its ends plumb), down below the slope; the north one 0.45 m over the nosings at least, the south one 12 cm
  // over them or 8 cm over the bank behind it; their colliders step with the treads
  const L = S.lx1 - S.lx0, lm = (S.lx0 + S.lx1) / 2, s0 = steps[0], sN = steps[S.n - 1], k = (sN.top - s0.top) / (sN.m - s0.m);
  const line = (lx) => s0.top + (lx - s0.m) * k;
  const cheek = (lz, need, kerb = false) => {
    let up = -Infinity, D = 0;
    for (const st of steps) up = Math.max(up, need(st) - line(st.m));
    for (const st of steps) D = Math.max(D, line(st.m) + up - st.bot);
    const ym = line(lm) + up, [px, pz] = f(lm, lz), sh = (g) => g.clone().applyMatrix4(new THREE.Matrix4().makeShear(k, 0, 0, 0, 0, 0));
    B.add(sh(bbox(L + 0.02, D + 0.3, 0.3, 0.03, 1)), stoneM, px, ym - (D + 0.3) / 2, pz, 0, o.ry, 0);
    B.add(sh(bbox(L + 0.06, 0.08, 0.38, 0.02, 1)), trimM, px, ym + 0.04, pz, 0, o.ry, 0);
    // (CAVEKERB-613: the south kerb, 8 cm over the bank behind it, is a kerb as the lawns' (FLAT-TOWN-2): its coping's top
    //  a floor, stepped onto from the bank or the treads and off again. FEET-66B's block, 7 cm over the drawn coping,
    //  stopped him on the bank at a kerb level with his feet: an unseen wall between the bank and the flight)
    if (kerb && CAVEKERB613) { for (const st of steps) { const [cx, cz] = f(st.m, lz); P.add({ type: 'box', x: cx, z: cz, hw: run / 2 + 0.02, hd: 0.15, rot: o.ry, top: line(st.m) + up + 0.08, seeThrough: true, cavekerb613: true }); } return up; }
    for (const st of steps) { const [cx, cz] = f(st.m, lz); P.add({ type: 'box', x: cx, z: cz, hw: run / 2 + 0.02, hd: 0.15, rot: o.ry, top: line(st.m) + up + 0.15, noStand: true, block: true, seeThrough: true }); }   // (FEET-66B: block: a cheek 0.35-0.48 m over the treads was walked through)
    return up;
  };
  const upN = cheek(oN, (st) => st.top + 0.45);
  cheek(oS, (st) => Math.max(st.top + 0.12, st.gb + 0.08), true);
  // CAVE-STAIR: the landing's parapets, its north edge (on the north cheek's line, from the landing's east edge to the
  // cheek's foot) and its east edge (over the sea cliff: a 7 m fall), level with the north cheek's coping at its foot;
  // dressed as the cheeks, down to the landing slab's foot (tunnelMouth: o.balcony)
  {
    // (each face 1 cm proud of the slab's and the cheek's in its plane, the corner's coping 3 cm under the north one's
    //  and the north one 2 cm over the cheek's where they meet: no two surfaces in one plane, OVERLAP-1)
    const yc = line(S.lx0) + upN, yb = yl - 0.05;
    for (const [a0, a1, b0, b1, dy] of [[-1.47, S.lx0 - 0.01, oN - 0.16, oN + 0.16, 0.02], [-1.46, -1.15, -0.02, oN - 0.06, -0.01]]) {
      const [px, pz] = f((a0 + a1) / 2, (b0 + b1) / 2), w = a1 - a0, d = b1 - b0, yt = yc + dy;
      B.add(bbox(w, yt - yb, d, 0.03, 1), stoneM, px, (yt + yb) / 2, pz, 0, o.ry, 0);
      B.add(bbox(w + 0.06, 0.08, d + 0.08, 0.02, 1), trimM, px, yt + 0.04, pz, 0, o.ry, 0);
      P.add({ type: 'box', x: px, z: pz, hw: w / 2, hd: d / 2, rot: o.ry, top: yc + 0.15, noStand: true, seeThrough: true });
    }
  }
  B.build();
}

// FLAT-TOWN (flattown.js): the promenade's walls, in the quay's rubble under a pale coping flush with the walk (the
// sea wall straight down to the water, its south end over the harbour's ground, the inland wall behind the water
// office), and the flight of steps up to it from the street, the quay's paler stone. One mesh per material (three
// draws); each wall's top a walkable collider at the coping (the terrain grid can't step at the face: world.js keeps
// the last row level, the bank to the low row inside the wall), each step its own (risers 0.19 m)
function buildFlatTown(W, root) {
  const { physics } = W;
  const grp = new THREE.Group(); grp.name = 'flat-town'; root.add(grp);
  const B = new Batch(grp);
  const rub = wallMat(), cope = copeMat(), step = stepMat(tm('stone', { color: '#d4cec4' }));   // (P139a: the lawn steps, the promenade's flight, the plaza's rings: ?fortstairs=calm)
  // FLAT-TOWN-2: the walls that face east, away from the sun (the inland wall behind the water office, the lawns'),
  // read near black in their shade beside the sunlit sea wall: the same rubble, lifted by its own texture as light
  // (colour only: an emissive map, ~a third of the stones' own tone)
  const rubS = wallMat(true);   // (WALL-LOOK: wallMat)
  for (const w of PROM_WALLS) {
    const wx = w.x1 - w.x0, wz = w.z1 - w.z0, top = PROM_H - 0.18, cx = (w.x0 + w.x1) / 2, cz = (w.z0 + w.z1) / 2;
    B.add(wallBox(wx, top - w.foot, wz, 0.04), w.id === 'inland' ? rubS : rub, cx, (top + w.foot) / 2, cz);
    const kx0 = w.joinW ? w.x0 + 0.03 : w.x0 - 0.03, kx1 = w.x1 + 0.03;   // (joinW: flush with the sea coping's edge, no overlap)
    const log = (x, z, ry, geo) => BUSY1812 && COPE18.push({ run: 'prom-' + w.id, x, z, top: PROM_H + 0.02, ry, len: geo.userData.len18 });
    if (!BUSY1812 || wz + 0.06 >= kx1 - kx0) copeAdd(kx1 - kx0, 0.22, wz + 0.06, 0.03, (geo, dz) => { B.add(geo, cope, (kx0 + kx1) / 2, PROM_H + 0.02 - 0.11, cz + dz); log((kx0 + kx1) / 2, cz + dz, 0, geo); });
    else copeAdd(wz + 0.06, 0.22, kx1 - kx0, 0.03, (geo, dz) => { B.add(geo, cope, (kx0 + kx1) / 2 + dz, PROM_H + 0.02 - 0.11, cz, 0, Math.PI / 2, 0); log((kx0 + kx1) / 2 + dz, cz, Math.PI / 2, geo); });   // (BUSY-1812: copeAdd; old: the one slab as before)
    physics.add({ type: 'box', x: cx, z: cz, hw: wx / 2 + 0.03, hd: wz / 2 + 0.03, rot: 0, top: PROM_H + 0.02, seeThrough: true });
  }
  // FLAT-TOWN-2: the south block's lawns (LAWN): the kerbs and the bed's walls, rubble under the coping (on a kerb, 0.23 m,
  // nearly all coping), each top a walkable collider; the coping overhangs 3 cm on the sides toward lower ground and the
  // free ends only (two tops at one height never overlap); the two steps up from the north kerb into the bed, the flight's
  // paler stone, each its own collider (the ground under them the bank, 3–5 cm below their treads)
  {
    const foot = TOWN_FLAT - 0.4, o = 0.03;
    for (const w of LAWN.walls) {
      const has = (c) => w.out.includes(c), x0 = w.x0 - (has('w') ? o : 0), x1 = w.x1 + (has('e') ? o : 0), z0 = w.z0 - (has('n') ? o : 0), z1 = w.z1 + (has('s') ? o : 0);
      const wx = w.x1 - w.x0, wz = w.z1 - w.z0, cx = (w.x0 + w.x1) / 2, cz = (w.z0 + w.z1) / 2, rt = w.top - 0.2;
      B.add(wallBox(wx, rt - foot, wz, 0.03), rubS, cx, (rt + foot) / 2, cz);
      if (!BUSY1812 || z1 - z0 >= x1 - x0) copeAdd(x1 - x0, 0.22, z1 - z0, 0.03, (geo, dz) => B.add(geo, cope, (x0 + x1) / 2, w.top - 0.11, (z0 + z1) / 2 + dz));
      else copeAdd(z1 - z0, 0.22, x1 - x0, 0.03, (geo, dz) => B.add(geo, cope, (x0 + x1) / 2 + dz, w.top - 0.11, (z0 + z1) / 2, 0, Math.PI / 2, 0));
      physics.add({ type: 'box', x: cx, z: cz, hw: wx / 2 + 0.02, hd: wz / 2 + 0.02, rot: 0, top: w.top, seeThrough: true });
    }
    const S = LAWN.steps, sx = (S.x0 + S.x1) / 2, sw = S.x1 - S.x0;
    // (STONE-1412: drawn from ORDER-153's step, climbing to +z, each on its own collider below as before)
    const LS = [[S.z0, S.zm, LAWN.ring + 0.21 + 0.015], [S.zm, S.z1, LAWN.bed + 0.02]];
    const kitLawn = kitFlight1412(B, mat613(), { dir: [0, 1], width: sw, bottom: foot, steps: LS.map(([z0, z1, top], i) => ({ front: [sx, z0], tread: z1 - z0, top, rise: top - (i ? LS[i - 1][2] : LAWN.ring) })) });
    for (const [z0, z1, top] of LS) {
      if (!kitLawn) B.add(bbox(sw, top - foot, z1 - z0, 0.02, TILE.stone), step, sx, (top + foot) / 2, (z0 + z1) / 2);
      physics.add({ type: 'box', x: sx, z: (z0 + z1) / 2, hw: sw / 2, hd: (z1 - z0) / 2, rot: 0, top, seeThrough: true, stair: true });   // (a stair: the residents' planner walks up it, walknav.js lowBrick)
    }
  }
  {
    const S = PROM_STAIR, L = S.xa - S.xb, tr = L / S.n, rise = (PROM_H - TOWN_FLAT) / S.n, base = 0.3, depth = S.zS - S.zN;
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(0, base);
    for (let i = 0; i < S.n; i++) { sh.lineTo(i * tr, base + (i + 1) * rise); sh.lineTo((i + 1) * tr, base + (i + 1) * rise); }
    sh.lineTo(L, 0); sh.lineTo(0, 0);
    // (STONE-1412: drawn from ORDER-153's step, one long tread a step under a light nosing, climbing to -x; the colliders below as before)
    const kitProm = kitFlight1412(B, mat613(), { dir: [-1, 0], width: depth, bottom: TOWN_FLAT - base, steps: Array.from({ length: S.n }, (_, i) => ({ front: [S.xa - i * tr, (S.zN + S.zS) / 2], tread: tr, top: TOWN_FLAT + (i + 1) * rise, rise })) });
    if (!kitProm) B.add(extrude(sh, depth, TILE.stone), step, S.xa, TOWN_FLAT - base, S.zS, 0, Math.PI, 0);
    // (STONE-1512, the owner's gap "the flight's dark side seen from the promenade's top": the kit's steps show their dark
    //  bodies' flanks, one near-black stepped face in the sea wall's shadow. Each side faced, 1.2 cm out, with the walls'
    //  own masonry (the shaded walls' material, lifted as they are) following the treads: a stair built in the wall's
    //  stone. Drawn only, no thickness to walk into; the colliders below as before)
    else if (ST1512) {
      const mir = new THREE.Shape(sh.getPoints().map((p) => new THREE.Vector2(-p.x, p.y)));
      B.add(cached('promFlankN', () => boxUV(new THREE.ShapeGeometry(sh), WALL_TILE)), rubS, S.xa, TOWN_FLAT - base, S.zN - 0.012, 0, Math.PI, 0);
      B.add(cached('promFlankS', () => boxUV(new THREE.ShapeGeometry(mir), WALL_TILE)), rubS, S.xa, TOWN_FLAT - base, S.zS + 0.012);
    }
    for (let i = 0; i < S.n; i++) physics.add({ type: 'box', x: S.xa - (i + 0.5) * tr, z: (S.zN + S.zS) / 2, hw: tr / 2, hd: depth / 2, rot: 0, top: TOWN_FLAT + (i + 1) * rise, seeThrough: true });
    // FINISH-2112 (C1): its +z side stood open over the low ground beside it (the drop 0.76 m a third of the way up, 3.2 m
    // where the promenade's inland wall begins). A cheek wall in that wall's rubble along it, from the street to the
    // inland wall's face: its coping one line through the nosings, 0.4 m over them, meeting the inland wall's coping
    // flush; down into the ground all along. Colliders beside each tread, 0.5 m over it (never stood on; `block`, so they
    // stop him from that tread and the next two). The treads' own boxes never stop him (risers 0.19, under the 0.55 m
    // step), so they make no slot with the cheek for the engine's slot fill (NOTCHES-275); the run checks it.
    if (FINISH2112) {
      const CW = 0.25, xe = PROM.xi + 0.05 - 0.02, Lc = S.xa - xe, xm = (S.xa + xe) / 2, k = -rise / tr, zc = S.zS + CW / 2;
      const nose = (x) => TOWN_FLAT + rise * (1 + (S.xa - x) / tr), UP = PROM_H + 0.02 - nose(xe), line = (x) => nose(x) + UP;
      const foot = TOWN_FLAT - 0.6, hgt = line(xe) - 0.2 - foot, sh = (g) => g.clone().applyMatrix4(new THREE.Matrix4().makeShear(k, 0, 0, 0, 0, 0));
      // (FINISHCIT-2212: its courses level as the wall's it meets, laid by the metre after the shear: sheared with it, they ran
      //  down the flight's slope)
      B.add(boxUV(sh(wallBox(Lc, hgt, CW, 0.03)), WALL_TILE), rubS, xm, line(xm) - 0.2 - hgt / 2, zc);
      B.add(sh(bbox(Lc + 0.02, 0.22, CW + 0.06, 0.03, TILE.stone)), cope, xm, line(xm) - 0.11, zc);
      for (let i = 0; i < S.n; i++) { const xc = S.xa - (i + 0.5) * tr; if (xc < xe) break;
        physics.add({ type: 'box', x: xc, z: zc, hw: tr / 2 + 0.03, hd: CW / 2 + 0.03, rot: 0, top: TOWN_FLAT + (i + 1) * rise + 0.5, noStand: true, block: true, seeThrough: true }); }
    }
  }
  // the square's plaza: its steps, stone rings round it, each from under the street to its tread (world.js plaza walks
  // the incline under them, a step of 0.21 m is no wall)
  // (FEET-66B: the incline runs through the treads' outer edges, so on a tread his feet were up to 28 cm under it: each
  //  ring a stair collider at its drawn tread (a ring collider, physics.js ri); the look unchanged. 48-sided rings: the
  //  collider's outer edge 2 cm past the polygon's chords, inside them once physics reads it 5 cm in)
  {
    const P = PLAZA;
    for (let k = 0; k < P.n; k++) {
      const ro = P.r + (P.n - k) * P.tread, ri = ro - P.tread, top = TOWN_FLAT + (k + 1) * P.step + 0.015, foot = TOWN_FLAT - 0.06;   // (1.5 cm over the ground at its inner edge: no shared plane)
      if (ROUND512) B.add(ringRound512(ro, ri, foot, top, TILE.stone, ringWalls512(W, P)), step, P.x, 0, P.z);
      else {
        const sh = new THREE.Shape(); sh.absarc(0, 0, ro, 0, Math.PI * 2, false);
        const hole = new THREE.Path(); hole.absarc(0, 0, ri, 0, Math.PI * 2, true); sh.holes.push(hole);
        const g = new THREE.ExtrudeGeometry(sh, { depth: top - foot, bevelEnabled: false, curveSegments: 48 });
        B.add(scaleUV(g, TILE.stone), step, P.x, foot, P.z, -Math.PI / 2, 0, 0);
      }
      physics.add({ type: 'cyl', x: P.x, z: P.z, r: ro, ri: k === P.n - 1 ? ri : ri - 0.1, top, seeThrough: true, stair: true });   // (a ring, over the next one's outer 0.1 m: no seam; the plaza inside is the ground's. A stair: the residents' planner walks up it, walknav.js lowBrick)
    }
  }
  B.build();
}

// ROUND512 (a tester on itch, 5.12: "the textures look pasted"; the user: "round shapes look weird … the shape doesn't follow
// its outline, it's cut in the middle, the direction is strange", the square's step rings): the rings were an extruded
// annulus with the shape's planar UVs, so the stones on their treads ran in straight rows across the circle, cut by both
// edges, and on the risers at every angle; and the outer ring ran 0.7 m into the shop's front corner (the shop stands on
// the ring's east arc). Now each ring is built with its stones following it: on the tread the courses run round the
// circle (u the arc at the tread's middle, v across it), on the risers round it too (v up the face); and where a house's
// wall stands on the ring, the ring stops flush at that wall (its points pressed onto the wall's face) instead of going
// through it. The same material and batch (no draw added), the same colliders; 96 sides. ?round512=old: as before.
const ROUND512 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('round512') !== 'old'; } catch { return true; } })();
// the walls of houses that stand on the ring: [nx, nz, d, a0, a1, …] in the ring's own frame (centred on it): a point p with
// nx·p − d > 0 inside that face's half plane and within its span (along the face, t in [t0, t1]) is pressed back onto it
function ringWalls512(W, P) {
  const out = [];
  for (const h of W.houses || []) {
    const ry = h.ry ?? 0, c = Math.cos(ry), s = Math.sin(ry), hw = (h.w || 0) / 2, hd = (h.d || 0) / 2;
    if (!hw || !hd || Math.hypot(h.x - P.x, h.z - P.z) > P.r + P.n * P.tread + Math.hypot(hw, hd)) continue;
    // the house's local x (width) and z (depth) axes in the world, as three.js turns a group by ry
    const ax = [c, -s], az = [s, c], cx = h.x - P.x, cz = h.z - P.z;
    out.push({ cx, cz, ax, az, hw: hw + 0.02, hd: hd + 0.02 });
  }
  return out;
}
function ringRound512(ro, ri, foot, top, tile, walls) {
  const N = 96, pos = [], nrm = [], uv = [], rm = (ro + ri) / 2;
  // a point pressed out of every house's footprint along that footprint's nearest face (the ring stops at the wall)
  const press = (x, z) => {
    for (const w of walls) {
      const dx = x - w.cx, dz = z - w.cz, lx = dx * w.ax[0] + dz * w.ax[1], lz = dx * w.az[0] + dz * w.az[1];
      if (Math.abs(lx) >= w.hw || Math.abs(lz) >= w.hd) continue;
      const ex = w.hw - Math.abs(lx), ez = w.hd - Math.abs(lz);
      const nlx = ex < ez ? Math.sign(lx) * w.hw : lx, nlz = ex < ez ? lz : Math.sign(lz) * w.hd;
      x = w.cx + nlx * w.ax[0] + nlz * w.az[0]; z = w.cz + nlx * w.ax[1] + nlz * w.az[1];
    }
    return [x, z];
  };
  const P = (r, a) => press(Math.sin(a) * r, Math.cos(a) * r);
  const quad = (A, B, C, D, n, uA, uB, uC, uD) => {   // (A B C D counter-clockwise seen from the face's front)
    for (const [p, q] of [[A, uA], [B, uB], [C, uC], [A, uA], [C, uC], [D, uD]]) { pos.push(...p); nrm.push(...n); uv.push(...q); }
  };
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2;
    const [o0x, o0z] = P(ro, a0), [o1x, o1z] = P(ro, a1), [i0x, i0z] = P(ri, a0), [i1x, i1z] = P(ri, a1);
    const u0 = (a0 * rm) / tile, u1 = (a1 * rm) / tile, w = (ro - ri) / tile;
    // the tread (up): the courses round the circle
    quad([i0x, top, i0z], [o0x, top, o0z], [o1x, top, o1z], [i1x, top, i1z], [0, 1, 0], [u0, 0], [u0, w], [u1, w], [u1, 0]);
    const am = (a0 + a1) / 2, sx = Math.sin(am), sz = Math.cos(am), h = (top - foot) / tile;
    const uo0 = (a0 * ro) / tile, uo1 = (a1 * ro) / tile, ui0 = (a0 * ri) / tile, ui1 = (a1 * ri) / tile;
    // the riser outside (facing out) and the face inside (facing in), their stones round the circle too
    quad([o0x, foot, o0z], [o1x, foot, o1z], [o1x, top, o1z], [o0x, top, o0z], [sx, 0, sz], [uo0, 0], [uo1, 0], [uo1, h], [uo0, h]);
    quad([i1x, foot, i1z], [i0x, foot, i0z], [i0x, top, i0z], [i1x, top, i1z], [-sx, 0, -sz], [ui1, 0], [ui0, 0], [ui0, h], [ui1, h]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

function buildOldPlaces(W, root) {
  buildWestIslet(W, root);
  loadDome118(W, root);   // (ORDER-118: nothing without ?dome209=1)
  tunnelMouth(W, root, 'plateau', OLD_DOORS.plateau);
  plateauStair(W, root, OLD_DOORS.plateau);
  tunnelMouth(W, root, 'passageN', OLD_DOORS.passageN);
  cellarHatch(W, root, 'passageS', OLD_DOORS.passageS);
}

// ================================================================== the original's street furniture
// Lamps, lanterns, benches, bollards, railings, picket fences and tulip rows where the original island has them
// (citadel-layout.js). Our island is not the original to the metre, so each piece is fitted: it stands only where
// our ground is at least the original's level there (not down in the quay basin under the original's upper
// promenade), is not steep or wet, keeps off the paths, streets, doors and the project's sites, and is clear of
// everything already built; a piece that is blocked may shift up to a metre, else it is left out.
function buildOriginalProps(W, root, r) {
  const grp = new THREE.Group(); grp.name = 'original-props'; root.add(grp);
  PIECES++;   // (HEADING-LOAD: the lanterns, bollards, rails and pickets as pieces of the merge at the end)
  const { physics: P, terrain: T } = W;
  const doors = (W.houses || []).map((h) => h.door).filter(Boolean);
  const placed = [];
  // clearance from every enabled collider (that stands above the ground here)
  const clear = (x, z, rad) => {
    const h = W.H(x, z);
    for (const c of P.near(x, z)) {
      if (!c.enabled || c.top < h + 0.05) continue;
      if (P._inside(c, x, z, rad)) return false;
    }
    return true;
  };
  const okAt = (x, z, rad, y0, open) => {
    const h = W.H(x, z);
    // (FLAT-TOWN: the promenade's strip is level to its walls' faces; the slope's samples, a grid step off, reach the bank
    //  inside the sea wall, and the lanterns and rails along its edge were turned away)
    if (h < 1.2 || h < y0 - 0.3 || (T.slopeAt(x, z) > 0.5 && !(x > PROM.x0 - 0.05 && x < PROM.x1 + 0.05 && z > PROM.z0 && z < PROM.z1))) return false;
    if (keepClear(x, z, rad)) return false;
    if (W.pathDist && W.pathDist(x, z) < (open ? 0.9 : 1.3) + rad) return false;
    if (streetDist(x, z) < (open ? -0.6 : 0.2) + rad) return false;
    if (doors.some((d) => Math.hypot(x - d.x, z - d.z) < 2.2 + rad)) return false;
    if (Object.values(HATCHES).some((d) => Math.max(Math.abs(x - d.x), Math.abs(z - d.z)) < d.S + 1.4 + rad)) return false;   // (DOORS-LBA2: the sewer's hatches, their rails and the way onto them)
    if (placed.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + rad)) return false;
    return clear(x, z, rad);
  };
  // a piece of length len along its facing (sampled every metre), shifted up to 1 m if it must be
  const fit = (x, z, ry, len, rad, y0, open = false) => {
    const ax = Math.cos(ry), az = -Math.sin(ry); // its length runs across its facing
    const n = Math.max(1, Math.ceil(len)), pts = (cx, cz) => Array.from({ length: n + 1 }, (_, i) => [cx + ax * (i / n - 0.5) * len, cz + az * (i / n - 0.5) * len]);
    const tries = [[0, 0]];
    for (const d of [0.5, 1.0]) for (let k = 0; k < 8; k++) tries.push([Math.cos(k * Math.PI / 4) * d, Math.sin(k * Math.PI / 4) * d]);
    for (const [ox, oz] of tries) {
      const cx = x + ox, cz = z + oz;
      if (pts(cx, cz).every(([px, pz]) => okAt(px, pz, rad, y0, open))) {
        for (const [px, pz] of pts(cx, cz)) placed.push({ x: px, z: pz, r: rad });
        return [cx, cz];
      }
    }
    W.propsSkipped = (W.propsSkipped || 0) + 1;
    return null;
  };
  const Q = Math.PI / 2;
  let n = 0;
  // street lamps (the square's four are the town's)
  for (const [x, z] of PROPS.lamps.slice(4)) { const at = fit(x, z, 0, 0, 0.45, -9, true); if (at) { lamp(W, grp, at[0], at[1], n === 0); n++; } }
  // low lanterns: a stone foot and a glass lamp in a dark iron cage
  {
    const L = cached('lantern', () => ({
      stone: compose([[bbox(0.5, 0.4, 0.5, 0.04, TILE.stone), 0, 0.2, 0], [bbox(0.4, 0.08, 0.4, 0.02, TILE.stone), 0, 0.44, 0]]),
      iron: compose([[cyl(0.03, 0.03, 0.42, 4), 0.13, 0.69, 0.13], [cyl(0.03, 0.03, 0.42, 4), -0.13, 0.69, 0.13], [cyl(0.03, 0.03, 0.42, 4), 0.13, 0.69, -0.13], [cyl(0.03, 0.03, 0.42, 4), -0.13, 0.69, -0.13],
        [cyl(0.03, 0.24, 0.12, 4).rotateY(Math.PI / 4), 0, 0.96, 0], [cyl(0.03, 0.03, 0.08, 6), 0, 1.04, 0]]),
      glass: cyl(0.12, 0.12, 0.38, 8).translate(0, 0.69, 0),
    }));
    const list = [];
    for (const [x, z, y0] of PROPS.lanterns) { const at = fit(x, z, 0, 0, 0.35, y0, true); if (at) list.push({ x: at[0], y: W.H(at[0], at[1]) - 0.02, z: at[1], ry: 0 }); }
    instances(grp, L.stone, tm('stone', { color: '#e6e0d4' }), list);
    instances(grp, L.iron, pm('#2e3238', 0.45, { metalness: 0.6 }), list);
    const glass = pm('#fff1c8', 0.3, { emissive: '#ffd890', emissiveIntensity: 0.9 });
    glass.userData.lamp315 = true;   // (LAMPS-315: a lamp's glass under the lamp sites' 1.2 m: lit by the hour as the street lamps, lightlamps.js)
    instances(grp, L.glass, glass, list, { cast: false });
    for (const p of list) P.add({ type: 'cyl', x: p.x, z: p.z, r: 0.3, top: p.y + 1.05, seeThrough: true, noStand: true });
    n += list.length;
  }
  // benches (facing: the way a sitter looks)
  for (const [x, z, f] of PROPS.benches) { const ry = f * Q, at = fit(x, z, ry, 1.7, 0.4, -9); if (at) { bench(W, grp, at[0], at[1], ry); n++; } }
  // bollard runs: two posts and a teal rail
  {
    const posts = [], teal = pm('#2a9a8a', 0.4, { metalness: 0.5 });
    for (const [x, z, f, y0] of PROPS.bollards) {
      const ry = f * Q, at = fit(x, z, ry, 4.4, 0.35, y0); if (!at) continue;
      const ax = Math.cos(ry) * 2.2, az = -Math.sin(ry) * 2.2;
      for (const s of [-1, 1]) { const px = at[0] + ax * s, pz = at[1] + az * s; posts.push({ x: px, y: W.H(px, pz) - 0.02, z: pz, ry: ry + (r() - 0.5) * 0.06 }); }
      const y = (W.H(at[0] - ax, at[1] - az) + W.H(at[0] + ax, at[1] + az)) / 2;
      mesh(grp, cyl(0.045, 0.045, 4.4, 8), teal, at[0], y + 0.55, at[1], ry, { rz: Math.PI / 2 });
      P.add({ type: 'box', x: at[0], z: at[1], hw: 2.4, hd: 0.25, rot: ry, top: y + 1.0, seeThrough: true, noStand: true });
      n++;
    }
    instances(grp, bollardGeo(), tm('concrete', { color: '#f4f2ee', rough: 0.75 }), posts);
  }
  // railings (6 m): teal posts and two rails, and picket fences (1.7 m), white
  {
    const rail = cached('rail6', () => compose([
      ...[-3, -1.5, 0, 1.5, 3].map((px) => [cyl(0.035, 0.04, 1.0, 6), px, 0.5, 0]),
      [cyl(0.03, 0.03, 6, 6).rotateZ(Math.PI / 2), 0, 0.96, 0], [cyl(0.025, 0.025, 6, 6).rotateZ(Math.PI / 2), 0, 0.5, 0],
    ]));
    const picket = cached('picket17', () => compose([
      ...[-0.72, -0.43, -0.14, 0.14, 0.43, 0.72].flatMap((px) => [[bbox(0.09, 0.85, 0.035, 0.01, 1), px, 0.42, 0], [cyl(0.0, 0.065, 0.12, 4).rotateY(Math.PI / 4), px, 0.9, 0]]),
      [bbox(1.7, 0.06, 0.04, 0.01, 1), 0, 0.3, -0.03], [bbox(1.7, 0.06, 0.04, 0.01, 1), 0, 0.68, -0.03],
    ]));
    const rails = [], pickets = [];
    const put = (list, x, z, ry, len) => {
      const ax = Math.cos(ry) * len / 2, az = -Math.sin(ry) * len / 2;
      const y = Math.min(W.H(x - ax, z - az), W.H(x + ax, z + az), W.H(x, z));
      list.push({ x, y: y - 0.03, z, ry });
      P.add({ type: 'box', x, z, hw: len / 2, hd: 0.12, rot: ry, top: y + 1.0, seeThrough: true, noStand: true });
      n++;
    };
    for (const [x, z, f, y0] of PROPS.rails) {
      const ry = f * Q, at = fit(x, z, ry, 6, 0.2, y0); if (!at) continue;
      put(rails, at[0], at[1], ry, 6);
      if (at[0] > PROM.xo && at[0] < PROM.x1 && at[1] > PROM.z0 && at[1] < PROM.z1) (W.promRails ||= []).push({ x: at[0], z: at[1], ry, len: 6 });   // (C66: promEdge)
    }
    // (FENCES-2412: each piece was turned away by the end of the one before it and set down half a metre off: the run is laid as one
    //  line instead, a post at its ends and corners)
    const runPosts = [];
    if (FENCES) for (const line of PROPS.picketRuns) {
      for (let k = 0; k + 1 < line.length; k++) {
        const [ax, az] = line[k], [bx, bz] = line[k + 1], L = Math.hypot(bx - ax, bz - az), m = Math.round(L / 1.7), ry = Math.atan2(-(bz - az), bx - ax);
        for (let i = 0; i < m; i++) { const t = (i + 0.5) / m, x = ax + (bx - ax) * t, z = az + (bz - az) * t; put(pickets, x, z, ry, 1.7); for (const u of [-0.85, 0, 0.85]) placed.push({ x: x + Math.cos(ry) * u, z: z - Math.sin(ry) * u, r: 0.15 }); }
      }
      for (const [x, z] of line) runPosts.push({ x, y: W.H(x, z) - 0.05, z, ry: 0 });
    }
    if (runPosts.length) instances(grp, cached('picketpost', () => compose([[bbox(0.13, 1.08, 0.13, 0.01, 1), 0, 0.54, 0], [bbox(0.19, 0.06, 0.19, 0.01, 1), 0, 1.1, 0]])), pm('#f2eadc', 0.8), runPosts);
    if (!FENCES) for (const [x, z, f] of PROPS.pickets) { const ry = f * Q, at = fit(x, z, ry, 1.7, 0.15, -9); if (at) put(pickets, at[0], at[1], ry, 1.7); }
    instances(grp, rail, pm('#2a9a8a', 0.4, { metalness: 0.5 }), rails);
    instances(grp, picket, pm('#f2eadc', 0.8), pickets);
  }
  // tulip rows: a bed under each row
  const tacc = { list: [], cups: [], parent: grp };
  for (const [x0, x1, z] of PROPS.tulips) {
    const w = x1 - x0 + 0.7, x = (x0 + x1) / 2, at = fit(x, z, 0, w, 0.55, -9);
    if (at) { tulipBed(W, grp, at[0], at[1], w, 1.1, 0, r, tacc); n++; }
  }
  tulipFlush(tacc);
  W.propsPlaced = n;
  PIECES--;
  W.clearSmallUnder?.(grp);   // (OVERLAP-SWEEP: grass grew through the benches' and lanterns' plinths and the pickets' feet)
  mergeStatic(grp, { recolor: true, retex: true, cell: 24 });   // (all static. PERF-IGPU; retex PERF-2; HEADING-LOAD: the lanterns, bollards, rails and pickets too)
}

// C66 (ORDER 66.2, the desktop: Twinsen walked the sea wall's coping outside the promenade's rail, x −75.2, z −10 to +5):
// the rail and the lanterns are the walk's edge. The rails stand 3.4 m apart where the lantern pairs are, and the coping
// outside them (to the water's face, x −76.05) is 1.2 m wide: he stepped out through a gap. One see-through collider on
// the rails' own line, along the rails and across each gap, from the bollards' run over the harbour (z 18.7) north past
// the walk's end up the shelf's face (PROM_EDGE.zN: the slope west of the walk's north end runs down to the coping, a
// step under it there, and over the cliff into the sea), and at the south end a piece across the coping (past the
// bollards' west end the south wall's top joins it). No piece across the coping at the north end: the sea wall's face
// stands over that slope already, and a piece there turned a slide down the slope into the sea (slidetraps). 1.9 m over
// the walk: a jump (1.19 m, actors.js JUMP) cleared the rails' own colliders (1 m) and landed him on the coping all the
// same; up the shelf's face, over its ground there (8.5 m). The ball passes it (noBall); the camera does (seeThrough).
// Added after the street furniture is fitted, so no piece's fit (or random draw) moves. Nothing drawn; the rails keep
// their own colliders.
function promEdge(W) {
  const R = (W.promRails || []).slice().sort((a, b) => a.z - b.z);
  if (!R.length) return;
  const P = W.physics, E = PROM_EDGE;
  const box = (ax, az, bx, bz) => {
    const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), top = Math.min(az, bz) < E.z0 - 0.01 ? PROM_H + 4.4 : PROM_H + 1.9;
    if (L < 0.05) return;
    P.add({ type: 'box', x: (ax + bx) / 2, z: (az + bz) / 2, hw: L / 2 + 0.12, hd: 0.12, rot: Math.atan2(-dz, dx), top, seeThrough: true, noStand: true, noBall: true, promEdge: true });
  };
  // the line: each rail's two ends along its length (ry: its length runs across its facing, as fit() lays it), north
  // to south, from up the shelf's face to the bollards
  const line = [];
  for (const r of R) { const ax = Math.cos(r.ry) * r.len / 2, az = -Math.sin(r.ry) * r.len / 2, s = az < 0 ? -1 : 1; line.push([r.x - ax * s, r.z - az * s], [r.x + ax * s, r.z + az * s]); }
  line.unshift([line[0][0], E.zN], [line[0][0], E.z0]); line.push([line[line.length - 1][0], E.z1]);   // (up the shelf's face a box of its own)
  for (let i = 0; i < line.length - 1; i++) box(line[i][0], line[i][1], line[i + 1][0], line[i + 1][1]);
  box(PROM.xo - 0.15, E.z1, line[line.length - 1][0], E.z1);
}

// ================================================================== entry
export function buildIsland(scene, W) {
  const r = rng(4242);
  W.signs = W.signs || [];
  const T0 = performance.now();
  buildHarbour(W, scene, r);
  const T1 = performance.now();
  buildStation(W, scene, r);
  const T2 = performance.now();
  buildDepot(W, scene, r);
  buildPipeline(W, scene, r);
  buildDressing(W, scene, r);
  buildOldPlaces(W, scene);
  buildFlatTown(W, scene);
  buildOriginalProps(W, scene, r);
  promEdge(W);   // (C66: after the street furniture's fits)
  console.log(`[isl] harbour ${(T1 - T0) | 0} ms, station ${(T2 - T1) | 0} ms, depot+pipe ${(performance.now() - T2) | 0} ms`);
  W.island = { keepClear };
}
