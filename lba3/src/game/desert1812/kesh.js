// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): Kesh and Port Ludo, the town on its block.
// desert.js's local frame (metres). D2 (local/desert-1812-kesh) edits this file; what reads it follows:
//   desert.js         the plaza (VILLAGE), the market stall, the five houses and their doors (R.houseDoors,
//                     R.shutDoors 'kesh-house0…4'), Baldino's house, the quay street's paving, the keeps, the people's
//                     marks (R.npcSpots: tarra, kid, trader, hesk), R.plaza, R.cafe, R.kesh.wash
//   keshlife.js       the cool room (its door, tower, stair, the dune), Lumi's loom and its sail, the sand screens, the
//                     yacht's board
//   desert73.js       Port Ludo's square, the bowls pitch and its players (npcs179.js anatole, carlo), Gleb's spot
//   desertpolish1.js  the harbour square, the fountain, the café, the bazaar, the arch
//   desertpolish4.js  the quay street, the arch's kerb, the fitter's hatch (by the fountain), the washing line
//   storylife.js      the town's people (pl_cafe, pl_trader, pl_fitter at the café, the bazaar, the hatch and the
//                     fountain; pl_wash at the line and Old Hanna's door)
// Plain data: no imports but harbour.js (itself plain data: D5), desertleft2112.js (plain flags) and finish2112.js (no imports).
//
// DESERT-1812 D2 (docs/lba-maturity/DESERT-1812-D2.md): the town on the original's block. Each house on its original door
// and footprint (the study's doors.csv, objects.csv: S39 the keyhole house, building 27 Lumi's, S36 the granite house
// Tarra's, S35 the flat house Hanna's, S38 the domed house Baldino's), the fountain and Port Ludo's square on the
// original's plaza at 1.85 m, the café on the beach before S39, the bowls on the original's sand court, the cool room
// on free beach, Safi's family by the oasis. ?desert1812=old: every value as before (the `: ` side of each switch)
import { D5 } from './harbour.js';   // (DESERT-1812 D5: the wooden pier is gone, its head's lantern post with it; harbour.js imports nothing)
import { LAMP } from '../desertbits2112.js';   // (DESERTBITS-2112: the lamp north of the harbour's apron; plain data, no imports)
import { DL2112 } from '../desertleft2112.js';   // (DESERTLEFT-2112: the arch's kerb; plain data, no imports)
import { KB2412 } from '../keshbeach2412.js';   // (KESHBEACH-2412: no street, kerb, flight, arch nor lamp on the beach; no imports)
import { FINISH2112, QUAY2112 } from '../finish2112.js';   // (FINISH-2112: the quay street's paving ends at the flight's foot; no imports)
import { PLACES } from '../places2512.js';   // (PLACES-2512; ?places2512=old)
export const KESH_D2 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desert1812') !== 'old'; } catch { return true; } })();
const D2 = KESH_D2;

