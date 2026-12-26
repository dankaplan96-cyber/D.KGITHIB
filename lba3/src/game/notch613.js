// NOTCH-613 (8.12, the user: "stuck", "walks into a wall"; WEDGE-613 continued): the stuck sweep's open notches outside
// LBA1's maze, each judged (docs/lba-maturity/NOTCH-613.md). Where a prop stood a slot off its wall it stands against it
// (the well's two slate blocks, the school's star chest, a home's piece along its wall: interiors.js, wizards.js,
// ihomes.js). Where the slot is the room's own make (a stair's rail by the tower's wall, a stand by a wall, barrels in a
// ring) it is closed here, unseen, when the area is built (regions.js finish, before the chamfers):
//   plug [x, z, y]   a round fill his own size where he stood held: what is left round it are open angles he slides along
//   slot [x, z, y]   physics.closeSlot between the round solid and the other one there: the slot filled along its length
// Each is on only while the two solids it stands between are. `?notch613=old`: all as it was.
import { FENCES } from './fences2412.js';
export const NOTCH613 = typeof location === 'undefined' || !/[?&]notch613=old\b/.test(location.search);

const R0 = 0.4;   // (his radius: actors.js Hero)
const FIX = {
  // the well's cave: the rock by the north wall's block (54°); behind the crystals, the rock and the block along the north
  // wall east of the cleft, slots 0.55-0.6 m (13-33°): the strip behind them filled to the block's front, from inside the
  // cleft's guard (a fill that only met it left a seam whose two pushes cancel: he stood in it); the fallen pillar's foot
  // 0.35 m off that front and 0.43 m off the round rock east of the block
  well: [['plug', 1081.5, -5.67, 0], ['box', 1096.0, -8.0, 1102.0, -5.95, 1.5], ['plug', 1100.17, -5.55, 0], ['slot', 1101.45, -5.62, 0]],
  // the workshop: the stand by the east wall, its front pole 0.76 m from the wall (29°): its footprint filled to the wall;
  // the stool by the bench and the cabinet (14°)
  workshop: [['box', 1502.41, -0.09, 1505.6, 1.04, 1.05], ['plug', 1497.31, 2.37, 0]],
  // the lamp room: the stair's rail round its opening, 0.2-0.6 m from the tower's wall, the lens's pedestal and the cabinet
  lighttop: [['plug', 1602.46, -0.89, 0], ['plug', 1600.33, -1.05, 0], ['plug', 1600.28, -1.68, 0]],
  // the deep cave: two of the three barrels in a ring, 0.8 m apart (24°)
  c3deep: [['slot', 1909.7, -1.91, 0]],
  // the school: the stair's two posts, 0.55 m apart (5°)
  school: [['slot', 5601.66, -8.14, 2]],
  // Nell's house: the lamp stand 0.83 m from the shelf, both against the north wall (6°)
  nellhouse: [['plug', 7797.03, -4.73, 0]],
  // an Otringal home: the bed's side 0.8 m from the jar shelf's end, both against the back wall (0°; the bed may not
  // stand by a tall piece's side: ihomes.js bedSide)
  ih_otringal_52_m60: [['plug', 10952.09, -802.62, 0]],
  // Ballastra's arches: the stair's east rail begins 0.6 m from the end of the low wall beside it, the two askew (59°)
  bl_arches: [['plug', 2995.71, -3802.66, 2.8]],
  // the Platform: a post 0.23 m off a house's wall (58°)
  isle_platform: [['plug', 3909.9, 1787.71, 2.72]],
  // Knartas: a small rock 0.79 m from the big one (8°, floor beyond)
  isle_knartas: [['plug', 2254.97, 1813.28, 2.9]],
  // Otringal: a thin post and the chamfer beside it (37°)
  // Citadel (built before the areas: regions.js constructor): a lamp post and a barrel 0.61 m apart (58°)
  citadel: [['slot', -46.81, 12.66, 2.3]],
  // (FENCES-2412: and 0.81 m between the garden rail's end and the first table)
  isle_otringal: [['plug', 1918.43, 1846.0, 4.41], ...(FENCES ? [['plug', 1891.26, 1832.85, 6.54]] : [])],
};

// the areas whose fixes stand by set dressing or nature props, which the game puts after the build (main.js regionBuilt:
// dress139world.js, nature142world.js): theirs are added after it (regions.js, the second call)
const LATE = new Set(['isle_platform', 'isle_knartas', 'isle_otringal']);

// the solids that hold him at (x, z) standing at y: the two nearest that stop him (no fills)
const pairAt = (P, x, z, y) => {
  const sd = (c) => {
    if (c.type === 'cyl') return Math.hypot(x - c.x, z - c.z) - c.r;
    const dx = x - c.x, dz = z - c.z, ex = Math.abs(dx * c.cos - dz * c.sin) - c.hw, ez = Math.abs(dx * c.sin + dz * c.cos) - c.hd;
    return ex > 0 || ez > 0 ? Math.hypot(Math.max(ex, 0), Math.max(ez, 0)) : Math.max(ex, ez);
  };
  return P.near(x, z).filter((c) => c.enabled && !c.fill && !c.stair && (c.type === 'cyl' || c.type === 'box') && P.stops(c, y) && sd(c) < R0 + 0.12)
    .map((c) => [c, sd(c)]).sort((a, b) => a[1] - b[1]).slice(0, 2).map((e) => e[0]);
};

// the fixes of the areas just built (regions.js finish; late: after the game's hook): the fills added
export function notch613(P, rooms, late = false) {
  if (!NOTCH613) return [];
  const out = [];
  for (const id of Object.keys(rooms)) if (LATE.has(id) === late) for (const [kind, x, z, y0, ...rest] of FIX[id] || []) {
    // [box, x0, z0, x1, z1, top]: a fill standing on its own, its top over a step above what it backs; its far side runs
    // well into the wall behind it (a fill whose face met the wall pushed him into it from its far half, the wall back:
    // the two pushes cancelled and he stood in it)
    if (kind === 'box') {
      const [x1, z1, top] = [y0, ...rest];
      const f = P.add({ type: 'box', x: (x + x1) / 2, z: (z + z1) / 2, hw: (x1 - x) / 2, hd: (z1 - z) / 2, rot: 0, top, noStand: true, seeThrough: true, noBall: true, camSkip: true, noCamOcc: true, fill: true, notch613: true });
      out.push(f);
      continue;
    }
    const y = P.groundAt(x, z, y0 + 0.6);
    if (!Number.isFinite(y)) continue;
    const two = pairAt(P, x, z, y);
    if (two.length < 2) continue;
    const [a, b] = two;
    let f = null;
    if (kind === 'slot') { const c = a.type === 'cyl' ? a : b; f = P.closeSlot(c, c === a ? b : a); }
    else {
      // (its top over a step above the lower one's: one standing on that does not walk onto it and drop into it)
      f = P.add({ type: 'cyl', x, z, r: R0 + 0.02, top: Math.min(Math.min(a.top, b.top) + 0.6, Math.max(a.top, b.top)), bottom: Math.max(a.bottom ?? -50, b.bottom ?? -50), noStand: true, seeThrough: true, noBall: true, camSkip: true, noCamOcc: true, fill: true, notch613: true });
      f.pair = [a, b]; f.off = false;
      Object.defineProperty(f, 'enabled', { configurable: true, get() { return !this.off && a.enabled && b.enabled; } });
    }
    if (f) out.push(f);
  }
  return out;
}
