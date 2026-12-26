// Citadel's street furniture, twelve years on (SD-1): the bare stretches of the town get what a lived-in Twinsun
// town keeps outdoors — litter bins by the benches, flower tubs and planters beside front doors, sign posts at the
// junctions (to the SQUARE, the HARBOUR, the SPACEPORT and the LIGHTHOUSE, pointing the way one actually walks), a
// few notice boards, resting spots along the long lane south, and on the harbour quay mooring
// bollards, a hand cart and a bench by the water. The kit is src/game/props.js's street furniture.
//
// Every piece is fitted where nothing stands: it keeps off the paths' centre lines and the streets' middles, doors,
// signs, givers, the crystals, every NPC's place, the dogs' yards, the townlife places (pump, garden, Nell's shop)
// and the customs booth, clear of every collider already built; a blocked piece may shift up to a metre, else it is
// left out (W.cityDress lists what was placed and what was skipped). Each gets a collider fitting its role: low
// pieces (bins, tubs, bollards, benches) are solid but see-through for the camera, tall ones solid; none can be
// stood on. Static parts merge per material into one Kit per 40 m cell of the town.
//
// CONTRACT: buildCityDressing(root, physics, W) → W.cityDress = { placed, kinds {name: n}, skipped: ['name (x, z): why'],
//           items: [{ name, x, z, ry, r | hw, hd }] (each piece placed, BENCHES-1), wallMoved: n (STUCK-320's wall rule) }
import { CP2 } from './citadelpolish2.js';
import { CLUTTER613 } from './clutter613.js';   // (CLUTTER-613: `?clutter613=old`)
import * as THREE from 'three';
import { mergeStatic } from '../engine/merge.js';
import * as P from './props.js';
import { SIGNS613 } from './signs613.js';
import { Kit } from './props.js';
import { streetDist } from './town.js';
import { lifeClear } from './townlife.js';
import { cut203 } from './clutter203.js';
import { STUCK320_OLD, WALL_SHUT, WALL_OPEN } from '../engine/physics.js';
import { DENSE512 } from './dense512.js';   // (DENSE-512: the lane's HARBOUR board to the harbour path's mouth)
import { PIPPA_AT612 } from './px612.js';   // (PX-612 #5: Pippa's place with her stall moved out)
import { geo613, piece613, mat613 } from './props613.js';
import { key139, fp139 } from './dress139.js';   // (DRESS-139: ORDER-139's set dressing for the town; `?dress139=old`)
import { armCols } from './signcol.js';   // (WORLD-SENSE P229: the signposts' arms)   // (P203 CLUTTER-203)

const CUSTOMS = { x0: -114.5, x1: -104.5, z0: 30.5, z1: 38.6 };   // Odile's booth, the barrier, the held crate
const CELL = 40;
const heading = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
// the waiting bench (props.js waitingBench, set 0.02 m into the ground): the seat's top over the ground, the back's front face
// and the seat's front edge, the way the sitter faces (walkers.js seatPose: a resident sits on the seat, not inside it)
const WAITING_BENCH = { seatY: 0.47, back: -0.24, front: 0.235 };
// destinations as the walker goes from each junction (first leg of the real route)
const TO = { square: [-42, -4], lane: [-44.6, 12], forecourt: [-36, 11], harbour: [-60, 33], spaceport: [-31, 40], lighthouse: [-58, 73], laneS: [-45.6, 60] };

