// DESERTAO-2212 (docs/lba-maturity/DESERTAO-2212.md): the ground's own share of the shade round Desert Island's harbour and
// town: its colours darker at the foot of the quay ring's walls and of the walls between two levels, light again a metre
// off (the ground has a point a metre). From the plans themselves (desertquay2112.js, deserttown2.js), so it moves with
// them. Nothing under or by the waterline.
//   aoGround(x, z, h)   what the ground's colour is multiplied by (desert.js colorFn, last; local metres, h its height)
import { smoothstep } from '../engine/math.js';
import { FQ2112 } from './desertquay2112.js';
import { WALLS } from './deserttown2.js';
import { ARM } from './desert1812/harbour.js';
import { HARBOUR, TOWN } from './aobake.js';

const FOOT = 0.5;   // (as the Hacienda's courtyard: deserthac2112.js hacShade)
const RECTS = [...(HARBOUR ? FQ2112.map((r) => ({ ...r, foot: 0 })) : []), ...(TOWN ? WALLS : [])];
const BOX = RECTS.reduce((b, r) => ({ x0: Math.min(b.x0, r.x0 - 1), x1: Math.max(b.x1, r.x1 + 1), z0: Math.min(b.z0, r.z0 - 1), z1: Math.max(b.z1, r.z1 + 1) }), { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 });
export function aoGround(x, z, h) {
  if (h < 0.25 || x < BOX.x0 - 3 || x > BOX.x1 || z < BOX.z0 || z > BOX.z1) return 1;
  let k = 1;
  const by = (d, rise) => { if (d < 1 && rise > 0.15) k *= 1 - (1 - FOOT) * Math.min(1, rise / 0.8) * (1 - smoothstep(0, 1, d)); };
  for (const r of RECTS) {
    const inside = Math.min(x - r.x0, r.x1 - x, z - r.z0, r.z1 - z), d = Math.hypot(Math.max(0, r.x0 - x, x - r.x1), Math.max(0, r.z0 - z, z - r.z1));
    by(d, inside > 0.05 ? r.top - Math.max(r.foot, h > r.top - 0.4 ? r.foot : h) : r.top - h);
  }
  if (HARBOUR && FQ2112.length && z > ARM.z0 && z < ARM.z1) by(Math.max(0, Math.abs(x - ARM.x(z)) - ARM.w / 2), ARM.top - Math.min(h, 1.3));   // (the arm's west side, on the crane's yard)
  return Math.max(0.35, k);
}
