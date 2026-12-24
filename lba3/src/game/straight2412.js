// STRAIGHT-2412 (docs/lba-maturity/GAMECRITIC-2312.md 2b, F1-F12; the user, 24.12: "fix all 12"): what hung in the air,
// went into a wall or was laid askew on the outdoor areas. Most of the floating "boulders", "bushes" and "jars" of the
// isles were parts of one built thing of the original's (a roof on its posts, a bridge's portal, a beam on two piers),
// each read alone by its box (zislands.js shapeOf). Here they are drawn as the thing they are, or left out where nothing
// of ours holds them. The rest of the lot, each at its own place: principal68.js (the hill's cliff), principal68s1.js
// (its railing, the flights of steps), skyferry.js (the winch house), teststand.js (the pad), islandlife.js (the skiff).
// One switch for the lot, on by default; ?straight2412=old: as before.
export const STRAIGHT = typeof location === 'undefined' || !/[?&]straight2412=old\b/.test(location.search);

// [body, x, z (island-local, the object's middle), what it is now]
const PIECES = {
  // the plaza garden's stone: a base, two uprights and a beam on them, drawn as two brown boulders and two bushes
  otringal: [[134, -3.4, 39, 'plinth'], [133, -2.3, 39, 'pier'], [135, -4.5, 39, 'pier'], [132, -3.4, 39, 'beam']],
  // the pavilion on the south-west hill: its four inner posts at their own height, a dome on them (a 4 m bush hung there);
  // the sign on the lamp post by the shore (a jar in the air); the four lumps no post, wall or ground of ours holds
  platform: [[81, -39.7, 39.1, 'column'], [80, -39.7, 39.1, 'dome'], [75, -30.2, 36.4, 'banner'],
    [14, -28.7, -38.1, 'out'], [14, 36.3, 22.3, 'out'], [14, -33.8, -27.3, 'out'], [2, -34.6, -23.1, 'out']],
  // the plank bridge: the original's high side frames and its portal's caps (rails and boulders in the air, on one stretch
  // only): out; handrails of ours along the whole bridge instead (rails). The hut's flat roof on its wall and poles
  mosquibee: [...[[9, -10.1], [10, -6.8], [11, -3.4], [2, -0.8], [38, 0.8], [41, 3.4], [40, 6.8], [39, 10.1]].map(([b, x]) => [b, x, 28.1, 'out']), [12, -10.4, 28.1, 'out'],
    [21, -17.4, 26.1, 'roof'], [24, -17.7, 24.0, 'roof'], [25, -17.7, 28.2, 'roof']],
  // two paving slabs standing out of the cliff over the lava, no way to them
  undergas: [[9, 29.3, -12.8, 'out'], [10, 28.8, -12.9, 'out']],
};
export function part2412(name, o) {
  if (!STRAIGHT) return null;
  const p = PIECES[name]?.find((q) => q[0] === o.body && Math.hypot(q[1] - o.x, q[2] - o.z) < 2.6 && o.kind !== 'building');
  return p ? p[3] : null;
}
// objects of the original's that stand in a later piece of ours, moved once the plan is dealt (no other piece moves):
// [body, x, z, new x, new z]. Mosquibee's lamp stood in the middle of the stair up to the honey cells: beside its foot
export const MOVED2412 = { mosquibee: [[48, 36.3, 27.4, 38.3, 28.4]] };
// the plan's own pieces, a little off what they stood in: [kind, x, z, dx, dz]
const NUDGED = { knartas: [['barrels', 12.61, 30.08, -0.1, -0.82]], platform: [['barrels', 38.46, 10.91, 0.16, 0], ['bench', 37.21, -22.79, -0.21, 0]] };
export function nudge2412(name, it) {
  if (!STRAIGHT) return;
  const n = NUDGED[name]?.find((q) => q[0] === it.kind && Math.hypot(q[1] - it.x, q[2] - it.z) < 0.15);
  if (n) { it.x += n[3]; it.z += n[4]; }
}

