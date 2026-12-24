// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): The Lift Dock (ASCENCE.ILE; origin (4210, 1800)).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import { isle1912, at167 } from './common.js';
import { W167 } from '../world167.js';   // (WORLD-167z)

// the island's places (island-local metres): the lift (the arrival faces it), its tower, the crane over the east deck
export const ANCHORS = {
  lift: { x: -3.8, z: 7.2 }, tower: { x: -3.83, z: 3.33 }, crane: { x: 9.4, z: 3.3 },
};
const A = ANCHORS;

// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912liftdock=old: the island as before its branch)
export const NEW1912 = isle1912('liftdock');
// ISLES-1912 (docs/lba-maturity/ISLES-1912.md, the Lift Dock). The original's one way out of its outdoor scene is the lift's
// front, and ours is there; what was wrong is what stood in the ways of our own:
//  - the east stair (ours) came up against the original's goods: two jars and a small crate shut its head, so the way round
//    from the cargo deck to the lift ended on the top step. The jars stand by the crates now, a lane open along the rail;
//  - our goods stood in the middle of the long deck, so a key held toward the cargo deck ran into one after another. They
//    stand along the rails and against the big crates now;
//  - a jump over a rail left him on its outer side, held there till he jumped again (overRail1912).
// The original's goods: [body, x, z, new x, z] (raw decor; done before CLUTTER-613's own moves, which
// then don't find the second and the last)
const GOODS1912 = [
  [21, 2.35, 7.6, 2.52, 6.13],   // the jar at the stair's head: against the crates beside it
  [22, 0.75, 8.13, 0.6, 1.9],    // the jar by the rail (it stood half over the edge): into the gap in the crates by the tower
  [22, 3.1, 1.82, 2.45, 1.82],   // the jar on the east rail's line, the rail through it: inside the rail
  [21, 0.43, -1.39, 0.25, 3.22], // the jar 19 cm into the lift frame's leg, no room between it and the crate: with the other jars
];
// ours: [kind, x, z as dealt, new x, z, new heading]
const MOVED1912 = [
  ['barrels', -11.9, 13.6, -10.05, 13.2, -Math.PI / 2], ['barrels', -6.4, 14.1, -6.55, 16.5, 1.88],
  ['crates', -3.4, 13.1, -0.2, 17.2, 0], ['crates', -2.4, 16.1, -2.5, 17.1, Math.PI], ['crates', -0.4, 13.6, 0.78, 10.62, Math.PI],
  ['crates', 3.6, 14.6, 3.7, 13.2, Math.PI], ['crates', 7.6, 14.6, 10.15, 15.3, Math.PI],
  ['cageLamp', 8.1, 7.6, 6.9, 8.75, Math.PI],   // (it stood a step before the east stair's foot)
];
// (zislands.js: S.settle1912 on the finished plan, so the seeded draw deals every other piece where it was; S.grade1912 on
//  the layout that is built, not on the one the pieces are dealt over)
function settle1912(items) {
  for (const [kind, x, z, nx, nz, ry] of MOVED1912) { const q = items.find((o) => o.kind === kind && !o.m1912 && Math.hypot(o.x - x, o.z - z) < 0.1); if (q) { q.x = nx; q.z = nz; q.ry = ry; q.m1912 = true; } }
}
const goods1912 = (L) => ({ ...L, decor: L.decor.map((o) => { const g = GOODS1912.find(([b, x, z]) => at167(o, b, x, z)); return g ? [g[3], g[4], ...o.slice(2)] : o; }) });
// an old save made on what was open deck, where one of these stands now: out to the open deck beside it. Island-local
// [x, z, reach, open x, z]; null: the spot is kept
const SANE1912 = [
  [2.52, 6.13, 1.0, 2.3, 7.4], [0.6, 1.9, 1.2, -1.0, 1.9], [2.45, 1.82, 1.3, -1.0, 1.9], [0.25, 3.22, 1.0, -1.0, 3.2],
  [-10.3, 13.2, 1.1, -11.6, 12.4], [-6.4, 16.5, 1.2, -6.4, 15.0], [-7.4, 15.5, 0.5, -6.4, 15.0], [-0.2, 17.2, 1.2, -0.2, 15.9], [-2.5, 17.1, 1.55, -2.5, 15.5],
  [0.78, 10.62, 1.5, 0.2, 12.1], [3.7, 12.9, 1.4, 3.7, 14.6], [10.15, 15.3, 1.3, 9.6, 13.9], [6.9, 8.75, 0.6, 7.6, 8.2],
  [-8.35, 17.4, 0.6, -6.4, 15.0], [1.5, 17.5, 0.4, 0.8, 15.7],   // (between the rail and a crate of the original's)
];
// The rails. A run and a jump took him over one and down on the deck's edge outside it, where a held key moved him neither
// way (the edge held him on one side, the rail on the other) until he jumped again. An unseen stop stands on each rail,
// above a jump's reach, as over the harbour's rails (island.js lipGuards): he bumps against it and stays on the deck. The
// ball and the camera pass. Not across a stair, where a rail's end reaches in under his feet.
// The same over the stacks of crates by the rails (their solids' x, z, half sizes): nobody can stand on them, and one who
// jumped on one sank in and was pushed out against the rail behind it.
const OVER1912 = [[10.15, 15.3, 0.77, 0.39], [-2.5, 17.1, 0.99, 0.4], [3.7, 12.88, 0.76, 0.7], [0.78, 10.62, 0.98, 0.39], [-0.2, 17.2, 0.78, 0.4]];
const UNSEEN = { noStand: true, seeThrough: true, noBall: true, camSkip: true, noCamOcc: true, fill: true };
function overRail1912({ ax, az, bx, bz, y, nx, nz, onStair, col, R }) {
  if (!R.rails1912) { R.rails1912 = []; for (const [x, z, hw, hd] of OVER1912) col({ type: 'box', x, z, hw, hd, rot: 0, top: 9.7, bottom: 5.9, ...UNSEEN }); }
  const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len; let t0 = -0.08, t1 = len + 0.08;
  while (t0 < t1 && onStair(ax + ux * t0, az + uz * t0)) t0 += 0.05;
  while (t1 > t0 && onStair(ax + ux * t1, az + uz * t1)) t1 -= 0.05;
  if (t1 - t0 < 0.1) return;
  const t = (t0 + t1) / 2, x = ax + ux * t, z = az + uz * t, h = (t1 - t0) / 2;
  col({ type: 'box', x, z, hw: h, hd: 0.12, rot: Math.atan2(-uz, ux), top: y + 4.2, bottom: y + 1.0, ...UNSEEN });
  R.rails1912.push({ x, z, h, ux, uz, nx, nz });
}
// (a save made outside a rail: in over it, 0.56 m from its line)
function offRail1912(rails, x, z) {
  for (const q of rails) { const dx = x - q.x, dz = z - q.z, s = dx * q.nx + dz * q.nz; if (s > -0.4 && s < 0.7 && Math.abs(dx * q.ux + dz * q.uz) < q.h + 0.3) return { x: x - q.nx * (s + 0.56), z: z - q.nz * (s + 0.56) }; }
  return null;
}
export function saneSpot1912(x, z, rails = []) {
  const at = offRail1912(rails, x, z), [px, pz] = at ? [at.x, at.z] : [x, z];
  const q = SANE1912.find(([a, b, r]) => Math.hypot(px - a, pz - b) < r); return q ? { x: q[3], z: q[4] } : at;
}


