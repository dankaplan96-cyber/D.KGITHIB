// #68 stage 3 (docs/lba-maturity/PRINCIPAL-68.md "Stage 3: people, the lawns, the west pier"): Principal Island lived in.
// Only behind ?principal68=1 and with stage 2; `&p68s3=old` leaves the island exactly as stage 2 built it (the A/B).
//   people   sixteen residents on rounds (Twinsun's peoples only): Captain Corvel between the ferry's pier, the harbour
//            office's door and the Sunbridge board; Edrin, Brannoc's apprentice (from chapter 11), between the shop's
//            door, the square's dry tap and the tavern; the fish seller, a net mender, the Project's clerk and a boy on
//            the quay; a woman at the washing line behind the harbour front; two regulars at the tavern's table; an old
//            woman and a boy at the well; a reader and a girl in the Library's gardens; two gardeners on the old
//            grounds and the market's stall keeper. ORDER-144's women and children where they fit (characters.js V144,
//            fetched only here, with the island). Pember keeps the tavern (behind his bar; he does not walk). Each has
//            a short line (text/principal68.js; Hebrew in text/he/principal68.js).
//   lawns    between the houses: stepping-stone paths from the doors to the streets, four kitchen gardens behind low
//            fences, the harbour front's two back yards, low hedges, the old well on the west green with a bench, a
//            bench on the upper terrace, tubs, cans, pots and crates from PROPS-138 and DRESS-139 (their Citadel kits)
//            and kits 122/126. Nothing on the paths: a piece is placed only clear of them and of what already stands.
//   pier     the west landing's pier: a plank deck on stringers, pairs of posts down into the sea floor, cross braces,
//            a head across its end with mooring bitts, corner posts and a ladder to the water, steps up from the sand.
// Performance: the hand-built parts join stage 1's merge (its materials: no draw of their own); the kit pieces join
// stage 2's list (one mesh per kit material, the same as before; the well's water is one more). The residents are the
// game's own Residents (walkers.js): simulated near the hero, culled out of sight.
// How the people are registered: the island's story module (story/p68.js) and the residents' list (story/citizens.js)
// belong to others, so this file adds its people at run time, once the island is built and the game is up: it wraps
// the island's own story module (its npcDefs, place and talkFirst) on the instance. One import in story/p68.js would
// replace that (PRINCIPAL-68.md, "Requests").
// Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { KCOL3 } from './principal68s3cols.js';
import { makeKit } from './kitpack.js';
import { loadProps138, props138 } from './props138.js';
import { cached, bbox } from './kit.js';
import { PATHBITS } from './stone1412.js';
import { loadPolys } from './characters.js';
import { t } from './i18n.js';
import { dressS4, P68S4 } from './principal68s4.js';
import { dressS5, P68S5, S5_HOUSES } from './principal68s5.js';
import { dressS6, P68S6 } from './principal68s6.js';
import { dressS7, S7_ON, s7Off, EXT7 } from './principal68s7.js';   // (stage 7: the island lived in to Citadel's level; `&p68s7=old`)

const D139 = makeKit('assets/poly/dress139_citadel.json', 'dress139_citadel');
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const PI = Math.PI, A = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);

// the west landing's pier (principal68.js: its deck's collider, 10 x 2.4 m about (−131, 39), turned 0.3, top 0.95 m)
const WP = { x: -131, z: 39, ry: 0.3, top: 0.95, half: 5, hw: 1.2 };