// the plaza (its paved core within r − 3) and its keep. (D2: VILLAGE stays as it was for the scatter's draws and the
// ground grid's flood seed, desert.js, so nothing else on the island moves; the round plaza, its keep and its paving go:
// the town stands on the original's ground, KESH_PLAZA is the new plaza by the fountain, R.plaza)
export const VILLAGE = { x: -50, z: 2, r: 19 };
export const KESH_KEEP = D2 ? null : [VILLAGE.x, VILLAGE.z, 22];
export const KESH_PLAZA = D2 ? { x: -49.6, z: -24.4 } : { x: VILLAGE.x, z: VILLAGE.z };
// (D2) the original's town block (paving 1.7–1.9 m, the lane 2.8, Baldino's terrace 3.9, the beach 0.3): no rocks,
// shrubs or cacti on it (desert.js placeClear); the paving's grey (desert.js keshPave), the lane's and terrace's earth
export const KESH_BLOCK = { x0: -68.5, x1: -36.0, z0: -47.5, z1: 5.0 };
export const KESH_PAVED = [{ x0: -64.5, x1: -39.0, z0: -46.0, z1: -15.0 }];
export const KESH_EARTH = [{ x0: -62.5, x1: -51.0, z0: -15.0, z1: 2.5 }, { x0: -51.0, x1: -40.0, z0: -9.0, z1: 5.0 }];
export const KESH_COURT = { x0: -62.5, x1: -56.4, z0: -42.8, z1: -29.7 };   // (the original's sand court: sand, not paving)
// the market stall (BALDINO-HOUSE: 5 m east of (−48, −2); Brosk stands behind it, 1.4 m north of its middle)
export const STALL = { x: -43.1, z: -1.0 };
// (KESH-ORIG, MAP-ORIG: LBA2's Kesh is grey stone: `tint` is each house's own shade; the awnings and shutters keep their
//  colours). The door of each is 0.6 m right of its front's middle (desert.js houseDoors)
// (D2: y the floor's level (the house 0.3 m into it, as before), du the door's place along the front if not 0.6, win the
//  windows' places along it ([u] or [u, y]); s36: the body is the kit's granite house, desert1812/oasisd1.js)
// (noRoof: S39 and building 27 stand back to back, their roofs 0.2 m apart and out of reach from the ground; their
//  bodies are not stood on, so no one is set on a parapet's height over the drawn roof: feet-on-surface)
const HOUSES_D2 = [
  { x: -62.75, z: -6.45, w: 6.4, d: 1.7, h: 4.9, ry: -Math.PI / 2, y: 0.3, du: -1.2, noRoof: true, win: [[-2.6, 3.9], [-1.2, 3.9], [1.6, 3.9]], tint: '#dcd8d0', awning: '#c84a3a' },   // S39, the keyhole house's front on the beach
  { x: -59.67, z: -6.2, w: 6.4, d: 4.4, h: 2.6, ry: Math.PI / 2, y: 2.8, noRoof: true, tint: '#e4e0d8' },   // building 27 behind it, on the lane; its door on the lane
  { x: -45.42, z: -15.99, w: 8.11, d: 4.86, h: 3.5, ry: Math.PI, s36: true, tarra: true },   // S36, the granite house (the kit's)
  { x: -49.2, z: 43.8, w: 5.0, d: 4.6, h: 3.0, ry: -Math.PI / 2 + 0.3, tint: '#e8e4dc' },   // by the oasis, on its east bank
  { x: -58.2, z: -17.62, w: 5.6, d: 5.9, h: 3.0, ry: Math.PI, y: 1.85, du: -0.13, win: [-1.7, 1.7], tint: '#d6d2c9', awning: '#e8b84a' },   // S35, the flat house
];
export const HOUSES = D2 ? HOUSES_D2 : [
  { x: -60, z: -8, w: 6.4, d: 5.2, h: 3.4, ry: 0.15, stair: 1, tint: '#dcd8d0', awning: '#c84a3a' },
  { x: -64, z: 10, w: 5.4, d: 5.0, h: 3.0, ry: Math.PI / 2 + 0.1, tint: '#e4e0d8' },
  { x: -50, z: 16, w: 7.2, d: 5.4, h: 3.8, ry: Math.PI, stair: -1, tint: '#d2cec6', awning: '#2f7a9a', tarra: true },
  { x: -36, z: 15, w: 5.0, d: 4.6, h: 3.0, ry: Math.PI - 0.2, tint: '#e8e4dc' },
  { x: -54, z: -18, w: 5.6, d: 4.8, h: 3.2, ry: 0.5, tint: '#d6d2c9', awning: '#e8b84a' },
];
// (D2: the houses as they stood, for an old save made in one: desert.js R.saneSpot)
export const HOUSES_OLD = [[-60, -8, 6.4, 5.2, 0.15], [-64, 10, 5.4, 5.0, Math.PI / 2 + 0.1], [-50, 16, 7.2, 5.4, Math.PI], [-36, 15, 5.0, 4.6, Math.PI - 0.2], [-54, -18, 5.6, 4.8, 0.5]];
// S38, Baldino's tall house (desert73.js; built in desert.js)
// (D2: S38, the domed house, on the 3.9 m terrace, its door east to S38's; the gold dome is this house's now)
export const BALDINO = D2 ? { x: -47.81, z: -4.02, w: 6.2, h: 5.8, ry: Math.PI / 2, dome: true } : { x: -50.8, z: -5.55, w: 6.2, h: 6.3, ry: 0.03 };
// Port Ludo's square between S39 (our kesh0) and S35 (our kesh4); the bowls pitch on it along x, its two players at its
// ends; Gleb watching from the square's north-east corner, by kesh0
// (D2: the bowls on the original's sand court, x −62.5…−56.4, z −42.8…−29.7, west of the fountain)
export const PORT_LUDO = D2 ? { x: -59.5, z: -36.2 } : { x: -56.5, z: -12.8 };
export const PITCH73 = { jack: { x: PORT_LUDO.x, z: PORT_LUDO.z + 0.2 },
  people: { anatole: { x: PORT_LUDO.x - 2.9, z: PORT_LUDO.z + 0.4, a: Math.PI / 2 - 0.1 }, carlo: { x: PORT_LUDO.x + 2.9, z: PORT_LUDO.z, a: -Math.PI / 2 - 0.1 } } };
