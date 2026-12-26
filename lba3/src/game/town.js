// Lupin-Burg (Citadel Island): Twinsen's corner of town.
// A small square with the well, Bug Street leaving it (on south, past the fields, to Twinsen's house),
// a shop with a striped awning and a globe sign, and the things people
// leave around: benches, laundry, barrels, tools, a radio on a sill,
// potted plants, fenced gardens and lamps.
import { CIT2212 } from './finishcit2212.js';
import { CP2 } from './citadelpolish2.js';
import { DOORSCIT2412 } from './doorscit2412.js';
import { CLUTTER613 } from './clutter613.js';   // (CLUTTER-613: `?clutter613=old`)
import * as THREE from 'three';
import { gemGeo, linkedCore, asShell } from './crystallook.js';
import { buildHouse } from './architecture.js';
import { mergeStatic } from '../engine/merge.js';
import { occOf } from '../engine/occlude.js';
import { textures, keyJSON, wallNormal2612 } from '../engine/textures.js';
import { sculptRigid } from '../engine/sculpt.js';
import { rng, distToSegment, smoothstep } from '../engine/math.js';
import { PROPS } from './citadel-layout.js';
import { fitAdd } from './worldfit.js';
import { STUCK282_OLD } from '../engine/physics.js';
import { signCol } from './signcol.js';   // (WORLD-SENSE P229)
import { SIGNS613 } from './signs613.js';
import { PLACE325_OLD } from './place325.js';   // (PLACE-325: the Bug St. sign at the garden path's edge)
import { P117, geo117, tint117 } from './props117.js';   // (ORDER-117: the yard's props rebuilt in Blender; ?props117=old: before)
import { STALL_OUT612 } from './px612.js';
import { HEAD613B } from './head613.js';   // (HEAD-613 part 2: two heat posts out from under the awning and the eave, HEAT613B below)
import { geo613, mat613, K138 } from './props613.js';   // (PROPS-138B: ORDER-138's radio, well, pots, heat posts and awning poles; ?props138b=old: the code-built ones)   // (PX-612 #5: Pippa's stall out past the project's tape ring round the well)
import { ST1512 } from './stone1512.js';   // (STONE-1512: the kerb stones in line, the stone family's tone; ?stone1512=old)
import { CP1 } from './citadelpolish1.js';
import { W1812, stillWater, stillOf, stillDisc } from './oldwater.js';   // (WATER-1812: the well's water; ?water1812=old)   // (CITADEL-POLISH-1: a heat post out of a window's flower box; the fronts' openings kept for the door plates)
import { AWNING317, KNOB_IN, knobGeo, ringGeo, rodGeo, capH, capGeo, blockGeo, site } from './fittings.js';   // (AWNING-317: the poles' and posts' fittings)
const AWNING304_OLD = typeof location !== 'undefined' && /[?&]awning304=old\b/.test(location.search);   // (AWNING-304: the awnings' corner poles, below)

export const V = { x: -42, z: -4 }; // the town square (well)

// cobbled streets: polyline + width (metres)
export const STREETS = [
  { pts: [[-42, -4], [-47.5, -9.0], [-53.2, -12.6]], w: [3.6, 2.6, 3.2] },                 // Bug Street (the lane carries on south to Twinsen's house)
  { pts: [[-42, -4], [-50, -5.2], [-57, -4.4], [-64, -4]], w: [3.8, 3.0, 2.6, 2.4] },     // down to the harbour
  { pts: [[-42, -4], [-36, -2.4], [-33.2, -1.2]], w: [4.2, 3.4, 2.8] },                  // to Pippa's shop
  { pts: [[-42, -4], [-41.5, 4], [-44.3, 9.8]], w: [3.8, 2.8, 2.6] },                    // south lane
];

export function streetDist(x, z) {
  let best = 1e9, bw = 0;
  for (const s of STREETS) for (let i = 0; i < s.pts.length - 1; i++) {
    const [a, b] = [s.pts[i], s.pts[i + 1]];
    const d = distToSegment(x, z, a[0], a[1], b[0], b[1]);
    const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)));
    const w = s.w[i] + (s.w[i + 1] - s.w[i]) * t;
    if (d - w / 2 < best) { best = d - w / 2; bw = w; }
  }
  return best; // < 0 inside a street
}

// REVIEW-CITADEL-ART (b): Bug Street's foot paved to its pair's doors (the pharmacy, 'bug2', and the baggage claim,
// 'bug'): the wedge between Bug Street, the street down to the harbour and the two house fronts was a dirt pocket,
// and the two streets' kerbs and the square's ring met in a stepped, overlapping knot by the bench. One paved forecourt
// (x, z; under the house fronts on the west), its one open edge a kerb from Bug Street's north kerb to the north house's
// front, north of its door (BUG_FOOT_KERB); no kerb inside it
const BUG_FOOT = [[-57.7, -15.02], [-52.3, -13.93], [-46.81, -10.1], [-46.5, -6.0], [-50, -5.2], [-57, -4.4], [-59.7, -4.3], [-59.7, -11.0], [-57.7, -11.0]];
const BUG_FOOT_KERB = [[-52.28, -14.05], [-57.25, -15.05]];
// signed distance to the forecourt (< 0 inside)
export function bugFootDist(x, z) {
  let d = 1e9, inside = false;
  for (let i = 0, j = BUG_FOOT.length - 1; i < BUG_FOOT.length; j = i++) {
    const [xa, za] = BUG_FOOT[i], [xb, zb] = BUG_FOOT[j];
    if ((za > z) !== (zb > z) && x < ((xb - xa) * (z - za)) / (zb - za) + xa) inside = !inside;
    d = Math.min(d, distToSegment(x, z, xa, za, xb, zb));
  }
  return inside ? -d : d;
}

// Twinsen's corner sits on a small rise above the square
const RISE = { x: -51, z: -14.5, r: 10, h: 0.75 };
export function townHeight(x, z, h) {
  const d = Math.hypot(x - RISE.x, z - RISE.z);
  return h + RISE.h * (1 - smoothstep(RISE.r * 0.55, RISE.r, d));
}

