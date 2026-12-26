// #68 stage 7 (docs/lba-maturity/PRINCIPAL-68.md "Stage 7"): Principal Island lived in to Citadel's level. The user, 9.12:
// a round of densifying the main island. `?p68s7=old` leaves the island exactly as stage 6 built it.
//   lanes    trodden lanes and two paved aprons in the terrain's own paint (no draw, no collider): the west village (the
//            shore road → the west houses → the locksmith's corner), the east houses (the soil road → the bandstand's
//            lawn → the shore road), the north farm (the Library road → the farm's two houses); the street from the quay
//            widened on both sides into a market. Stages 4–6 keep their scatter off them (principal68s3.js offPath).
//   market   three stalls along the street from the quay (bread, greens and fruit, pots), a flower cart, a bench, barrels,
//            crates and sacks behind the stalls; three stall keepers, a woman with a basket, a child, an old man on the bench
//   quay     two cargo points (a derrick at the quay's edge over a crate; a stack to carry to) and two dock hands who carry
//            between them; in chapter 8 while Doran's boat is in, they carry the families' bundles up from it instead
//   lawns    the west village: a mended fence with its tools, a ladder at a wall, a garden, a washing line, a cart, a bench;
//            the mill's yard (sacks, a cart, a trough, a bench) and the mill hand; the north farm's two fenced fields and a
//            farm hand; the east lawn: a garden, beds of flowers, a bench, a child at play
//   fog      the island is seen across from the ferry and the hills: the fog starts and ends further out there than on
//            Citadel (its far end, where things stop being drawn, moves less than its start)
// Performance: the hand-built parts join stage 1's merge (its materials and its 64 m cells: no draw of their own); the kit
// pieces join stage 2's list (one mesh per kit material: no draw of their own); the residents are the game's own
// (walkers.js: simulated near the hero, culled out of sight). Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { cached, pm } from './kit.js';
import { smoothstep, distToSegment } from '../engine/math.js';
import { P68S6 } from './principal68s6.js';
import { KCOL7 } from './principal68s7cols.js';
import { P68S7B, FLOORS7B, keepStone, TINT7B, coverCull, lawns7b } from './principal68s7b.js';   // (stage 7b: the paving laid into the ground)
import { loadProps130, props130 } from './props130.js';
import { loadProps133, props133 } from './props133.js';
import { loadProps134, props134 } from './props134.js';
import { NATURE142_KIT } from './nature142.js';
import { makeKit } from './kitpack.js';
import { CLUTTER613 } from './clutter613.js';   // (CLUTTER-613 part 6: `?clutter613=old`)
import { STALL_SPREAD, awningFade } from './awningfade.js';   // (STALL-SPREAD, row 355: the market stalls below; ?stallspread=old none of it)

export const P68S7 = typeof location === 'undefined' || !/[?&]p68s7=old\b/.test(location.search);
export const S7_ON = P68S7 && P68S6;   // (stage 6's switch already asks for every stage before it)
export const S7B_ON = S7_ON && P68S7B;   // (stage 7b, principal68s7b.js; `?p68s7b=old`: stage 7 as merged)
const LAWN7B = S7B_ON && (typeof location === 'undefined' || !/[?&]p68s7blawn=old\b/.test(location.search));   // (`&p68s7blawn=old`: stage 7b without its lawns and their four residents, to weigh them)
const BAKERWAY = typeof location === 'undefined' || !/[?&]bakerway=old\b/.test(location.search);   // (BAKERWAY-2412: the roster's p68_baker)
// the kits' pieces of every stage merged in cells of this many metres (principal68s2.js placer build), not one mesh per kit
// material for the whole island: a view draws the cells in front of it only (`&p68s7cell=N` to compare; 0: as stage 6)
export const S7_KITCELL = !S7_ON ? 0 : typeof location === 'undefined' ? 64 : +(/[?&]p68s7cell=(\d+)/.exec(location.search)?.[1] ?? 64);
const PI = Math.PI;
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

// ------------------------------------------------------------------ the lanes and the aprons (local metres)
// [x0, z0, x1, z1, half width, kind 0 soil / 1 paving]
export const S7_LANES = [
  // the west village: from the shore road up past the west houses and the green to short of the street at the locksmith's corner
  [-84, 60.6, -80, 49, 1.6, 0], [-80, 49, -76, 39, 1.6, 0], [-76, 39, -60, 39.8, 1.6, 0], [-60, 39.8, -51.5, 37, 1.3, 0],   // (between the washing line's posts)
  [-51.5, 37, -44, 33.2, 1.3, 0], [-44, 33.2, -40, 31.8, 1.6, 0], [-40, 31.8, -28, 36.4, 1.6, 0], [-28, 36.4, -20, 35.6, 1.6, 0], [-76, 39, -85.4, 36.2, 1.3, 0],
  // the east houses: from the soil road past the house by the can shy and Hilde's door to the shore road; a spur to a door
  [30, 16.6, 46, 30, 1.6, 0], [46, 30, 58, 37.2, 1.6, 0], [58, 37.2, 66, 47, 1.6, 0], [66, 47, 78, 50.5, 1.6, 0], [85, 45.2, 85.4, 35.6, 1.3, 0],
  // the north farm: from below the Library road up between the terraces' walls (narrower there, clear of them) to the farm's
  // two houses. (A soil lane stops short of a paved road, as a trodden path into a lawn: one joined to the paving on two
  // sides is a lot of bare earth boxed in by it, path-ends.mjs P140 LOT)
  [-64.05, -19, -64.05, -33, 1.2, 0], [-64.05, -33, -52, -43, 1.6, 0], [-52, -43, -24, -44.2, 1.6, 0], [-24, -44.2, 13, -41.6, 1.6, 0],
];
// [x0, z0, x1, z1(, 'unpainted')]: paving either side of the street from the quay, where the market stands (the west one
// flags only: painted, its corner left a strip of grass against the street's bend, path-ends.mjs GAP)
// and the fountain's square on the lawn by the tavern (S7_FOUNTAIN its middle; cobbles laid over it, the grass under them
// not painted: a painted square beside the street and the east road read as paving with a strip of grass between)
export const S7_FOUNTAIN = [-3.1, 32.1];
export const S7_APRONS = [[-2.6, 46.6, 9.6, 54.8], [-18.8, 42.4, -9.0, 48.2, 'unpainted'], [S7_FOUNTAIN[0] - 3, S7_FOUNTAIN[1] - 3, S7_FOUNTAIN[0] + 3, S7_FOUNTAIN[1] + 3, 'unpainted']];
const rectD = (x, z, r) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3]));
// the distance from (x, z) to the nearest lane's or apron's edge (negative inside)
export function s7LaneD(x, z) {
  let m = 1e9;
  for (const q of S7_LANES) m = Math.min(m, distToSegment(x, z, q[0], q[1], q[2], q[3]) - q[4]);
  for (const r of S7_APRONS) { const d = rectD(x, z, r); m = Math.min(m, d > 0 ? d : -Math.min(x - r[0], r[2] - x, z - r[1], r[3] - z)); }
  return m;
}
// the paint: [strength, kind] as principal68.js pathAt
export function s7PathAt(x, z) {
  let s = 0, k = 0;
  for (const q of S7_LANES) { const d = distToSegment(x, z, q[0], q[1], q[2], q[3]), v = smoothstep(q[4] + 0.7, q[4] - 0.5, d); if (v > s) { s = v; k = q[5]; } }
  for (const r of S7_APRONS) { if (r[4] || S7B_ON) continue;   // (stage 7b: no floor painted as paving; its worn band instead, principal68s7b.js s7bWearAt)
    const v = smoothstep(0.7, -0.5, rectD(x, z, r) - (r[0] < x && x < r[2] && r[1] < z && z < r[3] ? 0.5 : 0)); if (v > s) { s = v; k = 1; } }
  return [s, k];
}
// off the lanes and aprons by `pad` (stages 4–6's scatter keeps off them; principal68s3.js)
export const s7Off = (x, z, pad = 0.3) => s7LaneD(x, z) > pad;

