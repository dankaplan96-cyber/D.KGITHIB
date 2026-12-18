// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): the oasis and the wind-pump. desert.js's local
// frame (metres). D1 (local/desert-1812-oasis) edits this file; what reads it follows: desert.js's pond, palms, reeds,
// the basin's ground, the pump, its tank, its pipe's joint and the keeps; R.oasis, R.oasisEdge (story/steam.js's jar,
// c5fill), R.pump (story/steam.js, desertpolish1.js's gears, desertpolish4.js's phase), containers.js's rings.
// Plain data: no imports.

export const OASIS = { x: -40, z: -15, r: 7.5 };
export const PUMP = { x: -30, z: -7 };
export const PUMP_JAM = 1;   // the wind-pump's jammed gear: the middle one (ADV-2)
export const PIPE_J = { x: -32.2, z: -11.6 };   // the pipe's low joint, on walkable ground east of the oasis basin (ADV-2)
export const GEAR_S = 1.3, GEAR_Y = 1.7;   // the pump's gears: scale, and height on the tower
export const PUMP_TANK = { x: PUMP.x + 1.0, z: PUMP.z - 4.0 };   // the pump's water tank on stilts
// their keeps (desert.js KEEP: [x, z, r], flat on the old plain's level within r)
export const OASIS_KEEP = [OASIS.x, OASIS.z, 14];
export const PUMP_KEEP = [PUMP.x, PUMP.z, 8];
