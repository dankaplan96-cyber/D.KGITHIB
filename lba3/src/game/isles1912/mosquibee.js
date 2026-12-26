// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): Mosquibee (MOSQUIBE.ILE; origin (2560, 1800)).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import { isle1912 } from './common.js';

// the island's places (island-local metres): the hives (the arrival faces them) and the great hive, the meadow, the head
// of the steps down to the plank bridge, the bridge's near end and the honey islet across it (depth.js's far-side spot
// 'honey')
export const ANCHORS = {
  hives: { x: 27, z: -6 }, greatHive: { x: 27, z: -11 }, meadow: { x: 30, z: -30 }, stepsHead: { x: 20.2, z: 31.9 },
  bridgeHead: { x: 7.5, z: 28.4 }, honeyIslet: { x: -12.5, z: 23.0 },
};
const A = ANCHORS;

// MOSQ-812 (a player on itch, 8.12, stuck on Mosquibee's plank bridge; the user: "at the bridge's end it isn't clear
// where to go, it isn't a path"): the bridge's east end (the near shore) stood in a rock pocket 4-6 m under the island's
// top with no way up: from the top he could drop onto the bridge or the honey islet and never walk back to the shuttle.
// A flight of dressed steps on from the bridge's line up the bank to the top. ?mosq812=old: as before
export const MOSQ812 = typeof location === 'undefined' || !/[?&]mosq812=old\b/.test(location.search);
// ISLES-1912 (docs/lba-maturity/ISLES-1912.md, Mosquibee): the original's doors, its outdoor scenes' (105, 103) scene
// changes, island-local m. DOORS1912 (as Knartas's): a house of ours (its middle), the wall its door is on now ([x, z]
// outward), how far along that wall from its middle, and the original's door (x, z, the scene it led to). The ids (the
// house's middle) are as before: every room, route and save is as it was. The hive keepers' hall is the original's Nest
// (106): its door on the south wall, toward the curing cells' terrace (the original's 4.4 m up, ours on the hall's floor,
// as Knartas's scene 143). The honey room's door is 0.6 m from the original's Upper Exit (149): not moved. EXTRA1912 (as
// Otringal's: x, z, our floor y, the scene): the Upper Exit's hatch in the honey islet's mound, under the timber frame we
// draw as walls; no house of ours there: a SHUT door on the frame's west wall (extraOn1912: a wall at least 2.5 m tall
// takes it, zislands.js), its own sign and line (ihomes.js).
export const DOORS1912 = [[25.75, 15.32, 0, 1, 0.36, 26.11, 20.12, 106]];
export const EXTRA1912 = [[-35.53, 25.25, 15.3, 149]];
// (the hatch's door way: the original's hatch is one sample of its ground, 13.38 m at (-35.96, 25.68), 1.9 m under the
//  frame's terrace (15.30 m) our door stands on; the samples before the door are set to the terrace's height, as a house's
//  door way is cut to its floor (zislands.js analyse), so the ground before it is level and no pit is left at its foot)
const LEVEL1912 = [[-35.96, 23.97], [-35.96, 25.68], [-35.96, 27.4]], LEVEL1912_Y = 1530;
const layout1912 = (L) => {
  if (!NEW1912) return L;
  const h = L.heights.slice(), x0 = -((L.nx - 1) * L.cell) / 2, z0 = -((L.nz - 1) * L.cell) / 2;
  for (const [x, z] of LEVEL1912) h[Math.round((z - z0) / L.cell) * L.nx + Math.round((x - x0) / L.cell)] = LEVEL1912_Y;
  return { ...L, heights: h };
};
const face1912 = (o) => {
  if (!NEW1912) return null;
  const d = DOORS1912.find((q) => Math.abs(q[0] - o.x) < 0.1 && Math.abs(q[1] - o.z) < 0.1);
  return d ? { face: [d[2], d[3]], w: d[4] } : null;
};

