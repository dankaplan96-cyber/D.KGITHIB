// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): Temple-Park, the original's section 67 between
// the research post and the Hacienda. desert.js's local frame (metres). D6 (local/desert-1812-park) edits this file;
// what reads it follows: desertpolish3.js (the kiosk, the gate's way in, the well and its door S127: R.dp3),
// desertold.js (the gate's twin pillars and their low walls). The Temple of Bù's way in at the park's head is the
// temple branch's (desert1812plan.js SITE), not this file's. Plain data: no imports.

export const PARK_KIOSK = { x: 49.0, z: -50.2 };
export const PARK_GATE = { x0: 51.4, x1: 55.7, z: -54.3 };
export const PARK_WELL = { x: 52.4, z: -66.6 };
// the gate's two 5.2 m ball pillars (bodies 80/81) [x, z, turn, height] and the low walls by them [x, z, turn]
export const PARK_PILLARS = [[55.7, -54.1, Math.PI / 2, 5.15], [51.4, -54.5, Math.PI / 2, 5.15]];
export const PARK_WALLS = [[55.3, -52.6, 0], [54.0, -51.4, Math.PI / 2], [51.8, -51.6, Math.PI / 2]];
