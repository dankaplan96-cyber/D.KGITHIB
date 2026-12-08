// NATURE-142 in the game, first slice (docs/lba-maturity/NATURE-142.md "In the game"): the pieces of ORDER-142's kit that
// replace no old maker, put on the open ground of the areas after an area is built (main.js regionBuilt, beside
// buildRegionDress139): snow rocks on the Hamalayi's snow, path rocks by the paths and behind the houses of the desert,
// Zeelich and the cloud isles, driftwood and shells on the desert's beach. Nothing existing is swapped or moved.
//
// A place is drawn from the area's own seed (no Math.random: the same every build) and kept only where
//   - the ground is the area's own (its terrain, or Zeelich's rock), finite, and level within 12 cm under the piece;
//   - it is the right ground: snow (not rock, not a trodden way, not ice), sand by the water, or ground that is not paved;
//   - it is off every walk (the area's tracks, routes and trodden ways, with room to pass), 1.5 m clear of every door,
//     person's place, exit, search and every other solid thing (a sign, a prop, a wall, a jar), and not by a drop;
//   - there is room to stand round it (containers.js pieceRoom).
// A cap an area (CAP). A rock gets a round collider (block: an obstacle, never a step); driftwood (0.25 m) and shells
// get none. One merged mesh an area on the game's shared vertex-colour material: one draw, no texture, no light.
// `?nature142=old` (and `?props613=old`): none of it.
import * as THREE from 'three';
import { mergeGeos } from './kit.js';
import { N142, KEY142 } from './nature142.js';
import { geo613, piece613, mat613, ready613, load613 } from './props613.js';
import { pieceRoom, regionKeep } from './containers.js';
import { coastDist, trackDist } from './desert.js';
import { routeDist, keshClear } from './keshlife.js';

export const region142 = (id) => (id === 'desert' || id === 'hamalayi' || id === 'zeelich' ? id : id.startsWith('isle_') ? 'isle' : null);
// the most pieces an area takes, by kind; how far apart two places are; the half side of the square the draws fall in
const CAP = { desert: { rock: 12, wood: 5, shells: 5 }, hamalayi: { rock: 22 }, zeelich: { rock: 8 }, isle: { rock: 6 } };
const APART = { desert: 9, hamalayi: 8, zeelich: 7, isle: 7 }, HALF = { desert: 138, hamalayi: 92, zeelich: 50, isle: 70 }, TRIES = 2600;
const GAP = 1.5;   // (clear of a door, a person's place, a sign, a prop)
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const RING = [[1, 0], [0.707, 0.707], [0, 1], [-0.707, 0.707], [-1, 0], [-0.707, -0.707], [0, -1], [0.707, -0.707]];

