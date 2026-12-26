// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): the cemetery crater and the School of Magic, the
// crew's bunkhouse, the dormitory, Tali's court. desert.js's local frame (metres). D4 (local/desert-1812-school) edits
// this file; what reads it follows. Plain data (it reads only the harbour's plaza, for the School's yard today).
//   desertold.js        the School's mask, its door and doorway, the great hall (the dormitory, its door 'hall', the
//                       study crystal), the bunkhouse tower (its door 's28', the crew's board), Tali's court's yard
//   desert.js           the School valley's floor rule (VALLEY); R.schoolYard, R.dorm
//   desertpolish1.js    the cemetery, its steps, the flagged path to the School; desertpolish4.js the second graves,
//                       the dune's apron north of the cemetery
//   storylife.js        the School group's round (SCHOOL_YARD: the basin, the herb bed, the master, the three pupils)
//                       and Oni's at the dormitory's door (DORM)
import { SIGN_AT } from '../desertfix2312.js';
import { PLAZA } from './harbour.js';
import { COFFINS } from '../desertbits2112.js';   // (DESERTBITS-2112: the School's two coffins where the tubs were; plain data, no imports)
import { BUNK_SLOT as BUNK_D3 } from './extras.js';   // (DESERT-1812 D4: D3's BUNK_SLOT, read there; extras.js imports nothing; D5a: D3 is merged, the real constant)

// DESERT-1812 D4 (docs/lba-maturity/DESERT-1812-D4.md; the owner, 18.12: the School is entered through the great mask,
// the crater holds only the original's graves, statues, gates, trees, tubs and lantern): the crew's bunkhouse leaves the
// crater for the research post's new site, the dormitory leaves the harbour's boat spot for free ground beside Tali's
// court, the School group stands at the mask's stone tubs, the kit's crater pieces stand on the original's spots.
// `?desert1812=old`: the island before it exactly (the same switch as desert1812plan.js D1812, read here: no imports).
export const D4 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desert1812') !== 'old'; } catch { return true; } })();
// CRATER-1912 (docs/lba-maturity/CRATER-1912.md; the owner, 20.12: deal with all the differences from the original's
// crater): the crater's ground at the original's full resolution, its walls and rim rock all round, the original's
// cobbled flight, forecourt and mask lane, the dark ledge path along its west wall, the cemetery an open sandy floor with
// the original's four stones (no walls, rows, hats, steps or flagged path). On over D4; `?crater1912=old`: D4 as it was
export const C19 = D4 && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('crater1912') !== 'old'; } catch { return true; } })();

