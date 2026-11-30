// P203 CLUTTER-203 (the user, 29.11: "check the world isn't cluttered with objects — e.g. Citadel's harbour has too much
// stuff"; docs/lba-maturity/CLUTTER-203.md): a calmer, more readable world, LBA2's clear spaces. Remove or thin, never add.
// Behind the URL switch ?clutter203=1 until the user approves the pictures; ?clutter203=old (the default until then) is the
// world exactly as before: every builder asks CL203.on and, off, does what it always did. Read once, at load. Nothing is
// saved and no flag is added: an old save loads into either world.
//
// AREAS203: the seven areas of the pass (census and pictures: tools/clutter203-census.mjs, tools/clutter203-shots.mjs),
// in each region's own frame (Citadel: the world; a region: its group's position), boxes [[x0, z0, x1, z1], ...].
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('clutter203'); } catch { return null; } })();
export const CL203 = { on: Q !== 'old' };   // (the user approved the pictures 30.11: the default; ?clutter203=old the world before)

export const AREAS203 = [
  { id: 'harbour', name: "Citadel's harbour", region: 'citadel', box: [[-124, 26, -74, 60]] },
  { id: 'square', name: 'The plaza / well square', region: 'citadel', box: [[-58, -20, -26, 8]] },
  { id: 'lane', name: 'The lane', region: 'citadel', box: [[-56, 8, -32, 76]] },
  { id: 'kesh', name: "Kesh's plaza", region: 'desert', box: [[-62, -6, -30, 16]] },
  { id: 'portludo', name: 'Port Ludo', region: 'desert', box: [[-100, -8, -62, 12], [-62, -30, -36, -6]] },
  { id: 'zeelich', name: "Zeelich's street", region: 'zeelich', box: [[-54, -14, 6, 14]] },
  { id: 'ballastra', name: "Ballastra's harbour", region: 'ballastra', box: [[-90, -90, 90, 90]] },
];
export const inArea203 = (A, x, z) => A.box.some((b) => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3]);

// ---------------------------------------------------------------- what the switch leaves out (docs/lba-maturity/CLUTTER-203.md)
// Each builder still takes its random draws for a piece it leaves out, so nothing built after it moves; citydress.js keeps a
// left-out piece's ground reserved (its fit), so no later piece shifts or appears where it stood. Its collider goes with it.
// CUT203[kind]: [x, z, r] — a piece of that kind whose place is within r m of (x, z) is left out (Citadel: world metres;
// the harbour's own pieces: island.js buildHarbour's design frame, as its calls give them).
// (the second pass: the benches whose bins are left out, ZEELICH_SEATS [x, z], island-local: the plaza's west bench and the
//  street bench at the plaza's north-west corner)
const BENCH_BINS = [[-31, 2.2, 0.3], [-31, -4.6, 0.3]];
const CUT203 = {
  // Citadel's harbour (island.js buildHarbour, design frame): the corner's crate stacks, three for one; the barrels by the
  // harbour master's shed, four for two (the two inside the quay-barrels giver stay)
  harbourCrates: [[-71.6, -11.6, 0.3], [-72.6, -10.6, 0.3]],
  harbourBarrels: [[-72.3, 6.1, 0.3], [-70.3, 6.2, 0.3]],
  // townlife.js: the three spare Esmer crates by the held one: set on the ground below the sea wall's edge (their collider's top
  // 0.76 m, the quay at 2.47), out of sight from the quay: a buried leftover
  esmerSpares: [[-108.15, 31.9, 0.6]],
  // citydress.js (world): the street bins by the quay's bench and the lane's benches; the tub past the lane's second bench
  // (kept: every bench, every container bin of containers.js, the notice boards, the info stand, the fountain, the sign
  // posts, the carts — each has a prompt or names a place; the square's two bench bins never stood: the fit skips them)
  bin: [[-110.5, 40.4, 2.0], [-47.8, 19.5, 2.0], [-50.8, 34.4, 0.8], [-43.3, 43.4, 2.0]],
  tub: [[-43.3, 43.4, 2.4]],
  // Ballastra's harbour (ballastra/harbor.js, the region's frame): two of the cargo quay's four crate stacks (the one by the
  // net racks and the one between crane B and the rest); the stacks by crane A's barge and by crane B's load stay
  blCrates: [[15.4, -1.6, 0.3], [18.2, -6.4, 0.3]],
  // the second pass (the user's picks of 30.11, CLUTTER-203.md "Second pass"). Zeelich's plaza (island-local): the bins at
  // its two benches (zeelich29.js: the bench whose bin it is; its spot stays reserved in the fit) and the lamp on its east
  // side whose twin, the plaza's own lamp, stands 1.3 m off (zeelich.js buildStreetFurniture). Its glass and collider go
  // with it; the night's glow site there stays: lightlamps.js merges bulbs closer than 1.6 m, so the twins always shared
  // one pool, now the remaining lamp's (69 sites in Zeelich with it and without it)
  zlBenchBin: BENCH_BINS,
  zlLamp: [[-18, 4.1, 0.3]],
};
// the second pass: residents' stops left out of their rounds (walkrounds.js): Brix's and Tibbo's at the well, beside
// Gilbert's place. Both keep their other stops; a resident's round is not saved, nobody else's draws change
const STOPS203 = new Set(['brix_well', 'tibbo_well']);
export const stopCut203 = (id) => CL203.on && STOPS203.has(id);
// the second pass: Tobb's crate pile on Citadel's quay (townbusy.js): 4 crates when full, not 6 (his round, the pile's
// place, its slots and its collider's footprint unchanged; 4 is a state the pile showed already, after two trips)
export const quayFull203 = (n) => (CL203.on ? 4 : n);
export function cut203(kind, x, z) {
  if (!CL203.on) return false;
  const L = CUT203[kind]; if (!L) return false;
  return L.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
}