const HOUSES = [
  // Twinsen's house: matches the interior (9 × 7 m room), door to the right, blue shutters
  // Twinsen's house stands where the original's does, south of the village by the path to the lighthouse
  // (LBA2 scene 0's door), its front to the east; a neighbour's house has its old place in Bug Street
  // (CITADEL-ORIG-2, the user 16.11: "excellent" to LBA2's roof: a low hip of boards, its ridge 5.2 m up along the long
  //  front, the hips and eaves edged in dark wood, where a steep thatch gable rose to 6.2 m. The door, the chimney, the
  //  windows, the walls and the collider are as they were)
  // (P42, the user 22.11: the houses' walls lighter, LBA2's tone: the rubble houses — this one, the neighbour's, wing2
  //  and Doran's shed — in the houses' own pale rubble, textures.js rubbleHouse; the two whose fronts face east, away
  //  from Citadel's sun, a warmer tint)
  { id: 'twinsen', x: -50.6, z: 79.8, ry: Math.PI / 2, pad: 9, w: 9.4, d: 7.4, h: 3.3, door: { x: 2.6, w: 1.7, h: 2.5, arch: false, carved: true }, doorColor: '#7c4f2c', wall: 'rubbleHouse', tint: '#fff6ea', roof: 'planks', hip: { pitch: 0.5, coping: '#6b4a2e', occEnds: true }, pitch: 0.5, shutters: '#3b78d8', beams: true, chimneyX: -0.3, lit: true,
    windows: [{ side: 'front', x: -2.3 }, { side: 'front', x: -0.2, w: 0.7 }, { side: 'left', x: -1.2 }, { side: 'right', x: 1.2 }, { side: 'back', x: 0 }] },
  // the others stand by the original's doors (LBA2's scenes 5, 37, 15, 3, 17, 9, 7, 8, 14), in our own styles
  // WORLD-80: Bug Street's pair, as the original's (LBA2's scenes 5 and 22): two houses side by side at the street's
  // west end, their doors to the east. This one is the north house (scene 5, 8.6 × 6.9 m); 'bug2' (below, last) is
  // the south one. They stand on one floor, the south one's (flatWith: the original's ground there is low), and no pad
  // of their own (noPad: their floors are enough). The north one's floor eases back over 2 m, not 2.6: the ground round
  // the stepping stones' foot, 3.3 m off its corner, stays as it was (world.js measures their first step from it).
  // (CITADEL-85: LBA2's pair have low pale roofs edged in teal, not gables: a low hip of pale stone slabs, teal boards)
  { id: 'bug', x: -61.4, z: -14.3, ry: Math.PI / 2, noPad: true, flatWith: 'bug2', ease: 2.0, w: 6.2, d: 8.2, h: 3.3, door: { x: -0.9 }, wall: 'stone', tint: '#f0e8dc', roof: 'stone', hip: { pitch: 0.2, tile: '#f2f0ea', coping: '#3f9a94' }, shutters: '#d8a13b', chimneyX: 0.25,
    windows: [{ side: 'front', x: 1.5 }, { side: 'right', x: 0 }, { side: 'back', x: 0.6 }] },
  // (WORLD-FIX: the stone house stood with its west end on the ramp up to the plateau and its back 0.8 m from the
  // terrace (the ground 2.3 m up its back wall, 1.4 m over its west window) and a window under its door's surround:
  // narrower and shallower, 2.4 m east and 1.2 m south, the window to the other side of the door)
  // (CITADEL-85: LBA2's school has a hip roof of brown tiles with a teal coping)
  { id: 'stone', x: -28.6, z: -23.4, ry: 0.05, w: 6.4, d: 5.0, h: 3.1, door: { x: 1.6 }, wall: 'stone', roof: 'roof', hip: { pitch: 0.5, tile: '#a2826c', coping: '#3f9a94' }, shutters: '#3f9a6a', chimney: false,
    windows: [{ side: 'front', x: -1.3 }, { side: 'left', x: 0 }, { side: 'right', x: -0.6, y: 1.4, w: 0.6, h: 0.7 }] },
  { id: 'shop', x: -30, z: 0.5, ry: -Math.PI / 2, w: 7, d: 5.6, h: 3.4, door: { x: -1.6, arch: false }, wall: 'stone', tint: '#f4f0ea', roof: 'roof', shutters: '#c8452f', awning: '#c8452f', awningW: 3.4, awningX: 0.6, beams: true,
    windows: [{ side: 'front', x: 0.9, y: 0.9, w: 1.6, h: 1.2, noShutters: true }, { side: 'right', x: 0.4 }, { side: 'left', x: 0.8 }] },
  // (C66, ORDER 66.2: its back gable faces the promenade's inland wall 0.2 m off (the wall's face x −71.31): the roof's
  //  0.48 m overhang there ran 0.3 m into the wall's rubble under the walk's level and over its coping above it. 0.36 m
  //  off that end only (architecture.js roofBack): the rake 0.18 m past the back wall, 3–6 cm short of the coping)
  { id: 'water', x: -68.7, z: 11.0, ry: Math.PI / 2, w: 6.2, d: 4.8, h: 3.0, door: { x: 0.0 }, wall: 'stone', tint: '#eef0f2', roof: 'roofBlue', roofBack: 0.36, shutters: '#3b5bb8', chimneyX: -0.25,
    windows: [{ side: 'front', x: -1.6 }, { side: 'right', x: 0 }] },
  // (DOORS-LBA2 #1: 3 m north of where it stood, z 24.6: LBA2's street hatch and its rails are in the street before it
  // now, sewers.js HATCHES.street; its tubs clear of the rails. Fosse's Sewer Works office, shut while he is below)
  // (the user, 8.11: "you can't get to the house, it's too tight": its door faced the hatch's rails 2 m off; turned to
  //  face west onto the open grass, its south side wall now toward the hatch. The scatter still reads it unturned: world.js)
  { id: 'pink', x: -28.5, z: 21.6, ry: -Math.PI / 2, w: 6.0, d: 5, h: 3.0, door: { x: 0.0 }, wall: 'plaster', tint: '#f8dcd2', roof: 'roof', shutters: '#8f4fc1', beams: true,
    windows: [{ side: 'front', x: -1.65 }, { side: 'left', x: 0.3 }] },   // (WORLD-FIX: the window's open shutter lay on the door's surround at −1.2)
  { id: 'south', x: -48.2, z: 23.3, ry: 0, w: 9.0, d: 6.2, h: 3.2, door: { x: 2.1 }, wall: 'stone', awning: '#e58aa0', awningW: DOORSCIT2412 ? 4.6 : 6.6, awningX: DOORSCIT2412 ? -1.0 : 0, roof: 'planks', pitch: 0.38, shutters: '#d8a13b', chimney: false,
    windows: [{ side: 'front', x: -0.6 }, { side: 'front', x: -2.8, w: 0.6 }, { side: 'right', x: 0 }] },   // (WORLD-FIX: at 1.2 the window ran under the door's surround)
  { id: 'nbr', x: -33.6, z: 75.3, ry: Math.PI / 2, w: 5.6, d: 5.0, h: 3.0, door: { x: 0.0, w: 1.6, h: 2.4, arch: false, carved: true }, doorColor: '#7c4f2c', wall: 'rubbleHouse', tint: '#fff4e8', roof: 'thatch', shutters: '#3f9a6a', chimney: false,
    windows: [{ side: 'front', x: -1.65, w: 0.65 }, { side: 'left', x: 0 }] },   // (WORLD-FIX: a 0.8 m window at −1.5 opened its shutter onto the wide carved door's surround; between the surround and the corner quoins there is room for 0.65 m)
  // the harbour wing: the baggage claim building and its neighbour (LBA2's holomap), and the big house by the field
  // (CITADEL-85: LBA2's long hall has a grey barrel vault along its length, ribbed; its gable across the front is gone)
  { id: 'baggage', x: -84.2, z: 25.4, ry: 0, w: 15, d: 8.8, h: 3.6, door: { x: -4.6 }, wall: 'stone', tint: '#ece4d4', roof: 'slate', barrel: { axis: 'x', rise: 0.27, ribs: true }, shutters: '#3b5bb8', chimney: false,
    windows: [{ side: 'front', x: 1.0 }, { side: 'front', x: 4.6 }, { side: 'front', x: -1.8, w: 0.7 }, { side: 'left', x: 0 }, { side: 'right', x: 0 }] },
  // (HARBOUR-ONE: wing2 in rubble, as LBA2's body 49 is (rubble walls under a plank roof) and as Doran's shed beside
  // it: the hall in ashlar under slate, the two smaller houses in rubble under boards, LBA2's harbour pair)
  // (CITADEL-85 gave it a barrel too; MAP-ORIG, LBA2 seen from the play camera in lba2remake: only the long hall is vaulted,
  // its neighbour has a hip roof of boards, the end slopes' boards fanned. A plank hip at LBA2's pitch, its edges in dark wood)
  { id: 'wing2', x: -100.8, z: 26.4, ry: 0, w: 7.5, d: 8.8, h: 3.2, door: { x: 1.7 }, wall: 'rubbleHouse', tint: '#f4f0e8', roof: 'planks', hip: { pitch: 0.55, coping: '#6b4a2e' }, pitch: 0.55, shutters: '#c8452f', chimneyX: -0.25,
    windows: [{ side: 'front', x: -1.6 }, { side: 'left', x: 0 }, { side: 'right', x: 1.0 }] },
  { id: 'museum', x: -71.0, z: 42.5, ry: Math.PI / 2, w: 9.0, d: 8.0, h: 3.4, door: { x: 1.4 }, wall: 'stone', tint: '#f2eef0', roof: 'roof', shutters: '#8f4fc1', beams: true, chimneyX: 0.3,
    windows: [{ side: 'front', x: -1.8 }, { side: 'front', x: 3.2 }, { side: 'left', x: 0 }, { side: 'right', x: 0 }] },   // (WORLD-FIX: 3.4 put its shutter on the corner quoins)
  // WORLD-80 (appended, so the houses above keep their seeds and places in W.houses):
  // Bug Street's south house (the original's scene 22, 6.9 × 5.2 m), beside the north one, which shares its floor
  { id: 'bug2', x: -62.3, z: -8.2, ry: Math.PI / 2, noPad: true, w: 4.9, d: 6.6, h: 3.0, door: { x: 0.6 }, wall: 'plaster', tint: '#f6e6cc', roof: 'stone', hip: { pitch: 0.2, tile: '#ece8e0', coping: '#3f9a94' }, shutters: '#3f9a6a', chimneyX: -0.25,
    windows: [{ side: 'front', x: -1.3, w: 0.6 }, { side: 'left', x: 0 }] },
  // (DOORS-LBA2 #3: the stone house's porch on the terrace, 'stoneup', is gone: LBA2's second way down there is a lift
  // hatch flush with the terrace, sewers.js HATCHES.terrace)
];
// P113 (the user, 23.11: "raise the shop"): a house whose door opens onto a raised level (FLAT-TOWN's plaza, a lawn's
// kerb, the promenade, a flight's top) stands on that level: on a stone terrace whose top is the raised level, its foot
// on the street, the house's own plinth and door step on the terrace as on any street. The terrace runs TERRACE_LEDGE
// round the walls and TERRACE_FRONT (or as far as the raised ground before the door) out in front, so the door opens
// onto a level landing joined to the raised ground, not onto the steps down from it. Found by the ground before the
// door (0.3–1.5 m out, the door's middle ±0.5 m) standing over the ground under the house by more than 0.15 m — every
// house's floor is otherwise the level before its door (world.js houseFlats), so only a level laid over the floors
// (world.js plaza, lawns, promenade, promStair) can do it. Today: Pippa's shop on the square (FULL-TEST-23-11's worldfit
// row, door sill 0.24 m under the platform). tests/door-levels.mjs sweeps every registered door in the game.
const TERRACE_LEDGE = 0.3, TERRACE_FRONT = 1.0, TERRACE_FOOT = 0.06, TERRACE_PROUD = 0.025;
function doorLift(H, hd) {
  const c = Math.cos(hd.ry), s = Math.sin(hd.ry), dx = hd.door?.x ?? 0, g0 = H(hd.x, hd.z);
  let hi = -Infinity;
  for (const u of [-0.5, 0, 0.5]) for (const v of [0.3, 0.6, 0.9, 1.2, 1.5]) { const lx = dx + u, lz = hd.d / 2 + v; hi = Math.max(hi, H(hd.x + c * lx + s * lz, hd.z - s * lx + c * lz)); }
  return hi - g0 > 0.15 ? hi - g0 + TERRACE_PROUD : 0;
}
// the terrace (local x across the front, local z out of it): a box from its foot to the raised level + TERRACE_PROUD
// (2.5 cm proud of the raised ground it overlaps, as the plaza's steps stand 1.5 cm proud: no shared plane)
function terraceOf(H, hd, g0, g) {
  const c = Math.cos(hd.ry), s = Math.sin(hd.ry), dx = hd.door?.x ?? 0, D2 = hd.d / 2 + TERRACE_LEDGE, lvl = g - TERRACE_PROUD;
  let front = TERRACE_FRONT;   // (out to the raised ground before the door, 12 cm onto it, when that lies further out)
  for (let v = 0; v <= 2.5; v += 0.1) { const lz = D2 + v; if (H(hd.x + c * dx + s * lz, hd.z - s * dx + c * lz) >= lvl - 0.01) { front = Math.max(front, v + 0.12); break; } }
  return { x: hd.x, z: hd.z, ry: hd.ry, c, s, x0: -hd.w / 2 - TERRACE_LEDGE, x1: hd.w / 2 + TERRACE_LEDGE, z0: -D2, z1: D2 + front, top: g, foot: g0 - TERRACE_FOOT };
}
// the terrace's top where (x, z) is on one, else −∞
function terraceTop(list, x, z) {
  for (const t of list) { const dx = x - t.x, dz = z - t.z, lx = t.c * dx - t.s * dz, lz = t.s * dx + t.c * dz; if (lx >= t.x0 && lx <= t.x1 && lz >= t.z0 && lz <= t.z1) return t.top; }
  return -Infinity;
}
function buildTerrace(parent, physics, t) {
  const wx = t.x1 - t.x0, wz = t.z1 - t.z0, hy = t.top - t.foot, TILE = 2.2;
  const geo = new THREE.BoxGeometry(wx, hy, wz);
  // world-scaled UVs: each face takes the two axes it spans, so the stone keeps the plaza steps' size on every face
  const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const X = pos.getX(i), Y = pos.getY(i), Z = pos.getZ(i), ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i));
    uv.setXY(i, (ay > 0.5 ? X : ax > 0.5 ? Z : X) / TILE, (ay > 0.5 ? Z : Y) / TILE);
  }
  const m = put(parent, geo, texMat('stone', 1, 1, '#d4cec4'), 0, 0, 0, t.ry);
  const cx = (t.x0 + t.x1) / 2, cz = (t.z0 + t.z1) / 2;
  m.position.set(t.x + t.c * cx + t.s * cz, (t.top + t.foot) / 2, t.z - t.s * cx + t.c * cz);
  // (WALK-STOPS: `deck` — a level walked on as the ground there: the residents' planner, walknav.js, takes its top for the
  //  land on it, not a low brick to walk round; its sides to the street stay a kerb they walk round)
  physics.add({ type: 'box', x: m.position.x, z: m.position.z, hw: wx / 2, hd: wz / 2, rot: t.ry, top: t.top, seeThrough: true, deck: true });
  return m;
}
// the houses beyond the square stand on level pads; those round it keep the town's own ground (world.js)
for (const h of HOUSES) if (!h.pad && !h.noPad && Math.hypot(h.x - V.x, h.z - V.z) > 18) h.pad = Math.max(h.w, h.d) * 0.75 + 2;
export const HOUSE_KEEP = HOUSES.filter((h) => !h.pad && !h.noPad).map((h) => [h.x, h.z, Math.max(h.w, h.d) * 0.72]);