export function buildCityDressing(root, physics, W) {
  const g = new THREE.Group(); g.name = 'citydress'; root.add(g);
  // (P113: on a raised house's terrace, its top: town.js W.terraceTop)
  const T = W.terrain, H = (x, z) => Math.max(T.heightAt(x, z), W.terraceTop?.(x, z) ?? -Infinity);
  const kits = new Map();
  const kitAt = (x, z) => { const key = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let k = kits.get(key); if (!k) { const ag = new THREE.Group(); g.add(ag); k = new Kit(ag); kits.set(key, k); } return k; };

  // ---------------------------------------------------------------- where a piece may stand
  const keep = [   // points with a clearance radius
    // a door and the way up to it (1.6 m out along the house's front)
    ...(W.houses || []).filter((h) => h.door).flatMap((h) => { const d = h.door, ry = h.ry ?? Math.atan2(d.x - h.x, d.z - h.z); return [[d.x, d.z, 1.2], [d.x + Math.sin(ry) * 1.6, d.z + Math.cos(ry) * 1.6, 1.3]]; }),
    ...(W.signs || []).map((s) => [s.x, s.z, 1.4]),
    ...(W.givers || []).map((v) => [v.x, v.z, (v.r || 1.5) + 0.6]),
    [-113, 85, 2], [-28, 40, 2.2], [-45, -84, 2], [-91, -60, 2],   // crystals (main.js crystalSpots)
    ...(W.pierEnd ? [[W.pierEnd.x, W.pierEnd.z, 2.5]] : []),
  ];
  const spots = [];   // NPCs' places (filled in by addNpcSpots once the cast exists: see below)
  const placed = [];
  // (STUCK-320: against a wall a piece may stand closer than its pad, 0.01 m off: a gap shut to him; wallRule below)
  const clearOfColliders = (x, z, rad, pad = 0) => {
    const h = H(x, z);
    for (const c of physics.near(x, z)) {
      if (!c.enabled || c.top < h + 0.05) continue;
      if (physics._inside(c, x, z, wallRule && isWall(c, h) ? rad - pad + 0.01 : rad)) return false;
    }
    return true;
  };
  // STUCK-320 (P-G): a piece leaves a wall either no gap (under WALL_SHUT) or room for Twinsen (WALL_OPEN). The rule above
  // kept 0.1 m off, so a gap narrower than him could stay between a piece and a wall. A wall: a solid that stops him on
  // the ground there (physics.stops), a metre or more along a side (a house, a shed, a terrace's edge, a stall), not a
  // NOTCHES-275 chamfer. The footprint is the piece's true outline (a disc, or the turned box's edges)
  const sdOf = (c, x, z) => {
    if (c.type === 'cyl') return Math.hypot(x - c.x, z - c.z) - c.r;
    const dx = x - c.x, dz = z - c.z, ex = Math.abs(dx * c.cos - dz * c.sin) - c.hw, ez = Math.abs(dx * c.sin + dz * c.cos) - c.hd;
    return ex > 0 || ez > 0 ? Math.hypot(Math.max(ex, 0), Math.max(ez, 0)) : Math.max(ex, ez);
  };
  const outline = (x, z, ry, fp) => {
    const out = [];
    if (fp.r != null) { for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; out.push([x + Math.cos(a) * fp.r, z + Math.sin(a) * fp.r]); } return out; }
    const co = Math.cos(ry), si = Math.sin(ry), n = 8;
    for (let i = 0; i <= n; i++) for (const [u, v] of [[-1 + 2 * i / n, -1], [-1 + 2 * i / n, 1], [-1, -1 + 2 * i / n], [1, -1 + 2 * i / n]]) { const lx = u * fp.hw, lz = v * fp.hd; out.push([x + lx * co + lz * si, z - lx * si + lz * co]); }
    return out;
  };
  const isWall = (c, y) => !c.fill && physics.stops(c, y) && (c.type === 'cyl' ? c.r >= 1 : Math.max(c.hw, c.hd) >= 1);
  // the nearest wall whose gap to the piece is neither shut nor open: { c, g, nx, nz } (n: the way out of the wall), or null
  const wallGap = (x, z, ry, fp) => {
    const y = H(x, z), O = outline(x, z, ry, fp), R = (fp.r ?? Math.hypot(fp.hw, fp.hd)) + WALL_OPEN;
    let best = null;
    for (const c of physics.near(x, z)) {
      if (!isWall(c, y) || sdOf(c, x, z) > R) continue;
      let g = Infinity, at = null; for (const p of O) { const d = sdOf(c, p[0], p[1]); if (d < g) { g = d; at = p; } }
      if (g < WALL_SHUT || g >= WALL_OPEN || (best && best.g <= g)) continue;
      const e = 1e-3, gx = sdOf(c, at[0] + e, at[1]) - sdOf(c, at[0] - e, at[1]), gz = sdOf(c, at[0], at[1] + e) - sdOf(c, at[0], at[1] - e), L = Math.hypot(gx, gz) || 1;
      best = { c, g, nx: gx / L, nz: gz / L };
    }
    return best;
  };
  const wallRule = !STUCK320_OLD;
  let wallMoved = 0; const wallLog = [];   // (each spot the rule met: what it did)
  // why (x, z) can't hold a piece of radius rad (null: it can)
  const whyNot = (x, z, rad, o) => {
    const h = H(x, z);
    if (h < (o.minH ?? 1.2)) return 'low ' + h.toFixed(2);
    if (T.slopeAt(x, z) > 0.45) return 'steep';
    if (W.pathDist && W.pathDist(x, z) < 1.25 + rad) return 'path';
    if (streetDist(x, z) < (o.street ?? -0.5) + rad) return 'street';
    if (lifeClear(x, z) || lifeClear(x + rad, z) || lifeClear(x - rad, z) || lifeClear(x, z + rad) || lifeClear(x, z - rad)) return 'townlife';
    if (x > CUSTOMS.x0 - rad && x < CUSTOMS.x1 + rad && z > CUSTOMS.z0 - rad && z < CUSTOMS.z1 + rad) return 'customs';
    for (const [kx, kz, r] of keep) if (Math.hypot(x - kx, z - kz) < r + rad) return 'keep';
    for (const [kx, kz, r] of spots) if (Math.hypot(x - kx, z - kz) < r + rad) return 'npc';
    for (const d of W.dogs || []) { const A = d.area; if (A && x > A.x0 - rad && x < A.x1 + rad && z > A.z0 - rad && z < A.z1 + rad) return 'dog'; }
    for (const p of placed) if (Math.hypot(x - p.x, z - p.z) < p.r + rad) return 'placed';
    return clearOfColliders(x, z, rad, o.pad ?? 0.1) ? null : 'collider';
  };
  // a footprint (hw × hd turned ry, or a disc) sampled at its corners, edges and centre
  const samples = (x, z, ry, fp) => {
    if (fp.r != null) return [[x, z, fp.r]];
    const ax = Math.cos(ry), az = -Math.sin(ry), bx = Math.sin(ry), bz = Math.cos(ry), rr = Math.min(fp.hw, fp.hd);
    const out = [];
    const nx = Math.max(1, Math.ceil((fp.hw - rr) / rr)), nz = Math.max(1, Math.ceil((fp.hd - rr) / rr));
    for (let i = -nx; i <= nx; i++) for (let j = -nz; j <= nz; j++) { const u = (i / nx) * (fp.hw - rr), v = (j / nz) * (fp.hd - rr); out.push([x + ax * u + bx * v, z + az * u + bz * v, rr]); }
    return out;
  };
  const skipped = [];
  let count = 0, lastWhy = '';
  const kinds = {};
  const items = [];   // (each piece placed: name, where, its footprint; W.cityDress.items)
  // place(name, builder, x, z, ry, fp, opts): fp is the footprint the builder will return (to fit before building)
  const place = (name, fn, x, z, ry, fp, o = {}) => {
    const tries = [[0, 0]];
    let first = '';
    if (o.shift !== 0) for (const d of [0.4, 0.8, 1.1]) for (let k = 0; k < 8; k++) tries.push([Math.cos(k * Math.PI / 4) * d, Math.sin(k * Math.PI / 4) * d]);
    for (const [ox, oz] of tries) {
      let cx = x + ox, cz = z + oz, pts = samples(cx, cz, ry, fp);
      const why = pts.map(([px, pz, r]) => whyNot(px, pz, r + (o.pad ?? 0.1), o)).find(Boolean);
      if (why) { if (!ox && !oz) first = why; continue; }
      // (STUCK-320: a gap to a wall that is neither shut nor open: the piece goes the shorter way, against the wall or out
      //  to room for him, if the spot it then takes passes every rule above and leaves no such gap to any wall; else the
      //  next try. Also for a piece fitted where it is put (shift 0): a bench's back to a wall)
      const wg = wallRule && wallGap(cx, cz, ry, fp);
      if (wg) {
        //  (the move square to the wall, or with a step of up to 0.3 m along it; shut only within 0.6 m: a piece does not
        //  slide across to a wall further off; the smallest move first)
        const moves = [];
        for (const d of [-(wg.g - 0.04), WALL_OPEN + 0.02 - wg.g]) if (d > -0.6) for (const t of [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3]) moves.push([d, t]);
        moves.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
        let got = null; const no = new Set();
        for (const [d, t] of moves) {
          const qx = cx + wg.nx * d - wg.nz * t, qz = cz + wg.nz * d + wg.nx * t, qp = samples(qx, qz, ry, fp);
          const w = qp.map(([px, pz, r]) => whyNot(px, pz, r + (o.pad ?? 0.1), o)).find(Boolean) || (outline(qx, qz, ry, fp).some(([px, pz]) => sdOf(wg.c, px, pz) < 0.01) ? 'into the wall' : wallGap(qx, qz, ry, fp) ? 'another wall' : null);
          if (w) { no.add((d < 0 ? 'shut ' : 'open ') + w); continue; }
          got = [qx, qz, qp, d, t]; break;
        }
        wallLog.push(`${name} (${cx.toFixed(2)}, ${cz.toFixed(2)}) gap ${wg.g.toFixed(2)}: ${got ? (got[3] < 0 ? 'shut' : 'open') + ' ' + Math.hypot(got[3], got[4]).toFixed(2) + ' m' : 'next try'}${no.size ? ' (not: ' + [...no].join(', ') + ')' : ''}`);
        if (!got) { if (!ox && !oz) first = 'wall gap ' + wg.g.toFixed(2); continue; }
        [cx, cz, pts] = got; wallMoved++;
      }
      // (CLUTTER-203, ?clutter203=1: a piece the pass leaves out keeps its ground reserved, so every later piece is fitted
      //  exactly as without the switch, and is not built: no mesh, no collider, not in the items)
      if (cut203(name, cx, cz)) { for (const [px, pz, r] of pts) placed.push({ x: px, z: pz, r: r + 0.05 }); (W.clutter203 ||= []).push({ name, x: +cx.toFixed(2), z: +cz.toFixed(2) }); return [cx, cz]; }
      // stand it on the lowest ground under its footprint (it sinks a touch on a slope rather than float)
      const y = Math.min(...pts.map(([px, pz]) => H(px, pz))) - 0.02;
      const k = kitAt(cx, cz);
      const got = k.at(cx, y, cz, ry, () => fn(k)) || fp;
      for (const [px, pz, r] of pts) placed.push({ x: px, z: pz, r: r + 0.05 });
      const tall = got.top > 1.3;
      // (block: a low one — a planter box, a flower tub, 0.5 m — stops Twinsen as a taller one does, SOLID-NPC; it was neither
      //  stood on nor in the way, so he walked through it)
      if (got.r != null) physics.add({ type: 'cyl', x: cx, z: cz, r: got.r, top: y + got.top, noStand: true, block: true, seeThrough: !tall });
      else physics.add({ type: 'box', x: cx, z: cz, hw: got.hw, hd: got.hd, rot: ry, top: y + got.top, noStand: true, block: true, seeThrough: !tall });
      if (got.arms) armCols((c) => physics.add(c), cx, cz, y, got.arms, ry);   // (WORLD-SENSE P229: a signpost's arrows at his head's height)
      count++; kinds[name] = (kinds[name] || 0) + 1;
      items.push({ name, x: cx, z: cz, ry, ...(got.r != null ? { r: got.r } : { hw: got.hw, hd: got.hd }) });
      return [cx, cz];
    }
    lastWhy = first;
    if (!o.quiet) skipped.push(`${name} (${x.toFixed(1)}, ${z.toFixed(1)}): ${first}`);
    return null;
  };
  // NPCs' places: every NPC defined for Citadel (present now or in some chapter), the townlife spots
  for (const s of Object.values(W.life?.spots || {})) spots.push([s.x, s.z, 1.8]);
  for (const [x, z] of [[-39.6, -2.4], [-40.8, -1.1], PIPPA_AT612, [-118, 45.2], [-49, 4], [-47.7, 4], [-35.5, -11.5], [-40, 6], [-34, -7.5], [-50, 30], [-30, 45], [-60, 55], [-29.3, 75.3]]) spots.push([x, z, 2.0]);

  // footprints (as the builders return them) and shorthands
  const FP = { bin: { r: 0.29 }, tub: { r: 0.37 }, tubS: { r: 0.33 }, bollard: { r: 0.17 }, post: { r: 0.2 }, bench: { hw: 0.9, hd: 0.34 }, board: { hw: 0.77, hd: 0.2 }, planter: { hw: 0.73, hd: 0.31 }, fountain: { r: 0.34 }, cart: { hw: 1.1, hd: 0.55 }, info: { hw: 0.45, hd: 0.34 }, kiosk: { hw: 1.06, hd: 0.76 } };
  const BIN_COLORS = ['#2a8a7a', '#2f6a9a', '#3f8a4a'];
  let binN = 0;
  const bin = (x, z, ry = 0, o) => place('bin', (k) => P.litterBin(k, { color: BIN_COLORS[binN++ % 3] }), x, z, ry, FP.bin, o);
  const tub = (x, z, seed = 1, color, o) => place('tub', (k) => P.flowerTub(k, { seed, r: 0.32, color: color || '#b8623a' }), x, z, seed, FP.tubS, o);
  const post = (x, z, boards) => place('signpost', (k) => P.signPost(k, boards), x, z, 0, FP.post, { pad: 0.15 });
  const bench = (x, z, ry, color = '#2f6a9a', o) => { const at = place('bench', (k) => P.waitingBench(k, { w: 1.7, color }), x, z, ry, FP.bench, o); if (at) (W.seats ||= []).push({ x: at[0], z: at[1], ry, spec: WAITING_BENCH }); return at; };   // (WORLD-LIFE: a resident may sit on it; its seat's shape, props.js waitingBench, for walkers.js seatPose)
  const board = (x, z, ry, kind = 'notices') => place('board-' + kind, (k) => P.streetNoticeBoard(k, { kind, w: 1.3, h: 0.9 }), x, z, ry, FP.board, { pad: 0.2 });
  const planter = (x, z, ry, seed = 1) => place('planter', (k) => P.planterBox(k, { w: 1.4, d: 0.55, seed }), x, z, ry, FP.planter);
  // BENCHES-1 (the user, 2.11: "the benches' placement is sometimes odd": the lane's bench jammed between a tree, a tulip bed,
  // a tub at its end and a house's corner). A bench's things go with the bench as it actually stands: the bin at one end, in
  // line with it, 0.25–0.3 m off; a tub 0.6 m past the other end; nothing before the seat (1.2 m kept clear for knees and
  // feet). They are fitted where they are put or not at all (no shift that could bring one before the seat or against
  // another piece). u: along the bench (cos ry, −sin ry); v: the way the sitter faces (sin ry, cos ry).
  const onBench = (bx, bz, ry, u, v = 0) => [bx + Math.cos(ry) * u + Math.sin(ry) * v, bz - Math.sin(ry) * u + Math.cos(ry) * v];
  // a bin at one end (side ±1 along u, else the other end) of a bench already built (W.seats: the nearest within 1.5 m of the
  // hint): in line 0.2–0.3 m off its end, else a touch further out or a touch behind the line
  const binEnd = (x, z, side) => {
    let s = null, bd = 1.5; for (const q of W.seats || []) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; s = q; } }
    if (!s) { skipped.push(`bin (${x.toFixed(1)}, ${z.toFixed(1)}): no bench`); return null; }
    const out = (s.spec ? 0.9 : 0.85) + 0.3 + FP.bin.r, why = [];
    for (const sd of [side, -side]) for (const [du, v] of [[0, 0], [-0.08, 0], [0.15, 0], [0, -0.15], [0.15, -0.25]]) {
      const at = bin(...onBench(s.x, s.z, s.ry, sd * (out + du), v), 0, { shift: 0, quiet: true }); if (at) return at; why.push(lastWhy);
    }
    skipped.push(`bin (${x.toFixed(1)}, ${z.toFixed(1)}): no room at the bench's ends (${[...new Set(why)].join(', ')})`); return null;
  };
  // a resting spot of ours: the bench (facing ry), a bin at its `bin` end, a tub past its `tub` end (either may be left out)
  const rest = (x, z, ry, { color, bin: bs, tub: ts, seed = 1, tubColor } = {}) => {
    const at = bench(x, z, ry, color, { shift: 0 }); if (!at) return null;
    if (bs) bin(...onBench(at[0], at[1], ry, bs * (FP.bench.hw + 0.25 + FP.bin.r)), 0, { shift: 0 });
    if (ts) tub(...onBench(at[0], at[1], ry, ts * (FP.bench.hw + 0.6 + FP.tubS.r)), seed, tubColor, { shift: 0 });
    return at;
  };

  // ---------------------------------------------------------------- the square and its edges
  binEnd(-49, -7.4, 1);
  binEnd(-35.8, 2.6, -1);
  const sqx = -44.6, sqz = 6.6;   // where the south lane leaves the square
  // (P136: the lane's stub ends in the paved forecourt south of the square now, world.js GRID_STREETS; the way on is the
  //  east street from its far end, so the three arrows point across it there, not south into the block's lawn)
  post(sqx, sqz, [{ text: 'HARBOUR', a: heading(sqx, sqz, ...TO.forecourt), color: '#2a8a7a' }, { text: 'SPACEPORT', a: heading(sqx, sqz, ...TO.forecourt), color: '#7a52b0' }, { text: 'LIGHTHOUSE', a: heading(sqx, sqz, ...TO.forecourt), color: '#c8452f' }]);
  board(-36.4, -15.2, 0.35);                      // a notice board at the square's north-east corner, read from the square
  place('infostand', (k) => P.infoStand(k), -51.2, -1.6, Math.PI / 2 + 0.2, FP.info);
  // ---------------------------------------------------------------- flower tubs either side of front doors
  let seed = 3;
  for (const h of W.houses || []) {
    const d = h.door; if (!d || h.id === 'twinsen' || Math.hypot(d.x + 30.35, d.z - 75.3) < 1 || Math.hypot(d.x + 99.1, d.z - 31.55) < 1) continue;   // (not Twinsen's own, nor Zoé's spot by the east door, nor Nell's)
    const ry = h.ry ?? Math.atan2(d.x - h.x, d.z - h.z), nx = Math.sin(ry), nz = Math.cos(ry), ax = Math.cos(ry), az = -Math.sin(ry);
    // (WALK-STOPS: not on a house's terrace, town.js P113: its landing, 1.5 m from the wall to the edge, is the way to the
    //  door and along the front, and a tub anywhere on it closed that way — the shop's landing, Tibbo's counter and bench
    //  cut off from the square, his bench stop on the tub itself)
    for (const s of [-1, 1]) {
      const x = d.x + nx * 0.5 + ax * s * 1.65, z = d.z + nz * 0.5 + az * s * 1.65;
      if (h.terrace && Number.isFinite(W.terraceTop?.(x, z) ?? -Infinity)) { seed++; continue; }
      tub(x, z, seed++, s > 0 ? '#b8623a' : '#2f6a9a');
    }
  }
  // ---------------------------------------------------------------- the lane south from the square
  // a resting spot on the way down: against the south house's blank north wall, looking up the lane to the square, a bin at
  // its east end (no tub: the searchable crate by the house's corner keeps its room to the west, the lane to the east)
  // (BENCHES-1: it stood at the house's north-east corner, facing the corner 1 m off, a tub against one end, the bin against
  //  the other, the original's tree and a white tulip bed behind: the user's photo of 2.11)
  rest(-47.8, 19.5, Math.PI, { bin: -1 });
  // where the harbour path leaves the lane: a sign post, a notice board, a bin between the two benches
  { const x = -43.2, z = 30.9;
    post(x, z, [{ text: 'HARBOUR', a: heading(x, z, ...TO.harbour), color: '#2a8a7a' }, { text: 'SPACEPORT', a: heading(x, z, ...TO.spaceport), color: '#7a52b0' }, { text: 'SQUARE', a: heading(x, z, ...TO.lane), color: '#c8452f' }, { text: 'LIGHTHOUSE', a: heading(x, z, ...TO.laneS) }]); }
  // (DENSE-512, the user 4.12: "several signs right next to each other makes no sense": this board stood 3.7 m from the
  //  post above and 4.1 m from the BRIDGE cart stop, and the island's HARBOUR pictogram post 7 m west said the same. It
  //  stands at the harbour path's start now, on its north side (a resident's place keeps the path's mouth itself, [-50,
  //  30] below), its face to the path and the lane; the pictogram post is gone (island.js). Still the second board
  //  placed: story/stands.js reads it as the 'lane' board. ?dense512=old)
  if (DENSE512) board(-53.0, 29.6, 0.35); else board(-42.8, 34.6, -Math.PI / 2);
  bin(-50.8, 34.4);   // (BENCHES-1: the second, at the east bench's end, was pushed against its back: one bin between them)
  place('fountain', (k) => P.drinkingFountain(k), -43.4, 37.4, -Math.PI / 2, FP.fountain);
  // further down, a second resting spot: on the field's edge east of the lane, facing it and the tulip beds across it, its
  // slot (where a resident stands to sit down) 2.7 m north of Pico's lane stop
  // (BENCHES-1: it stood west of the lane wedged between the original's tulip bed, a tree's trunk 0.7 m behind it and its
  //  bin; the planter that went with it stays where it was, by the blue bed)
  rest(-43.3, 43.4, -Math.PI / 2, { color: '#c8452f', bin: -1, tub: 1, seed: 22 });
  planter(-49.0, 47.9, Math.PI / 2, 9);   // (FLAT-TOWN-2: on the raised bed, 0.5 m inside its east wall's coping; it was on the block's earth band at x −48.3)
  // the lighthouse junction (BENCHES-1: no street bin by Twinsen's own bench: it stood in his front garden, at the bench's end,
  // between it and his door)
  { const x = -43.3, z = 73.0;
    const at = post(x, z, [{ text: 'LIGHTHOUSE', a: heading(x, z, ...TO.lighthouse), color: '#c8452f' }, { text: 'SQUARE', a: heading(x, z, -45.6, 60), color: '#2a8a7a' }, ...(SIGNS613 ? [{ text: 'BUG ST', a: heading(x, z, -45.6, 60), color: '#a8794a' }] : [])]);   // (SIGNS-613: the street's name, the separate sign gone)
    // (STUCK-SWEEP: 0.68 m between the project's copper pipe's north end (z 72.12, tutorial.js PIPE) and this post, narrower
    //  than Twinsen, a 54° notch he stood wedged in on the yard's first minutes; that stretch is solid at the pipe's height,
    //  so he slides off it or jumps it as he does the pipe. Nothing drawn changes)
    // (STUCK-320: the wall rule above stands the post 0.9 m off the pipe now, room for him: the stretch is not needed, and
    //  it would leave a gap of 0.2 m to the post)
    const g = physics.groundAt(-43.5, 72.46);
    if (!wallRule || !at || at[1] - FP.post.r - 72.12 < WALL_OPEN) physics.add({ type: 'box', x: -43.45, z: 72.46, hw: 0.16, hd: 0.36, top: g + 0.64, noStand: true, block: true, seeThrough: true, noBall: true }); }
  // ---------------------------------------------------------------- the harbour path and the quay
  binEnd(-94.4, 30.3, 1); binEnd(-67.9, 28.4, -1);   // (BENCHES-1: the first was against the bench's back: its old place)
  place('handcart', (k) => P.handCart(k, { load: 'sacks', seed: 7 }), -58.4, 30.2, 0.15, FP.cart);
  { const x = -105.6, z = 41.6;
    // (SIGNS-613: the HARBOUR cart stop's own plate post stood 4.9 m east of this post on the open quay: the stop is an
    //  arm of this post now, pointing at its bench and landing; towncart.js does not build the plate post)
    post(x, z, [{ text: 'PIER', a: -Math.PI / 2, color: '#2a8a7a' }, { text: 'SQUARE', a: heading(x, z, -90, 38), color: '#c8452f' }, { text: 'SPACEPORT', a: heading(x, z, -90, 38), color: '#7a52b0' }, ...(SIGNS613 ? [{ text: 'CART STOP', a: heading(x, z, -99.6, 41.2), color: '#2f6f74' }] : [])]); }
  // (HARBOUR-ONE: the ferry timetable that stood here, 6 m from the ferry stop's own board (travel.js), is gone: two
  // ferry boards side by side on the open quay; the stop's board now faces the quay and says it)
  binEnd(-110.5, 40.4, -1);   // the quay's bench (island.js): a bin at its east end (BENCHES-1: the west one was against a board)
  // a bench looking out over the basin, its back to the harbour master's shed, a bin at its south end
  // (BENCHES-1: it faced the sea from the quay's edge squeezed between the shed's corner, its bin, its tub and a bollard)
  rest(-109.5, 51.8, Math.PI / 2, { color: '#2a8a7a', bin: -1 });
  // mooring bollards along the quay's east edge (where it drops to the basin)
  for (const z of [46.6, 49.4, 52.2]) place('bollard', (k) => P.bollard(k), -107.4, z, 0, FP.bollard, { minH: 1.5 });
  place('handcart-quay', (k) => P.handCart(k, { load: 'crates', seed: 9 }), -113.4, 46.0, 1.2, FP.cart);   // (I-3: it stood on the harbour master's shed's east side, now the shed's door side: parked by its north-east corner)
  // ---------------------------------------------------------------- the foot of the spaceport's bridge
  // (SPACEPORT-2: the tub and the planter north of the path made way for the port's TICKETS · INFO kiosk, landside now:
  //  spaceport.js PORT_KIOSK)
  bench(-34.6, 43.6, Math.PI / 2 + 0.3, '#7a52b0'); bin(-34.0, 45.1);

  // ---------------------------------------------------------------- DRESS-139: what makes the town lived in
  // ORDER-139's Citadel kit (docs/lba-maturity/DRESS-139.md), placed by this file's own rules (clear of the paths, the
  // doors and the way up to them, every resident's place, every collider; a piece that does not fit where it is put,
  // or within a metre, is left out and listed in W.cityDress.skipped). `?dress139=old`: none of it.
  { const K = key139('citadel'), d139 = [];
    // a piece at the first of its candidate places that takes it
    const dress = (name, cands, o = {}) => {
      const pc = piece613(K, name); if (!pc) return null;
      const fp = fp139(pc);
      for (let i = 0; i < cands.length; i++) { const [x, z, ry] = cands[i];
        const at = place('d139-' + name, (k) => { k.add(geo613(K, name), mat613()); return fp; }, x, z, ry, fp, { quiet: i < cands.length - 1, ...o });
        if (at) { d139.push({ name, x: +at[0].toFixed(2), z: +at[1].toFixed(2), ry: +ry.toFixed(2) }); return at; } }
      return null;
    };
    // beside a house's door, against its front wall: `side` ±1 along the wall, `along` m from the door (past the door's
    // own clearance), facing out
    const byDoor = (id, side, along = 1.9) => {
      const h = (W.houses || []).find((q) => q.id === id); if (!h?.door) return null;
      const c = Math.cos(h.ry), s = Math.sin(h.ry), dx = h.door.x - h.x, dz = h.door.z - h.z, lu = dx * c - dz * s, lv = dx * s + dz * c;
      const onV = Math.abs(lv) / (h.d / 2) >= Math.abs(lu) / (h.w / 2), sg = Math.sign(onV ? lv : lu) || 1;
      const n = onV ? [s * sg, c * sg] : [c * sg, -s * sg], t = [n[1], -n[0]], out = (onV ? Math.abs(lv) - h.d / 2 : Math.abs(lu) - h.w / 2);
      return (hd) => [h.door.x + t[0] * side * along + n[0] * (hd + 0.06 - out), h.door.z + t[1] * side * along + n[1] * (hd + 0.06 - out), Math.atan2(n[0], n[1])];
    };
    const steps = (name, list) => { const pc = piece613(K, name); if (!pc) return; const hd = fp139(pc).hd;
      for (const [id, side, along] of list) { const f = byDoor(id, side, along); if (f) dress(name, [f(hd), byDoor(id, -side, along)(hd)], { pad: 0.05, street: -2 }); } };
    // the doorsteps: milk bottles, a washtub, a broom and bucket, the dairy's churns
    steps('bottleCrate', [['twinsen', 1, 3.1], ['nbr', 1, 3.1], ...(CP2 ? [] : [['pink', -1, 3.1]]), ['south', 1, 3.1]]);   // (CITADEL-POLISH-3: not at the pink house: 0.7 m from its heat post, with the tub behind, it made a pocket that held him against every turn up to 60°)   // (3.1 m along: past the door's lamp and planters, which hid it)
    steps('washTub', [['south', -1, 2.4], ['nbr', -1, 2.2]]);   // (not at Twinsen's: with the crate and the porch post it made a pocket, the stuck sweep's wedge)
    steps('broomBucket', [['shop', 1, CP2 ? 3.42 : 3.1],   // (CITADEL-POLISH-2: up against the awning's pole; 0.33 m short of it left a slot that held him)
       ['museum', 1, 3.1], ...(CLUTTER613 ? [] : [['bug', 1, 3.1]])]);   // (CLUTTER-613: the bug house's stood in its door's tub, between the two doors' tubs and the heat post: left out)
    steps('milkCans', [['water', 1, CLUTTER613 ? 2.75 : undefined]]);   // (CLUTTER-613: they stood against the door's tub)
    // the square: a florist's corner by the statue, a café table and its board, fruit by the stall, the poster column
    if (W.statue) { const s = W.statue;   // (against the statue's plinth, facing out)
      dress('flowerBuckets', [[s.x - 2.05, s.z + 0.2, s.ry - Math.PI / 2], [s.x + 2.05, s.z - 0.2, s.ry + Math.PI / 2]], { shift: 0, street: -3 }) || dress('flowerBuckets', [[-46.9, -12.4, 0.9]]); }
    { const at = dress('cafeTable', [[-36.6, -13.6, -0.5], [-51.2, -11.8, 0.8], [-37.4, 6.4, 2.6]]);
      if (at) dress('menuBoard', [[at[0] + 1.5, at[1] + 0.5, -0.7], [at[0] - 1.5, at[1] + 0.5, 0.7], [at[0], at[1] + 1.6, 0]]); }
    if (W.stall) { const s = W.stall, c = Math.cos(s.a), n = Math.sin(s.a);
      // (CLUTTER-613: the first place is between the info stand and the stall's heat post, three things in a metre and a
      //  half; the third is out on the square's open paving, a small crate alone. The stall's other end, or not at all)
      const fc = [[s.x + c * 1.9, s.z - n * 1.9, s.a], [s.x - c * 1.9, s.z + n * 1.9, s.a], [s.x + n * 1.6, s.z + c * 1.6, s.a]];
      dress('fruitCrates', CLUTTER613 ? [fc[1]] : fc, CLUTTER613 ? { quiet: true } : {}); }
    // (SIGNS-613: at (-55.4, 27.6) it stood 3.1 m from the lane's HARBOUR notice board, DENSE-512 moved the board there:
    //  two stands of pinned papers side by side. On the square's north-west side now, 16 m from the square's own board)
    dress('posterColumn', SIGNS613 ? [[-52.6, -14.6, 0], [-33.2, -9.8, 0]] : [[-55.4, 27.6, 0], [-52.6, -14.6, 0], [-33.2, -9.8, 0]], { pad: 0.25 });
    dress('newsBench', [[-38.8, -15.8, 0], [-51.6, -5.2, 1.3]]);
    // the harbour: a bench facing the water, the nets drying by the shed, the morning's catch on ice
    dress('newsBench', [[-103.6, 46.8, -Math.PI / 2], [-96.4, 44.6, -Math.PI / 2]]);   // (not beside the quay's own bench)
    dress('netFrame', [[-115.6, 55.4, Math.PI / 2], [-111.2, 55.8, 0], [-104.6, 50.2, Math.PI / 2], [-100.6, 47.2, 0]], { minH: 1.5 });
    dress('fishIce', [[-111.6, 47.6, 0], [-109.8, 54.6, 0], [-116.2, 51.6, Math.PI / 2]], { minH: 1.5 });   // (not on the shed's doorstep)
    W.dress139 = d139;
  }

  for (const k of kits.values()) k.flush();
  // (PERF-2: then across the kits' cells, the colours, roughness and textures of one kind folded together — merge.js
  // recolor/retex; every piece here is static and no material of the dressing changes at runtime)
  mergeStatic(g, { recolor: true, retex: true, cell: 64 });
  W.cityDress = { placed: count, kinds, skipped, items, wallMoved, wallLog };
  // LAWN-EDGES: the town's kerb stones, now that everything on the ground stands (world.js gridKerbs, town.js kerbMesh)
  W.buildKerbs?.(W.gridKerbs?.() || []);
  return W.cityDress;
}