export const STYLE = {   // the Mosquibees' honey island: a hive meadow on the broad top, flower beds and hives on the ledges
  keepClear: [[18.8, 24.5, 26.4, 30.0]],   // (MOSQLIFT-812: the lift's landing on the hilltop, local metres)
  // (ZEELICH-1 item 6: LBA2 has the Mosquibees under the gas: a warmer, hazier light; mild, the meadow keeps its colour)
  env: { fog: '#e2c8a8', sun: '#ffe0b0', hemiSky: '#f0dcc4', hemiGround: '#8a6a4a', sunI: 2.2, hemiI: 1.15, fogRange: [75, 280] }, gradeTint: [1.02, 0.99, 0.93], cloudTint: ['#fff0dc', '#fff2e0', '#fff4e8'],
  mainNear: { x: 28, z: -20 },
  // (ISLES-BAR: the hive keepers' hall stands on the ledge 13 m under the meadow's east edge, which nothing reached: a
  //  honey hoist down the cliff, the Mosquibees' own way for the jars)
  hoists: [{ id: 'mb_hoist', tower: [20.3, 9.8, Math.PI], h: 14.5, w: 2.0, head: [17.6, 9.8], foot: [22.5, 9.9] }],
  // (BRIDGES: the plank bridge to the honey islet ends 3–5 m over the honey room's yard, which was cut down to the room's
  //  door: a flight of steps from the bridge's south edge, by its last planks but one, down into the yard)
  flights: [{ a: [-8.51, 21.6], b: [-8.51, 27.25], w: 1.2, deck: true }, { a: [10.9, 30.3], b: [18.2, 30.3], w: 1.4, m812: true, hug: true }],
  trees: '#fff0b8', ground: ['#eef2a0', '#f4e890', '#e8d8b0'], pave: 'concrete', paveAt: () => false,
  walls: ['#fff4d8', '#f8e8c0', '#f4f0e0'], domes: [['#d89a30', '#ffe6a8'], ['#c8a020', '#fff0a0']],
  target: { x: A.hives.x, z: A.hives.z, word: 'HIVES' }, near: 12, far: 30,
  crates: 'nectar', lines: ['#f0c030', '#f4eee0', '#e8608a', '#9ad0b0'], flowerTrees: true,
  // (ISLES-1912: the doors on the original's spots; ?isles1912mosquibee=old: as before)
  face1912, get extraDoors1912() { return NEW1912 ? EXTRA1912 : null; }, extraOn1912: ['wall'], layout: layout1912,
  landmark(api) {
    const g = api.near('greatHive', A.greatHive.x, A.greatHive.z, 0, {}, 3);
    return [g ? { x: g.x, z: g.z + 4.0, word: 'HIVES', at: g } : { ...api.S.target }];
  },
  dress(api) {
    // rows of hives on the meadow, flower beds between them, a honey stall, nectar crates
    api.open('hive', 10, { lo: 2.0, space: 3.2, around: { x: 26, z: -22, r: 20 }, face: api.S.target });
    api.open('flowerBed', 6, { lo: 2.2, space: 5, around: { x: 26, z: -24, r: 20 }, opts: (i) => ({ w: 2.6, d: 1.2, colors: [['#f0c030', '#e8608a', '#f4eee0'], ['#c050d0', '#f0c030'], ['#e8343a', '#f4eee0', '#f0c030']][i % 3] }) });
    api.open('stall', 1, { lo: 3.0, space: 8, around: { x: 22, z: -14, r: 10 }, face: api.spawn, opts: () => ({ goods: 'honey', a: '#f0c030', b: '#fff4e0', seed: 5 }) });
    api.open('crates', 5, { lo: 1.6, space: 4, around: { x: 28, z: -18, r: 20 }, opts: (i) => ({ kind: 'nectar', n: 2 + (i % 3), seed: i + 1 }) });
    api.open('honey', 4, { lo: 1.4, space: 4, around: { x: 28, z: -18, r: 20 } });
    // the ledges below: hives and beds where the ground is flat (seen from the meadow's edge)
    api.ledges(['hive', 'flowerBed', 'hive', 'honey', 'crates'], 16, { space: 3.5, opts: { kind: 'nectar', colors: ['#f0c030', '#e8608a', '#f4eee0'] } });
    api.street({ benches: 3, clutter: 4, kinds: ['honey', 'crates', 'planter'], lamps: 10, doors: 0.8, banners: 0, lines: false, fillSpacing: 8 });
    api.signs([{ word: 'MEADOW', x: A.meadow.x, z: A.meadow.z }]);
    // (MOSQ-812 / HONEY-812, the user: "why go there at all?": a post at the head of the steps down to the plank bridge,
    //  its arms to the honey islet (down the steps) and back to the shuttle)
    if (MOSQ812) api.near('signpost', A.stepsHead.x, A.stepsHead.z, 0, { any: true, slopeGap: 0.4, flat: 0.6, boards: [{ text: 'HONEY ISLET', tx: 10.3, tz: 28.2 }, { text: 'SHUTTLE', tx: api.pad.x, tz: api.pad.z }] }, 3);
  },
};

// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912mosquibee=old: the island as before its branch)
export const NEW1912 = isle1912('mosquibee');
