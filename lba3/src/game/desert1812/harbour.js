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
