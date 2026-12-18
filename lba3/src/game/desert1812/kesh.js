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
// Plain data: no imports.

// the plaza (its paved core within r − 3) and its keep
export const VILLAGE = { x: -50, z: 2, r: 19 };
export const KESH_KEEP = [VILLAGE.x, VILLAGE.z, 22];
// the market stall (BALDINO-HOUSE: 5 m east of (−48, −2); Brosk stands behind it, 1.4 m north of its middle)
export const STALL = { x: -43.1, z: -1.0 };
// (KESH-ORIG, MAP-ORIG: LBA2's Kesh is grey stone: `tint` is each house's own shade; the awnings and shutters keep their
//  colours). The door of each is 0.6 m right of its front's middle (desert.js houseDoors)
export const HOUSES = [
  { x: -60, z: -8, w: 6.4, d: 5.2, h: 3.4, ry: 0.15, stair: 1, tint: '#dcd8d0', awning: '#c84a3a' },
  { x: -64, z: 10, w: 5.4, d: 5.0, h: 3.0, ry: Math.PI / 2 + 0.1, tint: '#e4e0d8' },
  { x: -50, z: 16, w: 7.2, d: 5.4, h: 3.8, ry: Math.PI, stair: -1, tint: '#d2cec6', awning: '#2f7a9a', tarra: true },
  { x: -36, z: 15, w: 5.0, d: 4.6, h: 3.0, ry: Math.PI - 0.2, tint: '#e8e4dc' },
  { x: -54, z: -18, w: 5.6, d: 4.8, h: 3.2, ry: 0.5, tint: '#d6d2c9', awning: '#e8b84a' },
];
// S38, Baldino's tall house (desert73.js; built in desert.js)
export const BALDINO = { x: -50.8, z: -5.55, w: 6.2, h: 6.3, ry: 0.03 };
// Port Ludo's square between S39 (our kesh0) and S35 (our kesh4); the bowls pitch on it along x, its two players at its
// ends; Gleb watching from the square's north-east corner, by kesh0
export const PORT_LUDO = { x: -56.5, z: -12.8 };
export const PITCH73 = { jack: { x: PORT_LUDO.x, z: PORT_LUDO.z + 0.2 },
  people: { anatole: { x: PORT_LUDO.x - 2.9, z: PORT_LUDO.z + 0.4, a: Math.PI / 2 - 0.1 }, carlo: { x: PORT_LUDO.x + 2.9, z: PORT_LUDO.z, a: -Math.PI / 2 - 0.1 } } };
export const GLEB73 = { x: PORT_LUDO.x + 1.5, z: PORT_LUDO.z + 2.9, a: -2.62 };
// Kesh twelve years on (keshlife.js): the cool room and its keep, Lumi at her loom, the sail's three posts [x, z, h],
// the sand screens, the yacht line's board at the village stop and its keep
export const COOL = { x: -70, z: -6, w: 6.0, d: 4.6, h: 3.0 };
export const COOL_KEEP = [COOL.x, COOL.z, 9];
export const LUMI = { x: -58.6, z: -0.6, a: 1.2 };
export const SAIL = [[-60.6, -2.6, 2.9], [-56.2, -2.0, 2.6], [-57.7, 1.2, 2.7]];
export const SCREENS = [[[-73.5, -12.5], [-65.5, -21.5]], [[-71.5, 9.0], [-71.5, 20.0]]];
export const BOARD = { x: -21.6, z: 15.2 };
export const BOARD_KEEP = [BOARD.x, BOARD.z, 5];
// Port Ludo's harbour square at the top of the quay street (desertpolish1.js), the fountain, the café (its counter
// along z1, open to the square), the bazaar's two stalls, the old arch over the street
export const SQUARE = { x0: -82.8, x1: -75.4, z0: -6.6, z1: 1.0, y: 5.0 };
export const FOUNTAIN = { x: -78.6, z: -1.3, r: 1.3 };
export const CAFE = { x0: -82.6, x1: -78.9, z0: -6.4, z1: -3.6 };
export const BAZAAR = { x0: -78.5, x1: -75.5, z0: -6.4, z1: -4.0 };
export const ARCH = { x: -74.5, z0: 0.0, z1: 7.2 };
// the quay street from the pier to the plaza (desert.js keshPave, desertpolish4.js), the kerb under the arch, the
// fitter's hatch by the fountain (it moves with it), the washing line by Old Hanna's lodging (HOUSES[4])
export const STREET = { ax: -94, az: 4, bx: -58, bz: 3 };
export const KERB = { x: -74.5, z0: 0.4, z1: 6.8 };
export const HATCH = { x: FOUNTAIN.x - 2.1, z: FOUNTAIN.z + 1.4 };
export const WASH = { ax: -60.4, az: -20.6, bx: -60.4, bz: -16.4 };

// ------------------------------------------------------------------ the people's marks (desert.js R.npcSpots) {x, z, a}
// Tarra before her house (HOUSES[2]), the boy out of Baldino's, Brosk behind the stall's counter; Hesk by the yacht
export const KESH_SPOTS = {
  hesk: { x: -25.5, z: 13.2, a: Math.PI * 0.9 },
  tarra: { x: HOUSES[2].x + 1, z: HOUSES[2].z - 4.5, a: 0 },
  kid: { x: BALDINO.x + 6.8, z: BALDINO.z + 1.55, a: 0.6 },
  trader: { x: STALL.x, z: STALL.z - 1.4, a: 0 },
};
// ------------------------------------------------------------------ anchors for the rounds (storylife.js; R.cafe, R.kesh.wash)
export const CAFE_AT = { x: (CAFE.x0 + CAFE.x1) / 2, z: (CAFE.z0 + CAFE.z1) / 2 };
export const BAZAAR_AT = { x: (BAZAAR.x0 + BAZAAR.x1) / 2, z: (BAZAAR.z0 + BAZAAR.z1) / 2 };
export const WASH_AT = { x: WASH.ax, z: (WASH.az + WASH.bz) / 2 };
export const HANNA = HOUSES[4];   // (Old Hanna's lodging: the washerwoman's step by its door)
