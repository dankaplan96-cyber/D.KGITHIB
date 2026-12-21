// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): the ferry harbour's places. desert.js's local
// frame (metres; the island's group at x 3400). D5 (local/desert-1812-harbour) edits this file; what reads it follows.
// Plain data: no imports, so every builder and story file can read it without a cycle.
//   desert.js       the pier and its deck, the dock (R.dock, R.spawn, DESERT_DOCK), the rope, the ferry tied up, the
//                   pier road's keep, the beach's slope to the deck; R.netArrive
//   desertold.js    the pool mask, its forecourt, the water channel, the plaza, the sunken pool, the two figures
//   desertpolish2.js the pupils' garden on the mask's shelf; desertpolish3.js the lighthouse and the jetty
//   travel.js       the ferry's point and its board; story/network.js chapter 10's landing (R.netArrive)

// the pier: its deck's middle at the land end; the deck runs x −12…+17 of it
export const DOCK = { x: -106, z: 4, deck: 2.0 };
// the pier road's keep (desert.js KEEP: [x, z, r], on the old plain's level)
export const PIER_KEEP = [DOCK.x + 22, DOCK.z, 6];
// where the ferry is taken (travel.js DES.ferry): its point and its board [dx, dz, turn], from the dock
export const FERRY_STOP = { dx: 26.5, dz: 0, board: [29.4, 4.2, Math.PI] };
// chapter 10's landing on the island (story/network.js landing('desert'), "past the pier"), from R.dock (the arrival)
export const NET_ARRIVE = { dx: 28, dz: 0, a: Math.PI / 2 };

// the pool mask by the harbour (body 43; the School's place until 15.11, a mask without a door since), the sunken pool
// the great hall stands in (the original's 0 m hollow; its rim walk runs round it), the water channel at the mask's
// foot, the stone forecourt before the chin (1.3 m, the terrace's level), the paved plaza east of the channel (0.3 m)
export const MASK_SITE = { x: -69.1, z: -72.7, ry: Math.PI / 2, w: 6.69, d: 3.34, h: 8.64 };
export const POOL = { x0: -78.5, x1: -50.6, z0: -66.0, z1: -50.5 };
export const RILL = { x0: -65.0, x1: -62.4, z0: -80.0, z1: -68.6 };
export const FORECOURT = { x0: -67.4, x1: -65.0, z0: -76.2, z1: -69.2 };
export const PLAZA = { x0: -62.4, x1: -54.5, z0: -80.5, z1: -68.3 };
// the pupils' garden on the mask's shelf (desertpolish2.js)
export const GARDEN = { x0: -67.6, x1: -65.0, z0: -76.2, z1: -69.2, face: -67.6 };
// the two standing figures on the knolls west of the village (bodies 0 and 33): [x, z, turn]
export const HARBOUR_FIGURES = [[-117.8, -31.9, Math.PI / 2], [-83.3, -31.9, Math.PI * 0.75]];
// the lighthouse on the spit north of the quay, and the jetty at the board end (desertpolish3.js)
export const LIGHTHOUSE = { x: -119.5, z: -25.5 };
export const JETTY = { x0: -122.6, x1: -131.6, z: -67.0, w: 1.8, top: 1.15, headW: 3.2, headL: 2.2 };

