// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): Hesk's glider field on the beach terrace
// south-west of the village. desert.js's local frame (metres). D2 (local/desert-1812-kesh) edits this file; what reads
// it follows: desert.js (the field's flat and its keep), travel.js DES.glider (the travel point, the plane, the board,
// the wind sock, the landing). Plain data: no imports.

export const GLIDER = { x: -60, z: -36 };
export const GLIDER_Y = 1.8;
export const GLIDER_KEEP = [GLIDER.x, GLIDER.z, 11];
// travel.js DES.glider, from the field: the travel point (dx, dz), the plane [dx, dz, turn], the board [dx, dz, turn],
// the sock [dx, dz], where he lands {dx, dz, a}
export const GLIDER_LINE = { dx: 0, dz: 1, plane: [2, -4, 0.3], board: [-5.6, 5.4, Math.PI * 0.8], sock: [6.5, 5], land: { dx: -2.6, dz: 2.8, a: Math.PI * 0.75 } };
