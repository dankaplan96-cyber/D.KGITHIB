// DESERTLAST-2112 (registry row 421; docs/lba-maturity/DESERTLAST-2112.md), two last spots of Desert Island.
// `?desertlast2112=old`: both as before; `=old-rope`, `=old-pillar`: that one. Read once, at load. No imports: every
// builder can read it without a cycle.
//   rope    Bald Mountain's climb: the rope's last span (posts 13-14) crossed the only way up onto the top, round the
//           concrete's corner, so it was left open (DESERTEDGE-2112) and he could fall 9.5 m there. The last two posts now
//           stand outside the way up, on a shelf of the mesa's rock (the ground itself, shelfGround), and that span stops
//           him like the rest. A 15th post turns the rope in to the top's corner: walked on along the rope with Up held
//           he slid past post 14 and off the brow behind it.
//   pillar  Port Ludo's square: a horned pillar and the original's double street lamp stood inside each other. The lamp
//           stays (the original's body 32 there); the pillar only where the kit's lamp did not come.
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertlast2112') || ''; } catch { return ''; } })();
const on = (name) => Q !== 'old' && !Q.split(',').includes('old-' + name);
export const DLT2112 = { rope: on('rope'), pillar: on('pillar') };

// the last posts [x, z] (desert-local), by their number
export const LAST_POSTS = { 13: [-21.55, -85.1], 14: [-21.6, -88.0], 15: [-19.9, -87.75] };

// the shelf: level across, rising north with the path's own end (9.15 at z −84.5 to 10.1 at −86.8); its outer face steep
// rock. Only ever raises the ground
const SHELF = { x0: -22.0, x1: -20.2, z0: -88.2, z1: -84.6 };
export function shelfGround(x, z, h) {
  if (!DLT2112.rope || x < SHELF.x0 - 4 || x > SHELF.x1 || z < SHELF.z0 - 4 || z > SHELF.z1 + 1.5) return h;
  const d = Math.hypot(Math.max(0, SHELF.x0 - x), Math.max(0, SHELF.z0 - z, z - SHELF.z1));
  const y = 9.15 + Math.max(0, Math.min(0.95, (-84.5 - z) * 0.42));
  return Math.max(h, y - d * 2.6);
}