// ------------------------------------------------------------------ DESERT-1812 D5: the harbour and the breakwater
// (docs/lba-maturity/DESERT-1812-D5.md; the owner, 18.12: Desert Island's positions as LBA2's within 1–2 m, our own
// shapes): the ferry lands on the original's inner quay, the west arm of the basin, not on a wooden pier on the north-west
// beach (the original has open sea there); the breakwater is the kit's, along the original's crest; the boat, the crane,
// the pallet, the crates and the shuttle stand on the original's spots. `?desert1812=old`: the island before it exactly
// (the same switch as desert1812plan.js D1812, read here: no imports).
export const D5 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desert1812') !== 'old'; } catch { return true; } })();
// (FERRYQUAY-2112, ?ferryquay2112=old: the boat in the basin off the berth quay's stone face; desertown2112.js, read here: no imports)
const FQ2112 = D5 && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('ferryquay2112') !== 'old'; } catch { return true; } })();
// the west arm: a stone quay 3 m wide, top 2.3 m (the original's), from the basin's north rim (z −67.5) to its south
// tip (z −30.6) where the red lighthouse stands; its axis leans west going south (x(z) below; the original's 2.3 m cells)
export const ARM = { z0: -67.5, z1: -30.6, w: 3.0, top: 2.3, x: (z) => -81.0 - 0.0638 * (z + 66) };
export const ARM_RY = Math.atan2(-0.0638, 1);   // (its long axis's turn: +z along it, leaning to −x)
// the ramp up the arm's west face from the apron (0.45 m at z −50) to the arm's top (2.25 m at z −38.5), 2 m wide,
// as the original's (its 1 m column at x −84 rises 0.4 → 2.3 over z −49 … −39)
export const ARM_RAMP = { z0: -50.5, z1: -38.5, zTop: -36.6, w: 2.0, lo: 0.45, hi: 2.25 };
// where the ferry sets him down: on the arm, beside the moored ferry, facing north along the quay (the crane, the way
// to town). The approved spot was (−83.5, −52): the original's 2.3 m quay there is x −83 … −81 (its west face at −83.2),
// so the landing is on its top, 1.1 m east of it
export const LANDING = { x: -82.4, z: -52.0, a: Math.PI };
// the ferry moored along the arm's east face, its bow south to the harbour's mouth (the original's ferry, a hull twice
// as wide, lies at (−73.6, −51.0)); the rope coil on the arm south of the landing (chapter 4)
export const FERRY_MOOR = { x: -78.4, z: -51.0, ry: -Math.PI / 2 + ARM_RY };
// the ferry's stop (travel.js DES.ferry) at the arm's root, where the one way from town and the plaza (the north quay
// along the mask's foot) comes onto the arm; its FERRY board just past the quay's west end, on the sand below
// it, facing east down the north quay, the way he comes (the owner, v245, chapter 4, could not find the way back to
// Citadel: the board stood side-on, half way down the arm). The moored ferry is in view south of it, down the arm
export const FERRY_D5 = { x: -81.0, z: -67.3, board: [-83.7, -68.9, Math.PI / 2] };
export const ROPE_D5 = { x: -80.8, z: -56.0 };   // (Doran dozes against it at x − 0.55, facing west: 1.4 m of the quay free beside him)
// the PORT LUDO board on the arm's west edge, read from the quay
export const PORT_SIGN_D5 = { x: -83.15, z: -47.6 };
// chapter 10's landing (story/network.js landing('desert')): Hesk's glider on the flat apron west of the arm, where the
// ramp comes down; he waits there facing the quay
export const NET_ARRIVE_D5 = { x: -89.5, z: -52.5, a: Math.PI / 2 };   // (the glider 4 m west, 7 m south of him: its wing clear of the gaze quest's drift, -95, -45.6)
// the breakwater: the kit's corner, five runs and the end with its tower pad, turned to the original's crest (its
// centre line z −17.25 at x −112 to −15.4 at x −88) and its north leg (x ≈ −118), the green lighthouse on the pad
// (−117.7, −31.6; the original's at (−117.82, −31.91)). PIVOT: where the leg's axis and the arm's axis meet (the corner
// piece's origin); PHI: the arm's turn from +x
export const BREAKWATER = { pivot: [-119.0, -18.8], phi: 0.1, runs: 5 };
// the breakwater's pieces [piece, x, z, ry] (the kit's frames: bwCorner's openings at local (−5, 0) and (0, −5), a run's
// at ±3 along its x, bwEnd's open end at its origin and its tower pad at x 7.9), its lighthouses {x, z, y, ry} (the
// door on the kit's +z: the green's toward the corner, the way along the leg; the red's north up the arm)
export const BW_PLAN = (() => {
  const { pivot: [px, pz], phi: f, runs } = BREAKWATER, c = Math.cos(f), s = Math.sin(f);
  const out = [['bwCorner', px, pz, -Math.PI / 2 - f]];
  const bx = px + 5 * c, bz = pz + 5 * s;
  for (let k = 0; k < runs; k++) out.push(['bwRun', bx + (3 + 6 * k) * c, bz + (3 + 6 * k) * s, -f]);
  const ax = px + 5 * s, az = pz - 5 * c;
  out.push(['bwEnd', ax, az, Math.PI / 2 - f]);
  return out;
})();
export const GREEN_LH = (() => { const { pivot: [px, pz], phi: f } = BREAKWATER, d = 5 + 7.9; return { x: px + d * Math.sin(f), z: pz - d * Math.cos(f), y: 2.88, ry: -f }; })();
export const RED_LH = { x: -83.25, z: -31.9, y: 2.3, ry: Math.PI + ARM_RY };
// the kit's harbour pieces on the original's spots (objects.csv in our frame): [piece, x, z, ry, y] (y: null → our
// ground there; 'sea' → on the water)
export const HARBOUR_KIT = [
  ['harbourBoat', -67.85, FQ2112 ? -60.0 : -61.2, 0, 'sea'],   // (the original's (−67.85, −61.73): 0.5 m south, clear of the rim's foot; FERRYQUAY-2112: 1.7 m, its bow 0.3 m off the quay's new face, desertquay2112.js)
  ['cargoCrane', -69.11, -72.75, -Math.PI / 2, null],   // (its jib south, over the water: the kit's D5 layout)
  ['harbourPallet', -68.78, -66.9, 0, null],          // (the original's (−68.78, −65.86): on the rim, not over its edge)
  ['quayCone', -70.52, -21.33, 0, 'sea'], ['quayCone', -75.71, -20.92, 0, 'sea'], ['quayCone', -80.12, -19.59, 0, 'sea'],
  ['quayCone', -83.76, -17.33, 0, 'sea'],            // (moved clear of the breakwater's end when it stands in it: desertd5.js)
];
// three old crates on the crane's quay (desertold.js crate, 1.66 m: the original's 1.67): [x, z, ry]
export const HARBOUR_CRATES = [[-71.57, -75.56, 0], [-68.22, -76.99, 0.0], [-69.79, -78.73, Math.PI / 2]];
// the shuttle (shuttle.js esmerShuttle, landed) on the plaza east of the basin: the original's yellow saucer, 7.5 m
// across, its foot at 0.28 m
export const SHUTTLE_D5 = { x: -47.82, z: -76.92, ry: -Math.PI / 2, across: 7.6 };
// the old wooden pier's deck and its road (for an old save standing there: on the landing now)
export const OLD_PIER = { x0: -119, x1: -82, z0: 1.5, z1: 6.5 };