// the School's mask at S28 (body 43), facing south down the valley; where he stands to go in (LBA2's own door zone for
// scene 28); the doorway's box where the sand is cut back to the sill
export const SCHOOL_SITE = { x: 4.1, z: 2.9, ry: Math.PI, w: 6.69, d: 3.34, h: 8.64 };
export const SCHOOL_DOOR = { x: 4.1, z: -0.2 };
export const SCHOOL_DOORWAY = { x0: 2.8, x1: 5.4, z0: -0.6, z1: 1.6 };
// the School valley's floor rule (desert.js groundGrid: no neighbour lower by more than k a metre, easing over soft m)
export const VALLEY = { x0: -8.0, x1: 2.0, z0: -12.2, z1: -3.6, k: 1.05, soft: 1.5 };
// the great hall, the pupils' dormitory (body 48; its top 6.69 m over the pool's floor), in the harbour's sunken pool
// (D4: on the original's free ground west of Tali's court, turned a quarter (ry: its door, on the long face, opens west
//  onto the lane by the yacht's stop), clear of the court's yard (x −10.6), the yacht stop's flat (r 5 round (−21.6,
//  15.2)) and the original's skull sign at (−18.8, 25.6); plinth: its foot on the ground, not down into a pool)
export const HALL_OLD = { x: -67.8, z: -61.7, w: 10.19, d: 7.02, top: 6.69 };
export const HALL = D4 ? { x: -14.2, z: 21.2, w: 10.19, d: 7.02, top: 6.69, ry: Math.PI / 2, ground: true } : HALL_OLD;
// the hall's frame: (lx along its long face, lz out of the door's face is −lz) → desert-local [x, z]
export const hallAt = (lx, lz) => { const r = HALL.ry || 0, c = Math.cos(r), s = Math.sin(r); return [HALL.x + c * lx + s * lz, HALL.z - s * lx + c * lz]; };
// the crew's bunkhouse, a grey tower on the valley's east side (its door to the west: 's28', ihomes.js)
// (D4: out of the crater, into the north-east corner of the research post's new site, the slot D3 keeps for it
//  (desert1812/extras.js BUNK_SLOT, x 85.8–88.2, z −16…−8.8), its door on the west face into the post's yard)
//  (read from D3's extras.js BUNK_SLOT, null under ?desert1812=old, where D4 is off too)
const BUNK_SLOT = BUNK_D3 || { x: 4.7, z: -16.0 };
export const BUNKHOUSE = D4 ? { x: BUNK_SLOT.x, z: BUNK_SLOT.z, w: 2.47, d: 7.19, h: 8.36 } : { x: 4.7, z: -16.0, w: 2.47, d: 7.19, h: 8.36 };
// Tali's court (offwall.js) on the School's back terrace: the old court moved by (dx, dz), its yard held level at g
export const COURT = { dx: 70.6, dz: 98.4, g: 4.6 };
export const COURT_YARD = { x0: -10.6, x1: 0.6, z0: 13.2, z1: 30.6 };
// the old cemetery on the valley's floor, its worn steps down from the plateau (desertpolish1.js adds their top), the
// flagged path on to the School's face; the second graves east of the School's door; the dune's apron north of the wall
export const CEMETERY = { x0: -9.4, x1: -3.0, z0: -19.9, z1: -12.9, y: 0.45 };
export const STEPS_AT = { x0: -15.4, x1: -9.4, z: -16.4, w: 1.9, n: 11 };
export const CEMETERY_PATH = D4 ? [[-3.0, -15.2], [-2.66, -12.6], [-2.66, -9.6], [0.8, -7.6], [2.4, -5.0], [3.6, -3.4]]   // (D4: through the inner gate's way, x −2.66; to the stone tubs' gap)
  : [[-3.0, -15.2], [-2.0, -11.0], [0.8, -8.0], [2.4, -5.0], [3.6, -2.6]];
export const GRAVES2 = { x: 17.2, z: -13.0 };
export const CEMETERY_DUNE = { x0: -10.0, x1: -2.4, z1: -12.3, y: 0.45 };

// ------------------------------------------------------------------ D4: the crater's pieces from the kit
// (assets/poly/desert1812kit.json; docs/lba-maturity/DESERT-1812-KIT.md "D4"): [piece, x, z, ry], each at the original's
// spot (the study's objects.csv in our frame), on our ground there (the crater's ground is the original's: VALLEY.cut).
// The statues by the mask face the valley (east), the two at the north stair face out of the crater (−z); the gates'
// lines run along x, their pillars on the original's rubble pillars. The tubs: the original's block before the door is
// about 1.6 m across and longer than that toward the valley (the study's 41-school-mask-close.png), so they stand turned a
// quarter, a narrow end to the valley, the door's lane 2.1 m wide between them. The east one's spot (6.59) is inside the
// valley's east bank, as in the original (hidden there by the rock wall): 0.8 m west, its far end into the bank
export const CRATER_KIT = D4 ? [
  ['hornedStatue', -3.97, -6.46, Math.PI / 2], ['hornedStatue', -4.25, -2.23, Math.PI / 2],
  ['hornedStatue', -0.83, -33.94, Math.PI], ['hornedStatue', 4.71, -33.45, Math.PI],
  ['cryptGate', -2.66, -11.06, 0], ['cryptGate', 1.54, -29.60, 0],
  ['lanternPost', -1.29, -16.99, 0],
  // (the first: the original's (−3.85, −19.81) is on our cemetery's south wall (z −19.9): 0.75 m south, over the wall;
  //  CRATER-1912: no wall, on its spot)
  ['deadRedTree', -3.85, C19 ? -19.81 : -20.56, Math.PI], ['deadRedTree', 4.79, -17.95, -Math.PI / 2], ['deadRedTree', 15.44, -10.28, Math.PI / 2], ['deadRedTree', 16.66, -13.61, Math.PI],
  // (DESERTBITS-2112: the original's two stone coffins, the heads to the door; the east one on its own spot now, the
  //  bank there cut to the original's by CRATER-1912, its outer side against the rock's foot. ?desertbits2112=old-coffins)
  ...(COFFINS ? [['stoneCoffin', C19 ? 6.59 : 5.8, -1.44, Math.PI / 2], ['stoneCoffin', 1.78, -1.86, Math.PI / 2]] : [['stoneTub', 5.8, -1.44, Math.PI / 2], ['stoneTub', 1.78, -1.86, Math.PI / 2]]),
  ['warnSign', -17.63, -36.47, 0],
] : [];
// the original's spots the pieces stand for (objects.csv), for the tests: [piece, x, z]
export const CRATER_ORIG = [['hornedStatue', -3.97, -6.46], ['hornedStatue', -4.25, -2.23], ['hornedStatue', -0.83, -33.94], ['hornedStatue', 4.71, -33.45],
  ['cryptGate', -2.66, -11.06], ['cryptGate', 1.54, -29.60], ['lanternPost', -1.29, -16.99],
  ['deadRedTree', -3.85, -19.81], ['deadRedTree', 4.79, -17.95], ['deadRedTree', 15.44, -10.28], ['deadRedTree', 16.66, -13.61],
  [COFFINS ? 'stoneCoffin' : 'stoneTub', 6.59, -1.44], [COFFINS ? 'stoneCoffin' : 'stoneTub', 1.78, -1.86], ['warnSign', -17.63, -36.47]];