// houses that stand outside the town core get a level pad (world.js)
const padsOf = (list) => list.filter((h) => h.pad).map((h) => ({ x: h.x, z: h.z, r: h.pad }));
export const HOUSE_PADS = padsOf(HOUSES);
// WORLD-FIX: and every house its own floor: the ground under its footprint and FLAT m round it is levelled to the
// ground before its door (the street or path it opens on), then eases back to the land over EASE m (world.js
// islandHeight, last). The bug house's door was 0.75 m under the street, the stone house sat in the ramp and the
// terrace, others had a corner or a side 0.2–0.6 m up their walls.
const flatsOf = (list) => {
  const F = list.map((h) => {
    const c = Math.cos(h.ry), s = Math.sin(h.ry), dx = h.door?.x ?? 0, dz = h.d / 2 + 0.9;
    return { id: h.id, x: h.x, z: h.z, c, s, hw: h.w / 2, hd: h.d / 2, flat: h.flat ?? 1.15, ease: h.ease ?? 2.6, door: [h.x + c * dx + s * dz, h.z - s * dx + c * dz] };
  });
  // (WORLD-80: two houses built side by side stand on one floor: the level before the named one's door)
  for (const [i, h] of list.entries()) if (h.flatWith) F[i].with = list.findIndex((g) => g.id === h.flatWith);
  return F;
};
export const HOUSE_FLATS = flatsOf(HOUSES);
// WORLD-80: the houses as they stood before step 2 (Bug Street's one house between the original's pair, no porch on
// the terrace): world.js's scatter decides with the ground they made, so nothing else on the island moves
export const OLD_BUG = { id: 'bug', x: -57, z: -16.8, ry: 0.25, w: 7.6, d: 6.2, door: { x: 1.9 } };
OLD_BUG.pad = Math.max(OLD_BUG.w, OLD_BUG.d) * 0.75 + 2;
// (DOORS-LBA2: the pink house stood 3 m further south; the scatter decides with it there too, world.js)
export const OLD_PINK_DZ = 3.0;
const HOUSES_PRE = HOUSES.filter((h) => h.id !== 'bug2').map((h) => (h.id === 'bug' ? OLD_BUG : h.id === 'pink' ? { ...h, ry: 0, z: h.z + OLD_PINK_DZ } : h));
export const HOUSE_PADS_PRE = padsOf(HOUSES_PRE), HOUSE_FLATS_PRE = flatsOf(HOUSES_PRE);

// ------------------------------------------------------------------ helpers
const M = new Map();
function mat(color, rough = 0.85, extra = {}) {
  const k = color + rough + keyJSON(extra);
  if (!M.has(k)) M.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra }));
  return M.get(k);
}
function texMat(name, rx = 1, ry = 1, color = '#ffffff') {
  const k = name + rx + ry + color;
  if (!M.has(k)) { const t = textures()[name].clone(); t.needsUpdate = true; t.repeat.set(rx, ry); M.set(k, wallNormal2612(new THREE.MeshStandardMaterial({ map: t, color, roughness: 0.9 }))); }
  return M.get(k);
}
function put(parent, geo, material, x, y, z, ry = 0, cast = true) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.rotation.y = ry;
  m.castShadow = cast; m.receiveShadow = true;
  parent.add(m);
  return m;
}
const sculpted = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
function sculpt(key, prims, groups, colors, bounds, cell, paint) {
  return sculptRigid({ key, prims, groups, colors, bounds, cell, paint, joinK: 0.01 });
}

