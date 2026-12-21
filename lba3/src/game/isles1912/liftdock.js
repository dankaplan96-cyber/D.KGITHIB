// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): The Lift Dock (ASCENCE.ILE; origin (4210, 1800)).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import { isle1912 } from './common.js';
import { W167 } from '../world167.js';   // (WORLD-167z)

// the island's places (island-local metres): the lift (the arrival faces it), its tower, the crane over the east deck
export const ANCHORS = {
  lift: { x: -3.8, z: 7.2 }, tower: { x: -3.83, z: 3.33 }, crane: { x: 9.4, z: 3.3 },
};
const A = ANCHORS;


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
};

// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912liftdock=old: the island as before its branch)
export const NEW1912 = isle1912('liftdock');