export const STYLE = {   // the original's ASCENCE: a cargo lift dock on stilts at the cloud line — decks at 5.5 and 6.7 m, the
  // lift tower on the upper deck, a crane over the east deck, crates stacked, a cloud barge alongside. Ours: the
  // shuttle's landing deck on the west, two stairs up to the upper deck, rails, the tower's working cage.
  decks: true, floors: [1, 9, 15, 19, 14, 32],
  extraDecor: [[-15.55, 13.9, 4.58, 12.1, 0.9, 10.0, 0, 'building', 990]],
  stairs: [{ ax: -6.2, az: 11.4, bx: -6.2, bz: 8.1, w: 2.2, y0: 5.48, y1: 6.74, n: 6 }, { ax: 7.0, az: 7.3, bx: 3.2, bz: 7.3, w: 1.9, y0: 5.48, y1: 6.74, n: 6 }],
  // (the original's lift tower 0/4/5, its piers 6/7/8, rails and beams 10–13/30, the crane 23–29, the pad 35, lamps 2/3)
  shape: (o) => ([0, 4, 5, 10, 11, 12, 13, 30, 23, 24, 25, 26, 27, 28, 29, 35, 2, 3].includes(o.body) ? 'skip' : [6, 7, 8].includes(o.body) ? 'pier'
    : [1, 9, 15, 19, 14, 32, 990].includes(o.body) ? 'deck' : o.body === 31 ? 'hulk' : [17, 20].includes(o.body) ? 'crate' : [21, 22].includes(o.body) ? 'jar' : null),
  hulk: { y: 0.95, h: 7.5 },
  trees: '#e0e8e4', ground: ['#d8dcc0', '#ccd0b4', '#d8ccb8'], pave: 'concrete', paveAt: () => false,
  walls: ['#e8dcd0', '#d8dce0', '#f0e4d8'], domes: [['#2f8a9a', '#a8e8ee'], ['#d89a30', '#ffe6a8']],
  target: { x: A.lift.x, z: A.lift.z, word: 'LIFT' }, near: 8, far: 22, D: [7.5, 7, 6.5, 6], ahead: 3, padClear: 2.6, padSlope: 0.6, padR: 3.4, padIn: (x) => x < -11,
  crates: 'cargo', lines: ['#f0c040', '#2f8a9a'],
  landmark(api) {
    const pois = [{ ...api.S.target, at: { x: -3.8, z: 3.3 } }];
    api.add('liftTower', A.tower.x, A.tower.z, 0, { h: 11, w: 3.4 });
    // (WORLD-167z: the original's two steel legs either side of the tower, x -7.65 and 0, their girders; the crate by
    //  the west leg (WEDGE-612's) and the tower's lever stay clear of its columns)
    if (W167) api.add('liftFrame', -3.83, 2.65, 0, {});
    const c = api.add('crane', A.crane.x, A.crane.z, Math.PI / 2, { h: 7, jib: 6.5 });
    pois.push({ x: 9.4, z: 6.8, word: 'CARGO DOCK', at: c });
    return pois;
  },
  dress(api) {
    for (const [x, z, ry, c] of [[-26, 6, 0.3, '#c84a3a'], [-25, 21, -0.2, '#2f7f86'], [-12, 25, 1.6, '#d89a30'], [16, 17, 1.2, '#7a3a8a']]) api.add('skiff', x, z, ry, { color: c });
    api.open('crates', 6, { lo: 0.9, space: 3, around: { x: 0, z: 12, r: 14 }, opts: (i) => ({ kind: i % 2 ? 'cargo' : 'wood', n: 2 + (i % 3), seed: i + 21 }) });
    api.open('barrels', 3, { lo: 0.9, space: 4, around: { x: -14, z: 14, r: 8 } });
    api.open('warn', 2, { lo: 1.0, space: 6, around: { x: 4, z: 12, r: 10 }, face: api.spawn, opts: (i) => ({ text: ['MIND THE EDGE', 'CRANE AREA'][i] }) });
    api.open('cageLamp', 5, { lo: 1.0, space: 6, around: { x: -4, z: 10, r: 18 } });
    api.giver(['money', 'life'], -3.8, 12.5, 1);
    api.signs([{ word: 'CARGO DOCK', x: 9.4, z: 6.8 }]);
  },
  // (ISLES-1912: the goods out of the ways; an old save where one stands now: main.js applySave; ?isles1912liftdock=old: as before)
  settle1912: NEW1912 ? settle1912 : null, grade1912: NEW1912 ? goods1912 : null, overRail1912: NEW1912 ? overRail1912 : null,
  extra: NEW1912 ? (api) => { const o = api.group.position; api.R.saneSpot = (at) => { const q = saneSpot1912(at.x - o.x, at.z - o.z, api.R.rails1912); return q && { ...at, x: o.x + q.x, z: o.z + q.z }; }; } : undefined,
};