// ------------------------------------------------------------------ the kits' pieces (principal68s3.js ext: placer, loader)
// (ORDER-146, kit146.json: the island's own stalls and goods, fountain and well, lamp-post, signpost, notice board, carts,
// bench and paving; read as kit126.json is, fetched with the island's other kits)
const KIT146 = makeKit('assets/poly/kit146.json', 'kit146');
export const EXT7 = {
  cols: KCOL7,
  load: () => [loadProps130(), loadProps133(), loadProps134(), NATURE142_KIT.load(), KIT146.load()],
  piece: { 130: (n) => props130(n.slice(4)), 133: (n) => props133(n.slice(4)), 134: (n) => props134(n.slice(4)), 142: (n) => NATURE142_KIT.piece(n.slice(4)), 146: (n) => KIT146.piece(n.slice(4)) },
};
// kit 146's bench with a back, for walkers.js seatPose (principal68s7cols.js k146benchBack: the seat 0.47 m up, the backrest's face 0.21 m behind, the
// seat's front edge 0.21 m before)
const BENCH146 = { seatY: 0.47, back: -0.21, front: 0.21 };

export function dressS7({ gy, col, clear, offPath, stops = [], ox = 0, oz = 0 }) {
  const state = { warn: [], count: {}, count7b: {}, spots: {}, taken: [], at: {}, pave: { laid: 0, left: 0 } };
  let into = state.count; const add = (k) => { into[k] = (into[k] || 0) + 1; };   // (stage 7b's lawns count into count7b)
  const near = (list, x, z, r) => list.some(([a, b]) => Math.hypot(a - x, b - z) < r);
  // what must stay clear: Hessa and Lio's places, the ferry's landing and the pier, the region's safe and sample points
  // (principal68.js R.npcSpots, R.spawn, R.safe, R.sample, in local metres)
  const KEEP = [[14, 75.8], [15.4, 74.6], [-6, 75], [-6, 60], [-30, 30], [-90, -15], [60, -39], [45, 0], [-6, 66], [-6, 45], [-30, 9], [-57, -9], [-90, -18],
    [30, 18], [63, -30], [63, -42], [90, 45], [114, 27], [-90, 60], [-120, 45]];
  const mine = [];   // (this stage's residents' stops: kept clear of what it places after them)

  const more = (K) => {
    const { put, MS, built, place, box, POST, ico, leaf, leaf2, bloom, PET, crop, cropM, soil, fence, plot } = K;
    const taken = state.taken, free = (x, z, r) => !taken.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r), take = (x, z, r) => taken.push([x, z, r]);
    const doorsAt = built.map((b) => { const k = b.o.d / 2 + 1.6, dx = b.o.door?.x || 0, cs = Math.cos(b.rot), sn = Math.sin(b.rot); return [b.x + cs * dx + sn * k, b.z - sn * dx + cs * k]; });
    const QUAYR = (x, z) => z > 63 && x > -73.5 && x < 58.5;
    // room for something of radius r at (x, z): on the island's ground, off the roads (and the lanes unless o.lane), clear of
    // what stands, of the doors' approaches, of every resident's stop and of the places kept
    const room = (x, z, r, o = {}) => (o.quay ? QUAYR(x, z) : gy(x, z) > 0.985 && !QUAYR(x, z)) && offPath(x, z, o.pad ?? r * 0.6 + 0.3) && (o.lane || s7Off(x, z, r * 0.5 + 0.3))
      && clear(x, z, r) && free(x, z, r) && !near(doorsAt, x, z, o.door ?? r + 1.6) && !near(stops, x, z, o.stop ?? r + 1.2) && !near(KEEP, x, z, r + 1.6) && !near(mine, x, z, r + 0.6);
    // (why a place was refused: for the warning)
    const why = (x, z, r, o = {}) => Object.entries({ ground: o.quay ? QUAYR(x, z) : gy(x, z) > 0.985 && !QUAYR(x, z), road: offPath(x, z, o.pad ?? r * 0.6 + 0.3), lane: o.lane || s7Off(x, z, r * 0.5 + 0.3), stands: clear(x, z, r), taken: free(x, z, r),
      door: !near(doorsAt, x, z, o.door ?? r + 1.6), stop: !near(stops, x, z, o.stop ?? r + 1.2), kept: !near(KEEP, x, z, r + 1.6), mine: !near(mine, x, z, r + 0.6) }).filter(([, v]) => !v).map(([k]) => k).join('+');
    const find = (what, x, z, r, o = {}, reach = 0) => {
      if (room(x, z, r, o)) return [x, z];
      for (let d = 0.5; d <= reach; d += 0.5) for (let k = 0; k < 16; k++) { const a = (k / 16) * PI * 2 + d, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (room(px, pz, r, o)) return [px, pz]; }
      if (!o.quiet) state.warn.push(`${what}: no room at ${x.toFixed(1)}, ${z.toFixed(1)} (r ${r}: ${why(x, z, r, o)})`); return null;
    };
    // room for a w x d rectangle turned ry: its middle and a grid of points over it, each with a margin
    const rectRoom = (x, z, w, d, ry, o = {}) => { const cs = Math.cos(ry), sn = Math.sin(ry);
      for (let a = -w / 2; a <= w / 2 + 0.01; a += w / Math.ceil(w / 2)) for (let b = -d / 2; b <= d / 2 + 0.01; b += d / Math.ceil(d / 2)) if (!room(x + cs * a + sn * b, z - sn * a + cs * b, 0.9, o)) return false;
      return true; };
    const findRect = (what, x, z, w, d, ry, o = {}, reach = 0) => {
      for (let dd = 0; dd <= reach; dd += 0.5) for (let k = 0; k < (dd ? 16 : 1); k++) { const a = (k / 16) * PI * 2 + dd, px = x + Math.sin(a) * dd, pz = z + Math.cos(a) * dd; if (rectRoom(px, pz, w, d, ry, o)) return [px, pz]; }
      if (!o.quiet) state.warn.push(`${what}: no room at ${x.toFixed(1)}, ${z.toFixed(1)} (${w} x ${d})`); return null;
    };
    const frame = (x, z, ry) => { const cs = Math.cos(ry), sn = Math.sin(ry); return (lx, lz) => [x + cs * lx + sn * lz, z - sn * lx + cs * lz]; };
    const spot = (key, x, z, a) => { state.spots[key] = [x, z, a]; mine.push([x, z]); };
    const C = (hex, r = 0.85) => pm(hex, r);
    const CYL = (seg) => cached('p68s4cyl' + seg, () => new THREE.CylinderGeometry(1, 1, 1, seg));
    const CONE = (seg) => cached('p68s7bcone' + seg, () => new THREE.ConeGeometry(1, 1, seg));
    const still = (m) => { m.castShadow = false; return m; };
    const kitP = (name, x, z, ry = 0, o = {}) => { const p = place(name, x, z, ry, o); add('kit ' + name); return p; };

    // ---------------------------------------------------------------- the makers
    // a market stall, the island's own (kit 146: stallLarge 3 m, stallSmall 2 m; posts, a counter with a shelf under it, a
    // striped awning; its colliders the placer's): the goods on the counter, the keeper behind it, the buyers before it.
    // Front: local +z
    // (STALL-SPREAD, row 355; VISUAL-SPREAD's Brosk row: Brosk's layout, the keeper behind the counter. A runtime probe
    //  (tests/stall-spread.mjs): in a talk with the keeper the canvas stood between the play camera and Twinsen or the
    //  keeper, and a running jump carried him over the 0.9 m counter, his head through the canvas, among the keeper's
    //  things. The canvas (the piece's cloth: canvas and valance) is a mesh of its own with a material of its own, faded as
    //  Brosk's (awningfade.js): one draw more a stall. A second box on the counter's footprint reaches to just under the
    //  canvas (its valance's teeth 1.89 m at the front, the cloth 2.1 m over the counter's front edge): no jump crosses.
    //  Its front 0.2 m out from the counter's, under the valance (0.29 m out): walked up to the counter his head stopped in
    //  the valance's teeth, 2 to 10 cm in; now it clears them by 10 cm or so (5 cm or more with his idle's sway).
    //  Over the counter's front half only: from the keeper's side the first solid is still the kit's own 0.9 m box, the
    //  height the keeper's work at the counter is fitted to (workhands.js workSpot). ?stallspread=old: as before)
    const bake = STALL_SPREAD ? (m) => {
      const c = m.children.find((o) => /\.cloth$/.test(o.name)); if (!c) return;
      c.userData.keep = true; c.material = c.material.clone(); c.name = 'p68stallAwning';
      if (state.fadeR) awningFade(c, state.fadeR.updaters, { room: 'p68', head: true, mid: true }); else (state.awnings ||= []).push(c);
    } : null;
    const stall = (key, x, z, ry, size, goods, seed) => {
      const at = frame(x, z, ry), y = gy(x, z), r = rng(seed), big = size === 'large', hw = big ? 1.5 : 1.0;
      const S = kitP(big ? 'k146stallLarge' : 'k146stallSmall', x, z, ry, bake ? { bake } : {}), c = S.spot('counter'), top = c[1], on = (lx, lz) => at(lx, lz);
      if (STALL_SPREAD) { const [bx, bz] = at(0, 0.405); col({ type: 'box', x: bx, z: bz, hw, hd: 0.285, rot: ry, top: y + 1.95, noStand: true, seeThrough: true }); }
      if (goods === 'bread') {
        for (let k = 0; k < 3; k++) kitP('k146breadBasket' + k, ...on(-0.95 + k * 0.95, 0.12), ry + (r() - 0.5) * 0.4, { y: top, col: false });
      } else if (goods === 'greens') {
        for (let k = 0; k < 4; k++) { const [px, pz] = on(-1.0 + k * 0.66, 0.14), m = [C('#c8452f', 0.7), C('#e8a030', 0.7), C('#6a9a3a', 0.8), C('#d8c84a', 0.7)][k];
          box(MS.plankDark, px, top + 0.05, pz, 0.56, 0.1, 0.5, ry); for (let j = 0; j < 5; j++) put(bloom, m, px + (r() - 0.5) * 0.36, top + 0.17 + r() * 0.06, pz + (r() - 0.5) * 0.3, j, { sx: 1.25, sy: 1.15, sz: 1.25 }); }
        kitP('fruitCrates', ...on(-0.9, 1.05), ry + 0.1, { col: true }); kitP('fruitCrates', ...on(0.9, 1.05), ry - 0.1, { col: true });
      } else if (goods === 'pots') {
        const JAR = cached('p68s7jar', () => new THREE.CylinderGeometry(0.11, 0.08, 0.26, 8)), JM = [C('#b8623a', 0.9), C('#c8844a', 0.9), C('#8a5a3a', 0.9)];
        for (let k = 0; k < 8; k++) { const [px, pz] = on(-0.78 + (k % 4) * 0.52, 0.0 + (k > 3 ? 0.3 : 0)); put(JAR, JM[k % 3], px, top + 0.13 + (k % 2) * 0.03, pz, 0, { sx: 1 + (k % 3) * 0.2, sy: 1 + (k % 2) * 0.35, sz: 1 + (k % 3) * 0.2 }); }
      } else if (goods === 'fish') {
        for (let k = 0; k < 3; k++) kitP('k146fishCrate' + k, ...on(-0.66 + k * 0.66, 0.12), ry + (r() - 0.5) * 0.2, { y: top, col: false });
      }
      take(x, z, hw + 0.4); add('stall');
      spot(key + '_keep', ...at(0, -0.85), ry); spot(key + '_buy', ...at(-0.5, 1.45), ry + PI); spot(key + '_buy2', ...at(big ? 0.75 : 0.55, 1.5), ry + PI);
    };
    // a cart, the island's own (kit 146): a flower cart, or a hand cart with a sack in it; its two wheels at its own spots,
    // a low collider over the shafts or handles out front (the bed's is the placer's). Front: local +z
    const cart = (x, z, ry, load) => {
      const at = frame(x, z, ry), y = gy(x, z), fl = load === 'flowers', P = kitP(fl ? 'k146flowerCart' : 'k146handCart', x, z, ry);
      for (const w of ['wheelL', 'wheelR']) { const [wx, wy, wz] = P.spot(w); kitP(fl ? 'k146flowerCartWheel' : 'k146handCartWheel', wx, wz, ry, { y: wy, col: false }); }
      { const [px, pz] = at(0, fl ? 1.15 : 1.0); col({ type: 'box', x: px, z: pz, hw: 0.35, hd: 0.4, rot: ry, top: y + 0.6, noStand: true }); }
      take(x, z, 1.3); add('cart');
    };
    // a bench with a back (kit 146) with a seat for a resident: its right-hand place
    const bench = (key, x, z, ry) => {
      const p = kitP('k146benchBack', x, z, ry); if (!p) return; take(x, z, 1.1); add('bench');
      const s = p.spot('seat1'), at = frame(x, z, ry), f = at(0.4, 0.85);
      state.spots[key] = [f[0], f[1], ry]; state.spots[key + '_seat'] = { x: s[0] + ox, z: s[2] + oz, a: ry, spec: BENCH146 }; mine.push(f);
    };
    // a low bed of flowers in a stone kerb, turned ry
    const bed = (x, z, w, d, ry, seed) => {
      const at = frame(x, z, ry), y = gy(x, z), r = rng(seed);
      box(MS.stone, x, y + 0.12, z, w, 0.24, d, ry); box(soil, x, y + 0.245, z, w - 0.24, 0.03, d - 0.24, ry);
      for (let k = 0; k < Math.round(w / 0.6); k++) { const [px, pz] = at(-w / 2 + 0.4 + k * 0.6, (k % 2 ? 0.15 : -0.15)); put(ico, k % 2 ? leaf : leaf2, px, y + 0.36, pz, k, { sx: 0.6, sy: 0.45, sz: 0.6 }); }
      for (let k = 0; k < Math.round(w * 4); k++) { const [px, pz] = at((r() - 0.5) * (w - 0.5), (r() - 0.5) * (d - 0.4)); put(bloom, PET[Math.floor(r() * PET.length)], px, y + 0.45 + r() * 0.12, pz, k); }
      col({ type: 'box', x, z, hw: w / 2, hd: d / 2, rot: ry, top: y + 0.3, noStand: true }); take(x, z, Math.hypot(w, d) / 2); add('flower bed');
    };
    // a crop field: dug rows on soil inside a low fence (a gate gap in the middle of its +z side). Turned ry
    const field = (key, x, z, w, d, ry, seed) => {
      const at = frame(x, z, ry), y = gy(x, z), hw = w / 2, hd = d / 2, g = 0.9;
      const seg = (a, b, c, e) => { const [x0, z0] = at(a, b), [x1, z1] = at(c, e); fence(x0, z0, x1, z1); };
      seg(-hw, -hd, hw, -hd); seg(-hw, -hd, -hw, hd); seg(hw, -hd, hw, hd); seg(-hw, hd, -g, hd); seg(g, hd, hw, hd);
      const rows = Math.floor((d - 1.2) / 1.1);
      for (let i = 0; i < rows; i++) { const lz = -hd + 0.9 + i * 1.1, [px, pz] = at(0, lz), n = Math.floor((w - 1.2) / 0.55);
        still(box(soil, px, y + 0.06, pz, w - 0.9, 0.14, 0.6, ry));
        for (let k = 0; k < n; k++) { const [cx, cz] = at(-(w - 1.2) / 2 + 0.27 + k * 0.55, lz); put(crop, cropM[(i + seed + k) % 3], cx, y + 0.32, cz, k + i, { sy: 0.7 + ((k * 7 + i + seed) % 5) * 0.1 }); }
        col({ type: 'box', x: px, z: pz, hw: (w - 0.9) / 2, hd: 0.32, rot: ry, top: y + 0.4, noStand: true }); }
      take(x, z, Math.hypot(w, d) / 2); add('field');
      // (the farm hand works over the fence: at the gate, and along a long side, outside)
      spot(key + '_a', ...at(-0.2, hd + 0.75), ry + PI); spot(key + '_b', ...at(hw / 2, hd + 0.75), ry + PI);
      return at;
    };
    // a washing line from the kit (3.5 m) with the day's washing pegged on it
    const CL = ['#f4eee0', '#3a7ac8', '#e8608a', '#f0c040', '#9ad0b0'].map((c) => C(c, 0.95));
    const washing = (key, x, z, ry, seed) => {
      kitP('k133washingLine', x, z, ry); const at = frame(x, z, ry), y = gy(x, z), r = rng(seed);
      for (let k = 0; k < 5; k++) { const w = 0.42 + r() * 0.2, h = 0.45 + r() * 0.35, [px, pz] = at(-1.3 + k * 0.62, 0.02); box(CL[Math.floor(r() * CL.length)], px, y + 2.08 - h / 2, pz, w, h, 0.02, ry); }
      take(x, z, 1.9); add('washing'); spot(key, ...at(0.2, 0.9), ry + PI);
    };
    // a derrick at the quay's edge: a post, a boom out over the water, a rope and a hook with a crate in a sling below
    const derrick = (key, x, z) => {
      const y = gy(x, z);
      put(POST, MS.plankDark, x, y + 2.2, z, 0, { sx: 0.13, sy: 4.4, sz: 0.13 }); box(MS.plankDark, x, y + 0.15, z, 0.9, 0.3, 0.9);
      put(POST, MS.plankDark, x, y + 3.6, z + 1.2, 0, { rx: 1.05, sx: 0.08, sy: 3.0, sz: 0.08 });
      put(POST, MS.rope, x, y + 3.15, z + 2.45, 0, { sx: 0.02, sy: 2.0, sz: 0.02 }); put(POST, MS.iron, x, y + 2.1, z + 2.45, 0, { sx: 0.05, sy: 0.12, sz: 0.05 });
      box(MS.wood, x, y + 1.7, z + 2.45, 0.6, 0.5, 0.6, 0.3); box(MS.rope, x, y + 1.95, z + 2.45, 0.62, 0.03, 0.04, 0.3);
      put(POST, MS.rope, x + 0.06, y + 1.4, z - 0.05, 0, { rz: 0.06, sx: 0.025, sy: 2.4, sz: 0.025 });
      col({ type: 'cyl', x, z, r: 0.5, top: y + 4.4, noStand: true }); take(x, z, 1.0); add('derrick');
      spot(key, x - 1.0, z - 0.6, PI * 0.75);
    };
    // a stack to carry to: crates, a barrel or two, sacks
    const stack = (key, x, z, ry, seed) => {
      const at = frame(x, z, ry), r = rng(seed);
      kitP('crateStack', x, z, ry); kitP('k130barrel', ...at(1.35, 0.1), ry); kitP('k130sack', ...at(-1.4, 0.2), ry + 0.4);
      if (r() > 0.4) kitP('k130sack', ...at(-1.5, 0.95), ry - 0.3);
      take(x, z, 2.0); add('stack'); spot(key, ...at(0, 1.25), ry + PI);
    };
    // a ladder against a wall: two rails and rungs, leaning; the foot at (x, z), the wall `lean` m beyond it toward ry
    const ladder = (x, z, ry, h = 3.0, lean = 0.9) => {
      const y = gy(x, z), tilt = Math.atan2(lean, h), L = Math.hypot(lean, h), mx = x + Math.sin(ry) * lean / 2, mz = z + Math.cos(ry) * lean / 2, cs = Math.cos(ry), sn = Math.sin(ry);
      for (const s of [-0.22, 0.22]) put(POST, MS.plankDark, mx + cs * s, y + h / 2, mz - sn * s, ry, { rx: tilt, sx: 0.035, sy: L, sz: 0.035 });
      for (let k = 1; k < 9; k++) { const t = k / 9; box(MS.planks, x + Math.sin(ry) * lean * t, y + h * t, z + Math.cos(ry) * lean * t, 0.46, 0.035, 0.035, ry); }
      col({ type: 'box', x: mx, z: mz, hw: 0.3, hd: lean / 2 + 0.1, rot: ry, top: y + h, noStand: true }); add('ladder');
    };

    // paving (kit 146's 2 m tiles, which meet without a seam): nx x nz tiles from (x0, z0), each on the ground's plane (tilted
    // about its steeper axis) a little sunk, so its top stands 1.5 cm proud. A tile the ground bends under (more than 1.2 cm
    // off its plane) is left out, and with it the floor's ragged part: the paint under it (principal68.js, the aprons) is paving already
    // (stage 7b: every tile laid, each stone on the ground's shape, the outline worn ragged: principal68s7b.js)
    const pave7b = (kind, x0, z0, nx, nz, seed, F) => {
      const r = rng(seed), cnt = state.pave.stones ??= { stones: 0, sample: [] };
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const x = x0 + 1 + i * 2, z = z0 + 1 + j * 2, v = Math.floor(r() * 3), ry = Math.floor(r() * 4) * PI / 2;
        place('k146' + kind + v, x, z, ry, { y: gy(x, z), col: false, flat: true, conform: { keep: (a, b) => keepStone(F, a, b), tint: TINT7B[kind], count: cnt } });
        state.pave.laid++; add('tile ' + kind);
      }
      return { i0: 0, j0: 0, i1: nx - 1, j1: nz - 1, n: nx * nz };
    };
    const pave = (kind, x0, z0, nx, nz, seed) => {
      if (S7B_ON) return pave7b(kind, x0, z0, nx, nz, seed, FLOORS7B.find((F) => F[0] === 'rect' ? Math.abs(F[1] - x0) < 0.01 && Math.abs(F[2] - z0) < 0.01 : Math.hypot(F[1] - x0 - nx, F[2] - z0 - nz) < 0.6) || FLOORS7B[0]);
      const r = rng(seed), fits = [];
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const x = x0 + 1 + i * 2, z = z0 + 1 + j * 2, h = (a, b) => gy(x + a, z + b);
        if (gy(x, z) <= 0.985 || [[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([a, b]) => h(a * 0.95, b * 0.95) <= 0.985)) continue;
        const gx = (h(1, -1) + h(1, 1) - h(-1, -1) - h(-1, 1)) / 4, gz = (h(-1, 1) + h(1, 1) - h(-1, -1) - h(1, -1)) / 4, ax = Math.abs(gx) >= Math.abs(gz);
        const y0 = (h(-1, -1) + h(1, -1) + h(-1, 1) + h(1, 1) + h(0, 0) * 4) / 8, fit = (a, b) => y0 + (ax ? gx * a : gz * b);
        let bad = 0; for (const a of [-1, -0.5, 0, 0.5, 1]) for (const b of [-1, -0.5, 0, 0.5, 1]) bad = Math.max(bad, Math.abs(h(a, b) - fit(a, b)));
        if (bad <= 0.012) fits[i * nz + j] = { x, z, ax, y0, gx, gz };
      }
      // (only the largest whole rectangle of tiles that fit: a gap in a floor of flags reads as a fault, its edge as a border)
      let best = null;
      for (let i0 = 0; i0 < nx; i0++) for (let j0 = 0; j0 < nz; j0++) for (let i1 = i0; i1 < nx; i1++) for (let j1 = j0; j1 < nz; j1++) {
        let ok = true; for (let i = i0; i <= i1 && ok; i++) for (let j = j0; j <= j1 && ok; j++) ok = !!fits[i * nz + j];
        const n = (i1 - i0 + 1) * (j1 - j0 + 1); if (ok && (!best || n > best.n)) best = { i0, j0, i1, j1, n }; }
      state.pave.left += nx * nz - (best?.n || 0);
      if (!best) return null;
      for (let i = best.i0; i <= best.i1; i++) for (let j = best.j0; j <= best.j1; j++) {
        const { x, z, ax, y0, gx, gz } = fits[i * nz + j], v = Math.floor(r() * 3);
        // (ry 0: rz lifts +x; ry PI/2: the tile's +x is the world's -z, so rz lifts -z)
        place('k146' + kind + v, x, z, ax ? 0 : PI / 2, { y: y0 - 0.018, rz: ax ? Math.atan(gx) : -Math.atan(gz), col: false, flat: true });
        state.pave.laid++; add('tile ' + kind);
      }
      return best;
    };

    // ================================================================ the market on the street from the quay
    { const ok = (k, x, z) => find(k, x, z, 1.7, { lane: true, door: 1.2, pad: 0.4 }, 1.0);
      let p = ok('stall bread', 3.7, 48.7); if (p) stall('mk_bread', p[0], p[1], -PI / 2, 'large', 'bread', 71);
      p = ok('stall greens', 3.7, 52.7); if (p) stall('mk_greens', p[0], p[1], -PI / 2, 'large', 'greens', 72);
      p = ok('stall pots', -15.5, 45.3); if (p) stall('mk_pots', p[0], p[1], PI / 2, 'small', 'pots', 73);
      // behind the stalls: crates, barrels, sacks (the stalls' stock); a flower cart; a bench for the old man
      for (const [n, x, z, ry] of [['k130barrel', 6.6, 47.8, 0], ['k130barrel', 6.9, 48.6, 0.5], ['crates', 6.9, 51.0, PI / 2], ['k130sack', 6.4, 53.6, 0.3], ['k130sack', 7.1, 54.0, -0.4], ['k130barrel', -18.0, 44.4, 0], ['k130sack', -18.1, 46.2, 1.1]]) {
        const q = find(n, x, z, 0.45, { lane: true, quiet: true, stop: 0.9, pad: 0.3 }, 0.6); if (q) { kitP(n, q[0], q[1], ry); take(q[0], q[1], 0.5); } }
      p = find('flower cart', 8.6, 50.2, 1.1, { lane: true, pad: 0.3 }, 1.2); if (p) cart(p[0], p[1], PI, 'flowers');
      p = find('market bench', -12.7, 42.9, 1.1, { lane: true, pad: 0.2 }, 1.2); if (p) bench('mk_bench', p[0], p[1], PI / 2);
      p = find('market tub', -10.1, 47.4, 0.35, { lane: true, quiet: true, pad: 0.1 }, 0.6); if (p) { kitP('flowerBuckets', p[0], p[1], PI / 2); take(p[0], p[1], 0.5); }
      // the two market floors flagged (the aprons, S7_APRONS); a lamp-post at their outer corners (no light of its own: the
      // glass reads lit), the notice board by the bench
      pave('flagTile', -2.6, 46.6, 6, 4, 75); pave('flagTile', -18.8, 42.4, 5, 3, 76);
      for (const [x, z, ry] of [[10.0, 46.0, PI], [-19.2, 48.8, 0]]) { const q = find('market lamp', x, z, 0.4, { lane: true, pad: 0.2 }, 1.5); if (q) { kitP('k146lampPost', q[0], q[1], ry); take(q[0], q[1], 0.5); } }
      p = find('notice board', -14.4, 41.4, 1.4, { lane: true, pad: 0.3 }, 2.5); if (p) { kitP('k146noticeBoard', p[0], p[1], 0); take(p[0], p[1], 1.0); spot('mk_notice', p[0] + 0.2, p[1] + 1.1, PI); }
    }
    // ================================================================ the fountain on the lawn by the tavern, on cobbles
    { const first = (what, r, o, reach, list) => { for (const [x, z] of list) { const q = find(what, x, z, r, { ...o, quiet: true }, reach); if (q) return (state.at[what] = q); } state.warn.push(what + ': no room at any of its places'); return null; };
      const p = first('fountain', 3.3, { door: 4.6, lane: true }, 0, [S7_FOUNTAIN]);
      if (p) { pave('cobbleTile', p[0] - 3, p[1] - 3, 3, 3, 77); kitP('k146greenFountain', p[0], p[1], 0.4); take(p[0], p[1], 3.2);
        spot('ft_rim', p[0] + 0.3, p[1] + 2.25, PI); spot('ft_rim2', p[0] - 2.2, p[1] - 0.4, PI / 2); }
      const q = find('signpost', -13.8, 33.4, 0.5, { pad: 0.2 }, 2); if (q) { kitP('k146signpost', q[0], q[1], 0.6); take(q[0], q[1], 0.6); }
    }
    // ================================================================ the quay: two cargo points, two stacks
    { let p = find('derrick west', -44.5, 76.2, 0.6, { quay: true, pad: 0, lane: true }, 2); if (p) derrick('qy_der_w', p[0], p[1]);
      p = find('stack west', -54, 69.6, 1.6, { quay: true, pad: 0, lane: true }, 3); if (p) stack('qy_stk_w', p[0], p[1], 0, 81);
      p = find('derrick east', 33, 76.2, 0.6, { quay: true, pad: 0, lane: true }, 2); if (p) derrick('qy_der_e', p[0], p[1]);
      p = find('stack east', 37, 67.6, 1.6, { quay: true, pad: 0, lane: true }, 3); if (p) stack('qy_stk_e', p[0], p[1], 0, 82);
      p = find('fish crates', 34.4, 66.0, 0.5, { quay: true, pad: 0, lane: true, quiet: true }, 2); if (p) { kitP('k146fishCrate0', p[0], p[1], 0.2); kitP('k146fishCrate2', p[0] + 0.1, p[1] + 0.5, -0.3); take(p[0], p[1] + 0.25, 0.7); }
      p = find('quay cart', -49.5, 71.2, 1.1, { quay: true, pad: 0, lane: true, quiet: true }, 2.5); if (p) cart(p[0], p[1], 0.3, 'crates');
      // (chapter 8: where the families' bundles are carried from, by Doran's boat, and to, the foot of the street)
      spot('qy_doran', 9.6, 76.0, PI); spot('qy_doran2', 7.4, 76.0, PI); spot('qy_street', -1.4, 65.2, 0); spot('qy_street2', -10.8, 65.0, PI * 0.9);
    }
    // ================================================================ the west village
    { // a ladder at the west wall of the house by the lane, its foot clear of the lane; the mender's tools beside it
      const H = built.find((b) => Math.abs(b.x + 60) < 0.01 && Math.abs(b.z - 33) < 0.01);
      if (H) { const k = H.o.d / 2 + 1.0, dx = H.o.door?.x || 0; state.door60 = { x: H.x + Math.cos(H.rot) * dx + Math.sin(H.rot) * k, z: H.z - Math.sin(H.rot) * dx + Math.cos(H.rot) * k, ry: H.rot }; }
      // (the first house by the lane with room at a side wall: the foot 1.2 m out, the toolbox behind it, the mender beside it)
      const tryAt = [[-60, 33], [-43.5, 40.5], [-74, 30], [-72, 47], [-24, 43.5]].map(([hx, hz]) => built.find((b) => Math.abs(b.x - hx) < 0.01 && Math.abs(b.z - hz) < 0.01)).filter(Boolean);
      const fits = [];
      for (const B of tryAt) for (const sd of [-1, 1]) { const at = frame(B.x, B.z, B.rot), hw = B.o.w / 2, f = at(sd * (hw + 1.2), 0.6), t = at(sd * (hw + 0.9), -1.2), m = at(sd * (hw + 1.6), 1.7);
        if (room(...f, 0.45, { door: 1.0, stop: 1.0 }) && room(...t, 0.35, { door: 1.0, stop: 1.0 }) && room(...m, 0.4, { door: 1.0, stop: 1.0 })) fits.push({ B, sd, at, hw, f, t, m }); }
      if (fits.length) { const { B, sd, at, hw, t: [tx, tz] } = fits[0];
        // (CLUTTER-613: at 0.6 m along the wall it leant across the side window's flower box (0.3 m along, 0.9 wide); its
        // foot 0.6 m the other way, beside the window, between the box and the toolbox; the same house, the mender's spot kept)
        const f2 = at(sd * (hw + 1.2), -0.6), [fx, fz] = CLUTTER613 && room(...f2, 0.45, { door: 1.0, stop: 1.0 }) ? f2 : fits[0].f;
        ladder(fx, fz, B.rot - sd * PI / 2, 2.9, 1.1); take(fx, fz, 0.8);
        box(MS.plankDark, tx, gy(tx, tz) + 0.14, tz, 0.5, 0.28, 0.28, B.rot); box(MS.iron, tx, gy(tx, tz) + 0.33, tz, 0.4, 0.04, 0.04, B.rot); col({ type: 'box', x: tx, z: tz, hw: 0.25, hd: 0.14, rot: B.rot, top: gy(tx, tz) + 0.35, noStand: true }); take(tx, tz, 0.4);
        spot('wv_ladder', ...at(sd * (hw + 1.6), 1.7), B.rot - sd * PI / 2); state.ladderAt = [B.x, B.z, sd]; }
      else state.warn.push('ladder: no room at a wall of the houses by the west lane');
      // the fence being mended along the lane: posts and rails, one rail down in the grass, a saw horse with a plank
      { const x0 = -71, x1 = -65, z0 = 37.0;
        if (room(x0, z0, 0.3, { stop: 0.8 }) && room(x1, z0, 0.3, { stop: 0.8 }) && room((x0 + x1) / 2, z0, 0.4, { stop: 0.8 })) {
          for (let k = 0; k <= 4; k++) { const x = x0 + k * 1.5; box(MS.plankDark, x, gy(x, z0) + 0.46, z0, 0.1, 0.98, 0.1); }
          for (let k = 0; k < 4; k++) { const xa = x0 + k * 1.5 + 0.75; for (const h of [0.38, 0.78]) if (!(k === 2 && h === 0.78)) box(MS.planks, xa, gy(xa, z0) + h, z0, 1.54, 0.09, 0.045); }
          box(MS.planks, -67.4, gy(-67.4, z0 - 0.7) + 0.05, z0 - 0.7, 1.5, 0.09, 0.045, 0.3);
          col({ type: 'box', x: (x0 + x1) / 2, z: z0, hw: (x1 - x0) / 2, hd: 0.09, top: gy(x0, z0) + 0.98, noStand: true }); take((x0 + x1) / 2, z0 - 0.5, 1.2); add('mended fence');
          const sx = -67.6, sz = z0 - 1.9, sy = gy(sx, sz);
          for (const s of [-0.5, 0.5]) for (const t of [-0.22, 0.22]) box(MS.plankDark, sx + s, sy + 0.32, sz + t, 0.05, 0.7, 0.05, 0, { rx: t > 0 ? 0.3 : -0.3 });
          box(MS.planks, sx, sy + 0.66, sz, 1.6, 0.06, 0.24); col({ type: 'box', x: sx, z: sz, hw: 0.8, hd: 0.3, top: sy + 0.7, noStand: true }); take(sx, sz, 1.0);
          kitP('k134rake', -66.4, z0 - 1.0, 1.2, { y: gy(-66.4, z0 - 1.0) + 0.09, col: false });
          spot('wv_fence', -68.3, z0 - 1.1, PI); } else state.warn.push('mended fence: no room by the lane at −71..−65, 37'); }
      let p = find('village garden', -56, 45, 3.2, { door: 2.0 }, 7); if (p && plot(p[0], p[1], 4.4, 3.6, 0.15, 7)) { take(p[0], p[1], 3.0); add('garden'); spot('wv_garden', p[0], p[1] + 2.7, PI); kitP('k134wateringCan', p[0] + 2.7, p[1] + 1.4, 0.6, { y: gy(p[0] + 2.7, p[1] + 1.4) + 0.3, col: false }); }
      p = find('village washing', -64.5, 45.2, 1.9, {}, 3); if (p) washing('wv_wash', p[0], p[1], 0.15, 91);
      p = find('village cart', -79.4, 42.6, 1.2, {}, 3); if (p) cart(p[0], p[1], 2.4, 'sacks');
      p = find('village bench', -46.4, 29.2, 1.1, {}, 2); if (p) bench('wv_bench', p[0], p[1], 0.1);
      p = find('village bed', -42.4, 29.2, 1.2, {}, 2); if (p) bed(p[0], p[1], 2.2, 0.9, 0.1, 93);
      p = find('village flowers', -55.6, 31.0, 1.3, { quiet: true }, 2); if (p) { kitP('k142flowers1', p[0], p[1], 0.5); take(p[0], p[1], 1.4); }
    }
    // ================================================================ the mill's yard
    { const W = K.s4places?.windmill || [-96, 46], [wx, wz] = W;
      let p = find('mill sacks', wx + 4.8, wz + 1.4, 0.8, { stop: 1.0 }, 2.5);
      if (p) { kitP('k130sack', p[0], p[1], 0.4); kitP('k130sack', p[0] + 0.75, p[1] + 0.2, -0.5); kitP('k130sack', p[0] + 0.35, p[1] - 0.6, 1.4); take(p[0] + 0.3, p[1], 1.2); spot('ml_sacks', p[0] - 0.4, p[1] + 1.2, PI * 0.8); }
      p = find('mill cart', wx + 7.6, wz + 6.8, 1.2, { stop: 1.0 }, 3); if (p) { cart(p[0], p[1], -0.7, 'sacks'); spot('ml_cart', p[0] + 0.4, p[1] - 1.5, 0.2); }
      p = find('mill trough', wx - 5.2, wz + 4.6, 1.0, { stop: 1.0 }, 3); if (p) { const y = gy(p[0], p[1]); box(MS.plankDark, p[0], y + 0.25, p[1], 1.8, 0.5, 0.6, 0.3); box(C('#5fa8b8', 0.3), p[0], y + 0.46, p[1], 1.6, 0.04, 0.42, 0.3); col({ type: 'box', x: p[0], z: p[1], hw: 0.9, hd: 0.3, rot: 0.3, top: y + 0.5, noStand: true }); take(p[0], p[1], 1.1); add('trough'); }
      p = find('mill bench', wx + 1.0, wz + 8.4, 1.1, { stop: 1.2 }, 3); if (p) bench('ml_bench', p[0], p[1], PI * 0.9);
    }
    // ================================================================ the north farm: two fenced fields, a cart, a garden bed
    { let p = findRect('north field', -6, -37.4, 12.6, 6.0, 0, { door: 2.4 }, 3); if (p) field('nf_f1', p[0], p[1], 12, 5.2, 0, 3);
      p = findRect('north field 2', -40, -50.5, 10.6, 6.0, PI, { door: 2.4 }, 4); if (p) field('nf_f2', p[0], p[1], 10, 5.2, PI, 4);
      p = find('farm cart', -30, -40, 1.2, {}, 3); if (p) cart(p[0], p[1], 1.4, 'crates');
      p = [[-22, -47], [-14, -46], [-30, -46], [-48, -44], [8, -44]].reduce((q, [x, z]) => q || find('farm well', x, z, 1.2, { door: 2.4, quiet: true }, 5), null); if (!p) state.warn.push('farm well: no room'); else state.at.well = p; if (p) { kitP('k146drinkingWell', p[0], p[1], 0.2); take(p[0], p[1], 1.3); const a = frame(p[0], p[1], 0.2)(0.3, 1.35); spot('nf_well', a[0], a[1], 0.2 + PI); }
      p = find('farm tools', 1.4, -39.8, 0.4, { quiet: true }, 2); if (p) { kitP('k130bucket', p[0], p[1]); kitP('k134broom', p[0] + 0.6, p[1] + 0.1, 0.8, { y: gy(p[0] + 0.6, p[1] + 0.1) + 0.11, col: false }); take(p[0], p[1], 0.6); }
    }
    // ================================================================ the east lawn and the east lane
    { let p = find('east garden', 32.5, 45.4, 3.2, { door: 2.0 }, 4); if (p && plot(p[0], p[1], 4.4, 3.6, -0.2, 9)) { take(p[0], p[1], 3.0); add('garden'); spot('el_garden', p[0] - 0.4, p[1] + 2.7, PI); }
      p = find('east bench', 49.0, 34.6, 1.1, {}, 2); if (p) bench('el_bench', p[0], p[1], -2.1);
      p = find('east bed', 38.6, 27.6, 1.3, {}, 3); if (p) bed(p[0], p[1], 2.6, 1.0, -0.7, 96);
      p = find('east flowers', 62.2, 44.0, 1.3, { quiet: true }, 2); if (p) { kitP('k142flowers0', p[0], p[1], 0.3); take(p[0], p[1], 1.4); }
      p = find('east flowers 2', 24.6, 41.2, 1.3, { quiet: true }, 2); if (p) { kitP('k142flowers1', p[0], p[1], 1.1); take(p[0], p[1], 1.4); spot('el_play', p[0] + 1.6, p[1] - 1.2, -0.6); }
      p = find('east washing', 74.0, 33.6, 1.9, {}, 3); if (p) washing('el_wash', p[0], p[1], -0.6, 97);
      p = find('east pots', 54.4, 31.6, 0.3, { quiet: true }, 1); if (p) { kitP('k142herbPot0', p[0], p[1]); kitP('k142herbPot0', p[0] + 0.4, p[1] + 0.25); take(p[0], p[1], 0.5); }
    }
    // ================================================================ the tavern's lawn: a cart of barrels by its side wall
    { const p = find('tavern cart', 10.2, 31.6, 1.2, {}, 3); if (p) cart(p[0], p[1], 0.5, 'crates'); }
    // ================================================================ stage 7b: the big lawns filled (principal68s7b.js)
    if (LAWN7B) { into = state.count7b; lawns7b({ MS, find, room, why, frame, kitP, bench, bed, fence, ladder, cart, box, put, ico, leaf, leaf2, CYL, CONE, C, gy, col, take, spot, add, rng, warn: state.warn }); into = state.count; }
    // ---- the lanes are paint: nothing built before them may stand on one (a house, a wall, a fence). Listed if it does
    const hit = [];
    for (const [x0, z0, x1, z1, hw] of S7_LANES) { const L = Math.hypot(x1 - x0, z1 - z0); for (let t = 0; t <= L; t += 1) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L;
      if (!clear(x, z, Math.min(hw, 0.9))) hit.push(`${x.toFixed(0)}, ${z.toFixed(0)}`); } }
    if (hit.length) state.warn.push('lane blocked at ' + hit.join('; '));
  };

  // ------------------------------------------------------------------ the people (principal68s3.js roster: L and DOOR as there)
  // ph: the island's state for the dock hands: the ordinary days; chapter 8 while Doran's boat is in (the families'
  // bundles carried up); after the refuge (bread carried up for the Library). No flag is set here (story/p68.js's own).
  const evacAt = (S) => S.chapters.findIndex((c) => c.key === 'evacuation');
  const ph = (f, S) => { const i = evacAt(S); if (i < 0 || S.index < i) return 'ord'; return f.p68_shelter ? 'after' : 'crisis'; };
  const roster = (L, DOOR, D) => {
    const S = state.spots, at = (k, id, act, dur, o = {}) => { const s = S[k]; if (!s) return null; const [x, z, a] = s; return { id, x, z, a, act, dur, ...o }; };
    const all = (...r) => r.filter(Boolean);
    const seat = (k, id, dur, o = {}) => { const s = S[k], q = S[k + '_seat']; return s && q ? { id, x: s[0], z: s[1], a: q.a, act: 'stand', seat: q, dur, ...o } : null; };
    const out = [
      // the market: three keepers behind their stalls, a woman with a basket, a child, an old man on the bench
      // (BAKERWAY-2412, row 493: the baker steps out past his stall's end and looks back over it. He went on round to its
      //  front, close by the corner posts at that end: in a talk begun there a post stood across his face)
      { id: 'p68_baker', char: 'farmerB_c', speed: 0.95, color: '#f0d8a0', rounds: all(at('mk_bread_keep', 'bk_stall', 'browse', [26, 40]), ...(BAKERWAY ? [L('bk_stock', 6.15, 46.8, 6.6, 47.8, 'put', [5, 8]), L('bk_end', 4.2, 44.9, 2.6, 48.2, 'stand', [5, 8], { gest: ['nod'] }), L('bk_stock2', 6.15, 46.8, 6.6, 47.8, 'put', [3, 5])] : [at('mk_bread_buy2', 'bk_front', 'stand', [5, 8], { gest: ['nod'] }), L('bk_stock', 6.2, 49.6, 6.6, 47.8, 'put', [5, 8])])) },
      { id: 'p68_grocer', char: 'farmerC_b', speed: 0.95, color: '#c8e8a0', rounds: all(at('mk_greens_keep', 'gr_stall', 'browse', [28, 40]), L('gr_stock', 6.4, 52.4, 6.9, 51.0, 'put', [6, 9]), at('mk_greens_buy', 'gr_front', 'stand', [4, 7], { gest: ['shrug'] })) },
      { id: 'p68_potter', char: 'sphero1', speed: 0.9, color: '#a8d0f0', rounds: all(at('mk_pots_keep', 'pt_stall', 'browse', [30, 44]), L('pt_barrel', -17.6, 43.4, -18.0, 44.4, 'put', [5, 8]), at('mk_pots_buy2', 'pt_front', 'stand', [4, 6], { gest: ['nod'] })) },
      { id: 'p68_shopper', char: 'weaver', speed: 0.95, color: '#f0b8c8', start: 1, rounds: all(at('mk_bread_buy', 'sh_bread', 'stand', [6, 9], { carry: 'basket', gest: ['nod'] }), at('mk_greens_buy2', 'sh_greens', 'browse', [6, 9]), at('mk_pots_buy', 'sh_pots', 'browse', [5, 8]), L('sh_fish', -17, 69.2, -17, 66.3, 'stand', [6, 9], { gest: ['shrug'] }), DOOR('sh_home', D.rowW, [12, 18], { carry: null })) },
      { id: 'p68_marketkid', char: 'spheroKid2', speed: 1.3, color: '#ffc8e0', start: 2, rounds: all(L('mk_k_cart', 9.6, 48.4, 8.6, 50.2, 'stand', [3, 5]), at('mk_greens_buy', 'mk_k_greens', 'stand', [3, 5]), L('mk_k_pole', -2.4, 56.4, -1.4, 53, 'stand', [3, 5]), at('ft_rim', 'mk_k_fountain', 'stand', [4, 6]), L('mk_k_quay', -3.6, 68.6, -6, 72, 'stand', [3, 5])) },
      { id: 'p68_oldman', char: 'farmerA_b', speed: 0.8, color: '#d8c8b0', rounds: all(seat('mk_bench', 'om_bench', [40, 60]), at('mk_notice', 'om_notice', 'browse', [6, 9]), at('mk_pots_buy2', 'om_pots', 'browse', [5, 8]), seat('wv_bench', 'om_green', [24, 36])) },
      // the quay: two dock hands carry from the derricks to the stacks (chapter 8: the families' bundles from Doran's boat)
      { id: 'p68_docker1', char: 'farmerA_c', speed: 1.05, color: '#c8d0e0', phase: ph,
        rounds: all(at('qy_der_w', 'd1_der', 'put', [6, 9], { carry: 'crate' }), at('qy_stk_w', 'd1_stk', 'put', [5, 8], { carry: null }), L('d1_rest', -40.6, 72.4, -44.5, 76, 'rest', [6, 10])),
        alt: { crisis: all(at('qy_doran', 'd1c_boat', 'put', [5, 8], { carry: 'case' }), at('qy_street', 'd1c_street', 'put', [4, 7], { carry: null })),
          after: all(at('qy_der_w', 'd1a_der', 'put', [6, 9], { carry: 'crate' }), at('qy_stk_w', 'd1a_stk', 'put', [5, 8], { carry: null }), at('mk_bread_buy', 'd1a_bread', 'stand', [5, 8], { carry: 'basket' }), L('d1a_up', -11.4, 38.6, -20, 20, 'put', [3, 5], { carry: null })) } },
      { id: 'p68_docker2', char: 'worker_b', speed: 1.0, color: '#e0c8a0', start: 1, phase: ph,
        rounds: all(at('qy_der_e', 'd2_der', 'put', [6, 9], { carry: 'crate' }), at('qy_stk_e', 'd2_stk', 'put', [5, 8], { carry: null }), L('d2_rest', 29.6, 70.2, 33, 76, 'rest', [6, 10])),
        alt: { crisis: all(at('qy_doran2', 'd2c_boat', 'put', [5, 8], { carry: 'case' }), at('qy_street2', 'd2c_street', 'put', [4, 7], { carry: null })),
          after: all(at('qy_der_e', 'd2a_der', 'put', [6, 9], { carry: 'crate' }), at('qy_stk_e', 'd2a_stk', 'put', [5, 8], { carry: null })) } },
      // the west village: the mender (the ladder, the fence), the washing, the mill hand
      { id: 'p68_mender', char: 'worker_c', speed: 1.0, color: '#e8b0a0', rounds: all(at('wv_fence', 'mn_fence', 'tend', [18, 26]), at('wv_ladder', 'mn_ladder', 'browse', [12, 18], { gest: ['sigh'] }), L('mn_lane', -74.4, 41.4, -72, 47, 'stand', [4, 6])) },
      { id: 'p68_laundress', char: 'spheroW1', speed: 0.95, color: '#f0c0d8', rounds: all(at('wv_wash', 'la_line', 'put', [12, 18], { carry: null }), at('wv_garden', 'la_garden', 'tend', [10, 14]), DOOR('la_home', state.door60, [10, 16], { carry: 'basket' })) },
      { id: 'p68_millhand', char: 'farmerB', speed: 1.0, color: '#d8d0a8', start: 1, rounds: all(at('ml_sacks', 'mh_sacks', 'put', [6, 9], { carry: 'basket' }), at('ml_cart', 'mh_cart', 'put', [6, 9], { carry: null }), seat('ml_bench', 'mh_bench', [10, 14])) },
      // the north farm: the farm hand at the two fields
      { id: 'p68_farmhand', char: 'farmerA', speed: 1.0, color: '#c8e0b0', rounds: all(at('nf_f1_a', 'fh_f1a', 'tend', [14, 20]), at('nf_f1_b', 'fh_f1b', 'tend', [12, 18]), at('nf_f2_a', 'fh_f2', 'tend', [14, 20], { gest: ['sigh'] }), at('nf_well', 'fh_well', 'dip', [6, 9], { carry: 'can' })) },
      // the east lawn: a Grobo girl between the flowers, the garden and the bench
      { id: 'p68_eastkid', char: 'groboKid2', speed: 1.3, color: '#ffd0d8', start: 1, rounds: all(at('el_play', 'ek_flowers', 'stand', [4, 6]), at('el_garden', 'ek_garden', 'stand', [3, 5]), at('el_bench', 'ek_bench', 'stand', [3, 5]), at('ft_rim2', 'ek_fountain', 'stand', [4, 6]), L('ek_lane', 44, 31.6, 46, 30, 'stand', [3, 5])) },
      // stage 7b (principal68s7b.js lawns7b): the orchard keeper, two at the bowling green (an old man, his grandson), the haymaker
      ...(LAWN7B ? [
        { id: 'p68_orchardist', char: 'farmerC_b', speed: 0.9, color: '#e8d0a0', rounds: all(at('or_ladder', 'oc_ladder', 'tend', [18, 26]), at('or_hives', 'oc_hives', 'browse', [8, 12], { gest: ['nod'] }), seat('or_bench', 'oc_bench', [16, 24])) },
        { id: 'p68_bowler', char: 'sphero1', speed: 0.75, color: '#d8d0c0', rounds: all(at('bg_mat', 'bw_mat', 'stand', [10, 14], { gest: ['nod'] }), at('bg_jack', 'bw_jack', 'browse', [6, 9]), seat('bg_bench', 'bw_bench', [18, 26])) },
        { id: 'p68_bowlkid', char: 'spheroKid2', speed: 1.2, color: '#c8e0ff', start: 1, rounds: all(at('bg_mat2', 'bk_mat', 'stand', [6, 9], { gest: ['shrug'] }), at('bg_jack2', 'bk_jack', 'stand', [5, 8]), seat('bg_bench2', 'bk_bench', [10, 14])) },
        { id: 'p68_haymaker', char: 'worker', speed: 0.95, color: '#e0d090', rounds: all(at('hm_cock', 'hy_cock', 'tend', [18, 26]), at('hm_cart', 'hy_cart', 'put', [6, 9], { gest: ['sigh'] }), L('hy_rest', 101.2, -26, 110, -33, 'rest', [8, 12])) },
      ] : []),
    ];
    // (each needs two stops: a resident whose places were refused is left out, and listed)
    return out.filter((p) => { const ok = p.rounds.length >= 2 && Object.values(p.alt || {}).every((r) => r.length >= 2); if (!ok) state.warn.push(`resident ${p.id}: too few stops`); return ok; });
  };
  const polys = ['spheroKid2', 'groboKid2'];

  // ------------------------------------------------------------------ the fog over the island (principal68.js R.env:
  // citadelSky, so environment.js gives it Citadel's range): from the ferry and the hills the island is seen across, so
  // its start is put out and its end less so (what lies beyond its end is not drawn: drawcull.js fogFar). Only while
  // the island is the region in play; anywhere else the game's own. The instance's update is wrapped (as principal68s3.js
  // wraps the story module), once.
  // (`&p68s7fog=old`: the rest of stage 7 with the game's own fog, to weigh what the fog costs alone)
  const FOG = { near: 1.6, far: 1.22 }, FOG7 = typeof location === 'undefined' || !/[?&]p68s7fog=old\b/.test(location.search);
  const life = ({ R }) => {
    let done = false;
    if (STALL_SPREAD && R.updaters) { state.fadeR = R; for (const c of (state.awnings || []).splice(0)) awningFade(c, R.updaters, { room: 'p68', head: true, mid: true }); }   // (STALL-SPREAD: the market's canvases)
    const cull = S7B_ON && R.group ? coverCull(R.group) : null;   // (stage 7b: the ground cover's far cells left out, principal68s7b.js)
    if (cull) R.p68s7b = { ...(R.p68s7b || {}), cull };   // (a fixed camera's picture runs it for its own camera: tools/p68-s3-shots.mjs)
    return () => {
      if (cull && globalThis.game?.room === R) cull(globalThis.game.camera);
      if (done) return; const G = globalThis.game, env = G?.env; if (!env?.update) return; done = true;
      if (env._p68s7) return; env._p68s7 = true;
      const up = env.update.bind(env);
      env.update = (...a) => { const r = up(...a); if (FOG7 && env.region && env.region === R.env && !env.interior && env.fog) { env.fog.near *= FOG.near; env.fog.far *= FOG.far; } return r; };
      R.p68s7 = { count: state.count, count7b: state.count7b, warn: state.warn, spots: state.spots, pave: state.pave, at: state.at, fog: FOG };
    };
  };
  return { more, roster, life, state, polys };
}
