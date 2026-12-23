// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): Celebration Island (CELEBRAT.ILE ground, CELEBRA2.ILE's risen figure; origin (2890, 1800)).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import { isle1912 } from './common.js';
import { CELEB166, FIG as FIG166, figSurface, templeLook, lavaChannels } from '../celeb166.js';   // (CELEB-166: Celebration nearer the original; ?celeb166=old)

// the island's places (island-local metres): the great figure on the festival square
export const ANCHORS = {
  figure: { x: 2.2, z: 0.6 },
};
const A = ANCHORS;

// (CELEB-166 pass 2: the sun from the south-south-west, not the regions' north-west: the figure faces
//  south, and the play camera looks north at it from the landing and the square; under the old sun its whole front was in
//  shade and the grey granite read dark brown)
//  (and a whiter sun and sky light: under the old warm pair the grey stone read a warm brown)
const CEL166_ENV = { fog: '#f0ccb8', sun: '#fff0e2', hemiSky: '#eee6ea', hemiGround: '#6e6264', sunI: 2.5, hemiI: 1.3, fogRange: [80, 290], sunDir: [-0.4, 0.75, 0.55] };   // (CELEB-166)
export const STYLE = {   // Celebration Island: the original's ground (CELEBRAT) with the great figure of its later state
  // (ZEELICH-1 item 6: the volcano's island: a warm haze, the light lava-tinted)
  env: CELEB166 ? CEL166_ENV : { fog: '#f2cbb4', sun: '#ffd8b0', hemiSky: '#ffdcc8', hemiGround: '#a05a44', sunI: 2.5, hemiI: 1.25, fogRange: [80, 290] }, gradeTint: CELEB166 ? [1.01, 0.99, 0.97] : [1.04, 0.98, 0.93], cloudTint: ['#ffe2d4', '#ffe8dc', '#fff0e4'],
  // (CELEB-166: LBA2's dark volcanic rock: the cliffs a cooler, darker stone, the turf an ashier green, the light's
  //  bounce off the ground less red, so the grey figure reads grey)
  ...(CELEB166 ? { rock: '#a29ea8', rockHi: '#b4b0b8' } : {}),   // (pass 2: less violet, nearer the original's dark grey)
  // (CELEBRA2's new objects, kept as "risen"): twelve years on the figure still stands, its pit filled and paved
  // round its feet, and the island holds its festival there — masts round it, garlands up to the figure
  trees: '#ffd8ec', ground: CELEB166 ? ['#c2c8a0', '#b6bc96', '#d0c2b2'] : ['#e4f4b0', '#d8eca8', '#ecdcc0'], pave: 'cobble', paveAt: (x, z) => Math.hypot(x - 2, z - 1) < 10, paveSlope: 0.3,   // (REVIEW-ZEELICH-ART (e): the plaza's paving ran over the rock's slopes in sharp folds)
  walls: ['#fff0f4', '#f6dce6', '#fbf0e0'], domes: [['#c84a7a', '#ffc8dc'], ['#d89a30', '#ffe6a8']],
  // the figure's parts (CELEBRA2: 17 the body, 18 its back, 16 the head, 20 the crest, 12 + 19 + 21 a staff), set
  // on the paved plaza (9.5 m; they stood on the pit's floor at 6.5 m), numbered 800+ so they keep apart
  // (its body's box, 8.7 × 11.2 m, holds the arms and the robe's spread; our figure stands on a round base of
  // 7.2 m in the box's middle, so the plaza round it stays walkable)
  layout: (L) => ({ ...L, decor: [...L.decor, ...(L.risen || []).filter((o) => [12, 16, 17, 18, 19, 20, 21].includes(o[8]) && Math.hypot(o[0] - 2.2, o[1] - 0.6) < 9).map((o) => o[8] === 17 ? [2.2, 0.6, +(o[2] + 2.99).toFixed(2), 7.2, o[4], 7.2, o[6], o[7], 817] : [o[0], o[1], +(o[2] + 2.99).toFixed(2), o[3], o[4], o[5], o[6], o[7], 800 + o[8]])] }),
  shape: (o) => (o.body === 817 ? 'colossus' : o.body === 812 ? 'staff' : o.body > 800 ? 'skip' : CELEB166 && o.body === 1 ? 'templeGate' : null),
  // (CELEB-166: the original's temple building in grey stone; its west door's frame round the store's door)
  house: CELEB166 ? (o) => (o.body === 0 ? templeLook() : {}) : undefined,
  extra: CELEB166 ? lavaChannels : undefined,   // (CELEB-166 pass 2: the original's red lava channels down the volcanic slopes)
  colossus: { x: A.figure.x, z: A.figure.z, h: 28.3, r: 3.3 },
  target: { x: A.figure.x, z: A.figure.z, word: 'THE FIGURE' }, near: 7, far: 18, D: [7, 6.5, 6, 5.5, 5], ahead: 7.5, padClear: 3.0, padSlope: 1.4, padR: 3.2,
  crates: 'wood', lines: ['#e8608a', '#f0c040', '#3fa8b8', '#f4eee0', '#9a5ac8'],
  landmark(api) {
    const C = api.S.colossus, pois = [{ ...api.S.target, at: { x: C.x, z: C.z } }];
    // masts round the pit, pennants from each to the next and garlands up to the figure
    const masts = [];
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; const m = api.near('pole', C.x + Math.sin(a) * 9.5, C.z + Math.cos(a) * 9.5, 0, { h: 5.6, flag: ['#e8608a', '#f0c040', '#3fa8b8', '#9a5ac8'][k % 4] }, 3); if (m) masts.push(m); }
    // (CELEB-166: the garlands' ends tied to the festival band round the figure's knees, on its robe)
    const end = (m) => { if (!CELEB166) return { x: C.x + (m.x - C.x) * 0.42, z: C.z + (m.z - C.z) * 0.42 }; const dx = m.x - C.x, dz = m.z - C.z, l = Math.hypot(dx, dz) || 1, r = figSurface(dx, dz, FIG166.band) + 0.22; return { x: C.x + dx / l * r, z: C.z + dz / l * r }; };
    masts.forEach((m, i) => { const n = masts[(i + 1) % masts.length]; if (masts.length > 2 && Math.hypot(m.x - n.x, m.z - n.z) < 14) api.line(m, 5.4, n, 5.4, { kind: 'pennants', sag: 0.6 }); api.line(m, 5.2, end(m), CELEB166 ? FIG166.band : 9.5, { kind: i % 2 ? 'garland' : 'lanterns', sag: 0.4 }); });
    return pois;
  },
  dress(api) {
    const C = api.S.colossus;
    api.open('stage', 1, { lo: 2.6, space: 8, around: { x: C.x, z: C.z, r: 18 }, face: C, opts: () => ({ w: 4.4, d: 2.4 }) });
    api.open('stall', 2, { lo: 2.6, space: 7, around: { x: C.x, z: C.z, r: 18 }, face: C, opts: (i) => ({ goods: ['fruit', 'cloth'][i], a: ['#e8608a', '#f0c040'][i], b: '#f8eee4', seed: i + 7 }) });
    api.open('boxPlanter', 4, { lo: 1.8, space: 5, around: { x: C.x, z: C.z, r: 16 }, opts: () => ({ len: 2.2 }) });
    api.street({ benches: 3, clutter: 4, kinds: ['planter', 'bin', 'jars'], lamps: 9, doors: 1, banners: 4, lines: true, lanterns: true, fillSpacing: 6 });
    api.giver(['money', 'magic'], C.x - 4.5, C.z + 6.5, 1);
    api.signs([{ word: 'FESTIVAL', x: C.x - 10, z: C.z + 6 }]);
  },
};

// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912celebration=old: the island as before its branch)
export const NEW1912 = isle1912('celebration');

// ISLES-1912 (docs/lba-maturity/ISLES-1912.md, Celebration): the original's doors, its outdoor scene's (95) two
// scene changes, island-local m: 93, the Temple, (-12.73, 4.07) 9.87 m up, the temple building's west door: ours is the
// lantern makers' store's (celebration--9-4), 1.36 m off: kept. 185, the Statue, (-1.23, 5.48) 20.57 m up, on the risen
// figure's hand beside its staff: the Dark Monk's temple's portal (celtemple.js, the cloud's 19.12 "the temple door S185
// moves") comes to the figure's dais on that side, its door 1.68 m from the original's in plan, the stair going down
// into the figure's base. Its middle 5.5 m from the dais' middle (FIG.plinth, (2.2, 0.15), r 4.65: the back corners on
// the dais' edge), turned -18.5 deg from south: between the staff (0.11 m clear of the plinth's side) and the departures
// board (0.17 m). a: the way it faces (0 south); ?isles1912celebration=old: on the plaza's north edge as before
// yAt: its height from the plaza 3.2 m before its middle (0.45 m over it, two steps up: the plaza rises away from the
// figure), not from the dais under its back
export const PORTAL1912 = NEW1912 ? { x: 0.45, z: 5.37, a: -0.3229, yAt: 3.2 } : null;
// (the planner's street dressing (lamps, bins, benches) kept off the portal and its steps: its box and 3 m out before
//  it, turned into the plan's axes, [x0, x1, z0, z1]. Wider or further out it moved the departures board or the plaza's
//  signpost: at this size no item, giver or sight moves)
STYLE.keep1912 = NEW1912 ? [[-2.39, 2.76, 3.5, 8.85]] : null;