export const GLEB73 = { x: PORT_LUDO.x + 1.5, z: PORT_LUDO.z + 2.9, a: -2.62 };
// Kesh twelve years on (keshlife.js): the cool room and its keep, Lumi at her loom, the sail's three posts [x, z, h],
// the sand screens, the yacht line's board at the village stop and its keep
// (D2: the cool room on free beach west of the café, its keep at the beach's level, small: the lane's bank stays the
//  original's; Lumi's loom on the lane before her house's door, in the sail's shade)
export const COOL = D2 ? { x: -73.5, z: -9.5, w: 6.0, d: 4.6, h: 3.0 } : { x: -70, z: -6, w: 6.0, d: 4.6, h: 3.0 };
export const COOL_KEEP = [COOL.x, COOL.z, D2 ? 5 : 9];
export const COOL_Y = D2 ? 0.35 : null;   // (desert.js KEEP: null, BASE as before)
export const LUMI = D2 ? { x: -56.6, z: -3.6, a: Math.PI / 2 } : { x: -58.6, z: -0.6, a: 1.2 };
export const SAIL = D2 ? [[-57.2, -5.5, 2.9], [-54.7, -4.6, 2.6], [-57.2, -1.0, 2.7]] : [[-60.6, -2.6, 2.9], [-56.2, -2.0, 2.6], [-57.7, 1.2, 2.7]];
export const SCREENS = [[[-73.5, -12.5], [-65.5, -21.5]], [[-71.5, 9.0], [-71.5, 20.0]]];
export const BOARD = { x: -21.6, z: 15.2 };
export const BOARD_KEEP = [BOARD.x, BOARD.z, 5];
// Port Ludo's harbour square at the top of the quay street (desertpolish1.js), the fountain, the café (its counter
// along z1, open to the square), the bazaar's two stalls, the old arch over the street
// (D2: the square round the fountain on the original's plaza (25) at 1.85 m; the café's house on the beach before S39's
//  front, its terrace on the original's café tables (29) at the beach's 0.3 m (y); the bazaar on the plaza, facing the
//  fountain; the arch over the way up from the beach into the lane)
export const SQUARE = D2 ? { x0: -54.5, x1: -43.5, z0: -33.0, z1: -23.0, y: 1.85 } : { x0: -82.8, x1: -75.4, z0: -6.6, z1: 1.0, y: 5.0 };
export const FOUNTAIN = D2 ? { x: -49.05, z: -28.47, r: 1.3 } : { x: -78.6, z: -1.3, r: 1.3 };
// (KESHBEACH-2412: 1.2 m further west: it stood 0.2 m from the bar's front, over half of it; now a way between them)
export const CAFE = D2 ? { x0: KB2412 ? -68.7 : -67.5, x1: KB2412 ? -65.0 : -63.8, z0: -6.2, z1: -3.4, y: 0.3 } : { x0: -82.6, x1: -78.9, z0: -6.4, z1: -3.6 };
// (BAZAAR-2412, the owner on v251: too small for its elephant: one stall of 4.6 by 3.3 m, bazaar2412.js; ?bazaar2412=old)
export const BAZAAR24 = D2 && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('bazaar2412') !== 'old'; } catch { return true; } })();
export const BAZAAR = BAZAAR24 ? { x0: -53.4, x1: -48.8, z0: -36.1, z1: -32.8, alone: true } : D2 ? { x0: -52.6, x1: -49.6, z0: -35.2, z1: -32.8, alone: true } : { x0: -78.5, x1: -75.5, z0: -6.4, z1: -4.0 };
export const ARCH = D2 ? { x: -60.5, z0: -1.6, z1: 3.4 } : { x: -74.5, z0: 0.0, z1: 7.2 };
// the quay street from the pier to the plaza (desert.js keshPave, desertpolish4.js), the kerb under the arch, the
// fitter's hatch by the fountain (it moves with it), the washing line by Old Hanna's lodging (HOUSES[4])
// (D2: the quay street from the pier down onto the beach to the foot of the way up; the washing line west of the flat
//  house, x −63)
export const STREET = D2 ? { ax: -94, az: 4, bx: -64, bz: 0.8 } : { ax: -94, az: 4, bx: -58, bz: 3 };
// (DESERTLEFT-2112: D2's kerb on the street's paving's end, 2.5 m short of the arch: desert.js keshPave cuts the paving at
//  STREET.bx + 1, LBA2's own line between the beach and the town's grey paving; the kerb's 0.3 m inside it, across the
//  paving's width there (its weight 0.5 at 2.3 m from the street's end). ?desertleft2112=old(-kerb): under the arch)
// (FINISH-2112: the paving now ends level at the quay flight's foot, x -66.4, and the flight climbs to the arch: the kerb
//  on that end, its east edge on it, across the paving's width there (the street's line at z 1.07 there, not 0.8).
//  ?finish2112=old: DESERTLEFT's place)
const kerbF = (x) => { const zc = STREET.az + (x - STREET.ax) * (STREET.bz - STREET.az) / (STREET.bx - STREET.ax); return { x, z0: zc - 2.05, z1: zc + 2.05 }; };   // (FINISH-2112: centred on the street's line where it lies)
export const KERB = D2 ? (DL2112.kerb ? FINISH2112 ? kerbF(QUAY2112.x0 - 0.15) : { x: STREET.bx + 0.85, z0: STREET.bz - 2.05, z1: STREET.bz + 2.05 } : { x: ARCH.x, z0: ARCH.z0 + 0.4, z1: ARCH.z1 - 0.4 }) : { x: -74.5, z0: 0.4, z1: 6.8 };
// (D2, the integration's feedback-guard, chapter 5: the open hatch's solid 0.2 m from the fountain's rim, a pocket he
//  wedged in at (-50.0, -27.1): on the new square 1.3 m clear of the rim, a walk between them)
export const HATCH = D2 ? { x: FOUNTAIN.x - 2.9, z: FOUNTAIN.z + 2.2 } : { x: FOUNTAIN.x - 2.1, z: FOUNTAIN.z + 1.4 };
// (PLACES-2512: the line ran down the middle of the quay behind the house: by the quay's wall, the way beside the house free)
export const WASH = D2 ? { ax: PLACES ? -64.0 : -63.0, az: -20.6, bx: PLACES ? -64.0 : -63.0, bz: -16.4 } : { ax: -60.4, az: -20.6, bx: -60.4, bz: -16.4 };