export function dressS3({ col, gy, colliders, ox, oz, pathD, LIB, TAV, LOCK, QUAY, seaY = 0 }) {
  const warn = [], doors = {}, sits = {};
  // is (x, z) clear of everything that stands so far, by r? (the island's colliders, in the world's frame)
  const clear = (x, z, r) => {
    const wx = x + ox, wz = z + oz;
    for (const c of colliders) {
      if (c.type === 'cyl') { if (Math.hypot(c.x - wx, c.z - wz) < c.r + r) return false; continue; }
      if (c.type !== 'box') continue;
      const dx = wx - c.x, dz = wz - c.z, cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0), lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
      if (Math.hypot(Math.max(Math.abs(lx) - c.hw, 0), Math.max(Math.abs(lz) - c.hd, 0)) < r) return false;
    }
    return true;
  };
  const offPath = (x, z, pad = 0.3) => pathD(x, z) - 2.6 > pad;
  const ok = (what, x, z, r) => { if (clear(x, z, r) && offPath(x, z, r * 0.5)) return true; warn.push(`${what} at ${x.toFixed(1)}, ${z.toFixed(1)}${clear(x, z, r) ? ' (path)' : ' (' + colliders.filter((c) => Math.hypot(c.x - x - ox, c.z - z - oz) < 9).map((c) => [c.type, (c.x - ox).toFixed(1), (c.z - oz).toFixed(1), (c.hw || c.r).toFixed(1)].join(' ')).join('; ') + ')'}`); return false; };

  // (stage 4 keeps clear of the residents' stops: their places as the roster gives them, the three doors by their houses)
  const stops4 = [];
  // (stage 7: stages 4–6's scatter keeps off its lanes and the market's paving as off the roads: principal68s7.js)
  const L7 = P68S4 && P68S5 && S7_ON, offP = L7 ? (x, z, pad = 0.3) => offPath(x, z, pad) && s7Off(x, z, Math.min(pad, 0.8)) : offPath;   // (a tree's crown may hang over a lane)
  const S5 = P68S4 && P68S5 ? dressS5({ gy, col, clear, offPath: offP, stops: stops4 }) : null;
  const S4 = P68S4 ? dressS4({ gy, col, clear, offPath: offP, seaY, WP, stops: stops4 }) : null;
  const more = ({ put, MS, built, place, leaf, leaf2, soil, ico, bloom, PET, crop, cropM }) => {
    const HEDGE = bbox(1.2, 0.8, 0.7, 0.22, 2), BOX = cached('p68s3box', () => new THREE.BoxGeometry(1, 1, 1)), POST = cached('p68s3post', () => new THREE.CylinderGeometry(1, 1, 1, 7));
    const box = (mat, x, y, z, w, h, d, ry = 0, o = {}) => put(BOX, mat, x, y, z, ry, { sx: w, sy: h, sz: d, ...o });
    const kit = (name, x, z, ry = 0, o = {}) => { const K = KCOL3[name], r = K?.c?.[0] ? Math.hypot(K.c[0][3], K.c[0][5]) / 2 : 0.5; if (o.free || ok(name, x, z, Math.min(r, 1.3))) return place(name, x, z, ry, o); return null; };

    // ---------------------------------------------------------------- the makers
    // a low fence along a line: posts no more than 1.7 m apart, two rails; solid, not stood on
    const fence = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 1.7)), ry = Math.atan2(-(z1 - z0), x1 - x0);
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * (i / n), z = z0 + (z1 - z0) * (i / n); box(MS.plankDark, x, gy(x, z) + 0.46, z, 0.1, 0.98, 0.1, ry); }
      for (let i = 0; i < n; i++) {
        const xa = x0 + (x1 - x0) * (i / n), za = z0 + (z1 - z0) * (i / n), xb = x0 + (x1 - x0) * ((i + 1) / n), zb = z0 + (z1 - z0) * ((i + 1) / n);
        const ya = gy(xa, za), yb = gy(xb, zb), l = Math.hypot(xb - xa, zb - za), rz = Math.atan2(yb - ya, l);
        for (const h of [0.38, 0.78]) box(MS.planks, (xa + xb) / 2, (ya + yb) / 2 + h, (za + zb) / 2, l + 0.04, 0.09, 0.045, ry, { rz });
      }
      col({ type: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: L / 2, hd: 0.09, rot: ry, top: Math.max(gy(x0, z0), gy(x1, z1)) + 0.98, noStand: true });
    };
    // a low clipped hedge along a line (0.85 m: seen over)
    const hedge = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), n = Math.max(1, Math.round(L / 1.1)), r = rng(Math.round(x0 * 31 + z0 * 17) >>> 0);
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) / n, x = x0 + (x1 - x0) * a, z = z0 + (z1 - z0) * a, y = gy(x, z);
        put(HEDGE, i % 2 ? leaf : leaf2, x, y + 0.34, z, ry, { sx: (L / n + 0.1) / 1.2, sy: 0.95 + r() * 0.1, sz: 0.95 + r() * 0.1 });   // (a rounded block: clipped, not a crate)
        for (const sd of [-0.28, 0.28]) put(ico, i % 2 ? leaf2 : leaf, x + Math.cos(ry) * sd + (r() - 0.5) * 0.1, y + 0.66, z - Math.sin(ry) * sd + (r() - 0.5) * 0.1, i + sd, { sx: 0.95, sy: 0.6, sz: 0.85 });
      }
      col({ type: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: L / 2, hd: 0.36, rot: ry, top: Math.max(gy(x0, z0), gy(x1, z1)) + 0.85, noStand: true });
    };
    // stepping stones along a polyline: flat slabs set in the grass (6 cm proud: walked over), none on a path or where
    // something stands
    const stones = (pts, seed) => {
      const r = rng(seed);
      for (let k = 0; k + 1 < pts.length; k++) {
        const [xa, za] = pts[k], [xb, zb] = pts[k + 1], L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / 0.9)), ry = Math.atan2(-(zb - za), xb - xa);
        for (let i = 0; i < n; i++) {
          const a = (i + 0.5) / n, sd = (i % 2 ? 1 : -1) * 0.1, x = xa + (xb - xa) * a + Math.sin(ry) * sd, z = za + (zb - za) * a + Math.cos(ry) * sd;
          if (!offPath(x, z, 0.1) || !clear(x, z, 0.4)) continue;
          box(MS.stone, x, gy(x, z) + 0.03, z, 0.56 + r() * 0.14, 0.07, 0.4 + r() * 0.12, ry + (r() - 0.5) * 0.5);
        }
      }
    };
    // a kitchen garden: w x d about (cx, cz), turned ry; a low fence round it with a gate gap in the middle of its +z
    // side; rows of crops on dug soil
    const plot = (cx, cz, w, d, ry, seed, rows = 3) => {
      if (!ok('plot', cx, cz, Math.hypot(w, d) / 2)) return null;
      const cs = Math.cos(ry), sn = Math.sin(ry), at = (lx, lz) => [cx + cs * lx + sn * lz, cz - sn * lx + cs * lz], hw = w / 2, hd = d / 2, g = 0.75;
      const seg = (a, b, c, e) => { const [x0, z0] = at(a, b), [x1, z1] = at(c, e); fence(x0, z0, x1, z1); };
      seg(-hw, -hd, hw, -hd); seg(-hw, -hd, -hw, hd); seg(hw, -hd, hw, hd); seg(-hw, hd, -g, hd); seg(g, hd, hw, hd);
      for (let i = 0; i < rows; i++) {
        const lz = -hd + 0.75 + i * ((d - 1.7) / Math.max(1, rows - 1)), [x, z] = at(0, lz), y = gy(x, z), n = Math.floor((w - 1.2) / 0.5);
        box(soil, x, y + 0.07, z, w - 0.8, 0.16, 0.62, ry);
        for (let k = 0; k < n; k++) { const [px, pz] = at(-(w - 1.2) / 2 + 0.25 + k * 0.5, lz); put(crop, cropM[(i + seed) % 3], px, y + 0.34, pz, k + i, { sy: 0.75 + ((k * 7 + i + seed) % 5) * 0.1 }); }
      }
      return { at, gate: at(0, hd + 0.9), face: at(0, 0) };
    };

    // ---------------------------------------------------------------- the west green: the old well, a bench, a garden
    { const w = kit('well', -50, 22); if (w) { place('wellWater', -50, 22, 0, { col: false }); sits.well = [-50, 22]; } }
    kit('cartBench', -46.2, 23.6, -PI / 2);
    hedge(-45.2, 21.6, -45.2, 25.6);
    kit('flowerPot', -52.3, 19.9); kit('flowerPot', -47.8, 20.0, 0.6);
    sits.plotW = plot(-56, 17.6, 5, 4, 0, 1);
    kit('washTub', -52.6, 16.4, 0.3);
    stones([[-48.6, 24.8], [-46.6, 26.6], [-43.6, 26.4], [-33, 24.2], [-22.6, 22.6]], 31);
    // ---------------------------------------------------------------- behind the harbour front: two back yards
    fence(10.5, 52.2, 22.4, 52.2); fence(25.2, 52.2, 37.6, 52.2); fence(10.5, 52.2, 10.5, 55.3); fence(37.6, 52.2, 37.6, 55.3);
    kit('washTub', 19.6, 54.3); kit('milkCans', 28.4, 54.7, PI); kit('broomBucket', 33.2, 55.2, PI); kit('flowerBuckets', 17.4, 53.7, PI); kit('bottleCrate', 30.2, 54.9, 0.4);
    fence(-32, 48.6, -19, 48.6); fence(-16.6, 48.6, -12.4, 48.6); fence(-32, 48.6, -32, 55.3); fence(-12.4, 48.6, -12.4, 55.3);
    kit('washTub', -26.6, 52.6, 0.2); kit('milkCans', -28.8, 53.4, PI);   // (clear of the yard's corner: a wedge between the cans and the wall, stuck-sweep)
    if (PATHBITS) { kit('broomBucket', -14.2, 55.2, PI); kit('flowerPot', -17.6, 54.9); }   // (PATHBITS-2412: lost behind the note above since 7.12; against the bare back wall)
    // ---------------------------------------------------------------- the town's lawns: gardens, paths, hedges
    sits.plotS = plot(-35.5, 40.6, 5, 4, 0, 2);
    kit('milkCans', -32.2, 42.9, -0.5);
    stones([[-43.5, 45], [-38.4, 47.4], [-36.6, 56.6]], 32);
    sits.plotE = S5 ? plot(11.6, 39.4, 4.4, 3.6, 0, 3) : plot(10.5, 39, 5, 4, 0, 3);   // (stage 5: a tree stands nearer with the new houses)
    if (S5) kit('flowerBuckets', 15.8, 43.0, -PI / 2); else kit('flowerBuckets', 14.2, 41.6, -PI / 2);
    stones([[-1.6, 46], [10, 44.6], [18.6, 42.6], [27, 38.8]], 33);
    kit('bench', 33.5, 43.6, 0.5);
    // the tavern's corner: a hedge behind the table outside, the day's board by the door, a second table, crates
    hedge(12.4, 22.4, 12.4, 27.2);
    kit('menuBoard', 5.3, 23.3, 0.2); kit('cafeTable', 7.3, 27.2, 0.3); kit('fruitCrates', 7.4, 22.5, 0);
    // ---------------------------------------------------------------- the upper terrace: paths to the doors, a bench, a garden
    stones([[-33.5, 2.4], [-21, -3.6], [-6, -4.6], [3.6, -3.6]], 34);
    stones([[-22, -4.6], [-25.2, -15.4]], 35); stones([[-35.5, 1], [-45.6, -9.4]], 36);
    kit('bench', -15.5, -7.2, 0);
    hedge(-19.4, -8.4, -11.6, -8.4);
    kit('flowerPot', -20.2, -7.4); kit('flowerPot', -10.8, -7.4, 1);
    sits.plotN = plot(-12.4, -13.6, 5, 4, 0, 4);
    kit('washTub', -8.4, -15.4); kit('broomBucket', -28.6, -16.2, 0);
    // ---------------------------------------------------------------- the old grounds' market corner
    kit('newsBench', 47, 11.6, 0); kit('flowerBuckets', 41.2, 15.4, 0); kit('fruitCrates', 42.0, 15.5, 0, { free: true });   // (against the flower buckets, one block: no gap to wedge in; the stall's other side is the soil path's edge)

    // ---------------------------------------------------------------- the west landing's pier
    {
      const { x: cx, z: cz, ry, top, half, hw } = WP, ux = -Math.cos(ry), uz = Math.sin(ry), vx = Math.sin(ry), vz = Math.cos(ry);
      const at = (a, b) => [cx + ux * a + vx * b, cz + uz * a + vz * b];   // a: out to sea along the pier; b: across it
      const post = (a, b, up, r = 0.11) => { const [x, z] = at(a, b), y0 = Math.min(gy(x, z), seaY) - 0.45, y1 = top + up; put(POST, MS.plankDark, x, (y0 + y1) / 2, z, 0, { sx: r, sy: y1 - y0, sz: r }); return [x, z]; };
      // the deck: planks across, on two stringers
      for (let a = -half + 0.13; a < half; a += 0.27) { const [x, z] = at(a, 0); box(MS.planks, x, top - 0.035, z, 0.24, 0.07, hw * 2, ry); }
      for (const b of [-0.85, 0.85]) { const [x, z] = at(0, b); box(MS.plankDark, x, top - 0.15, z, half * 2, 0.16, 0.14, ry); }
      // pairs of posts down into the sea floor, a cross beam under the deck and a brace between each pair
      for (const a of [-4.4, -2.0, 0.4, 2.8]) {
        for (const b of [-hw - 0.02, hw + 0.02]) post(a, b, 0.32);
        const [x, z] = at(a, 0); box(MS.plankDark, x, top - 0.3, z, 0.14, 0.14, hw * 2 + 0.3, ry);
        if (a > -3) box(MS.plankDark, x, top - 0.75, z, 0.07, 0.1, hw * 2.5, ry, { rx: 0.42 });
      }
      // the head across the end: 3.4 m along, 5.2 m across; corner posts, two bitts, a ladder to the water
      const ha = half + 1.7, hh = 2.6;
      for (let a = half + 0.13; a < half + 3.4; a += 0.27) { const [x, z] = at(a, 0); box(MS.planks, x, top - 0.035, z, 0.24, 0.07, hh * 2, ry); }
      for (const b of [-2.2, 0, 2.2]) { const [x, z] = at(ha, b); box(MS.plankDark, x, top - 0.15, z, 3.4, 0.16, 0.14, ry); }
      for (const a of [half + 0.2, half + 3.2]) for (const b of [-hh - 0.02, hh + 0.02]) { const [x, z] = post(a, b, 0.55, 0.13); col({ type: 'cyl', x, z, r: 0.16, top: top + 0.55, noStand: true }); }
      for (const b of [-0.9, 0.9]) post(half + 3.42, b, -0.07);
      col({ type: 'box', x: at(ha, 0)[0], z: at(ha, 0)[1], hw: 1.7, hd: hh, rot: ry, top, bottom: -3 });
      for (const b of [-1.5, 1.5]) { const [x, z] = at(half + 2.9, b); place('bitt', x, z, ry + PI / 2, { y: top }); }
      { // the ladder on the head's south side: two rails and five rungs, from the deck into the water
        const b = hh + 0.12;
        for (const a of [ha - 0.25, ha + 0.25]) { const [x, z] = at(a, b); box(MS.plankDark, x, (top + 0.5 + seaY - 0.5) / 2, z, 0.07, top + 0.5 - (seaY - 0.5), 0.07, ry); }
        for (let k = 0; k < 5; k++) { const [x, z] = at(ha, b); box(MS.planks, x, top - 0.12 - k * 0.3, z, 0.5, 0.05, 0.06, ry); }
      }
      // steps up from the sand at the shore end: the deck stood 0.77 m over the sand there, more than he steps up
      // (physics.js STEP_UP 0.55), so the pier could not be walked onto. Broad treads 0.19 m apart, down to the sand
      { let h = top; for (let k = 1; k <= 4; k++) { const a = -half - 0.8 * k + 0.4, [x, z] = at(a, 0), g = gy(x, z); h -= 0.19; if (g > h - 0.04) break; box(MS.plankDark, x, (h + g - 0.25) / 2, z, 0.8, h - g + 0.25, hw * 2 - 0.1, ry); col({ type: 'box', x, z, hw: 0.4, hd: hw - 0.05, rot: ry, top: h, bottom: -3 }); } }
      // a boat tied up at the head
      { const [x, z] = at(ha + 0.2, -hh - 1.0); place('rowboat', x, z, ry + PI / 2, { y: seaY + 0.05, col: false }); }
    }

    // ---------------------------------------------------------------- the doors the residents go in at
    const doorOf = (hx, hz) => { const b = built.find((q) => Math.abs(q.x - hx) < 0.01 && Math.abs(q.z - hz) < 0.01); if (!b) return null; const cs = Math.cos(b.rot), sn = Math.sin(b.rot), dx = b.o.door?.x || 0, k = b.o.d / 2; return { x: b.x + cs * dx + sn * k, z: b.z - sn * dx + cs * k, ry: b.rot }; };
    doors.office = doorOf(-45, 62); doors.rowW = doorOf(-22, 58.5); doors.rowW2 = doorOf(-28.75, 58.5);
    void bloom; void PET;
    // stage 4 (principal68s4.js): the lawns filled, the windmill, the bandstand, bunting, boats on the beaches
    { const dr = (H) => ({ x: H.x, z: H.z + H.d / 2, ry: 0 }), D = { ...doors, lock: dr(LOCK), tav: dr(TAV), lib: dr(LIB) };
      for (const p of roster(D)) for (const q of p.rounds) if (q) stops4.push([q.x, q.z]);
      for (const d of Object.values(D)) if (d) stops4.push([d.x, d.z + 1.2]); }
    if (S6) { S4.state.racks6 = S6.state.racks; }
    S5?.more({ put, MS, built, place, kit, box, POST, ico, bloom, PET });   // (stage 5 first: stage 4's ground cover goes round its places)
    S6?.more({ put, MS, box, POST, stones, hedge, plot, ico, leaf, leaf2 }, true);   // (stage 6: door paths and gardens of the new houses)
    S4?.more({ put, MS, built, place, leaf, leaf2, ico, bloom, PET, kit, box, POST });
    S6?.more({ put, MS, box, POST, stones, hedge, plot, ico, leaf, leaf2 }, false);   // (stage 6: door paths and gardens of the new houses, the coast)
    S7?.more({ put, MS, built, place, box, POST, ico, leaf, leaf2, bloom, PET, crop, cropM, soil, fence, plot, s4places: S4?.state.places });   // (stage 7: last, round what stands)
  };

  // ------------------------------------------------------------------ the people
  const L = (id, x, z, tx, tz, act, dur, o = {}) => ({ id, x, z, a: A(x, z, tx, tz), act, dur, ...o });
  const DOOR = (id, d, dur, o = {}, out = 1.25) => (d ? { id, x: d.x + Math.sin(d.ry || 0) * out, z: d.z + Math.cos(d.ry || 0) * out, a: (d.ry || 0) + PI, act: 'knock', door: { x: d.x, z: d.z }, dur, ...o } : null);
  const from11 = (f, S) => { const i = S.chapters.findIndex((c) => c.key === 'ballastra'); return i >= 0 && S.index >= i ? 'ord' : null; };
  const S6 = S5 && P68S6 ? dressS6({ gy, col, clear, offPath: offP, seaY, stops: stops4, S5_HOUSES, WP }) : null;
  const S7 = L7 && S6 ? dressS7({ gy, col, clear, offPath, stops: stops4, ox, oz }) : null;
  // (stage 7's residents join the cast but not stages 4–6's keep-off list: their places are stage 7's own, made last)
  const rosterAll = (D) => [...roster(D), ...(S7 ? S7.roster(L, DOOR, D) : [])];
  const roster = (D) => [...roster3(D), ...(S5 ? S5.roster(L, S4?.state.places || {}) : [])];
  const roster3 = (D) => [
    // Captain Corvel, the ferry's captain: the pier's head, the harbour office, the Sunbridge board
    { id: 'p68_corvel', char: 'p68Corvel', speed: 1.0, color: '#b8c8e8', rounds: [
      L('cv_pier', -3.0, 76.4, -3.4, 86, 'stand', [16, 24], { gest: ['nod'] }), DOOR('cv_office', D.office, [10, 16]),
      L('cv_board', -11.6, 70.9, -12.2, 69.2, 'stand', [8, 12]), L('cv_quay', 20, 76.2, 20, 84, 'rest', [8, 12])] },
    // Edrin, Brannoc's apprentice, from chapter 11: the shop's door, the square's dry tap, a look at the tavern
    { id: 'p68_edrin', char: 'p68Edrin', speed: 1.2, color: '#c8e0a8', phase: from11, rounds: [
      DOOR('ed_shop', { x: D.lock.x, z: D.lock.z - 0.5, ry: 0 }, [18, 26]), L('ed_tap', -6.4, 28.9, -5, 28, 'browse', [8, 12]), L('ed_tav', 0.6, 25.2, 3, 22.5, 'stand', [5, 8], { gest: ['sigh'] })] },
    // the quay: the fish seller at her stall, the net mender, the Project's clerk at the crates, a boy who runs its length
    { id: 'p68_fish', char: 'groboW3', speed: 1.0, color: '#e8b8e0', rounds: [
      L('fs_stall', -17, 66.3, -17, 68, 'browse', [34, 48]), L('fs_net', -32.6, 74.3, -34, 75.6, 'stand', [6, 9], { gest: ['nod'] })] },
    { id: 'p68_net', char: 'farmerB_b', speed: 1.05, color: '#a8d8e8', start: 1, rounds: [
      L('nt_rack', -35, 74.4, -34.4, 75.6, 'tend', [20, 30]), L('nt_boat', -22.5, 76.4, -21.5, 80, 'stand', [12, 18], { gest: ['sigh'] }), DOOR('nt_home', D.rowW2, [14, 20])] },
    { id: 'p68_clerk', char: 'groboW2', speed: 1.05, color: '#a8e0c8', rounds: [
      L('cl_stack', 2.6, 74.5, 2.6, 75.9, 'browse', [14, 20], { gest: ['sigh'] }), L('cl_crates', 28.8, 72.2, 27.5, 70.6, 'browse', [8, 12]), L('cl_board', -13.4, 71.0, -12.2, 69.2, 'stand', [6, 9])] },
    { id: 'p68_jory', char: 'bunnyKid1', speed: 1.35, color: '#a8c8ff', start: 2, rounds: [
      L('k1_ring', -58.6, 75.8, -60, 77.3, 'stand', [3, 5]), L('k1_pier', -9.6, 76.4, -9.6, 84, 'stand', [4, 6]), L('k1_crates', 26, 72.6, 27.5, 70.6, 'stand', [3, 5]), L('k1_emb', 40.4, 71.2, 46.5, 68.9, 'stand', [3, 5])] },
    // behind the harbour front: the washing
    { id: 'p68_wash', char: 'groboW1', speed: 1.0, color: '#f0c0a0', rounds: [
      DOOR('ws_home', D.rowW, [14, 20], { carry: 'basket' }), L('ws_line', -24, 51.5, -24, 50.5, 'put', [10, 14], { carry: null }), L('ws_tub', -26.6, 53.7, -26.6, 52.6, 'dip', [8, 12])] },
    // the tavern's table outside: two regulars
    { id: 'p68_reg1', char: 'farmerC', speed: 0.95, color: '#e8d0a0', rounds: [
      L('r1_table', 8.5, 24.0, 9.8, 24.6, 'stand', [26, 40], { gest: ['nod', 'shrug'] }), DOOR('r1_tav', { x: D.tav.x, z: D.tav.z - 0.5, ry: 0 }, [12, 20])] },
    { id: 'p68_reg2', char: 'farmerA_b', speed: 1.0, color: '#e8e0a0', rounds: [
      L('r2_table', 11.0, 23.6, 9.8, 24.6, 'stand', [26, 40], { gest: ['shrug'] }), L('r2_tree', -10.6, 21.8, -9, 20, 'rest', [8, 12])] },
    // the west green: an old woman between the well, her garden and the bench; a boy at the well
    { id: 'p68_isolt', char: 'spheroW3', speed: 0.9, color: '#f0d8a8', rounds: [
      L('wl_well', -50, 23.9, -50, 22, 'draw', [8, 12]), L('wl_plot', -56, 20.5, -56, 17.6, 'tend', [14, 20]), L('wl_bench', -47.4, 23.6, -50, 22.6, 'rest', [10, 15])] },
    { id: 'p68_pip', char: 'spheroKid1', speed: 1.3, color: '#a8e0f0', start: 1, rounds: [
      L('k3_well', -51.95, 22, -50, 22, 'dip', [4, 6]), L('k3_stones', -34, 25.2, -30, 24, 'stand', [3, 5]), L('k3_garden', -35.5, 43.6, -35.5, 40.6, 'stand', [4, 6])] },
    // the Library's gardens: a reader, a girl at the pond
    { id: 'p68_olwen', char: 'spheroW1', speed: 0.9, color: '#f0b8d0', rounds: [
      L('rd_bench', LIB.x - 5.2, LIB.z + 15, LIB.x, LIB.z + 14, 'stand', [20, 30], { gest: ['nod'] }), L('rd_bed', LIB.x - 14, LIB.z + 22.5, LIB.x - 14, LIB.z + 21, 'tend', [8, 12]),
      DOOR('rd_lib', { x: D.lib.x, z: D.lib.z - 0.5, ry: 0 }, [14, 20])] },
    { id: 'p68_posy', char: 'bunnyKid2', speed: 1.3, color: '#ffd8a0', start: 1, rounds: [
      L('k2_pond', LIB.x, LIB.z + 17.6, LIB.x, LIB.z + 14, 'dip', [5, 8]), L('k2_bed', LIB.x + 14, LIB.z + 18.6, LIB.x + 14, LIB.z + 17, 'stand', [4, 6]), L('k2_gate', LIB.x + 17, LIB.z + 31, LIB.x + 24, LIB.z + 36, 'stand', [3, 5])] },
    // the old grounds: two gardeners among the crops, the market's stall keeper
    { id: 'p68_anselm', char: 'farmerA', speed: 1.0, color: '#c0e0a0', rounds: [
      L('g1_a', 67.5, -14.5, 67.5, -16, 'tend', [14, 20]), L('g1_b', 76.5, -4.5, 76.5, -6, 'tend', [12, 18]), L('g1_tap', 60, 13.7, 60, 12.5, 'browse', [5, 8])] },
    { id: 'p68_lune', char: 'spheroW2', speed: 1.0, color: '#a8c8f0', start: 1, rounds: [
      L('g2_a', 76.5, -24.5, 76.5, -26, 'tend', [14, 20]), L('g2_trap', 54, -9.3, 54, -11, 'water', [8, 12]), L('g2_stall', 54, 16.7, 54, 15, 'put', [6, 10])] },
    { id: 'p68_milo', char: 'sphero2', speed: 1.0, color: '#f0c8a0', rounds: [
      L('st_stall', 39, 14.1, 39, 16, 'browse', [36, 50]), L('st_crates', 56.4, 16.9, 54.9, 15.5, 'put', [5, 8])] },
  ];
  const POLYS = ['p68Corvel', 'p68Edrin', 'p68Pember', 'groboW1', 'groboW2', 'groboW3', 'bunnyKid1', 'bunnyKid2', 'spheroW1', 'spheroW2', 'spheroW3', 'spheroKid1', ...(S7 ? S7.polys : [])];
  const KEEPER = 'p68_pember';
  let ready = false, loading = null, defs = null;

  // the residents' definitions, in the world (once the island is built: their stops are put on walkable ground)
  const makeDefs = (g, D) => {
    const nav = g.walkers?.nav, okAt = (x, z) => !nav || nav.walkable(x, z);
    const snap = (s) => {
      if (s.door || okAt(s.x, s.z)) return s;
      for (let r = 0.4; r <= 3.2; r += 0.4) for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r; if (okAt(x, z)) return { ...s, x, z, moved: r }; }
      return { ...s, unresolved: true };
    };
    const out = [];
    const world = (list) => list.filter(Boolean).map((s) => snap({ ...s, x: s.x + ox, z: s.z + oz, ...(s.door ? { door: { x: s.door.x + ox, z: s.door.z + oz } } : {}) }));
    for (const p of rosterAll(D)) {
      const ord = world(p.rounds);
      const s0 = ord[(p.start || 0) % ord.length];
      const alt = Object.fromEntries(Object.entries(p.alt || {}).map(([k, r]) => [k, world(r)]));   // (stage 7: a round for each state of the island)
      out.push({ id: p.id, name: 'n_' + p.id, char: p.char, speed: p.speed, color: p.color, ambient: true, story: true, area: 'p68', start: p.start || 0,
        phase: p.phase || (() => 'ord'), rounds: { ord, ...alt }, round: ord, x: s0.x, z: s0.z, angle: s0.a ?? 0 });
    }
    out.push({ id: KEEPER, name: 'n_' + KEEPER, char: 'p68Pember', dress: 0, kit: [], color: '#f0b090', x: ox, z: oz - 360, angle: 0 });
    return out;
  };

  // once the island is built and the game is up: the people join the island's story module (see this file's head)
  const people = ({ R, rooms, doors: D0 }) => {
    const D = { ...D0, ...doors };
    const join = () => {
      const g = globalThis.game, st = g?.story?.p68;
      if (!st || !g.regions?.built?.('p68') || !g.walkers) return false;
      if (st._s3) return true;
      st._s3 = true;
      const nd = st.npcDefs.bind(st), pl = st.place.bind(st), tf = st.talkFirst.bind(st);
      st.npcDefs = () => [...nd(), ...(ready ? (defs ||= makeDefs(g, D)) : [])];
      st.place = (id) => {
        if (id !== KEEPER) return pl(id);
        const s = g.regions.built('p68_tavern')?.npcSpots?.keeper;
        return s ? { x: s.x, z: s.z, a: s.a, anim: null, track: null } : null;
      };
      st.talkFirst = (npc) => {
        if (npc?.def?.id !== KEEPER) return tf(npc);
        if (!st.able()) return false;
        const n = (st._pb = ((st._pb ?? -1) + 1)), keys = ['p68_pb_0', 'p68_pb_1'].filter((k) => t(k) !== k);
        if (!keys.length) return false;
        npc.engage?.(); st.chain([[KEEPER, keys[n % keys.length]]], () => npc.release?.());
        return true;
      };
      const up = () => { ready = true; defs = null; g.addActors?.(); g.story.refreshCast?.(); };
      if (ready) up(); else (loading ||= loadPolys(POLYS).catch(() => {})).then(up);
      return true;
    };
    let done = false;
    const live = S4?.life({ R, ox, oz }), live5 = S5?.life({ R, ox, oz, s4: S4?.state }), live6 = S6?.life({ R }), live7 = S7?.life({ R });
    const tick = (dt) => { if (!done) done = join(); live?.(dt); live5?.(dt); live6?.(dt); live7?.(dt); };
    if (S7) R.p68s7 = { count: S7.state.count, warn: S7.state.warn, spots: S7.state.spots, pave: S7.state.pave, at: S7.state.at };
    R.updaters.push(tick);
    for (const room of Object.values(rooms || {})) room?.updaters?.push?.(tick);
    R.p68s3 = { warn, sits, roster: () => (defs || []).map((d) => d.id), ready: () => ready };
  };

  const ext = { cols: S7 ? { ...KCOL3, ...EXT7.cols } : KCOL3, load: () => [loadProps138('citadel'), D139.load(), ...(S7 ? EXT7.load() : [])],
    piece: { 138: (n) => props138('citadel', n), 139: (n) => D139.piece(n), ...(S7 ? EXT7.piece : {}) } };
  void TAV; void LOCK; void QUAY;
  return { ext, more, people };
}
