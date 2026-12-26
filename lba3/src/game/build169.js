// BUILD-169 (docs/lba-maturity/BUILD-169.md, 17.12, the owner: "every building stands in a logical way: where the door
// faces, columns, etc."): the survey of every door, column and stair in the open world of chapters 1-4 found four
// places where a building did not make sense. Data and small helpers here; the builders hold a guarded line each.
// Every door keeps its id, destination, trigger and spot. ?build169=old: the world exactly as before.
export const BUILD169 = typeof location === 'undefined' || !/[?&]build169=old\b/.test(location.search);

// 1. Otringal: two of the original's pieces stood before a house's door (zislands.js, after CLUTTER-613's moves).
//    [shape, world x, z of the piece (to 0.3 m), dx, dz, sz (a new depth along z, its south edge where it was)].
//    - the four stone planters with their frond trees (a 2.3 m square of them) 1.7-3.5 m before the big arched door at
//      (1849.6, 1785.3): the way in was a 1.5 m slot between them and the wall. Set 3.3 m east and 4 m north, on the
//      upper terrace above the house front, at the height they had (the terrace is that height).
//    - the stone slab on brass posts (1.9 m up, a ledge off the slope behind) stood across half of the door at (1853.8,
//      1854.8), its edge and two posts 1 m before the doorway. Its door-side half taken back: 1 m deep instead of 2,
//      clear of the doorway; it still rests against the slope it is reached from, the rock and the bush where they lay.
export const B169_MOVES = {
  otringal: [
    ['frond', 1851.9, 1785.29, 3.3, 4.0], ['frond', 1853.07, 1785.29, 3.3, 4.0], ['frond', 1851.9, 1786.46, 3.3, 4.0], ['frond', 1853.07, 1786.46, 3.3, 4.0],
    ['slab', 1856.45, 1853.72, 0, 0, 1.0],
  ],
};
export function move169(name, decor, ox, oz) {
  const list = BUILD169 && B169_MOVES[name];
  if (!list) return [];
  const done = [];
  for (const [shape, wx, wz, dx, dz, sz] of list) {
    const o = decor.find((q) => q.shape === shape && !q.b169 && Math.hypot(ox + q.x - wx, oz + q.z - wz) < 0.3);
    if (!o) continue;
    o.b169 = true;
    const from = [ox + o.x, oz + o.z];
    o.x += dx; o.z += dz;
    if (sz != null) { o.z -= (o.sz - sz) / 2; o.sz = sz; }   // (its south edge, against the slope behind, where it was)
    done.push({ shape, from, to: [ox + o.x, oz + o.z], ...(sz != null ? { sz } : {}) });
  }
  return done;
}

// (the planters were the searched piece of the original's giver there, containers.js ISLES_AT otringal #3: it moves
//  with them; else a new crate of its own was set against the store's wall, in the door's way again)
const B169_GIVERS = { 'otringal-c3': [3.3, 4.0] };
export const giver169 = (id) => (BUILD169 && B169_GIVERS[id]) || [0, 0];

// 2. Mosquibee: the two HONEY curing cells (ihomes.js, sealed) stand on a ledge 7 m over the hive terrace; their doors
//    faced the slope down to it, 1.6 m of level ground and then a fall the keepers could not climb. A flight of dressed
//    steps from each door down to the terrace (zislands.js doorStair, as KNARTAS-LEDGE's): the cells are reached again.
export const B169_STAIRS = {
  'mosquibee-37-38': { lo: -0.75, hi: 0.75, cheek: true },   // (MOSQCHEEK-1712, zislands.js: a cheek along each open side)
  'mosquibee-32-26': { lo: -0.75, hi: 0.75, cheek: true },
};
export const stairs169 = (id) => (BUILD169 ? B169_STAIRS[id] : null);

// 3. The Citadel: the barred door at the fort passage's north mouth (island.js tunnelMouth, OLD_DOORS.passageN, the
//    KEYS-CLOVER gate) had a landing and a step off its front, and the step led into a 2-4 m fall to the sea cliff.
//    The way to it is along the fort wall from either side. No step now: a low parapet with a coping along the landing's
//    front edge closes its cliff side (as CAVE-STAIR took the plateau door's steps away).
export const B169_PARAPET = new Set(['passageN']);
export const parapet169 = (id) => BUILD169 && B169_PARAPET.has(id);