// one part, drawn. K: the island's kit (zislands.js buildIsland0)
export function drawPart2412(what, o, y0, K) {
  const { B, EP, bbox, cyl, stoneM, brass, clothM, dome, small } = K, ex = Math.max(0.2, o.sx), ez = Math.max(0.2, o.sz), top = y0 + o.sy;
  const box = (w, h, d, m, y, r = 0.03) => B.add(bbox(w, h, d, r, 1.8), m, o.x, y + h / 2, o.z);
  switch (what) {
    case 'plinth':   // (the block, a base course and a coping standing out round it)
      box(ex - 0.12, o.sy, ez - 0.12, stoneM, y0); box(ex, 0.42, ez, stoneM, y0 - 0.24); box(ex, 0.16, ez, stoneM, top - 0.16);
      K.col({ type: 'box', x: o.x, z: o.z, hw: ex / 2, hd: ez / 2, top, noStand: true }); break;
    case 'pier': box(ex * 0.72, o.sy + 0.04, ez * 0.72, stoneM, y0 - 0.02); box(ex * 0.9, 0.14, ez * 0.9, stoneM, y0 - 0.01); box(ex * 0.9, 0.14, ez * 0.9, stoneM, top - 0.13); break;
    case 'beam':   // (over both piers, a tiled band on its two long faces, a lantern under its middle)
      box(ex + 0.3, o.sy * 0.62, ez, stoneM, y0); box(ex + 0.5, 0.14, ez + 0.2, stoneM, y0 + o.sy * 0.62);
      for (const s of [-1, 1]) B.add(bbox(ex, 0.18, 0.03, 0.01, 1), EP.archTiles(), o.x, y0 + o.sy * 0.31, o.z + s * (ez / 2 + 0.01));
      B.add(cyl(0.015, 0.015, 0.34, 6), brass, o.x, y0 - 0.17, o.z); B.add(cyl(0.16, 0.12, 0.3, 8), K.glowM, o.x, y0 - 0.48, o.z); B.add(cyl(0.04, 0.2, 0.1, 8), brass, o.x, y0 - 0.29, o.z); break;
    case 'column': B.add(cyl(0.11, 0.13, o.sy, 10), brass, o.x, y0 + o.sy / 2, o.z); for (const y of [y0 + 0.06, top - 0.07]) B.add(cyl(0.19, 0.19, 0.14, 10), brass, o.x, y, o.z);
      K.col({ type: 'cyl', x: o.x, z: o.z, r: 0.18, top, bottom: y0 - 0.05, noStand: true }); break;
    case 'dome': { const w = Math.min(ex, ez) * 0.94; box(w, 0.26, w, stoneM, y0); EP.domeStack(new EP.Place(B, o.x, y0, o.z, 0), { base: 0.26, h: 2.5, R: w * 0.46, domeM: dome, drum: false }); break; }
    case 'banner': {   // (hung from an arm on the lamp post beside it: the arm, the cloth between two rods, a fringe)
      const [px, pz] = [-31.5, 36.2], ya = y0 + o.sy, dx = o.x - px, dz = o.z - pz, L = Math.hypot(dx, dz) + 0.5, ry = Math.atan2(-dz, dx);
      B.add(bbox(L, 0.07, 0.07, 0.02, 1), brass, px + Math.cos(ry) * L / 2, ya + 0.06, pz - Math.sin(ry) * L / 2, 0, ry, 0);
      B.add(bbox(0.95, 0.05, 0.05, 0.015, 1), brass, o.x, ya - 0.06, o.z, 0, ry, 0); B.add(bbox(0.86, 1.5, 0.025, 0.008, 1), clothM, o.x, ya - 0.83, o.z, 0, ry, 0);
      B.add(bbox(0.95, 0.05, 0.05, 0.015, 1), brass, o.x, ya - 1.6, o.z, 0, ry, 0); break;
    }
    case 'roof': box(ex, o.sy, ez, K.plankM, y0, 0.04); break;
  }
}

// Mosquibee's plank bridge: a handrail down each side, a post at every second plank (and at both ends), open where the
// steps come up to it (gap: local x from, to; on the side toward -z). decks: its planks [{x, z, top, w}], west to east
export function bridgeRails(K, planks, gap, eastOpen = false) {
  const { B, bbox, cyl, plankM, col } = K, H = 0.98;
  for (const side of [-1, 1]) {
    const posts = planks.filter((p, i) => i % 2 === 0 || i === planks.length - 1).map((p) => ({ x: p.x, y: p.top, z: p.z + side * (p.w / 2 - 0.09) }));
    if (side > 0 && eastOpen) posts.pop();   // (?mosqlift=old: the plank steps leave the bridge there)
    if (side < 0 && gap) {   // (a post at each jamb of the opening)
      const at = (x) => { const q = planks.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)); return { x, y: q.top, z: q.z + side * (q.w / 2 - 0.09) }; };
      for (let i = posts.length - 1; i >= 0; i--) if (posts[i].x > gap[0] - 0.3 && posts[i].x < gap[1] + 0.3) posts.splice(i, 1);
      if (gap[0] > planks[0].x - 0.3) posts.push(at(gap[0])); posts.push(at(gap[1])); posts.sort((a, b) => a.x - b.x);
    }
    for (const p of posts) { B.add(cyl(0.055, 0.065, H + 0.12, 7), plankM, p.x, p.y + H / 2 - 0.04, p.z); B.add(cyl(0.085, 0.085, 0.07, 7), plankM, p.x, p.y + H + 0.05, p.z); }
    for (let i = 0; i < posts.length - 1; i++) {
      const a = posts[i], b = posts[i + 1]; if (side < 0 && gap && a.x >= gap[0] - 0.01 && b.x <= gap[1] + 0.01) continue;
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz), ry = Math.atan2(-dz, dx), rz = Math.asin(dy / L), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, cz = (a.z + b.z) / 2;
      for (const h of [0.48, 0.92]) B.add(bbox(L, 0.075, 0.06, 0.02, 1), plankM, cx, cy + h, cz, 0, ry, rz);
      col({ type: 'box', x: cx, z: cz, hw: Math.hypot(dx, dz) / 2, hd: 0.07, rot: ry, top: Math.max(a.y, b.y) + H, bottom: Math.min(a.y, b.y) - 0.1, noStand: true });
    }
  }
}