// the one SCHOOL OF MAGIC board, at the mask: on the floor west of the tubs, its painted face east to the yard; the
// board at the steps' top and the one south of the cemetery are cut
export const SCHOOL_SIGN = (D4 && SIGN_AT) || { x: -1.2, z: -2.6, ry: Math.PI / 2 };   // (DESERTFIX-2312: its right third was inside the bank)
// D4: the crater's floor held at the original's ground: VALLEY's walkable-slope rule (desert.js groundGrid) lowers a
// point at most `cut` m under the original's (it lowered the valley's hummocks by up to 1.7 m); the harbour's ground where
// the dormitory wall and its rock slab stood (desertold.js MASK_SITE: x −72.7…−65.0, z −77.4…−68.0) paved, level with
// the forecourt, for D5's quay
export const CRATER_CUT = D4 ? 0.5 : Infinity;
export const WALL_GROUND = D4 ? { x0: -72.9, x1: -67.3, z0: -77.6, z1: -67.8 } : null;

// ------------------------------------------------------------------ anchors for the rounds (storylife.js)
// the School group's yard: today the harbour plaza's middle (the master's watch, the pupils' spells, the water basin
// and the herb bed are offsets from it; D4 sets it at the mask's stone tubs and they follow)
// (D4: between the two tubs, on the door's axis; the group's own stops are SCHOOL_ROUND's, from it: the tubs replace the
//  basin, no herb bed; SCHOOL_SHORE the walkable box the planner takes as dry land, the crater's floor at 0.3 m)
export const SCHOOL_YARD = D4 ? { x: 4.1, z: -1.6 } : { x: (PLAZA.x0 + PLAZA.x1) / 2, z: (PLAZA.z0 + PLAZA.z1) / 2 };
// [id, dx, dz, tx, tz, act, dur, opts] from SCHOOL_YARD (storylife.js LA): where each stands and what it looks at
export const SCHOOL_ROUND = D4 && COFFINS ? {
  // (DESERTBITS-2112: coffins now, no water: the acts that drew, poured and dipped are looks at the carved lids, each at
  //  the foot or the lane side of one (one pupil only at the west one's foot: a second went round behind it, onto the
  //  strip by the rock that the planner has no way out of); the spells, the watch and the looks at the door and the statue as they were)
  sc_master: [['m_watch', 0.5, -3.4, -1.7, -3.4, 'stand', [16, 24], { gest: ['nod'] }],
    ['m_lid', 0.3, -2.3, 2.3, -1.2, 'stand', [6, 9], { gest: ['sigh'] }],
    ['m_look', -0.3, -0.8, 0.0, 2.2, 'stand', [8, 12], { gest: ['nod'] }]],
  sc_pupa: [['a_spell', -0.6, -4.8, -0.7, -3.6, 'stand', [18, 26], { pair: 'spell', mate: 'sc_pupb' }],
    ['a_lid', -1.1, -2.4, -2.2, -0.6, 'stand', [5, 7], { gest: ['nod'] }],
    ['a_east', 1.5, -2.2, 2.4, -0.6, 'stand', [8, 12], { gest: ['nod'] }]],
  sc_pupb: [['b_spell', -0.7, -3.6, -0.6, -4.8, 'stand', [18, 26], { pair: 'spell', mate: 'sc_pupa' }],
    ['b_lid', -2.9, -2.6, -2.5, -0.6, 'stand', [9, 13], { gest: ['shrug'] }],
    ['b_look', -1.5, -3.7, 0.0, 2.2, 'stand', [5, 8], { gest: ['shrug'] }]],
  sc_pupc: [['c_lid', 0.8, -0.8, 2.5, -0.5, 'stand', [4, 6], { gest: ['nod'] }],
    ['c_pillar', -2.85, -4.0, -8.35, -0.63, 'stand', [5, 8], { gest: ['shrug'] }]],
} : D4 ? {
  // (the master in the door's lane and south of the tubs, watching the pupils, looking at the water, at the door)
  sc_master: [['m_watch', 0.5, -3.4, -1.7, -3.4, 'stand', [16, 24], { gest: ['nod'] }],
    ['m_water', 0.1, -2.3, 1.7, -1.0, 'stand', [6, 9], { gest: ['sigh'] }],
    ['m_look', -0.3, -0.8, 0.0, 2.2, 'stand', [8, 12], { gest: ['nod'] }]],   // (a look up at the chin door)
  // (two pupils' spells south of the tubs, east of the flagged path to the door, face to face along it (residents.mjs:
  //  a_spell stood on its slab at (2.25, -5.43)); water drawn from the west tub, poured at the east one)
  sc_pupa: [['a_spell', -0.6, -4.8, -0.7, -3.6, 'stand', [18, 26], { pair: 'spell', mate: 'sc_pupb' }],
    ['a_draw', -2.32, -2.5, -2.32, -1.0, 'dip', [5, 7], { carry: 'can' }],
    ['a_water', 1.2, -2.2, 1.7, -0.9, 'tend', [8, 12], { carry: null }]],
  sc_pupb: [['b_spell', -0.7, -3.6, -0.6, -4.8, 'stand', [18, 26], { pair: 'spell', mate: 'sc_pupa' }],
    ['b_tend', -2.9, -2.4, -2.32, -0.9, 'tend', [9, 13]],   // (at the west tub's south end (the tub 1.9 × 3.3 m, its long side along z), 1.9 m from the board's read: at its far (west) side it was 0.75 m, residents.mjs)
    ['b_look', -1.5, -3.0, 0.0, 2.2, 'stand', [5, 8], { gest: ['shrug'] }]],
  sc_pupc: [['c_dip', 0.3, -0.7, 1.7, -0.9, 'tend', [4, 6]],   // (at the east tub's lane side, 0.45 m off it, 2.1 m from the door (residents.mjs: 1.4 m))
    ['c_pillar', -2.85, -4.0, -8.35, -0.63, 'stand', [5, 8], { gest: ['shrug'] }]],   // (a look up at the horned statue on the ledge, from the flagged path's side: by the board's read it was 0.4 m from it)
} : null;
// (DESERTBITS-2112: to z -6.9: Nisa's place for the spell (3.5, -6.4) lay outside it, so she never left it for her other stops;
//  from x 0.85: the strip between the west coffin and the rock has a floor but no way on it a planner takes: who was
//  pushed in there stayed)
export const SCHOOL_SHORE = D4 ? { x0: COFFINS ? 0.85 : -0.3, x1: 5.7, z0: COFFINS ? -6.9 : -5.8, z1: -1.1, min: 0.05 } : null;
// the dormitory's door: the hall's north face on its axis (Oni's round; the door 'hall' 1.2 m out of it, desertold.js)
// (D4: the hall's door face turned with it; DORM.at(lx, lz): a point in the old door's frame (lx along the face, lz out
//  of it, −), so Oni's stops and looks keep their places at the door and the crystal)
const DOOR_AT = hallAt(0, -HALL.d / 2);
export const DORM = { x: DOOR_AT[0], z: DOOR_AT[1] };
Object.defineProperty(DORM, 'at', { enumerable: false, value: (lx, lz) => { const r = HALL.ry || 0, c = Math.cos(r), s = Math.sin(r); return { x: DORM.x + c * lx + s * lz, z: DORM.z - s * lx + c * lz }; } });

