// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): Hesk's glider field on the beach terrace
// south-west of the village. desert.js's local frame (metres). D2 (local/desert-1812-kesh) edits this file; what reads
// it follows: desert.js (the field's flat and its keep), travel.js DES.glider (the travel point, the plane, the board,
// the wind sock, the landing). Plain data: no imports.

// (DESERT-1812 D2: the field leaves the original's town block (its sand court is the bowls' now, kesh.js PORT_LUDO) for
//  the free sand south-west of the town, the original's 0.3 m beach between the ridge and the oasis (x −88…−74,
//  z 18…38); the board east of it, the sock north, all on that sand. ?desert1812=old: as before)
const D2 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desert1812') !== 'old'; } catch { return true; } })();
export const GLIDER = D2 ? { x: -83, z: 25 } : { x: -60, z: -36 };
export const GLIDER_Y = D2 ? 0.35 : 1.8;
export const GLIDER_KEEP = [GLIDER.x, GLIDER.z, D2 ? 7 : 11];
// travel.js DES.glider, from the field: the travel point (dx, dz), the plane [dx, dz, turn], the board [dx, dz, turn],
// the sock [dx, dz], where he lands {dx, dz, a}
export const GLIDER_LINE = D2 ? { dx: 0, dz: 1, plane: [1.5, -3.5, 0.3], board: [5.0, 4.5, -2.35], sock: [-1.5, 8], land: { dx: -2.6, dz: 2.8, a: Math.PI * 0.75 } }
  : { dx: 0, dz: 1, plane: [2, -4, 0.3], board: [-5.6, 5.4, Math.PI * 0.8], sock: [6.5, 5], land: { dx: -2.6, dz: 2.8, a: Math.PI * 0.75 } };