// ------------------------------------------------------------------ props
function barrelGeo() {
  // lathe barrel with a bulge, staves via texture, iron hoops added separately
  const pts = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(0.34 + Math.sin(t * Math.PI) * 0.07, t * 0.95)); }
  return new THREE.LatheGeometry(pts, 16);
}
function barrel(parent, x, y, z, r) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r() * 6; g.rotation.z = (r() - 0.5) * 0.04;
  parent.add(g);
  // (ORDER-117: staves with grooves, a chime, a plank lid, four hoops; the same three materials)
  if (P117) { put(g, geo117('barrel', 0, [0.5, 1]), texMat('wood', 2, 1, '#c89060'), 0, 0, 0); put(g, geo117('barrel', 1, [1.4, 1.4]), texMat('wood', 1, 1, '#a87040'), 0, 0, 0); put(g, geo117('barrel', 2), mat('#3a3a3a', 0.5, { metalness: 0.5 }), 0, 0, 0); return g; }
  put(g, barrelGeo(), texMat('wood', 2, 1, '#c89060'), 0, 0, 0);
  put(g, new THREE.CircleGeometry(0.35, 16), texMat('wood', 1, 1, '#a87040'), 0, 0.95, 0).rotation.x = -Math.PI / 2;
  for (const hy of [0.12, 0.83]) put(g, new THREE.TorusGeometry(0.37 + (hy > 0.5 ? 0 : 0), 0.018, 6, 20), mat('#3a3a3a', 0.5, { metalness: 0.5 }), 0, hy, 0).rotation.x = Math.PI / 2;
  return g;
}
function bench(parent, x, y, z, ry) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const wood = texMat('wood', 0.4, 2, '#d8443a');
  // (ORDER-117: bevelled slats on cast-iron sides with scrolled arms; the same two materials)
  if (P117) { put(g, geo117('bench', 0, [0.235, 15]), wood, 0, 0, 0); put(g, geo117('bench', 1), mat('#2f3236', 0.5, { metalness: 0.5 }), 0, 0, 0); return g; }
  for (let i = 0; i < 3; i++) put(g, new THREE.BoxGeometry(1.7, 0.05, 0.13), wood, 0, 0.46, -0.16 + i * 0.16);
  for (let i = 0; i < 2; i++) { const b = put(g, new THREE.BoxGeometry(1.7, 0.05, 0.12), wood, 0, 0.72 + i * 0.16, -0.31); b.rotation.x = -0.18; }
  const iron = mat('#2f3236', 0.5, { metalness: 0.5 });
  for (const sx of [-0.7, 0.7]) {
    put(g, new THREE.BoxGeometry(0.06, 0.46, 0.06), iron, sx, 0.23, 0.12);
    const back = put(g, new THREE.BoxGeometry(0.06, 0.95, 0.06), iron, sx, 0.47, -0.27); back.rotation.x = -0.18;
    put(g, new THREE.BoxGeometry(0.06, 0.06, 0.5), iron, sx, 0.44, -0.06);
  }
  return g;
}
// Citadel street lamp (as in LBA2): grey post on a stepped pyramid base, two
// curled arms like a lyre, a big blue glass globe on top
// (CITADEL-85: gold: LBA2's square lamps have gold globes; one shared material for them, so they merge into one draw)
let GOLD_GLOBE = null;
function lamp(parent, x, y, z, gold = false) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const metal = mat('#7d8088', 0.55, { metalness: 0.35 });
  put(g, new THREE.CylinderGeometry(0.2, 0.36, 0.3, 4), metal, 0, 0.15, 0, Math.PI / 4);
  put(g, new THREE.CylinderGeometry(0.12, 0.2, 0.25, 4), metal, 0, 0.42, 0, Math.PI / 4);
  put(g, new THREE.CylinderGeometry(0.055, 0.085, 2.2, 6), metal, 0, 1.6, 0);
  put(g, new THREE.CylinderGeometry(0.1, 0.07, 0.16, 8), metal, 0, 2.72, 0);
  for (const sx of [-1, 1]) {
    // each arm: a curve that leaves the post, bends outwards and curls back in
    const pts = [[0.04, 2.25], [0.22, 2.42], [0.34, 2.68], [0.33, 2.92], [0.22, 3.0], [0.16, 2.9]].map(([px, py]) => new THREE.Vector3(px * sx, py, 0));
    put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.035, 6), metal, 0, 0, 0);
  }
  const glass = gold ? (GOLD_GLOBE ??= new THREE.MeshStandardMaterial({ color: '#e8b440', roughness: 0.25, metalness: 0.2, emissive: '#ffb830', emissiveIntensity: 0.25 }))
    : new THREE.MeshStandardMaterial({ color: '#2f7fd8', roughness: 0.22, metalness: 0.1, emissive: '#3a8cff', emissiveIntensity: 0.25 });
  put(g, new THREE.SphereGeometry(0.34, 22, 16), glass, 0, 3.12, 0);
  put(g, new THREE.CylinderGeometry(0.04, 0.06, 0.1, 8), metal, 0, 3.5, 0);
  return g;
}
function bunting(parent, W, lamps) {
  const { H } = W;
  const cols = ['#e8433a', '#f4c430', '#3a8fd8', '#f6efe0', '#58b04a', '#e87ab0'].map((c) => new THREE.Color(c));
  // lamps in order around the square; string each to the next when they are close enough
  const pts = lamps.map(([x, z]) => new THREE.Vector3(x, H(x, z) + 2.78, z)).sort((a, b) => Math.atan2(a.z - V.z, a.x - V.x) - Math.atan2(b.z - V.z, b.x - V.x));
  const pos = [], col = [], ropes = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], len = a.distanceTo(b);
    if (len > 17) return;
    const sag = 0.25 + len * 0.045;
    const at = (u) => new THREE.Vector3().lerpVectors(a, b, u).add(new THREE.Vector3(0, -Math.sin(u * Math.PI) * sag, 0));
    ropes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, k) => at(k / 8))), 24, 0.013, 4));
    const n = Math.floor(len / 0.46);
    for (let k = 1; k < n; k++) {
      const p0 = at((k - 0.38) / n), p1 = at((k + 0.38) / n), pm = at(k / n);
      const tip = pm.clone().add(new THREE.Vector3(0, -0.34, 0));
      const c = cols[(k + i * 2) % cols.length];
      for (const v of [p0, p1, tip]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
    }
  });
  const grp = new THREE.Group(); grp.visible = false; parent.add(grp);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const flags = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
  flags.castShadow = true; grp.add(flags);
  const rope = mat('#d8c8a0', 0.9);
  for (const r of ropes) grp.add(new THREE.Mesh(r, rope));
  return { group: grp, setVisible(on) { grp.visible = !!on; } };
}
// (POLISH-14 b) where a house's heat post stands: HEAT_POST_OUT m out from its front wall, HEAT_POST_SIDES m beside the
// door (the first clear of everything by HEAT_POST_R: a pot by the door)
const HEAT_POST_OUT = 0.45, HEAT_POST_SIDES = [1.45, 1.85, -1.45, -1.85], HEAT_POST_R = 0.32;
// (HEAD-613 part 2, row 323: two posts stood where whoever warms at them had an ear in the house: the shop's under its
//  awning (the canvas 0.87 m out, Brix's ear in it), the quay house's under its eave (Marda's ear in the wall). Each stands
//  this far out from its wall instead (the shop's still on its terrace, 1.52 m deep), on the same side of the door;
//  the collider goes with it; walkrounds.js brix_warm, marda_warm and felix_warm stand by them. `?head613b=old`: 0.45)
const HEAT613B = HEAD613B ? { shop: 1.15, wing2: 1.1 } : {};
function heatPosts(parent, W, spots) {
  const { H, physics } = W;
  const teal = mat('#2c7f86', 0.45, { metalness: 0.35 }), brass = mat('#c89a3c', 0.35, { metalness: 0.6 });
  // (CRYSTALS-ONE-LOOK: the well's faceted crystal, a shell over a core that warms with it; the project's warm tint: crystallook.js)
  const crystal = asShell(new THREE.MeshStandardMaterial({ color: '#6a4a3a', roughness: 0.25, emissive: '#ff9a3c', emissiveIntensity: 0 }), 0.88), crystalCore = linkedCore(crystal);
  const geo = {
    base: new THREE.CylinderGeometry(0.2, 0.24, 0.16, 8),
    pipe: new THREE.CylinderGeometry(0.075, 0.075, 1.05, 10),
    collar: new THREE.CylinderGeometry(0.105, 0.105, 0.07, 12),
    cup: new THREE.CylinderGeometry(0.17, 0.09, 0.14, 8, 1, true),
    gem: gemGeo(0, 0.225, 0.095), gemCore: gemGeo(0, 0.225, 0.095, true),
  };
  const posts = [], hp = new THREE.Group(); parent.add(hp);
  for (const [x, z] of spots) {
    const y = Math.max(H(x, z), W.terraceTop?.(x, z) ?? -Infinity) - 0.04;   // (WALK-STOPS: on a house's terrace, its top: P113 left the shop's post 0.4 m sunk in it)
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = posts.length * 1.7; g.scale.setScalar(1.3); hp.add(g);
    // (PROPS-138B: ORDER-138's cast post, its base, fluted pipe, collars and the open cup, in metres (the group's 1.3 undone);
    //  the crystal is the game's, at the piece's `gem` spot (1.82 m: the old 1.4 × 1.3))
    const kh = geo613(K138.citadel, 'heatPost');
    if (kh) put(g, kh, mat613(), 0, 0, 0).scale.setScalar(1 / 1.3);
    else {
    put(g, geo.base, teal, 0, 0.08, 0);
    put(g, geo.pipe, teal, 0, 0.66, 0);
    for (const cy of [0.2, 0.62, 1.12]) put(g, geo.collar, brass, 0, cy, 0);
    const cup = put(g, geo.cup, brass, 0, 1.24, 0); cup.material = brass; cup.castShadow = false;
    }
    put(g, geo.gem, crystal, 0, 1.4, 0, 0, false); put(g, geo.gemCore, crystalCore, 0, 1.4, 0, 0, false);
    physics.add({ type: 'cyl', x, z, r: 0.2, top: y + 1.95, noStand: true, seeThrough: true });
    posts.push({ x, y: y + 1.82, z });
  }
  mergeStatic(hp, { cell: 64, recolor: true, retex: true });   // (PERF-IGPU: ~11 posts × 5 parts → a few draws per cell; the crystal's material is kept (emissive: never folded), its glow animates. PERF-2: teal and brass folded, 64 m cells)
  let level = 0, puffT = 0;
  W.updaters.push((dt, t) => {
    const on = W.station?.active ? 1 : 0;
    level += (on - level) * Math.min(1, dt * 0.8);
    crystal.emissiveIntensity = level * (1.3 + Math.sin(t * 2.2) * 0.25);
    crystal.color.setRGB(0.42 + level * 0.5, 0.29 + level * 0.3, 0.23);
    if (level > 0.5 && W.particles && (puffT -= dt) <= 0) {
      puffT = 0.6;
      const p = posts[Math.floor(Math.random() * posts.length)];
      W.particles.burst(p.x, p.y + 0.25, p.z, '#ffe2c0', 1, 0.5);
    }
  });
  return { posts, get level() { return level; } };
}
function fence(root, H, a, b, r) {
  // ~50 pickets and tips per run: built in a group of its own and merged (≈100 draw calls → 2)
  const parent = new THREE.Group(); root.add(parent);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(2, Math.round(len / 0.32));
  const wood = mat('#f2eadc', 0.8);
  const geo = new THREE.BoxGeometry(0.09, 0.85, 0.035);
  const tip = new THREE.ConeGeometry(0.065, 0.12, 4);
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = H(x, z);
    const p = put(parent, geo, wood, x, y + 0.42, z, ang + Math.PI / 2);
    p.rotation.z = (r() - 0.5) * 0.06;
    put(parent, tip, wood, x, y + 0.9, z, Math.PI / 4).castShadow = false;
  }
  for (const hy of [0.3, 0.68]) {
    const rail = put(parent, new THREE.BoxGeometry(len, 0.06, 0.04), wood, (a[0] + b[0]) / 2, H((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + hy, (a[1] + b[1]) / 2, ang + Math.PI / 2);
    rail.position.z += 0.0;
  }
  mergeStatic(parent);
}
// CITADEL-ORIG-2: LBA2's lattice fence along a lawn (the town's south: town blocks, world.js TOWN_BLOCKS): dark grey
// posts every ~2.2 m, a top and a foot rail, a diagonal lattice between them. One run, merged (one draw per material).
export const LAWN_FENCE = [[-58.4, 56.1], [-47.6, 56.1]];   // (the long lawn strip's north edge, along the south cross street)
function latticeFence(root, H, a, b) {
  const parent = new THREE.Group(); root.add(parent);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, h = 0.95, foot = 0.08;
  const post = mat('#4c4a46', 0.7), lath = mat('#5c5a54', 0.85);
  const at = (u) => [a[0] + ux * u, a[1] + uz * u];
  const np = Math.max(1, Math.round(len / 2.2));
  for (let i = 0; i <= np; i++) { const [x, z] = at(len * i / np); put(parent, new THREE.BoxGeometry(0.09, h + 0.18, 0.09), post, x, H(x, z) + (h + 0.18) / 2 - 0.04, z, ang); }
  for (let i = 0; i < np; i++) {
    const u0 = len * i / np + 0.05, u1 = len * (i + 1) / np - 0.05, w = u1 - u0, [cx, cz] = at((u0 + u1) / 2), y0 = H(cx, cz) + foot;
    for (const hy of [0, h - foot]) put(parent, new THREE.BoxGeometry(w + 0.1, 0.06, 0.05), post, cx, y0 + hy, cz, ang + Math.PI / 2);
    // the lattice: lines u ± v = c at 0.3 m, each clipped to the panel (u along it, v up it)
    const H2 = h - foot;
    for (const sg of [1, -1]) for (let c = -H2; c < w + H2; c += 0.3) {
      const pts = [];
      for (const v of [0, H2]) { const u = sg > 0 ? c + v : c + H2 - v; if (u >= 0 && u <= w) pts.push([u, v]); }
      for (const u of [0, w]) { const v = sg > 0 ? u - c : c + H2 - u; if (v > 0 && v < H2) pts.push([u, v]); }
      if (pts.length < 2) continue;
      const [p0, p1] = pts, L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      if (L < 0.05) continue;
      const mu = u0 + (p0[0] + p1[0]) / 2, mv = (p0[1] + p1[1]) / 2, [mx, mz] = at(mu);
      const bar = put(parent, new THREE.BoxGeometry(L, 0.025, 0.02), lath, mx, y0 + mv, mz, ang - Math.PI / 2);
      bar.rotateZ(Math.atan2(p1[1] - p0[1], p1[0] - p0[0])); bar.castShadow = false;
    }
  }
  mergeStatic(parent);
}
function stoneWall(parent, H, physics, a, b, h = 0.7) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, y = H(cx, cz);
  put(parent, new THREE.BoxGeometry(0.5, h, len), texMat('stone', 1, len / 1.6), cx, y + h / 2 - 0.05, cz, ang);
  put(parent, new THREE.BoxGeometry(0.62, 0.1, len + 0.12), texMat('stone', 1, len / 2, '#d8d0c4'), cx, y + h, cz, ang);
  physics.add({ type: 'box', x: cx, z: cz, hw: 0.3, hd: len / 2, rot: ang, top: y + h + 0.05, seeThrough: true });
}
function laundry(parent, H, a, b, r) {
  const post = mat('#7a5232', 0.9);
  const ya = H(a[0], a[1]), yb = H(b[0], b[1]);
  const L117 = P117 && geo117('laundry', 0), lineA = Math.atan2(b[0] - a[0], b[1] - a[1]);
  if (L117) { put(parent, L117, post, a[0], ya, a[1], lineA); put(parent, L117, post, b[0], yb, b[1], lineA); }   // (ORDER-117: T posts, capped, on a foot)
  else {
  put(parent, new THREE.CylinderGeometry(0.05, 0.06, 2.2, 6), post, a[0], ya + 1.1, a[1]);
  put(parent, new THREE.CylinderGeometry(0.05, 0.06, 2.2, 6), post, b[0], yb + 1.1, b[1]);
  }
  const pts = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t + 2.1 - Math.sin(t * Math.PI) * 0.18, a[1] + (b[1] - a[1]) * t)); }
  put(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.008, 4), mat('#e8e0d0', 0.9), 0, 0, 0, 0, false);
  const cols = ['#7fb2ec', '#ffffff', '#e05a5a', '#f4d27a', '#7fb2ec', '#d0e8c0'];
  const cloths = [];
  // (ORDER-117: a shirt, a towel and trousers in turn, hanging in folds from two pegs each, in one double-sided vertex-coloured
  //  material: 5 materials before, one now; each cloth still its own mesh, to sway)
  if (L117) {
    const cm = mat('#ffffff', 0.9, { vertexColors: true, side: THREE.DoubleSide });
    for (let i = 1; i < 6; i++) {
      const t = i / 6, p = pts[Math.round(t * 10)];
      r(); r();   // (the cloth's size draws, as before: everything placed after keeps its random draws)
      cloths.push(put(parent, tint117(geo117('laundry', 1 + (i - 1) % 3), cols[i]), cm, p.x, p.y, p.z, lineA + Math.PI / 2));
    }
    return cloths;
  }
  for (let i = 1; i < 6; i++) {
    const t = i / 6, p = pts[Math.round(t * 10)];
    const w = 0.35 + r() * 0.25, h = 0.45 + r() * 0.35;
    const g = new THREE.PlaneGeometry(w, h, 3, 3); g.translate(0, -h / 2, 0);
    const c = put(parent, g, new THREE.MeshStandardMaterial({ color: cols[i], side: THREE.DoubleSide, roughness: 0.9 }), p.x, p.y, p.z, Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI / 2);
    cloths.push(c);
  }
  return cloths;
}
function tools(parent, x, y, z, ry) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const wood = mat('#a8794a', 0.8), iron = mat('#6a6e74', 0.4, { metalness: 0.6 });
  // (ORDER-117: a rake with bent tines, a spade with a D grip, a watering can where the open bucket stood; the same three materials)
  if (P117) { put(g, geo117('tools', 0), wood, 0, 0, 0); put(g, geo117('tools', 1), iron, 0, 0, 0); put(g, geo117('tools', 2), mat('#7a7f86', 0.4, { metalness: 0.5, side: THREE.DoubleSide }), 0, 0, 0); return; }
  const rake = new THREE.Group(); rake.rotation.z = 0.22; g.add(rake);
  put(rake, new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6), wood, 0, 0.75, 0);
  put(rake, new THREE.BoxGeometry(0.4, 0.04, 0.04), iron, 0, 1.5, 0);
  for (let i = 0; i < 7; i++) put(rake, new THREE.CylinderGeometry(0.008, 0.008, 0.1, 4), iron, -0.18 + i * 0.06, 1.55, 0);
  const shovel = new THREE.Group(); shovel.position.x = 0.35; shovel.rotation.z = -0.18; g.add(shovel);
  put(shovel, new THREE.CylinderGeometry(0.025, 0.025, 1.2, 6), wood, 0, 0.85, 0);
  const blade = put(shovel, new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI), iron, 0, 0.17, 0); blade.scale.set(1, 1.4, 0.3);
  put(g, new THREE.CylinderGeometry(0.15, 0.12, 0.28, 12, 1, true), mat('#7a7f86', 0.4, { metalness: 0.5, side: THREE.DoubleSide }), -0.4, 0.14, 0.1); // watering bucket
}
function radio(parent, x, y, z, ry) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  // (PROPS-138B: ORDER-138's radio: a cabinet with a grille, a dial, two knobs, runners and the aerial; its front +z as the old)
  const kr = geo613(K138.citadel, 'radio');
  if (kr) { put(g, kr, mat613(), 0, 0, 0); return; }
  const body = put(g, new THREE.BoxGeometry(0.34, 0.22, 0.16), mat('#8a3a2a', 0.5), 0, 0.11, 0);
  void body;
  put(g, new THREE.CylinderGeometry(0.07, 0.07, 0.02, 14), mat('#d8c8a0', 0.7), -0.07, 0.11, 0.085).rotation.x = Math.PI / 2;
  for (const dx of [0.08, 0.13]) put(g, new THREE.CylinderGeometry(0.018, 0.018, 0.03, 8), mat('#e0b030', 0.4, { metalness: 0.5 }), dx, 0.13, 0.085).rotation.x = Math.PI / 2;
  const ant = put(g, new THREE.CylinderGeometry(0.004, 0.004, 0.4, 4), mat('#c0c0c0', 0.3, { metalness: 0.8 }), 0.12, 0.4, -0.04); ant.rotation.z = -0.4;
}
// (PROPS-138B: the pot's top, for its solid: the kit's pot with its leaves 0.6 m, the old one 0.7)
const potTop = () => (geo613(K138.citadel, 'flowerPot', { count: false }) ? 0.6 : 0.7);
function pot(parent, x, y, z, flower, r) {
  // (PROPS-138B: ORDER-138's terracotta pot with a rim and a foot, the leaves and three flowers; its own colours, every pot
  //  alike. The random draws taken as before: what is placed after keeps its own)
  const kp = geo613(K138.citadel, 'flowerPot');
  if (kp) { put(parent, kp, mat613(), x, y, z, r() * 6); if (flower) for (let i = 0; i < 5; i++) { r(); r(); r(); } return; }
  const pts = [[0.12, 0], [0.15, 0.04], [0.19, 0.28], [0.21, 0.3], [0.19, 0.32]].map(([a, b]) => new THREE.Vector2(a, b));
  put(parent, new THREE.LatheGeometry(pts, 14), mat('#c06a3a', 0.85), x, y, z);
  const geo = sculpt('potplant', [
    { type: 'ell', c: [0, 0.48, 0], r: [0.2, 0.18, 0.2], mat: 'leaf', group: 'l', bone: 'x', wobble: (a, b, c) => Math.sin(a * 30) * Math.sin(b * 28) * Math.sin(c * 26) * 0.02 },
    { type: 'ell', c: [0.1, 0.6, 0.05], r: [0.12, 0.12, 0.12], mat: 'leaf', group: 'l', bone: 'x' },
  ], { l: 0.08 }, { leaf: '#4f9a38' }, { min: [-0.3, 0.25, -0.3], max: [0.3, 0.8, 0.3] }, 0.025);
  put(parent, geo, sculpted, x, y, z, r() * 6);
  if (flower) for (let i = 0; i < 5; i++) put(parent, new THREE.IcosahedronGeometry(0.04, 0), mat(flower, 0.6), x + (r() - 0.5) * 0.3, y + 0.6 + r() * 0.12, z + (r() - 0.5) * 0.3, 0, false);
}
function sign(parent, x, y, z, ry, text) {
  // crooked wooden street sign
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, 0.07); parent.add(g);
  // (ORDER-117: a post on a foot block, a frame round the painted board (the post's wood: its draw) and two iron straps to the post)
  if (P117) { put(g, geo117('sign', 0), mat('#7a5232', 0.9), 0, 0, 0); put(g, geo117('sign', 1), mat('#7a5232', 0.9), 0.45, 0, AWNING317 ? -0.005 : -0.05); put(g, geo117('sign', 2), mat('#3a3a3a', 0.5, { metalness: 0.5 }), 0, 0, AWNING317 ? 0 : -0.045); }
  else put(g, new THREE.CylinderGeometry(0.06, 0.07, 2.1, 6), mat('#7a5232', 0.9), 0, 1.05, 0);
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const x2 = c.getContext('2d');
  x2.fillStyle = '#c9a66b'; x2.fillRect(0, 0, 256, 64);
  x2.strokeStyle = '#7a5232'; x2.lineWidth = 6; x2.strokeRect(3, 3, 250, 58);
  x2.fillStyle = '#3a2410'; x2.font = 'bold 30px Rubik, sans-serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText(text, 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const board = put(g, new THREE.BoxGeometry(1.1, 0.3, 0.05), [mat('#a8794a'), mat('#a8794a'), mat('#a8794a'), mat('#a8794a'), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })], 0.45, 1.75, AWNING317 ? 0.095 : 0.05);
  // (AWNING-317: the board's end stood half inside the post; now on its face, and the post's top ends in a turned knob)
  if (AWNING317) { put(g, knobGeo(0.06, 0.075), mat('#7a5232', 0.9), 0, 2.1 - KNOB_IN * 0.075, 0); site('citadel', 'street sign ' + text, [x, y + 2.1, z]); }
  board.rotation.z = -0.1;
}
function globeSign(parent, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const iron = mat('#2a2c30', 0.45, { metalness: 0.5 });
  put(g, new THREE.CylinderGeometry(0.05, 0.07, 2.6, 8), iron, 0, 1.3, 0);
  put(g, new THREE.TorusGeometry(0.34, 0.02, 6, 24), iron, 0, 2.95, 0);
  // (AWNING-317: the pole's top met the ring's foot end to end; a cup on it now takes the ring)
  if (AWNING317) { put(g, capGeo(0.05), iron, 0, 2.615 - capH(0.05), 0); site('citadel', 'globe sign', [x, y + 2.6, z]); }   // (its top 1.5 cm over the pole's, into the ring)
  put(g, new THREE.SphereGeometry(0.28, 20, 14), mat('#2f7fd0', 0.35), 0, 2.95, 0);
  const band = put(g, new THREE.TorusGeometry(0.285, 0.015, 6, 24), mat('#e0b030', 0.4, { metalness: 0.6 }), 0, 2.95, 0); band.rotation.x = Math.PI / 2;
}
const WELLDARK = typeof location === 'undefined' || !/[?&]welldark=old\b/.test(location.search);   // (WELLDARK-1612)
function well(parent, H, physics, x, z) {
  const g = new THREE.Group(); g.position.set(x, H(x, z), z); parent.add(g);
  // (PROPS-138B: ORDER-138's well: a coursed stone ring with its coping, two posts, the shingled roof on its ridge, the
  //  windlass with its crank, the rope and the bucket. The water is the piece's `wellWater` disc at its `water` spot (0.62 m),
  //  drawn with the game's two materials so setWater still empties it: dry, the mud bottom 0.3 m lower, over the shaft's
  //  foot. The solid follows the ring: r 1.25, its coping's top 0.8 m)
  const kw = geo613(K138.citadel, 'well'), kww = kw && geo613(K138.citadel, 'wellWater');
  if (kw && kww) {
    put(g, kw, mat613(), 0, 0, 0);
    // (WATER-1812: wet, Citadel's still water in the piece's own outline; `?water1812=old`: the dark flat disc)
    const water = W1812 ? put(g, stillOf(kww), stillWater('dark'), 0, 0, 0, 0, false) : put(g, kww, new THREE.MeshStandardMaterial({ color: '#1a3a4a', roughness: 0.2 }), 0, 0, 0, 0, false);
    // (WELLDARK-1612, the user's photo 16.12: the dry bottom read as a shallow brown floor with the roof's shadow on it,
    //  "turn it black, you can't see anything inside": dry, the shaft's foot is an unlit near-black, no shadow on it,
    //  so the well reads deep. ?welldark=old: the mud bottom as before)
    const wet = water.material, dry = WELLDARK ? new THREE.MeshBasicMaterial({ color: '#0b0908' }) : new THREE.MeshStandardMaterial({ color: '#4a3d2e', roughness: 1 });
    water.userData.keep = true;
    const setWater = (on) => { water.material = on ? wet : dry; water.position.y = on ? 0 : -0.3; water.updateMatrix(); water.updateMatrixWorld(true); };
    physics.add({ type: 'cyl', x, z, r: 1.25, top: H(x, z) + 0.8, noStand: true, seeThrough: true, p138: true });
    mergeStatic(g, { recolor: true });
    return setWater;
  }
  // stone ring (lathe) with a rim, water inside, a tiled little roof on two posts, crank and bucket
  const ring = [[1.0, 0], [1.08, 0.02], [1.1, 0.75], [1.18, 0.8], [1.18, 0.92], [0.9, 0.92], [0.88, 0.8], [0.88, 0.1]].map(([a, b]) => new THREE.Vector2(a, b));
  put(g, new THREE.LatheGeometry(ring, 24), texMat('stone', 3, 0.6), 0, 0, 0);
  const water = W1812 ? put(g, stillDisc(0.88, 24), stillWater('dark'), 0, 0.45, 0, 0, false) : put(g, new THREE.CircleGeometry(0.88, 24), new THREE.MeshStandardMaterial({ color: '#1a3a4a', roughness: 0.2 }), 0, 0.45, 0, 0, false);   // (WATER-1812)
  if (!W1812) water.rotation.x = -Math.PI / 2;
  // WELL-DRY (the user, 5.11: "the water hasn't come back, but water is drawn"): the town's well is dry until chapter 2's
  // valves bring the water back (chapter1.js c1_water); dry, the surface is a cracked mud bottom lower down the shaft
  const wet = water.material, dry = WELLDARK ? new THREE.MeshBasicMaterial({ color: '#0b0908' }) : new THREE.MeshStandardMaterial({ color: '#4a3d2e', roughness: 1 });   // (WELLDARK-1612)
  water.userData.keep = true;   // (not merged: it changes)
  const setWater = (on) => { water.material = on ? wet : dry; water.position.y = on ? 0.45 : 0.14; water.updateMatrix(); water.updateMatrixWorld(true); };
  const wood = texMat('wood', 0.3, 2, '#b07848');
  for (const sx of [-1, 1]) put(g, new THREE.BoxGeometry(0.14, 2.3, 0.14), wood, sx * 1.0, 1.15, 0);
  const beam = put(g, new THREE.CylinderGeometry(0.07, 0.07, 2.3, 8), wood, 0, 1.75, 0); beam.rotation.z = Math.PI / 2;
  const crank = put(g, new THREE.BoxGeometry(0.05, 0.3, 0.05), mat('#3a3a3a', 0.5), 1.18, 1.62, 0); void crank;
  const rope = put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.9, 4), mat('#c9a66b', 0.9), 0, 1.3, 0); void rope;
  const bucket = put(g, new THREE.CylinderGeometry(0.17, 0.13, 0.26, 12), texMat('wood', 1, 1, '#a07040'), 0, 0.82, 0); void bucket;
  const roofG = new THREE.Group(); roofG.position.y = 2.35; g.add(roofG);
  for (const sx of [-1, 1]) {
    const slab = put(roofG, new THREE.BoxGeometry(1.0, 0.08, 2.6), texMat('roof', 1, 2), sx * 0.42, 0.25, 0); slab.rotation.z = -sx * 0.65;
  }
  put(roofG, new THREE.CylinderGeometry(0.07, 0.07, 2.7, 8), mat('#a8442c', 0.8), 0, 0.56, 0).rotation.x = Math.PI / 2;
  physics.add({ type: 'cyl', x, z, r: 1.25, top: H(x, z) + 0.95, noStand: true, seeThrough: true });
  mergeStatic(g, { recolor: true });   // (static: PERF-IGPU)
  return setWater;
}
function curbs(parent, H, paved = () => 1) {
  // granite curb stones along both edges of each street, instanced
  // (C66, ORDER 66.2: and not where the grid's paving (world.js GRID_STREETS, P42's ring round the square's block) lies
  //  outside the kerb too: Bug Street's south-west kerb ran diagonally across the block's west street at x −52, paving on
  //  both sides of it; `paved`, world.js gridPaveDist, < 0 on that paving)
  const pos = [];
  for (const s of STREETS) for (let i = 0; i < s.pts.length - 1; i++) {
    const a = s.pts[i], b = s.pts[i + 1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
    const nx = Math.cos(ang), nz = -Math.sin(ang);
    for (let d = 0; d < len; d += 0.55) {
      const t = d / len, w = (s.w[i] + (s.w[i + 1] - s.w[i]) * t) / 2 + 0.12;
      for (const side of [-1, 1]) {
        const x = a[0] + (b[0] - a[0]) * t + nx * w * side, z = a[1] + (b[1] - a[1]) * t + nz * w * side;
        if (Math.hypot(x - V.x, z - V.z) < 9.9) continue; // inside the square
        if (streetDist(x, z) < -0.05) continue;          // inside another street
        if (bugFootDist(x, z) < 0) continue;             // inside Bug Street's foot (REVIEW-CITADEL-ART b)
        if (CIT2212.foot && x < -60 && paved(x, z) < -0.05) continue;   // (FINISHCIT-2212: at the promenade flight's foot this street's kerbs lay askew on the grid's paving; the grid's own edge gets its kerb there, world.js gridKerbs)
        if (paved(x + nx * side * 0.35, z + nz * side * 0.35) < 0) continue;   // (C66: the grid's paving beyond it: it divides nothing)
        pos.push([x, H(x, z), z, ang]);
      }
    }
  }
  // (FLAT-TOWN: the ring of curb stones round the square is gone: the square is LBA2's raised plaza now, two stone
  //  steps all round it, island.js buildFlatTown)
  // Bug Street's foot: its north kerb on to the north house's front
  // (C66: not where the grid's west street, x −52, lies north of it too)
  { const [[ax, az], [bx, bz]] = BUG_FOOT_KERB, len = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bx - ax, bz - az), ox = -(bz - az) / len * 0.35, oz = (bx - ax) / len * 0.35;
    for (let d = 0.28; d < len - 0.2; d += 0.55) { const x = ax + (bx - ax) * d / len, z = az + (bz - az) * d / len; if (paved(x + ox, z + oz) < 0) continue; pos.push([x, H(x, z), z, ang]); } }
  return pos;
}
// the kerb stones, one instanced mesh: the streets' (curbs) and LAWN-EDGES' along the grid's straight edges (world.js
// gridKerbs; [x, y, z, ang, len]: a stone stretched along its run to fill it to the corner). Built once the town's
// dressing stands (citydress.js), so the grid's kerbs keep off everything placed on the ground. (A grid stone is 0.14 m
// tall, 4 cm in the ground, its top 0.10 m over it as the streets': a short run was a small piece 6 cm sunk, OVERLAP-SWEEP c.)
function kerbMesh(parent, pos) {
  const geo = new THREE.BoxGeometry(0.2, 0.16, 0.56, 1, 1, 1);
  // (STONE-1512, the owner's photo of the square's south edge: "separate white blocks with gaps, some sticking out": the
  //  stones in line (no turn or tilt of their own; a grid run's stone along the ground's slope, world.js gridKerbs) and in
  //  the stone family's warm light grey, a step darker than the paving's light courses, its tones closer; ?stone1512=old: as before)
  const im = new THREE.InstancedMesh(geo, mat(ST1512 ? '#a69d90' : '#b9b3a8', 0.9), pos.length);
  const o = new THREE.Object3D(), c = new THREE.Color();
  pos.forEach(([x, y, z, a, len, pitch], i) => {
    o.position.set(x, y + (len ? 0.03 : 0.02), z);
    if (ST1512) o.rotation.set(-(pitch || 0), a, 0, 'YXZ'); else o.rotation.set(0, a + Math.sin(i * 1.7) * 0.03 * (len ? 0.4 : 1), Math.sin(i * 2.3) * 0.02);
    o.scale.set(1, len ? 0.875 : 1, len ? len / 0.56 : 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    im.setColorAt(i, c.setRGB(1, 1, 1).multiplyScalar(ST1512 ? 0.93 + ((i * 7919) % 13) / 13 * 0.08 : 0.86 + ((i * 7919) % 13) / 13 * 0.18));
  });
  im.receiveShadow = true; im.name = 'kerbs'; im.userData.src = 'town';
  parent.add(im);
  return im;
}

// ------------------------------------------------------------------ build
export function buildTown(scene, W) {
  const { physics, H } = W;
  const r = rng(77);
  W.houses = [];
  W.seats = [];   // WORLD-LIFE: every bench a resident may sit on {x, z, ry}: the sitter faces (sin ry, cos ry)
  const houseInfo = {};
  const built = [];
  const raised = [];   // (P113: the houses on a terrace at a raised level before their door, below)
  for (const [i, hd] of HOUSES.entries()) {
    built[i] = buildHouse({ ...hd, seed: i + 3, noAwningArms: AWNING317 && !AWNING304_OLD });   // (AWNING-317: its corner braces, below)
    const g0 = H(hd.x, hd.z), lift = doorLift(H, hd), g = g0 + lift;
    built[i].group.position.set(hd.x, g - 0.05, hd.z);
    built[i].group.rotation.y = hd.ry;
    scene.add(built[i].group);
    for (const c of built[i].colliders) physics.add({ type: 'box', x: hd.x, z: hd.z, hw: c.hw, hd: c.hd, rot: hd.ry, top: g + c.top, camSkip: true });   // (the camera reads the house's shape below)
    for (const c of built[i].steps) physics.add({ type: 'box', x: hd.x + Math.cos(hd.ry) * c.x + Math.sin(hd.ry) * c.z, z: hd.z - Math.sin(hd.ry) * c.x + Math.cos(hd.ry) * c.z, hw: c.hw, hd: c.hd, rot: hd.ry, top: g - 0.05 + c.top, seeThrough: true });   // (FEET-66B: the door step, architecture.js)
    const dz = built[i].door.z, dx = built[i].door.x;
    const door = { x: hd.x + Math.sin(hd.ry) * dz + Math.cos(hd.ry) * dx, z: hd.z + Math.cos(hd.ry) * dz - Math.sin(hd.ry) * dx };
    const info = { x: hd.x, z: hd.z, ry: hd.ry, w: hd.w, d: hd.d, g, door, id: hd.id };
    if (CP1) { info.doorLx = dx; info.front = built[i].fit.openings.filter((e) => e.side === 'front'); if (hd.awning) info.awning = { w: hd.awningW ?? 2.6, x: hd.awningX ?? 0 }; }   // (CITADEL-POLISH-1: the front's openings, in the house's own x, seen from outside)
    if (lift > 0) raised.push(info.terrace = terraceOf(H, hd, g0, g));
    const fit = lift > 0 ? { ...built[i].fit, base: g0 - TERRACE_FOOT - (g - 0.05) } : built[i].fit;   // (its terrace's foot under the street)
    fitAdd({ region: 'citadel', name: 'house ' + hd.id, x: hd.x, z: hd.z, ry: hd.ry, oy: g - 0.05, ...fit });
    W.houses.push(info);
    houseInfo[hd.id] = info;
  }
  // local → world helper for a house
  const at = (id, lx, lz) => { const h = houseInfo[id]; return [h.x + Math.cos(h.ry) * lx + Math.sin(h.ry) * lz, h.z - Math.sin(h.ry) * lx + Math.cos(h.ry) * lz]; };

  const setWellWater = well(scene, H, physics, V.x, V.z);
  W.well = { x: V.x, z: V.z, setWater: setWellWater };
  setWellWater(false);   // (the story sets it: story/prologue.js applyFlags, chapter1.js when the water returns)

  // Pippa's fruit stall at the edge of the square, facing the well
  // (PX-612 #5: 1.3 m further out along its own line, toward the plaza's edge (its back 20 cm inside the plaza's top at
  //  r 8.85): from chapter 8 the project's tape ring round the well stands at 5.6 m, and Pippa, 1.6 m before the stall's
  //  middle, stood at 5.2 m, inside it; now at 6.5 m, the ring between her and the well. ?px612=old: as before)
  {
    const sx0 = -47.5, sz0 = 0, so = Math.hypot(sx0 - V.x, sz0 - V.z);
    const sx = sx0 + (sx0 - V.x) / so * STALL_OUT612, sz = sz0 + (sz0 - V.z) / so * STALL_OUT612, sry = Math.atan2(V.x - sx, V.z - sz), g = H(sx, sz);
    const st = new THREE.Group(); st.position.set(sx, g, sz); st.rotation.y = sry; scene.add(st);
    const wood = texMat('wood', 1, 1, '#b07848');
    put(st, new THREE.BoxGeometry(3, 0.95, 1.1), wood, 0, 0.47, 0);
    put(st, new THREE.BoxGeometry(3.2, 0.06, 1.3), wood, 0, 0.97, 0);
    // (AWNING-317: the canvas below is flat, 2.3 − 0.309 (z − 0.05) over the posts (its waves fall between its vertices):
    //  the back posts ran 3 cm up through it, the front ones stopped 6 cm under it. Each post now ends 2 cm into a small
    //  wooden bolster set to the canvas's slope, its top 8 mm under the cloth)
    if (AWNING317) for (const px of [-1.5, 1.5]) for (const pz of [-0.5, 0.5]) {
      const yt = 2.3 + 0.3093 * (0.05 - pz) - 0.008, bh = 0.05, ph = yt - 0.02;
      put(st, new THREE.BoxGeometry(0.1, ph, 0.1), wood, px, ph / 2, pz);
      put(st, blockGeo(0.16, bh), wood, px, yt - bh * Math.cos(0.3), pz - bh * Math.sin(0.3)).rotation.x = 0.3;
      site('citadel', 'Pippa stall post', [sx, g + yt, sz]);
    }
    else for (const px of [-1.5, 1.5]) for (const pz of [-0.5, 0.5]) put(st, new THREE.BoxGeometry(0.1, pz < 0 ? 2.5 : 2.1, 0.1), wood, px, pz < 0 ? 1.25 : 1.05, pz);
    // canvas roof sloping toward the customer, striped like the shop awning
    const cloth = new THREE.PlaneGeometry(3.4, 1.5, 6, 3);
    const cp = cloth.attributes.position;
    for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin((cp.getX(i) / 3.4 + 0.5) * Math.PI * 6) * 0.03 - Math.abs(cp.getY(i)) * 0.0);
    cloth.computeVertexNormals();
    // (G1-QUEST #11: it was one flat yellow — the comment above always meant stripes: yellow and cream, one per fold,
    //  with a scalloped valance along the front edge like the shop's)
    const stripes = (() => {
      const c = document.createElement('canvas'); c.width = 96; c.height = 8;
      const x = c.getContext('2d');
      for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#fbf3dc' : '#e9b62a'; x.fillRect(i * 16, 0, 16, 8); }
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.magFilter = THREE.NearestFilter; tx.anisotropy = 4;
      return tx;
    })();
    const cl = put(st, cloth, new THREE.MeshStandardMaterial({ map: stripes, side: THREE.DoubleSide, roughness: 0.9 }), 0, 2.3, 0.05);
    cl.rotation.x = -Math.PI / 2 + 0.3;
    // the valance: half-discs hanging from the low (front) edge, the stripes' colours in turn
    {
      const fy = 2.3 - Math.sin(0.3) * 0.75 - 0.005, fz = 0.05 + Math.cos(0.3) * 0.75 + 0.01;
      const halfDisc = new THREE.CircleGeometry(0.15, 10, Math.PI, Math.PI);
      const vm = [new THREE.MeshStandardMaterial({ color: '#e9b62a', side: THREE.DoubleSide, roughness: 0.9 }), new THREE.MeshStandardMaterial({ color: '#fbf3dc', side: THREE.DoubleSide, roughness: 0.9 })];
      for (let i = 0; i < 11; i++) put(st, halfDisc, vm[i % 2], -1.5 + i * 0.3, fy, fz, 0, false);
    }
    const fruit = ['#e03a3a', '#f0a030', '#7ac943', '#ffd84a'];
    for (let i = 0; i < 4; i++) {
      put(st, new THREE.BoxGeometry(0.6, 0.12, 0.45), wood, -1.05 + i * 0.7, 1.06, 0.1);
      for (let k = 0; k < 6; k++) put(st, new THREE.SphereGeometry(0.07, 8, 6), mat(fruit[i], 0.6), -1.22 + i * 0.7 + (k % 3) * 0.17, 1.17, 0.02 + Math.floor(k / 3) * 0.16, 0, false);
    }
    physics.add({ type: 'box', x: sx, z: sz, hw: 1.55, hd: 0.6, rot: sry, top: g + 1.0, noStand: true, seeThrough: true });
    W.stall = { x: sx + Math.sin(sry) * 1.6, z: sz + Math.cos(sry) * 1.6, a: sry };
    W.stallShift = { x: sx - sx0, z: sz - sz0 };   // (PX-612 #5: how far the stall moved out; walkrounds.js moves its browsers with it)
    mergeStatic(st, { recolor: true });   // (PERF-IGPU: ~35 meshes, the four fruit colours in one draw → ~4)
    W.stallGroup = st;
  }

  // static street dressing goes into one group that is merged per material at the end
  const dress = new THREE.Group(); scene.add(dress);
  // P113: the raised houses' terraces (with the dressing: one draw with its stone); W.terraceTop for the other placers
  for (const t of raised) buildTerrace(dress, physics, t);
  W.terraceTop = (x, z) => terraceTop(raised, x, z);
  // lamps around the square, at the original's four corners (the other street lamps: island.js); their globes gold as
  // the original's (CITADEL-85), and the two lights in them warm to match (the same two lights, the same strength)
  const SQUARE_LAMPS = PROPS.lamps.slice(0, 4);
  for (const [i, [x, z]] of SQUARE_LAMPS.entries()) {
    lamp(dress, x, H(x, z), z, false);   // (P40, the user 15.11, with a picture of the original's square: "blue" — CITADEL-85's gold globes back to blue, as every other lamp)
    if (i < 2) { const l = new THREE.PointLight('#ffd9a0', 6, 11, 2); l.position.set(x, H(x, z) + 3.1, z); scene.add(l); W.lights.push(l); }
    physics.add({ type: 'cyl', x, z, r: 0.2, top: H(x, z) + 3, seeThrough: true });
  }
  // benches facing the well
  // (STUCK-282: the east one stood across the two rings of steps round the square, its feet 22 cm into the upper step's
  //  brick; 0.62 m in toward the well now, on the square's paving. The walkers and its bin find it as the nearest seat)
  for (const [x, z] of [[-49, -7.4], STUCK282_OLD ? [-35.8, 2.6] : [-36.22, 2.15]]) {
    const ry = Math.atan2(V.x - x, V.z - z);
    bench(dress, x, H(x, z), z, ry);
    physics.add({ type: 'box', x, z, hw: 0.85, hd: 0.3, rot: ry, top: H(x, z) + 0.5, noStand: true, block: true, seeThrough: true });   // (block: SOLID-NPC, not walked through)
    W.seats.push({ x, z, ry });
  }
  // Twinsen's front garden: picket fence, a bench under the window, laundry, tools, a radio on the sill, pots
  const tw = houseInfo.twinsen;
  // (P113: on a raised house's terrace, its top)
  const gy = (p) => Math.max(H(p[0], p[1]), terraceTop(raised, p[0], p[1]));
  fence(scene, H, at('twinsen', -7.0, -1.8), at('twinsen', -7.0, 5.6), r);
  fence(scene, H, at('twinsen', -7.0, 5.6), at('twinsen', 0.6, 5.6), r);
  // SOLID-NPC: the small things of the garden and the town are solid (they had no collider, Twinsen walked through them):
  // the picket fence (a thin wall per run, its open end the garden's gate), the laundry posts, the tools and the bucket
  // against the wall, the flower pots, the street sign. Static colliders, `block` (never stepped onto: a pot is not a step)
  const solid = (c) => physics.add({ noStand: true, block: true, seeThrough: true, ...c });
  for (const [a, b] of [[at('twinsen', -7.0, -1.8), at('twinsen', -7.0, 5.6)], [at('twinsen', -7.0, 5.6), at('twinsen', 0.6, 5.6)]]) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), y = Math.min(H(a[0], a[1]), H(b[0], b[1]));
    solid({ type: 'box', x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hw: len / 2 + 0.05, hd: 0.08, rot: Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI / 2, top: y + 0.95 });
  }
  for (const [lx, lz] of [[-6.0, 4.6], [-6.0, -1.0]]) { const p = at('twinsen', lx, lz); solid({ type: 'cyl', x: p[0], z: p[1], r: 0.1, top: gy(p) + 2.2 }); }
  { const [a, b] = LAWN_FENCE; latticeFence(scene, H, a, b); const len = Math.hypot(b[0] - a[0], b[1] - a[1]); solid({ type: 'box', x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hw: len / 2 + 0.06, hd: 0.08, rot: Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI / 2, top: Math.min(H(a[0], a[1]), H(b[0], b[1])) + 1.1 }); }   // (CITADEL-ORIG-2)
  { const p = at('twinsen', -5.3, 0.3); solid({ type: 'box', x: p[0], z: p[1], hw: 0.62, hd: 0.2, rot: tw.ry + Math.PI / 2, top: gy(p) + 1.5 }); }
  const bp = at('twinsen', -2.3, CP2 ? 4.42 : 4.3);   // (CITADEL-POLISH-2: 12 cm out, its back clear of the window's flower box)
  bench(dress, bp[0], gy(bp), bp[1], tw.ry);
  physics.add({ type: 'box', x: bp[0], z: bp[1], hw: 0.85, hd: 0.3, rot: tw.ry, top: gy(bp) + 0.5, noStand: true, block: true, seeThrough: true });
  W.seats.push({ x: bp[0], z: bp[1], ry: tw.ry, own: 'twinsen' });   // (Twinsen's own bench by his house: left to the family)
  W.laundry = laundry(scene, H, at('twinsen', -6.0, 4.6), at('twinsen', -6.0, -1.0), r);
  const tl = at('twinsen', -5.3, 0.3);
  tools(dress, tl[0], gy(tl), tl[1], tw.ry + Math.PI / 2);
  const rd = at('twinsen', -0.2, 3.78);
  radio(dress, rd[0], tw.g + 1.2, rd[1], tw.ry);
  for (const [lx, lz, f] of [[1.6, 4.3, '#ff5a7a'], [3.65, 4.3, '#ffd84a'], [-4.2, 4.5, null], [-0.6, 5.0, '#d06aff']]) { const p = at('twinsen', lx, lz), top = potTop(); pot(dress, p[0], gy(p), p[1], f, r); solid({ type: 'cyl', x: p[0], z: p[1], r: 0.24, top: gy(p) + top, p138: top !== 0.7 }); }
  // (TUT-MYSTERY: the near one, in front of the house's water joint, is its own group, kept out of the merge: chapter 1's
  //  magic ball knocks it aside to show the joint, story/hometap.js. Same look, same random draws as before)
  for (const [lx, lz, own] of [[5.3, 2.4, true], [5.4, 1.5, false]]) {
    const p = at('twinsen', lx, lz), b = barrel(own ? scene : dress, p[0], gy(p), p[1], r), c = physics.add({ type: 'cyl', x: p[0], z: p[1], r: 0.4, top: gy(p) + 1, noStand: true, seeThrough: true });
    if (own) { b.userData.keep = true; mergeStatic(b, { recolor: false }); W.homeBarrel = { grp: b, x: p[0], y: gy(p), z: p[1], ry: b.rotation.y, rz: b.rotation.z, c }; }
  }
  { const p = at('twinsen', 5.35, 1.95); W.givers.push({ id: 'home-barrels', x: p[0], z: p[1], r: 1.6, top: 1.1, kinds: ['money', 'life', 'magic'], n: 2 }); }
  // (PLACE-325: it stood 0.18 m off the garden path's middle, 2.3 m north-east of the door; at the path's east edge now,
  //  across from the door, its board turned to the path. ?place325=old: as it was)
  const sg = PLACE325_OLD ? at('twinsen', 4.6, 6.0) : at('twinsen', 2.9, 7.2), sgA = PLACE325_OLD ? tw.ry + 0.3 : tw.ry - Math.PI + 0.1;
  // (SIGNS-613: 3.7 m from the junction's finger post: the name is an arm of that post, citydress.js)
  if (!SIGNS613) sign(dress, sg[0], gy(sg), sg[1], sgA, 'Bug St.');
  if (!SIGNS613) solid({ type: 'cyl', x: sg[0], z: sg[1], r: 0.12, top: gy(sg) + 2.1 });
  if (!SIGNS613) { const a = sgA; signCol((c) => physics.add(c), sg[0] + Math.cos(a) * 0.45 + Math.sin(a) * 0.05, sg[1] - Math.sin(a) * 0.45 + Math.cos(a) * 0.05, 0.56, 0.06, a, gy(sg) + 1.95, { bottom: gy(sg) + 1.5 }); }   // (WORLD-SENSE P229: the board, 1 m out to one side at his head)
  // shop: globe sign and barrels; low stone walls by the water office and the stone house
  const sh = at('shop', 4.1, 3.3);   // (P113: 0.2 m further out than it stood, clear of the shop's terrace)
  globeSign(dress, sh[0], gy(sh), sh[1]);
  physics.add({ type: 'cyl', x: sh[0], z: sh[1], r: 0.15, top: gy(sh) + 3, seeThrough: true });
  // (PLACE-2: the second stood half inside the shop's front wall at its corner: out by the corner, beside the first)
  // (P113: the shop on its terrace: the second barrel would straddle the terrace's edge by the corner; it stands on the
  //  square's platform just before the terrace)
  for (const [lx, lz] of [[-3.0, 3.4], [-3.2, 4.8]]) { const p = at('shop', lx, lz); barrel(dress, p[0], gy(p), p[1], r); physics.add({ type: 'cyl', x: p[0], z: p[1], r: 0.4, top: gy(p) + 1, noStand: true, seeThrough: true }); }
  { const p = at('shop', -3.2, 3.0); W.givers.push({ id: 'shop-barrels', x: p[0], z: p[1], r: 1.6, top: 1.1, kinds: ['money'], n: 3 }); }
  stoneWall(dress, H, physics, at('water', -3.4, 3.0), at('water', -3.4, 6.6));
  stoneWall(dress, H, physics, at('stone', 3.4, 0.6), at('stone', 3.4, 4.2));
  // (CLUTTER-613: the pink house's pot stood in the flower tub of its door (citydress.js), with the heat post a third thing
  //  in one metre; the tavern's stood at the door's jamb, 0.45 m from the door's middle and against the awning's pole.
  //  Both left out, their random draws still taken (moved to the door's other side, the tavern's pushed the heat post
  //  along and stood against it). `?clutter613=old`: as before)
  for (const [id, lx, lz] of [['pink', -2.2, 3.4], ['south', 2.6, 3.3], ['stone', -2.4, 3.2]]) {
    const out = CLUTTER613 && id !== 'stone', p = at(id, lx, lz);
    const top = potTop();
    if (!out) solid({ type: 'cyl', x: p[0], z: p[1], r: 0.2, top: gy(p) + top, p138: top !== 0.7 });
    pot(out ? new THREE.Group() : dress, p[0], gy(p), p[1], ['#ff8a3d', '#d06aff', '#ffffff'][Math.floor(r() * 3)], r); }   // (pots r 0.2: the stone house's stands by its door)
  // AWNING-304 (a tester, 2.12: the striped awnings' "poles" stood back from their front edge and the canopy floated):
  // what stood under them was the house's heat post (heatPosts above: 0.45 m out from the wall, its crystal under the
  // canvas), and the canvas's own arms are two thin dark rods from the wall. Each awning (architecture.js: its front edge
  // 0.87 m out from the wall at awningY − 0.68) now stands on a slim iron pole at each front corner, from the ground (the
  // terrace's top before the shop) up into the valance, each a thin solid. The heat posts stay where they are (the
  // residents' warm stops are set by them). ?awning304=old: no poles.
  // AWNING-317 (the user, 3.12: "add a small element at the end of the pole that feels intentional"): each corner is
  // made as one piece of ironwork (awning frame, architecture.js: the canvas a quarter round of r 0.9 from the wall, its
  // lip at awningY − 0.676, 0.872 m out; the scallops hang from −0.62 to −0.77 at 0.87 m). The pole stands 6 cm in front
  // of the lip (it stood in it, half through the cloth) and ends just over the lip in a collar and a ball finial; under
  // the scallops a ring on it takes a brace that runs back under the canvas to the wall (in place of the canvas's two
  // arms, which ran up out of the cloth: architecture.js noAwningArms). The pole's solid and W.awningPoles as before.
  const awningCorner = (hd, h, lx, y0, iron) => {
    const yA = h.g - 0.05 + (hd.awningY ?? 2.55), zA = hd.d / 2 + 0.02, zp = zA + 0.93, rP = 0.03;
    const W3 = (x, y, z) => { const [wx, wz] = at(hd.id, x, z); return [wx, y, wz]; };
    const [px, , pz] = W3(lx, 0, zp), yK = yA - 0.66, yR = yA - 0.8, top = yK + KNOB_IN * 0.06;
    // (PROPS-138B: ORDER-138's pole, its foot, collar and ball, stretched from the ground to the old ball's top; the brace and
    //  its collar stay the game's, the collar round the piece's thicker rod)
    const ka = geo613(K138.citadel, 'awningPole');
    if (ka) { put(dress, ka, mat613(), px, y0, pz).scale.y = (yK + 0.06 - y0) / 2.08; put(dress, ringGeo(0.045), iron, px, yR, pz); }
    else {
    put(dress, poleGeo317, iron, px, (y0 + top) / 2, pz).scale.y = top - y0;
    put(dress, footGeo317, iron, px, y0 + 0.025, pz);
    put(dress, knobGeo(rP, 0.06), iron, px, yK, pz);   // (a 12 cm ball: it reads from the play camera)
    put(dress, ringGeo(rP), iron, px, yR, pz);
    }
    // the brace: from the ring's back (4 cm behind the pole) up to the wall 0.1 m under the canvas's top, under the cloth
    // all the way (it leaves the canvas below its lip, behind the scallops)
    put(dress, rodGeo(W3(lx, yR + 0.01, zp - 0.04), W3(lx, yA - 0.1, zA + 0.02), 0.02, 6), iron, 0, 0, 0);
    site('citadel', 'awning corner ' + hd.id, [px, yK, pz]);
  };
  const poleGeo317 = new THREE.CylinderGeometry(0.03, 0.035, 1, 8, 1, true), footGeo317 = new THREE.CylinderGeometry(0.065, 0.075, 0.05, 10);
  if (!AWNING304_OLD) {
    const iron = mat('#3a3a3a', 0.5, { metalness: 0.3 }), poleGeo = new THREE.CylinderGeometry(0.03, 0.035, 1, 8), footGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.05, 10);
    W.awningPoles = [];
    for (const hd of HOUSES) {
      if (!hd.awning) continue;
      const h = houseInfo[hd.id], w = hd.awningW ?? 2.6, ax = hd.awningX ?? 0, top = h.g - 0.05 + (hd.awningY ?? 2.55) - 0.62, lz = hd.d / 2 + 0.02 + 0.86;
      for (const s of [-1, 1]) {
        const p = at(hd.id, ax + s * (w / 2 - 0.035), lz), y0 = gy(p), len = top - y0;
        if (len < 0.5) continue;
        if (AWNING317) awningCorner(hd, h, ax + s * (w / 2 - 0.035), y0, iron);
        else {
          put(dress, poleGeo, iron, p[0], y0 + len / 2, p[1]).scale.y = len;
          put(dress, footGeo, iron, p[0], y0 + 0.025, p[1]);
        }
        solid({ type: 'cyl', x: p[0], z: p[1], r: 0.06, top });
        W.awningPoles.push({ house: hd.id, x: p[0], y0, z: p[1], top });
      }
    }
  }
  { const kp = curbs(dress, H, W.gridPaveDist); W.kerbStones = kp; W.buildKerbs = (more = []) => { W.buildKerbs = null; W.kerbs = kerbMesh(dress, [...kp, ...more]); return W.kerbs; }; }   // (LAWN-EDGES: built after the dressing)
  // all of the above is static: one mesh per material (lights stay as they are)
  mergeStatic(dress);

  // Houses stay solid, as in LBA2: when one stands between the camera and Twinsen the next shot rises over it
  // (src/engine/occlude.js, src/engine/camera.js). Each house gives the camera its shape: the walls up to the
  // eaves, the roof as a slab sloping from the ridge to the eaves (overhang included, from under the gutters up),
  // and the chimney stack. (architecture.js buildHouse: ridge along local z, slopes across x.)
  const occ = occOf(W);
  for (const [i, hd] of HOUSES.entries()) {
    const b = built[i], y = W.houses[i].g - 0.05, pitch = hd.pitch ?? 0.62, oh = hd.overhang ?? 0.38;
    const half = hd.w / 2 + oh, ridge = y + hd.h + b.gableH, rot = hd.ry;
    occ.add({ kind: 'box', x: hd.x, z: hd.z, rot, hw: hd.w / 2 + 0.05, hd: hd.d / 2 + 0.05, y0: y - 1, y1: y + hd.h, name: hd.id });
    const B = b.roofOcc;
    if (B) {   // (CITADEL-85: a barrel roof: the slab across its span, from the crown down to the eaves)
      const y1 = y + B.crownY + 0.15, ye = y + B.eaveY;
      occ.add({ kind: 'box', x: hd.x, z: hd.z, rot: B.axis === 'x' ? rot + Math.PI / 2 : rot, hw: B.c, hd: B.len / 2 + 0.1, y0: ye - 0.35, y1, slope: (y1 - ye) / B.c, name: hd.id + ' roof' });
      if (B.chim) {
        const { cx, cz } = B.chim;
        occ.add({ kind: 'box', x: hd.x + Math.cos(rot) * cx + Math.sin(rot) * cz, z: hd.z - Math.sin(rot) * cx + Math.cos(rot) * cz, rot, hw: 0.4, hd: 0.4, y0: y + B.chim.y0, y1: y + B.chim.y1, name: hd.id + ' chimney' });
      }
    } else {   // (C66: roofBack, the roof shorter at its back end only)
      const bk = (hd.roofBack || 0) / 2;
      occ.add({ kind: 'box', x: hd.x + Math.sin(rot) * bk, z: hd.z + Math.cos(rot) * bk, rot, hw: half, hd: hd.d / 2 + oh + 0.1 - bk, y0: ridge - half * pitch - 0.35, y1: ridge + 0.15, slope: pitch, name: hd.id + ' roof' });
    }
    if (hd.chimney !== false && !B) {
      const cx = (hd.chimneyX ?? 0.28) * hd.w, cz = -hd.d * 0.18, ch = 1.4 + b.gableH * 0.5;
      const yb = y + hd.h + b.gableH * (1 - Math.abs(cx) / (hd.w / 2)) - 0.3;
      occ.add({ kind: 'box', x: hd.x + Math.cos(rot) * cx + Math.sin(rot) * cz, z: hd.z - Math.sin(rot) * cx + Math.cos(rot) * cz, rot, hw: 0.4, hd: 0.4, y0: yb, y1: yb + ch + 0.35, name: hd.id + ' chimney' });
    }
    mergeStatic(b.group);   // each house is static: one mesh per material
  }
  // PERF-2: then across the houses, the square's dressing and Pippa's stall, per 64 m cell: one draw per material
  // per cell instead of per house (a turning camera sees most of the town at once), with plain and simply textured
  // materials folded together by their colour (merge.js recolor/retex). All of it is static and none of these
  // materials is changed at runtime; lights and the stall's physics stay where they are.
  {
    const all = new THREE.Group(); all.name = 'townMerged'; scene.add(all); all.updateWorldMatrix(true, false);
    const st = W.stallGroup;
    for (const grp of [...built.map((b) => b.group), dress, st].filter(Boolean)) {
      grp.updateMatrixWorld(true);
      const ms = []; grp.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh) ms.push(o); });
      for (const m of ms) all.attach(m);
    }
    mergeStatic(all, { recolor: true, retex: true, cell: 96 });
  }

  // the Joint Project's heat posts: a teal pipe with brass collars and a crystal cap by every front door and at
  // Pippa's stall, fed from the station's heat line. Dark until the station runs (chapter 1, once the water is
  // back), then they glow and breathe a little warm air: the benefit the town sees before the evacuation plan.
  // (POLISH-14 b: each stands against the front wall beside the door, HEAT_POST_OUT m out from the wall — the door's
  //  spot is 0.75 m out of it, architecture.js — HEAT_POST_SIDES[0] m to the right of the way out, or the next free of
  //  HEAT_POST_SIDES. It stood 1 m out from the door's spot along the line from the house's middle to the door, 1.6–2 m
  //  out from the wall and turned in toward the doorway on most houses (the door off the middle): just where the Follow
  //  camera stands for the first second out of a door, so it filled the frame's lower right on the way out.)
  W.heatPosts = heatPosts(scene, W, [
    ...W.houses.map((hs, i) => [hs, HOUSES[i]]).filter(([, hd]) => hd.heat !== false).map(([hs, hd]) => {
      const nx = Math.sin(hs.ry), nz = Math.cos(hs.ry), y = H(hs.door.x, hs.door.z), o = (HEAT613B[hd.id] ?? HEAT_POST_OUT) - 0.75;
      const at = (s) => [hs.door.x + nx * o - nz * s, hs.door.z + nz * o + nx * s];
      const free = ([x, z]) => !physics.near(x, z).some((c) => c.enabled && c.top > y + 0.2 && physics._inside(c, x, z, HEAT_POST_R));
      // (CITADEL-POLISH-1: a window's flower box hangs 0.31 m out of the wall, 0.7-1.1 m up, and is no solid: the post,
      //  0.45 m out, stood in it at the water office, the neighbours' and the pharmacy. A side whose post would stand
      //  before a boxed window is not free; a post further out than the box (HEAT613B) is not asked. ?citadelpolish1=old)
      const boxes = CP1 && o + 0.75 < 0.7 ? (hs.front || []).filter((e) => e.kind === 'window' && e.box) : [];
      const clear = (s) => { const lx = (hs.doorLx ?? 0) - s; return !boxes.some((e) => lx + HEAT_POST_R + 0.08 > e.x0 && lx - HEAT_POST_R - 0.08 < e.x1); };
      const pos = at(HEAT_POST_SIDES.find((s) => clear(s) && free(at(s))) ?? HEAT_POST_SIDES.find((s) => free(at(s))) ?? HEAT_POST_SIDES[0]);
      if (CP1) hs.heat = pos;
      return pos;
    }),
    [W.stall.x + Math.cos(W.stall.a) * 2.3, W.stall.z - Math.sin(W.stall.a) * 2.3],
  ]);
  // epilogue: bunting strung between the square's lamps (hidden until the town celebrates)
  W.bunting = bunting(scene, W, SQUARE_LAMPS);
  // laundry flutters in the wind
  W.updaters.push((dt, t) => { W.laundry.forEach((c, i) => { c.rotation.x = Math.sin(t * 2.1 + i) * 0.12 * (0.4 + W.storm); }); });
  return { houseInfo, at };
}