// ------------------------------------------------------------------ the people's marks (desert.js R.npcSpots) {x, z, a}
// Tarra before her house (HOUSES[2]), the boy out of Baldino's, Brosk behind the stall's counter; Hesk by the yacht
// (D2: Tarra on the plaza a step west of S36's door, facing the plaza; the boy south of Baldino's house on the terrace,
//  by his pebble game)
// (DESERTHOUSES-2212, the cloud: Brosk 0.9 m east of the counter's middle, still behind it and facing his customers: at the
//  middle he stood 0.6 m from where Baldino's window is read (desertpolish4.js 'baldwin'), and from most places there
//  looking at the window gave his Talk. His wares stop with him (castrounds.js). ?deserthouses2212=old: the middle)
export const BROSK22 = D2 && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('deserthouses2212') !== 'old'; } catch { return true; } })();
export const KESH_SPOTS = {
  hesk: { x: -25.5, z: 13.2, a: Math.PI * 0.9 },
  tarra: D2 ? { x: -44.6, z: -21.3, a: Math.PI - 0.4 } : { x: HOUSES[2].x + 1, z: HOUSES[2].z - 4.5, a: 0 },
  kid: D2 ? { x: -47.0, z: 2.6, a: Math.PI - 0.5 } : { x: BALDINO.x + 6.8, z: BALDINO.z + 1.55, a: 0.6 },
  trader: { x: STALL.x + (BROSK22 ? 0.9 : 0), z: STALL.z - 1.4, a: 0 },
};
// (COUNTERWEST-2312: his counter, for main.js overCounter: he answers across it along its whole length (hw either side of its
//  middle) while he is behind it, at his mark or at his wares (back m at most). ?counterwest=old: only within reach of himself)
export const COUNTERWEST = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('counterwest') !== 'old'; } catch { return true; } })();
export const BROSK_COUNTER = { id: 'dtrader', x: STALL.x, z: STALL.z, hw: 1.45, back: 1.95 };
// the children's pebble stone (storylife.js KESH_LIFE): 1.6 m west of the boy's mark and 2.85 m north, where his round
// kneels at it (castrounds.js dkid)
export const PEBBLES = D2 ? { x: KESH_SPOTS.kid.x - 1.6, z: KESH_SPOTS.kid.z - 2.85 } : { x: -45.6, z: -6.85 };
// ------------------------------------------------------------------ anchors for the rounds (storylife.js; R.cafe, R.kesh.wash)
export const CAFE_AT = { x: (CAFE.x0 + CAFE.x1) / 2, z: (CAFE.z0 + CAFE.z1) / 2 };
export const BAZAAR_AT = { x: (BAZAAR.x0 + BAZAAR.x1) / 2, z: (BAZAAR.z0 + BAZAAR.z1) / 2 };
export const WASH_AT = { x: WASH.ax, z: (WASH.az + WASH.bz) / 2 };
// (Old Hanna's lodging: the washerwoman's step by its door, storylife.js: anchor + (4.2, 3.4). D2: the anchor so that the
//  step stands at the flat house's front, 2.5 m east of S35's door, out of its way)
export const HANNA = D2 ? { x: -59.8, z: -24.6 } : HOUSES[4];

