// DESERTCOVE-2212 (docs/lba-maturity/DESERTCOVE-2212.md; ?desertcove2212=old: the sand floor as before): the islet's cove
// is the sea up to the cave's door, as the original's. The outline is the original's own (its ground at height 0 that it
// does not draw, a point a metre); the bed lies 0.55 to 0.7 m down, over the wade floor (-0.75, actors.js WADE_FLOOR) at
// every point, so Twinsen wades the whole way from the shore outside to the door. West of x 104 the sea's bed is untouched.
// Read once, at load; plain data, no imports.
export const COVE2212 = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return q.get('desertcove2212') !== 'old' && q.get('desert1812') !== 'old'; } catch { return true; } })();
// a row a metre: z → [x from, x to]
const ROWS = { '-124': [114, 116], '-123': [113, 117], '-122': [111, 118], '-121': [104, 118], '-120': [104, 118], '-119': [112, 117], '-118': [112, 116] };
const wet = (x, z) => { const r = ROWS[z]; return !!r && x >= r[0] && x <= r[1]; };
export const COVE_BOX = { x0: 104, x1: 118, z0: -124, z1: -118 };
// the ground at (x, z), h as it was: a point of the cove down to its bed (deepest in the middle, a little less by the rock)
export function coveGround(x, z, h) {
  if (!COVE2212) return h;
  const i = Math.round(x), j = Math.round(z); if (!wet(i, j)) return h;
  let n = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (wet(i + u, j + v) || i + u < 104) n++;
  return -0.55 - 0.15 * Math.min(1, (n - 3) / 5);   // (exact: the original's coast falls to its deep bed here, under the wade floor)
}
// the rock comes down into the water round the cove's back (desert.js splatFn: sand spikes stood at the wall's foot)
export function coveSplat(x, z, h, w) { if (COVE2212 && x > 113.2 && x < 119.6 && z > -125.6 && z < -117.2 && h > -0.66) { w[2] += w[1] + w[3]; w[1] = w[3] = 0; } }
// the clear water's own shore line (engine/water260.js shoreTexture) is softened over 1.6 m each way, for beaches: it drew
// the cove as a small oval and its 1.8 m wide way in as dry sand. Here, for the cove's points and the ground next to
// them, the distance is written so that the line lies where the ground crosses the water. half: three's toHalfFloat;
// read back with from (fromHalfFloat). Called once, before the texture is first drawn
export function coveShore(tex, terrain, level, half, from) {
  if (!COVE2212 || !tex?.image?.data) return;
  const D = tex.image.data, n = terrain.segs + 1, H = terrain.heights, st = terrain.step, at = (x, z) => Math.round((z - terrain.z0) / st) * n + Math.round((x - terrain.x0) / st), B = COVE_BOX;
  const dry = new Map();
  for (let z = B.z0; z <= B.z1; z++) for (let x = B.x0 - 2; x <= B.x1; x++) {
    const k = at(x, z), a = level - H[k]; if (!(a > 0) || !(wet(x, z) || (x < B.x0 && (z === -121 || z === -120)))) continue;
    D[k * 2 + 1] = half(Math.max(1, from(D[k * 2 + 1])));
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const q = at(x + u, z + v), b = H[q] - level; if ((u || v) && b > 0) { const s = -b / a; dry.set(q, Math.max(-6, Math.min(-0.05, dry.has(q) ? Math.max(dry.get(q), s) : s))); } }   // (from 1 over the water to s: 0 where the ground crosses it)
  }
  for (const [q, s] of dry) D[q * 2 + 1] = half(s);
  tex.needsUpdate = true;
}
// the cave's dark mouth (desertpolish3.js): its sill at the waterline, its stones down to the bed, and a solid front, so he
// stands before it in the water and not in the dark of it
export const CAVE_SILL = -0.2;