// ------------------------------------------------------------------ CRATER-1912: the crater as the original's
// (all in this file's frame, metres; measured on the study's top view of the original and its full-resolution ground,
//  docs/lba-maturity/CRATER-1912.md). The ground itself is the original's (desert1812/craterfine.js, desert.js origH).
// the ring: inside this box (blended over 1.5 m at its edges) the ground is painted as the original's: rock wherever it
// stands over ~0.75 m (walls, rim, the floor's low mounds), sand on the floor, cobbles and the dark ledge path below
export const CRATER_ZONE = { x0: -22.5, x1: 15.5, z0: -36.0, z1: 2.5 };
// sand, not rock, though high: the dunes outside the cobbled flight (z < −33.6, x > −9.6), the east plateau (x > 11.5,
// under 4.7 m, z < −7.5) and the gully down from it to the floor's north-east corner (box, under 3 m)
export const CRATER_SAND = { flightOut: { z: -33.6, x: -9.6 }, plateau: { x: 11.5, h: 4.7, z: -7.5 }, gully: { x0: 6.5, x1: 22, z0: -13.5, z1: -3, h: 3.0 } };
// TEXROUND-2312: the gully's floor as a line with its height, from the crater's floor up to the plateau (the lowest walk on
// the original's heights): sand lies within `w` of it and up to `h` over it, `lean`
// less for each metre aside (so a bump in the bank does not notch it), however steep the bank; the box above let single
// steep triangles in it turn to rock, like torn paper
export const CRATER_GULLY = { pts: [[5.6, -12.6, 0.3], [7, -11, 0.46], [8.4, -9.2, 0.71], [9.25, -8, 1.15], [10, -7, 1.15], [11, -6, 1.15], [12, -5.5, 1.15], [13, -5.5, 1.15], [14, -6.4, 1.15], [14.4, -7.5, 1.16], [15.3, -8.6, 1.5], [15.8, -9.6, 1.93], [15.7, -10.6, 2.25], [15.8, -12, 2.46]], w: 1.4, soft: 0.35, h: 1.4, lean: 0.7, softH: 0.25 };
// the cobbles (paved where the ground is under 1.3 m): the flight from the horned statues up to the south gate (four
// stone kerbs across it, as the original's step lines; the ground is level, 0.3 m, as the original's), the forecourt
// inside the gate, and the lane from the inner gate to the mask's door
export const CRATER_FLIGHT = { x0: -1.1, x1: 4.9, z0: -34.6, z1: -30.1, kerbs: [-34.3, -33.2, -32.1, -31.0] };
export const CRATER_FORECOURT = { x0: -7.5, x1: 5.5, z0: -29.3, z1: -24.9 };
export const CRATER_LANE = [[-5.4, -11.8], [0.6, -11.8], [2.4, -9.6], [3.2, -7.4], [6.4, -4.6], [6.6, -0.4], [-1.6, -0.4], [-1.6, -4.4], [-2.6, -7.6], [-5.4, -10.2]];
// the dark earth ledge path along the inside of the west wall, from the floor's north-west corner up to the horned
// statues' ledge over the mask's lane (the original's: 2–3 m up, 2.5 m wide)
export const CRATER_TRENCH = { w: 1.25, soft: 0.5, pts: [[-7.4, -28.4], [-8.4, -27.0], [-9.7, -25.0], [-10.3, -23.0], [-10.8, -20.0], [-11.0, -16.0], [-11.3, -12.5], [-10.6, -10.2], [-9.3, -8.8], [-8.6, -7.4], [-7.2, -6.1], [-5.5, -5.2], [-3.4, -4.4]] };
// the cemetery's stones, the original's four (bodies 58, 57): [x, z, ry (their face's turn), w, h, t]: three tall pale
// slabs and one low one; the grave read ('graves') before the first
export const CRATER_STONES = [[-7.14, -18.9, Math.PI / 2, 1.18, 1.71, 0.39], [-4.92, -14.73, Math.PI, 1.18, 1.71, 0.39],
  [-1.84, -20.48, 0, 1.18, 1.71, 0.39], [-6.9, -22.85, Math.PI / 2, 1.65, 0.41, 0.74]];
export const CRATER_GRAVES_READ = { x: -6.25, z: -18.9, r: 1.4 };