function dressArea(R, physics, npcs) {
  const reg = region142(R.id);
  if (!reg || !ready613(KEY142) || R.nature142) return null;
  const t0 = performance.now(), out = (R.nature142 = { placed: [], skipped: {} }), o = R.group.position, T = R.terrain, cap = CAP[reg];
  const skip = (why) => { out.skipped[why] = (out.skipped[why] || 0) + 1; return null; };
  const fin = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.z) && Math.hypot(p.x - o.x, p.z - o.z) < 400;
  const doors = [...(R.shutDoors || []), ...(R.houseDoors || []), ...(R.lharDoors || []), ...(R.postDoors || []), ...(R.closedDoors || []), ...(R.exits || []), R.workshopDoor, R.councilDoor, R.ruins?.door, R.baldino?.door].filter(fin);
  const stops = [...Object.values(R.npcSpots || {}), ...(R.peopleSpots || []), ...(R.pois || []), ...(R.route || []), R.spawn, R.pad, R.board, R.landing, R.dock, R.glider, R.kite, R.heatPost, R.stand, R.camp, R.pump].filter(fin);
  // the walks of the area's people (walkers.js: a resident's rounds of stops; the legs between them, straight)
  const legs = [];
  for (const a of npcs || []) { const d = a.def || {}, rounds = [a.stops, d.round, ...(d.rounds && typeof d.rounds === 'object' ? Object.values(d.rounds) : [])];
    if (fin(a.pos)) stops.push({ x: a.pos.x, z: a.pos.z }); if (fin(d)) stops.push({ x: d.x, z: d.z });
    for (const st of rounds) { if (!Array.isArray(st)) continue; const q = st.filter(fin); for (let i = 0; i < q.length; i++) { stops.push(q[i]); if (q.length > 1) legs.push([q[i], q[(i + 1) % q.length]]); } } }
  const legDist = (x, z) => { let d = 1e9; for (const [a, b] of legs) { const bx = b.x - a.x, bz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * bx + (z - a.z) * bz) / (bx * bx + bz * bz || 1))); d = Math.min(d, Math.hypot(x - a.x - bx * t, z - a.z - bz * t)); } return d; };
  const doorDist = (x, z) => { let d = 1e9; for (const p of doors) d = Math.min(d, Math.hypot(x - p.x, z - p.z)); return d; };
  // a door's way: before it (3.2 m out, 1.3 m either side)
  const doorWay = (x, z, r) => doors.some((d) => { if (d.ry == null) return false; const nx = Math.sin(d.ry), nz = Math.cos(d.ry), dx = x - d.x, dz = z - d.z, al = dx * nx + dz * nz, ac = Math.abs(dx * nz - dz * nx); return al > -1.6 && al < 3.2 && ac < 1.3 + r; });
  const keep = (R._keep ||= regionKeep(R));
  const drawn = (lx, lz) => (T?.drawn ? T.drawn(lx, lz) : null);
  // the Hamalayi's own kept places and walks (hamalayi.js KEEP, PATHS: R.dress.keep, R.dress.walks; region-local)
  const hKeep = R.dress?.keep || [], hWalks = R.dress?.walks || [];
  const segD = (P, x, z) => { let d = 1e9; for (let i = 0; i < P.length - 1; i++) { const ax = P[i][0], az = P[i][1], bx = P[i + 1][0] - ax, bz = P[i + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1))); d = Math.min(d, Math.hypot(x - ax - bx * t, z - az - bz * t)); } return d; };
  // ---- the area's ground: is (lx, lz) ground of the kind asked? → 'by' (by a path or a house), 'open', or null (+ why)
  let noProbe = false;
  const ground = {
    desert(kind, lx, lz, gy) {
      const dr = drawn(lx, lz);
      if (dr && dr[0] > 0.05) return skip('paved');
      if (kind === 'rock') {
        if (gy < 0.9) return skip('beach or water');
        const td = trackDist(lx, lz), dd = doorDist(lx + o.x, lz + o.z);
        if (td < 3.4) return skip('on a track');
        return td <= 7 || (dd >= 4 && dd <= 12) ? 'by' : skip('not by a path or a house');
      }
      const cd = coastDist(lx, lz);
      if (cd < 1.2 || cd > 4.6 || gy < 0.2 || gy > 1.1) return skip('not sand by the water');
      if (dr && dr[2] > 0.1) return skip('rock, not sand');
      if (trackDist(lx, lz) < 3.4 || routeDist(lx, lz) < 3.6 || keshClear(lx, lz, 1.2)) return skip('on a track');
      const P = R.post, D = R.dig, x = lx + o.x, z = lz + o.z;
      if ((P && x > P.x0 - 3 && x < P.x1 + 3 && z > P.z0 - 3 && z < P.z1 + 3) || (D && Math.hypot(x - D.x, z - D.z) < 17.5)) return skip('kept place');
      let near = 1e9; for (const p of [...doors, ...stops]) near = Math.min(near, Math.hypot(x - p.x, z - p.z));
      return near < 45 ? 'by' : 'open';
    },
    hamalayi(kind, lx, lz) {
      const snow = (d) => d && d[0] < 0.05 && d[1] < 0.08 && d[2] < 0.12, trod = (d) => d && (d[0] > 0.05 || d[1] > 0.08);
      if (!snow(drawn(lx, lz))) return skip('not snow');
      for (const [ax, az] of RING) { if (!snow(drawn(lx + ax * 1.0, lz + az * 1.0))) return skip('not snow'); if (trod(drawn(lx + ax * 2.6, lz + az * 2.6))) return skip('on a walk'); }
      for (const [, kx, kz, kr] of hKeep) if (Math.hypot(lx - kx, lz - kz) < kr + 1.6) return skip('kept place');
      // (the village's own dressing, hamalayi.js put: some of it has no collider — a snow drift is 2.9 m long)
      for (const q of R.dress?.placed || []) if (Math.hypot(lx - q.x, lz - q.z) < Math.max(q.r, q.name === 'drift' ? 1.6 : 0) + 2.2) return skip('by another thing');
      let wd = 1e9; for (const [P, hw] of hWalks) wd = Math.min(wd, segD(P, lx, lz) - hw);
      if (wd < 1.6) return skip('on a walk');
      const B = R.basin; if (B && Number.isFinite(B.x) && Math.hypot(lx + o.x - B.x, lz + o.z - B.z) < (B.r || 20) + 5) return skip('kept place');
      const dd = doorDist(lx + o.x, lz + o.z);
      if (wd < 6 || (dd >= 4 && dd <= 12)) return 'by';
      for (const [ax, az] of RING) if (trod(drawn(lx + ax * 5, lz + az * 5))) return 'by';
      return 'open';
    },
    // (Zeelich has no terrain: its rock top is bricks at 6 m; the street, the square, the depot's yard and the pier are
    //  paved: zeelich.js PLAZA, DEPOT, PIER, GATE)
    zeelich(kind, lx, lz, gy) {
      if (Math.abs(gy - o.y - 6) > 0.06) return skip('not the ground');
      if (Math.abs(lz) < 7.4 || Math.abs(lz) > 27 || Math.hypot(lx + 24, lz) < 11.5 || lx > 34.5 || lx < -47.5) return skip('paved');   // (beyond ±27: the spaceport's and the ferry's decks)
      if (lx > 2 && lx < 26 && lz > 7 && lz < 27.2) return skip('paved');
      return 'by';
    },
    isle(kind, lx, lz) {
      // (the isle's own map of its paving and its route, zislands.js probe140; where that has none — an isle without the
      //  patches' grid — the route's line, R.route, and the trodden earth as drawn)
      const x = lx + o.x, z = lz + o.z, dr = drawn(lx, lz);
      let p = null; if (!noProbe) try { p = T?.probe140?.(lx, lz); } catch { p = null; noProbe = true; }
      if (!p) { if (!dr || !R.route?.length) return skip('off the land'); if (dr[1] > 0.08) return skip('on a walk');
        p = { land: !R.land || R.land(x, z), paved: false, pad: R.pad ? Math.hypot(x - R.pad.x, z - R.pad.z) : 99, route: segD(R.route.map((q) => [q.x, q.z]), x, z) }; }
      if (!p.land) return skip('off the land');
      if (p.paved || p.pad < 7.5 || (dr && dr[0] > 0.05)) return skip('paved');
      if (!(p.route >= 2.8)) return skip('on a walk');
      const dd = doorDist(lx + o.x, lz + o.z);
      return p.route <= 6.5 || (dd >= 4 && dd <= 12) ? 'by' : skip('not by a path or a house');
    },
  }[reg];
  // ---- can a piece of half extents (hw, hd) turned ry stand at (x, z)? → its ground height, or null (+ why)
  const solidNear = (x, z, gy, rad) => {
    for (const k of [1, 0.5, 0]) for (const [ax, az] of k ? RING : [[0, 0]]) for (const c of physics.near(x + ax * rad * k, z + az * rad * k)) {
      if (!c.enabled || c.top <= gy + 0.05 || c.bottom > gy + 2.2) continue;
      if (physics._inside(c, x, z, rad)) return true;
    }
    return false;
  };
  const spot = (kind, x, z, ry, hw, hd, lvl) => {
    const r = Math.max(hw, hd), gy = physics.groundAt(x, z);
    if (!Number.isFinite(gy)) return skip('no ground');
    if (T && Math.abs(T.heightAt(x - o.x, z - o.z) + o.y - gy) > 0.06) return skip('not the ground');
    if (R.land && !R.land(x, z)) return skip('off the land');
    const co = Math.cos(ry), sn = Math.sin(ry);
    for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0]]) { const h = physics.groundAt(x + u * hw * co + v * hd * sn, z - u * hw * sn + v * hd * co, gy + 1); if (!Number.isFinite(h) || Math.abs(h - gy) > lvl) return skip('not level'); }
    if (doorDist(x, z) < GAP + r || doorWay(x, z, r)) return skip('a door');
    for (const p of stops) if (Math.hypot(x - p.x, z - p.z) < GAP + r) return skip("a person's place");
    if (legDist(x, z) < GAP + r) return skip("a person's walk");
    const why = keep(x, z);
    if (why && !(kind !== 'rock' && why === 'coast')) return skip('kept place');
    if (solidNear(x, z, gy, r + GAP) || (R.smallThings || []).some((t) => Math.hypot(t.x - x, t.z - z) < t.r + r + GAP)) return skip('by another thing');
    if (mine.some((m) => Math.hypot(m.x - x, m.z - z) < m.r + r + GAP)) return skip('by another thing');
    const had = R.clearOf; R.clearOf = () => true;   // (the kept places are asked above; the beach is the coast's)
    let room = pieceRoom(physics, R, x, z, r);
    if (had === undefined) delete R.clearOf; else R.clearOf = had;
    // (not within 2.5 m of a drop or the land's edge, nor with its foot on a paving's edge)
    for (const [ax, az] of RING) { const bx = x + ax * (r + 2.5), bz = z + az * (r + 2.5); if ((R.land && !R.land(bx, bz)) || !(physics.groundAt(bx, bz, gy + 0.6) > gy - 1.0)) { room = 'brink'; break; }
      const dr = drawn(x - o.x + ax * (r + 0.7), z - o.z + az * (r + 0.7)); if (reg !== 'hamalayi' && dr && dr[0] > 0.05) return skip('paved'); }
    if (room) return skip(room === 'brink' ? 'by a drop' : room === 'no room to stand' ? 'no room to stand' : 'by another thing');
    return gy;
  };
  // the ground as drawn under a piece (the terrain's own triangles: between its grid's points they lie a few centimetres
  // off the height the physics reads, and a rock stood 6 cm over the Hamalayi's snow): the lowest of its middle and four
  // points of its foot, or null where the drawn ground and the walked one are more than 20 cm apart
  const ray = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3();
  let world = false;
  const seat = (x, z, ry, hw, hd, gy) => {
    if (!T?.mesh) return gy;
    if (!world) { R.group.updateMatrixWorld(true); world = true; }
    const co = Math.cos(ry), sn = Math.sin(ry);
    let y = gy;
    for (const [u, v] of [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) {
      ray.set(from.set(x + u * hw * co + v * hd * sn, gy + 1.5, z - u * hw * sn + v * hd * co), DOWN); ray.far = 4;
      const hit = ray.intersectObject(T.mesh, true)[0];
      if (!hit) continue;
      if (Math.abs(hit.point.y - gy) > 0.2) return skip('not level');
      y = Math.min(y, hit.point.y);
    }
    return y;
  };
  const geos = [], mine = [], n = { rock: 0, wood: 0, shells: 0 };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  const put = (name, x, z, gy, ry, s, hw, hd, top, sink) => {
    const g = geo613(KEY142, name);
    Q.setFromAxisAngle(UP, ry); M.compose(new THREE.Vector3(x - o.x, gy - sink - o.y, z - o.z), Q, new THREE.Vector3(s, s, s));
    geos.push([g, M.clone()]);
    const solid = name.includes('Rock'), r = Math.max(hw, hd);   // (a rock is an obstacle, the small ones too; driftwood, 0.25 m, and shells are walked over)
    if (solid) {
      const cr = (hw + hd) * 0.45;
      physics.add({ type: 'cyl', x, z, r: cr, top: gy + top - sink, noStand: true, block: true, seeThrough: true });
      (R.smallThings ||= []).push({ x, z, r: cr, top: gy + top - sink });
    }
    mine.push({ x, z, r });
    out.placed.push({ name, x: +x.toFixed(2), z: +z.toFixed(2), ry: +ry.toFixed(2), s: +s.toFixed(2), solid });
  };
  // (a rock stands in the ground, not on it: its rounded foot showed a gap of shadow under it at 2 cm)
  const sinkOf = (top) => 0.03 + 0.13 * top;
  const fpOf = (name, s) => { const b = piece613(KEY142, name)?.bounds; return b ? { hw: Math.max(-b[0], b[3]) * s, hd: Math.max(-b[2], b[5]) * s, top: b[4] * s } : null; };
  // ---- the draws: one stream an area; a draw is spent whether its place is kept or not
  let h = 142; for (const c of R.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = rng(h), Ex = Math.min(HALF[reg], Array.isArray(R.size) ? R.size[0] / 2 : 1e9), Ez = Math.min(HALF[reg], Array.isArray(R.size) ? R.size[1] / 2 : 1e9), cands = [];
  // (the desert takes the grey and the warm stone: the moss-topped one, pathRock1, is not a desert's)
  const rockName = reg === 'hamalayi' ? 'snowRock' : 'pathRock', VAR = reg === 'desert' ? [0, 2] : [0, 1, 2], rockOf = (k) => rockName + VAR[k % VAR.length];
  for (let i = 0; i < TRIES; i++) {
    const lx = (rnd() * 2 - 1) * Ex, lz = (rnd() * 2 - 1) * Ez, a = rnd() * Math.PI * 2, s = rnd(), v = rnd();
    if (Math.hypot(lx, lz) > 140) continue;
    cands.push({ lx, lz, a, s, v });
  }
  const far = (x, z) => out.placed.every((p) => Math.hypot(p.x - x, p.z - z) >= APART[reg]);
  for (const pass of ['by', 'open']) {
    for (const c of cands) {
      if (c.done) continue;
      const x = c.lx + o.x, z = c.lz + o.z, gy0 = physics.groundAt(x, z);
      if (!Number.isFinite(gy0)) { c.done = true; skip('no ground'); continue; }
      // (the desert's draws on the sand by the water are the beach's; the rest are the rocks')
      const beach = reg === 'desert' && gy0 < 1.1 && coastDist(c.lx, c.lz) <= 4.6;
      const kind = beach ? 'wood' : 'rock';
      if (n[kind] >= (cap[kind] || 0)) continue;
      if (c.cls === undefined) c.cls = ground(kind, c.lx, c.lz, gy0);
      if (!c.cls) { c.done = true; continue; }
      if (c.cls !== pass) continue;
      c.done = true;
      if (pass === 'open' && reg !== 'hamalayi' && kind === 'rock') continue;
      if (!far(x, z)) { skip('too near another of these'); continue; }
      if (kind === 'rock') {
        const name = rockOf(n.rock), s = 0.9 + c.s * 0.4, fp = fpOf(name, s);
        if (!fp) { skip('not in the kit'); continue; }
        const gy = spot('rock', x, z, c.a, fp.hw, fp.hd, 0.12), sy = gy == null ? null : seat(x, z, c.a, fp.hw, fp.hd, gy);
        if (sy == null) continue;
        // (every other rock has a smaller one against it: one clump, their colliders joined)
        let mate = null;
        if (c.v < 0.5 && n.rock + 1 < cap.rock) {
          const nm = rockOf(n.rock + 1 + (c.v < 0.25 ? 1 : 0)), ms = 0.7 + c.v * 0.5, mf = fpOf(nm, ms), d = (fp.hw + fp.hd) * 0.45 + (mf.hw + mf.hd) * 0.45 * 0.55, ma = c.a * 3.1 + 1;
          const mx = x + Math.sin(ma) * d, mz = z + Math.cos(ma) * d, mg = spot('rock', mx, mz, ma, mf.hw, mf.hd, 0.12);
          const my = mg != null && ground('rock', mx - o.x, mz - o.z, mg) ? seat(mx, mz, ma + 0.8, mf.hw, mf.hd, mg) : null;
          if (my != null) mate = [nm, mx, mz, mg, ma + 0.8, ms, mf.hw, mf.hd, mf.top, sinkOf(mf.top) + mg - my];
        }
        put(name, x, z, gy, c.a, s, fp.hw, fp.hd, fp.top, sinkOf(fp.top) + gy - sy); n.rock++;
        if (mate) { put(...mate); n.rock++; }
      } else {
        // driftwood lies along the beach (across the slope); a scatter of shells by it, toward the water
        const name = 'driftwood' + (n.wood % 3), s = 0.9 + c.s * 0.25, fp = fpOf(name, s);
        if (!fp) { skip('not in the kit'); continue; }
        const gx = physics.groundAt(x + 0.6, z, gy0 + 1) - physics.groundAt(x - 0.6, z, gy0 + 1), gz = physics.groundAt(x, z + 0.6, gy0 + 1) - physics.groundAt(x, z - 0.6, gy0 + 1);
        const ry = (Math.hypot(gx, gz) > 0.01 ? Math.atan2(gx, gz) : c.a) + (c.v - 0.5) * 0.5;   // (its length, the piece's x, across the slope)
        const gy = spot('wood', x, z, ry, fp.hw, fp.hd, 0.12), wy = gy == null ? null : seat(x, z, ry, fp.hw, fp.hd, gy);
        if (wy == null) continue;
        put(name, x, z, gy, ry, s, fp.hw, fp.hd, fp.top, 0.01 + gy - wy); n.wood++;
        if (n.shells < (cap.shells || 0)) {
          const nm = 'shells' + (n.shells % 3), sf = fpOf(nm, 1), L = Math.hypot(gx, gz) || 1;
          const own = mine.pop();   // (the wood's own place does not keep its shells away)
          let got = false;
          for (const d of [1.5, 1.9, 2.3]) for (const sg of [1, -1]) {
            if (got) break;
            const sx = x - (gx / L) * d * sg + Math.cos(ry) * (c.s - 0.5), sz = z - (gz / L) * d * sg - Math.sin(ry) * (c.s - 0.5), sg0 = physics.groundAt(sx, sz);
            if (!Number.isFinite(sg0) || sg0 < 0.2 || ground('shells', sx - o.x, sz - o.z, sg0) == null) continue;
            const sy = spot('shells', sx, sz, c.a, 0.4, 0.4, 0.06), dy = sy == null ? null : seat(sx, sz, c.a, 0.08, 0.08, sy);   // (shells lie on the sand at their middle)
            if (dy == null) continue;
            put(nm, sx, sz, sy, c.a, 1, sf.hw, sf.hd, sf.top, sy - dy); n.shells++; got = true;
          }
          mine.push(own);
        }
      }
    }
  }
  out.count = { ...n }; out.ms = Math.round(performance.now() - t0);
  if (geos.length) {
    const m = new THREE.Mesh(mergeGeos(geos, true), mat613());
    m.name = 'nature142'; m.castShadow = true; m.receiveShadow = true; m.userData.static = true;
    R.group.add(m);
  }
  return out;
}

// every outdoor area of `rooms` not dressed yet → { areaId: { placed, skipped, count } }
export function buildRegionNature142(rooms, physics, npcs = null) {
  const out = {};
  if (!N142) return out;
  for (const R of Object.values(rooms)) { if (!R?.outdoor || !R.group || !R.id || !region142(R.id)) continue;
    // (an area built on the spot, before the kit came: dressed when the kit is here)
    if (!ready613(KEY142) && !R.nature142 && !R._n142wait) { R._n142wait = true; load613(KEY142).then(() => { try { if (R.group?.parent) dressArea(R, physics, npcs); } catch (e) { console.warn('nature142world:', R.id, e); } }); continue; }
    try { const r = dressArea(R, physics, npcs); if (r) out[R.id] = r; } catch (e) { console.warn('nature142world:', R.id, e); } }
  return out;
}