// ------------------------------------------------------------------ D2: the town's lamps, its lattice, the wire (keshd2.js)
// The kit's pieces (assets/poly/desert1812kit.json) on the original's spots (the study's objects.csv, DESERT-1812-KIT.md
// "D2"): [x, z, ry, y] (y the original's bottom; keshd2.js sets a piece down to the ground under it where that is lower).
// The door lanterns by the doors on the plaza (S35, S36) and on the beach by the quay street (S39), 2.1 m up; the lantern
// posts at the plaza's four corners, the oasis's edge, the pier's head and where the paths leave the town (the arch up
// from the beach, the School's path north, the pass south to the oasis): each off the paths, the doors and the stairs.
// ?desert1812=old: none
// (SPARE-2412, the owner on v251: the wire and the skull signs needless, two posts too many by the double lamp; fix2412.js)
const SPARE = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('spare2412') !== 'old'; } catch { return true; } })();
export const KESH_LIGHTS = D2 ? {
  street: [[-49.81, -21.02, -0.09, 1.85], [-42.99, -41.26, Math.PI - 0.09, 1.85], ...(LAMP ? [[-67.03, -90.63, Math.PI - 0.09, 1.3]] : [])],                       // streetLampDouble (32)
  doors: [{ house: 4, u: -2.37 }, { house: 0, u: -1.6 }, { s36: true }],   // doorLantern: u along the front from the door (clear of the awnings and windows)
  posts: [[-63.2, -23.2], [-63.0, -44.0], [-39.6, -22.8], ...(SPARE ? [] : [[-40.2, -44.2]]),                                 // lanternPost: the plaza's corners
    [-65.4, 47.6], ...(D5 ? [] : [[-89.0, 7.4]]), ...(KB2412 ? [] : [[-63.6, 2.9]]), ...(SPARE ? [] : [[-43.4, -46.9]]), [-43.4, 5.6]],               // the oasis's edge, the pier's head (D5: no pier, no post), the paths out
  panels: [[-50.84, -0.63, Math.PI / 2, 3.84], [-51.03, 1.57, Math.PI / 2, 3.84], [-51.22, 3.74, Math.PI / 2, 3.84], [-51.42, 5.94, Math.PI / 2, 3.84],   // latticePanel (31): the terrace's west edge
    [-32.24, -43.56, Math.PI / 2, 1.85], [-33.38, -44.93, 0, 1.85], [-35.5, -45.12, 0, 1.85], [-37.7, -45.31, 0, 1.85], [-39.82, -45.5, 0, 1.85],     // the north edge
    [-42.02, -45.69, 0, 1.85], [-48.32, -46.24, 0, 1.85], [-50.52, -46.43, 0, 1.85]],
  pillars: [[-32.12, -44.82, 0, 1.85]],                                                                     // latticePillar (44)
  racks: [[-52.14, -30.03, -1.66, 1.85], [-41.39, -49.72, 3.05, 0.35]],                                     // dryingRack (36)
  wire: SPARE ? [] : [[-40.69, 20.81, Math.PI / 2, 2.27], [-45.07, 31.6, Math.PI / 2, 2.06], [-23.82, 34.32, 0, 1.71]],    // wireRun (16/17): the coil, its posts along z or x
  signs: SPARE ? [] : [[-44.62, 26.48, -1.66, 2.84], [-18.77, 25.63, 1.48, 4.3]],                                        // warnSign (15), facing as the original's
} : null;
