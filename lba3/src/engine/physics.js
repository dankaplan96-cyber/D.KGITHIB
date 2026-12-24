import { GARBAGE2412, boxOnce } from './garbage2412.js';
// Lightweight character physics in the spirit of the LBA2 engine:
// the ground is a heightfield, everything else is a set of simple
// "bricks" (cylinders and oriented boxes) that either block you or,
// when low enough, can be stood on.

export const GRAVITY = 26;
// WALL512 (testers 5.12, "clipping / teleporting out of bounds when jumping against a wall"): a brick marked `wall` (an
// LBA1 room's tops no walk reaches: wall tops, cut rims, the slab over a corridor; lba1room.js) stops an actor in the air
// whose feet left the ground more than a step under its top, at any height of the jump — as it stops him on foot. Before,
// a jump's last 0.25 m let him onto a wall 1.3 m high, and its top took him over the room's wall to the roofs beyond; a
// rim 0.87 m high he cleared outright. A jump from a floor at the wall's height (within a step) is as before, and one onto
// anything not so marked. (actor.airFrom: the feet's height on the ground's last frame, fall() keeps it.)
// `?wall512=old`: as before.
export const WALL512 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('wall512') !== 'old'; } catch { return true; } })();
export const STEP_UP = 0.55;     // max height you can walk onto
// STAIRBACK-613 (a player on itch, 10.12: "the character is able to climb up behind the stairs"; Zeelich's Cistern Rise,
// FEEDBACK-REGISTRY row 289): a `stair` brick never pushes (the steps ahead must not shove him aside), and where a
// flight's bricks are stacked (each tread's brick runs on under the ones above it, to the head: no seam to drop into),
// one point at the back holds every tread's top. Walked into from behind or a side, he stood on the lowest, and each
// frame the ground under him was the next top within a step: up the whole flight in place (3.6 m in a few frames). Now a
// move into a stair brick that stands more than a step over his feet (and reaches down past his head: not a slab he
// walks under) is refused, as a wall is, unless he is already inside such a brick (a placement, an old save: as
// before). Up the front each next tread is within a step, so nothing changes there. `?stairback613=old`: as before.
export const STAIRBACK613 = typeof location === 'undefined' || !/[?&]stairback613=old\b/.test(location.search);
// NOTCHES-275 escape: ?notches275=old leaves corners and gaps as they were (no chamfers, seams bridged from 0.6 m)
const NOTCH_OLD = typeof location !== 'undefined' && /[?&]notches275=old\b/.test(location.search);
// STUCK-282 escape: ?stuck282=old (or ?notches275=old) leaves STUCK-282's moved props and closed slots as they were
export const STUCK282_OLD = NOTCH_OLD || (typeof location !== 'undefined' && /[?&]stuck282=old\b/.test(location.search));
// PERF-284 (on by default; `?perf284notch=old` as before): NOTCHES-275's pass as a generator (notchesGen), so main.js runs
// Citadel's in slices with a paint between them (it ran 0.6-1 s in one block); smoothNotches runs it through at once.
// The fills are the same, number for number (tools/perf281-notches.mjs, tools/perf284-notch.mjs)
export const NOTCH284 = !(typeof location !== 'undefined' && /[?&]perf284notch=old\b/.test(location.search));
// STUCK-285 escape: ?stuck285=old (or either above) leaves the rock toe cells' seams and steep troughs as they were
export const STUCK285_OLD = STUCK282_OLD || (typeof location !== 'undefined' && /[?&]stuck285=old\b/.test(location.search));
// STUCK-287 escape: ?stuck287=old (or any above) leaves the push out of a solid he stands in, the trough under the rock at
// Citadel (-60.8, -83.4) and the pier's crates as they were
export const STUCK287_OLD = STUCK285_OLD || (typeof location !== 'undefined' && /[?&]stuck287=old\b/.test(location.search));
// STUCK-288 escape: ?stuck288=old (or any above) leaves the harbour's sea-wall lips outside the rails open and the cargo
// lift's crate without a collider, as they were
export const STUCK288_OLD = STUCK287_OLD || (typeof location !== 'undefined' && /[?&]stuck288=old\b/.test(location.search));
// GUARD-812 (a player on itch, 8.12: "while exploring Mosquibees Island, I got stuck in this spot", the plank bridge to
// the honey islet): bridgeTreads' side guards stood only where the edge has a drop beyond it, and a plank of the run
// wider than the narrowest (Mosquibee's: 1.2 m against 1.06 m) was read as ground there: a 1.2 m hole in the guard on
// each side mid-span, through which he walked onto that plank's end outside the guard line, into a 72° notch between the
// drawn rail and the guard's end. The drop is now read without the run's own planks and treads. ?guard812=old: as before
export const GUARD812_OLD = typeof location !== 'undefined' && /[?&]guard812=old\b/.test(location.search);
// STUCK-111 escape: ?stuck111=old (or any above) leaves the ravine pocket under the toe wall (Citadel -122.3, -63.9) open
// and the depot's breakable crate askew by the fence, as they were
export const STUCK111_OLD = STUCK288_OLD || (typeof location !== 'undefined' && /[?&]stuck111=old\b/.test(location.search));
// PIER-301 escape: ?stuck301=old (or any above): the last net (actors.js) does not lift him out of a harbour lip guard
export const STUCK301_OLD = STUCK111_OLD || (typeof location !== 'undefined' && /[?&]stuck301=old\b/.test(location.search));
// STUCK-320 escape: ?stuck320=old (or any above) places Citadel's boulders and street pieces, the Hamalayi gate's lanterns
// and the well's far-wall rocks as they were (gaps narrower than Twinsen against a wall: world.js, citydress.js,
// hamalayi.js, interiors.js)
export const STUCK320_OLD = STUCK301_OLD || (typeof location !== 'undefined' && /[?&]stuck320=old\b/.test(location.search));
// STUCK-320: the gap a placed piece leaves to a wall is either closed (under WALL_SHUT) or wide enough for Twinsen (his
// 0.4 m radius twice, plus 0.1 m): between the two he is squeezed in and held (Citadel's boulder by a house corner)
export const WALL_SHUT = 0.1, WALL_OPEN = 0.9;
// PHYS-GRAZE (FEEDBACK-REGISTRY row 348; on by default, `?physgraze=old` as before): overlapAt reads a box's corner as
// round, as _push does (below, at overlapAt)
export const PHYSGRAZE = typeof location === 'undefined' || !/[?&]physgraze=old\b/.test(location.search);
export const WATER_FLOOR = -0.35; // deeper than this counts as sea (blocked)
// WADE-1412 (the owner, 14.12, a photo of Citadel's clear shallows: "in shallow water like here Twinsen can and should
// walk"): an actor may carry its own `wadeFloor` (the hero, outdoors: actors.js Hero), deeper than WATER_FLOOR; the sea
// stops it only below that. Everyone else as before.
const seaFloor = (actor) => actor.wadeFloor ?? WATER_FLOOR;
export const MAX_SLOPE = 1.1;     // steepest walkable terrain (rise / run)
export const BLOCK_LOW = 0.12;   // a `block` collider lower than this over the feet is stepped over (it is under them)
export const STAND_SLOPE = MAX_SLOPE * 1.35;   // steepest terrain he stands on (steeper: he slides, steepAt)
// FALL-613 (FEEDBACK-REGISTRY row 195; on by default, `?fall613=old` as before): on the ground, a drop is snapped to only
// where it is ground he walks down (fall(), _offFace): the same at any frame rate
export const FALL613 = typeof location === 'undefined' || !/[?&]fall613=old\b/.test(location.search);
const FALL_EPS = 0.02;            // m: a drop this small is never a fall (FALL-613)
// FALL-613: steepest face a slide (Hero.slideStep: on ground too steep to stand on) keeps to, as a slope (rise / run;
// 2.5 ≈ 68°). Not the walker's rule: a slide is a ground state of its own, and faces of slope 1.5-2.5 slid down on the
// ground at 60 and at 30 fps before. Steeper, he leaves the face and falls (the shore bank, row 195). Set it to
// STAND_SLOPE for the walker's rule on a slide too (every touch of a slide face is then a short fall)
export const SLIDE_SLOPE = 2.5;
// FALL-613: the fastest a slide that has left its face comes on down it, off the ground (m/s; under the landing's 13 m/s
// damage line): the face's own speed, Hero.slideStep's 5 m/s across times its slope, up to this (fall(): face slide)
export const FACE_SLIDE_V = 12;
// FALL-613: steeper than this (slope 10 ≈ 84°; the sea cliffs under Citadel's slopes are 11-17) a face is a cliff: down it a
// face slide is a fall, at gravity's pace, and its landing hurts by the height from where a face last held him, as a slide
// that ran off a sheer drop did before (shallower faces of 8-9, Undergas, Mosquibee, slid down unhurt in short falls before)
export const FACE_CLIFF = 10;
const LIP = 0.15;                 // the most a bank's lip may stand over a bridge's end plank to be covered (bridgeTreads)

const SOLID_N = ['x', 'z', 'hw', 'hd', 'r', 'ri', 'rot', 'top', 'bottom', 'cos', 'sin', 'bound', 'camR', 'pushX'];   // (GARBAGE-2412: a solid's numbers)
const NONE = Object.freeze([]);   // (PERF-CPU: near()'s answer for an empty cell)
const _lq = new Float64Array(3);   // (GARBAGE-2412: lineOfSight's x, z and the ground's height there)
const _gq = new Float64Array(4);   // (GARBAGE-2412: _ground's x, z, y and answer)
const _pushOut = { x: 0, z: 0 };   // (GC-STREET: _push's answer)

export class Physics {
  constructor(terrain) {
    this.terrain = terrain;
    this.colliders = [];
    this.cell = 8;
    this.grid = new Map();
    this._brick = false;   // (GC-STREET: _ground's second answer)
    this._stairWall = false;   // (STAIRBACK-613: _ground's third: a stair brick over a step above the feet stands here)
  }

  _key(ix, iz) { return ix * 73856093 ^ iz * 19349663; }

  add(c) {
    // c: {type:'cyl', x,z,r, ri?, top, bottom?} | {type:'box', x,z,hw,hd,rot, top, bottom?}   (ri: a ring, its hole's radius;
    // for a stair only: _push, which a stair never uses, reads the whole disc)
    // block: a low solid that is not a step (a bench, a planter box, a flower tub, a pot: SOLID-NPC props): never stepped
    // onto, it stops an actor like a wall once it stands above the ankle (BLOCK_LOW); never stood on either (noStand)
    c.bottom ??= -50;
    if (c.block) c.noStand = true;
    c.enabled ??= true;
    if (c.brink) this.brinks = (this.brinks || 0) + 1;   // (SMALLFIX-27B: an isle's edge over the clouds; Hero.brinkFace asks only when there are some)
    c._cam = 0;   // (GC-STREET: the camera's per-query mark, camera.js _stamp)
    c._seg = 0;   // (GARBAGE-2412: its lists' own mark, camera.js SEG)
    if (c.type === 'box') {
      c.cos = Math.cos(c.rot || 0);
      c.sin = Math.sin(c.rot || 0);
      c.bound = Math.hypot(c.hw, c.hd);
    } else c.bound = c.r;
    boxOnce(c, SOLID_N);
    this.colliders.push(c);
    this._insert(c);
    if (this._fresh && !c.fill && !c.tread) this._fresh.push(c);   // (NOTCHES-275: added in play, chamfered at the next frame)
    return c;
  }

  _insert(c) {
    const b = c.bound + 1;
    const x0 = Math.floor((c.x - b) / this.cell), x1 = Math.floor((c.x + b) / this.cell);
    const z0 = Math.floor((c.z - b) / this.cell), z1 = Math.floor((c.z + b) / this.cell);
    c._cells = [];
    for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
      const k = this._key(ix, iz);
      if (!this.grid.has(k)) this.grid.set(k, []);
      this.grid.get(k).push(c);
      c._cells.push(k);
    }
  }

  // Re-index a collider after it moved (e.g. rising stepping stones only change top, so not needed there).
  update(c) {
    for (const k of c._cells) {
      const arr = this.grid.get(k);
      const i = arr.indexOf(c);
      if (i >= 0) arr.splice(i, 1);
    }
    if (c.type === 'box') { c.cos = Math.cos(c.rot || 0); c.sin = Math.sin(c.rot || 0); }
    this._insert(c);
  }

  near(x, z) {
    const k = this._key(Math.floor(x / this.cell), Math.floor(z / this.cell));
    return this.grid.get(k) || NONE;   // (PERF-CPU: a shared empty list, not a new one per call)
  }

  // Signed penetration test of a circle (x,z,r) against a collider.
  // Returns push-out vector or null.
  // (GC-STREET: the vector is one shared object, overwritten by the next call: every caller reads it at once)
  _push(c, x, z, r) {
    const out = _pushOut;
    if (c.type === 'cyl') {
      const dx = x - c.x, dz = z - c.z;
      const d = Math.hypot(dx, dz);
      const min = c.r + r;
      if (d >= min) return null;
      if (d < 1e-5) { out.x = min; out.z = 0; return out; }
      out.x = (dx / d) * (min - d); out.z = (dz / d) * (min - d); return out;
    }
    // oriented box -> local space
    const dx = x - c.x, dz = z - c.z;
    const lx = dx * c.cos - dz * c.sin;
    const lz = dx * c.sin + dz * c.cos;
    const cx = Math.max(-c.hw, Math.min(c.hw, lx));
    const cz = Math.max(-c.hd, Math.min(c.hd, lz));
    let px = lx - cx, pz = lz - cz;
    let d = Math.hypot(px, pz);
    let ox, oz;
    if (d > 1e-5) {
      if (d >= r) return null;
      ox = (px / d) * (r - d); oz = (pz / d) * (r - d);
    } else {
      // center inside box: push along the smallest axis (STUCK-288: a box with pushX has one way out, through its face at
      // local x = pushX·hw: the harbour's lip guards, island.js, which stand over a sea-wall lip and must never push him
      // out over the sea)
      const ex = c.hw - Math.abs(lx), ez = c.hd - Math.abs(lz);
      if (c.pushX) { ox = c.pushX * (c.hw + r) - lx; oz = 0; }
      else if (ex < ez) { ox = Math.sign(lx || 1) * (ex + r); oz = 0; }
      else { ox = 0; oz = Math.sign(lz || 1) * (ez + r); }
    }
    // back to world
    out.x = ox * c.cos + oz * c.sin; out.z = -ox * c.sin + oz * c.cos; return out;
  }

  _inside(c, x, z, r = 0) {
    if (c.type === 'cyl') { const d = Math.hypot(x - c.x, z - c.z); return d < c.r + r && !(c.ri > 0 && d <= c.ri - r); }   // (ri: a ring's hole, FEET-66B: the square's ring steps)
    const dx = x - c.x, dz = z - c.z;
    const lx = dx * c.cos - dz * c.sin;
    const lz = dx * c.sin + dz * c.cos;
    return Math.abs(lx) < c.hw + r && Math.abs(lz) < c.hd + r;
  }

  // Highest surface under (x,z) that is reachable from height y.
  groundAt(x, z, y = Infinity) { return this._ground(x, z, y); }

  groundInfo(x, z, y = Infinity) { const h = this._ground(x, z, y); return { h, brick: this._brick }; }
  // (GC-STREET) groundInfo's height, with whether a brick gives it in this._brick (read at once): groundAt, move and steepAt
  // ask it without the object groundInfo returns
  // (GARBAGE-2412: a thin cover, as Terrain.heightAt's: the three arguments and the answer in one array, no objects)
  _ground(x, z, y) {
    if (!GARBAGE2412.on || typeof y !== 'number') return this._groundOld(x, z, y);
    _gq[0] = x; _gq[1] = z; _gq[2] = y; this._groundQ(_gq);
    return _gq[3];
  }
  // _groundOld of q[0], q[1], q[2] into q[3]: the same tests in the same order, _inside written out (dx.. a box's own axes)
  _groundQ(q) {
    const x = q[0], z = q[1], y = q[2], up = y + STEP_UP, L = this.near(x, z);
    let g = this.terrain.heightAt(x, z), brick = false, sw = false;
    for (let i = 0; i < L.length; i++) { const c = L[i];
      if (c.noStand) continue;   // (`enabled` last, below: a filler works it out from its two solids at each asking)
      const top = c.top, on = top <= up && top > g, stair = c.stair && !sw && STAIRBACK613 && top > up && c.bottom < y + 1.7;
      if (!stair && !on) continue;
      const dx = x - c.x, dz = z - c.z;
      let a, b = 0, A, B = Infinity, hole = false;   // (inside with the margin r: a < A + r and b < B + r, and not in a ring's hole)
      if (c.type === 'cyl') { a = Math.hypot(dx, dz); A = c.r; hole = c.ri > 0; }
      else { a = Math.abs(dx * c.cos - dz * c.sin); b = Math.abs(dx * c.sin + dz * c.cos); A = c.hw; B = c.hd; }
      const r = c.rockToe && !STUCK285_OLD ? 0.001 : -0.05, st = stair && a < A && b < B && !(hole && a <= c.ri), br = on && a < A + r && b < B + r && !(hole && a <= c.ri - r);
      if (!(st || br) || !c.enabled) continue;
      if (st) sw = true;
      if (br) { g = top; brick = true; }
    }
    if (!brick && (g < WATER_FLOOR || (Number.isFinite(y) && g < y - (NOTCH_OLD ? 0.6 : STEP_UP)))) {
      for (let i = 0; i < L.length; i++) { const c = L[i];
        if (c.noStand || !(c.top <= up && c.top > g)) continue;
        const dx = x - c.x, dz = z - c.z;
        if (c.type === 'cyl') { const d = Math.hypot(dx, dz); if (!(d < c.r + 0.06 && !(c.ri > 0 && d <= c.ri - 0.06))) continue; }
        else if (!(Math.abs(dx * c.cos - dz * c.sin) < c.hw + 0.06 && Math.abs(dx * c.sin + dz * c.cos) < c.hd + 0.06)) continue;
        if (c.enabled) { g = c.top; brick = true; }
      }
    }
    this._brick = brick; this._stairWall = sw;
    q[3] = g;
  }
  _groundOld(x, z, y) {
    let g = this.terrain.heightAt(x, z), brick = false, sw = false;
    for (let ni = 0, NL = this.near(x, z); ni < NL.length; ni++) { const c = NL[ni];
      if (!c.enabled || c.noStand) continue;
      if (c.stair && !sw && STAIRBACK613 && c.top > y + STEP_UP && c.bottom < y + 1.7 && this._inside(c, x, z)) sw = true;   // (STAIRBACK-613: y finite only: Infinity never passes)
      // (STUCK-285: the rocks' toe cells are one height field laid edge to edge: under him to their very edge, not 5 cm
      //  short of it. Shrunk, the meeting point of four cells read as the ground under them, up to 0.55 m down, and he
      //  dropped into that crack on the rock's top and the cells round it held him: Citadel's rock stops at 51-58°)
      if (c.top <= y + STEP_UP && c.top > g && this._inside(c, x, z, c.rockToe && !STUCK285_OLD ? 0.001 : -0.05)) { g = c.top; brick = true; }
    }
    // Two floor bricks laid edge to edge leave a 0.1 m seam under the shrink above. Over water (every room is
    // built out over the sea, and the piers) that seam read as sea and stopped the hero dead at it (Twinsen
    // couldn't walk out of his own house): there, a brick within 6 cm still holds him. The same over a drop (the
    // Hamalayi lift's platform docked beside its ramp at the top of the cliff: the seam read as the cliff foot).
    if (!brick && (g < WATER_FLOOR || (Number.isFinite(y) && g < y - (NOTCH_OLD ? 0.6 : STEP_UP)))) {   // (NOTCHES-275: from a step down, not 0.6: a seam 0.55-0.6 m deep between two rock cells took him down into it, and the cells, now over a step, held him from both sides)
      for (let ni = 0, NL = this.near(x, z); ni < NL.length; ni++) { const c = NL[ni];
        if (!c.enabled || c.noStand) continue;
        if (c.top <= y + STEP_UP && c.top > g && this._inside(c, x, z, 0.06)) { g = c.top; brick = true; }
      }
    }
    this._brick = brick; this._stairWall = sw;
    return g;
  }

  // STAIRBACK-613: is (x, z) inside a stair brick that stands more than a step over feet at y (and reaches down past his
  // head)? (where he stands before a move: already in one, the move is not refused for it)
  _inStairWall(x, z, y) {
    for (let ni = 0, NL = this.near(x, z); ni < NL.length; ni++) { const c = NL[ni];
      if (c.enabled && !c.noStand && c.stair && c.top > y + STEP_UP && c.bottom < y + 1.7 && this._inside(c, x, z)) return true;
    }
    return false;
  }

  // BRIDGES: a deck laid as separate planks (the islands' plank bridges: each of the original's slats is its own object,
  // and so its own collider) leaves a gap between each two that the one point under his middle reads as the drop under
  // the bridge: he stopped at the first gap, or fell through it. Once, as an area is built (regions.js finish), every
  // run of three or more planks — thin boxes (≤ 0.6 m deep, a floor one can pass under) turned alike, of about one
  // length across the run, in line (within 0.5 m), each 2–60 cm from the next at nearly one height (≤ 0.3 m), over a drop of a metre or
  // more — gets an unseen tread across each gap, at the lower plank's top. Nothing else changes: stepping stones
  // (cylinders), blocks and crates (solid to the ground), two floors side by side, one gap alone stay as they were.
  // Returns the treads added. (globalThis.__noTreads: none, for the tests' before pictures and the A/B)
  bridgeTreads(cols) {
    if (globalThis.__noTreads) return [];
    const plank = (c) => c.type === 'box' && c.enabled && !c.noStand && !c.block && !c.stair && !c.tread && c.bottom > -40 && c.top - c.bottom <= 0.6
      && Math.min(c.hw, c.hd) <= 0.6 && Math.max(c.hw, c.hd) >= 1.5 * Math.min(c.hw, c.hd);
    const P = cols.filter(plank); if (P.length < 3) return [];
    const id = new Map(P.map((c, i) => [c, i])), links = new Map(), edges = [];
    const axes = (c) => (c.hw <= c.hd ? { ux: c.cos, uz: -c.sin, s: c.hw, l: c.hd } : { ux: c.sin, uz: c.cos, s: c.hd, l: c.hw });   // (its short axis in the world, half-widths)
    for (const a of P) {
      const A = axes(a);
      for (const b of this.near(a.x, a.z)) {
        if (!(id.get(b) > id.get(a)) || Math.abs(a.top - b.top) > 0.3) continue;
        const B = axes(b);
        if (Math.abs(A.ux * B.uz - A.uz * B.ux) > 0.12) continue;   // (turned alike: their short axes parallel)
        const dx = b.x - a.x, dz = b.z - a.z, al = dx * A.ux + dz * A.uz, ac = -dx * A.uz + dz * A.ux;
        const gap = Math.abs(al) - A.s - B.s;
        if (gap < 0.02 || gap > 0.6 || Math.abs(ac) > 0.5 || Math.min(A.l, B.l) < 0.55 * Math.max(A.l, B.l)) continue;
        const k = Math.sign(al), mx = a.x + A.ux * k * (A.s + gap / 2) - A.uz * ac / 2, mz = a.z + A.uz * k * (A.s + gap / 2) + A.ux * ac / 2;
        const top = Math.min(a.top, b.top);
        if (this._ground(mx, mz, top + 0.05) > top - 1.0) continue;   // (floor under it: not a drop)
        edges.push({ a, b, mx, mz, gap, top, l: Math.min(A.l, B.l), rot: Math.atan2(A.ux, A.uz) });
        for (const [p, q] of [[a, b], [b, a]]) { if (!links.has(p)) links.set(p, []); links.get(p).push(q); }
      }
    }
    // runs: the planks linked one to the next; three or more make a deck
    const runOf = new Map();
    for (const c of links.keys()) {
      if (runOf.has(c)) continue;
      const run = [c]; runOf.set(c, run);
      for (let i = 0; i < run.length; i++) for (const q of links.get(run[i])) if (!runOf.has(q)) { runOf.set(q, run); run.push(q); }
    }
    const out = [];
    for (const e of edges) {
      if (runOf.get(e.a).length < 3) continue;
      // (the tread's long side across the run, as long as the shorter plank; 5 cm onto each)
      out.push(this.add({ type: 'box', x: e.mx, z: e.mz, hw: e.l, hd: e.gap / 2 + 0.05, rot: e.rot, top: e.top, bottom: e.top - 0.3, seeThrough: true, tread: true }));
    }
    // the sides (the user, 25.11: "block the sides"): the drawn rails stand outside the planks, so he could walk off the
    // deck's long edges into the drop. Along each run, an unseen guard at each plank end, from the first plank's middle to
    // the last's (the two ends stay open to step on and off), a metre high, that the ball and the eye pass
    for (const run of new Set(runOf.values())) {
      if (run.length < 3) continue;
      const A = axes(run[0]);
      let cx = 0, cz = 0, l = Infinity, top = -Infinity;
      for (const c of run) { cx += c.x / run.length; cz += c.z / run.length; l = Math.min(l, axes(c).l); top = Math.max(top, c.top); }
      let t0 = Infinity, t1 = -Infinity;
      for (const c of run) { const t = (c.x - cx) * A.ux + (c.z - cz) * A.uz; t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
      const px = -A.uz, pz = A.ux, D = 0.25;
      // (GUARD-812: the run's own planks and treads are not the ground beyond its edge)
      const off = GUARD812_OLD ? [] : [...run, ...out].filter((c) => c.enabled && (run.includes(c) || c.tread === true));
      for (const c of off) c.enabled = false;
      for (const k of [-1, 1]) {
        // (only over a drop: where ground or a stair meets the edge — Mosquibee's steps down to the honey yard — it stays open)
        const drop = (t) => this._ground(cx + A.ux * t + px * k * (l + 0.35), cz + A.uz * t + pz * k * (l + 0.35), top + 0.05) < top - 1.0;
        const seg = (a, b) => { const tm = (a + b) / 2;
          out.push(this.add({ type: 'box', x: cx + A.ux * tm + px * k * (l + 0.06), z: cz + A.uz * tm + pz * k * (l + 0.06), hw: 0.06, hd: (b - a) / 2,
            rot: Math.atan2(A.ux, A.uz), top: top + 1.0, bottom: top - 0.3, seeThrough: true, noBall: true, block: true, tread: 'side' })); };
        let a = null;
        for (let t = t0; t <= t1 + 1e-6; t += D) {
          if (drop(t)) { if (a == null) a = t; }
          else if (a != null) { if (t - D - a > 0.1) seg(a, t - D); a = null; }
        }
        if (a != null && t1 - a > 0.1) seg(a, t1);
      }
      for (const c of off) c.enabled = true;
    }
    // the ends: where the bank an end plank meets rises steeply through its far half to a lip a few cm over it (Mosquibee's
    // east end: 7 cm, steeper than he walks up from a standing step: he walked off the bank onto the bridge and could not
    // walk back), a tread over the lip at its crest's height, from where the ground comes up through the plank to 15 cm
    // past the crest (at most LIP over the plank, within a metre past its edge; ground lower than the plank: nothing)
    for (const [c, nb] of links) {
      if (nb.length !== 1 || runOf.get(c).length < 3) continue;
      const A = axes(c), q = nb[0], k = Math.sign((c.x - q.x) * A.ux + (c.z - q.z) * A.uz) || 1;
      let s1 = null, sM = 0, m = -Infinity;
      for (let s = 0; s <= A.s + 1.0; s += 0.025) {
        const g = this._ground(c.x + A.ux * k * s, c.z + A.uz * k * s, c.top + LIP + 0.01);
        if (g > c.top + 0.01 && s1 == null) s1 = s;
        if (s1 != null && g > m) { m = g; sM = s; }
      }
      if (s1 == null || m > c.top + LIP) continue;
      const a0 = Math.max(0, s1 - 0.05), a1 = sM + 0.15, am = (a0 + a1) / 2, top = m + 0.02;   // (2 cm over the crest: the ground between the samples never stands over it)
      out.push(this.add({ type: 'box', x: c.x + A.ux * k * am, z: c.z + A.uz * k * am, hw: A.l, hd: (a1 - a0) / 2, rot: Math.atan2(A.ux, A.uz), top, bottom: top - 0.3, seeThrough: true, tread: 'end' }));
    }
    return out;
  }

  // NOTCHES-275 (STUCK-SWEEP's work list: docs/lba-maturity/STUCK-SWEEP.md). Two solids that meet at a sharp inner corner
  // (their faces more than 100° apart where he touches both: a corner sharper than 80°), or stand closer than he is wide,
  // hold him in the tip: walked in, he stops dead against both and a turn does not free him. Once, as an area is built
  // (beside bridgeTreads), each such tip gets an unseen chamfer: a block across it, square to the corner's bisector,
  // through the points his circle (radius r) touches, pushed out until he rests clear of both. It is kept only where it
  // takes nothing but the tip from where he can stand (sampled), and where it makes no new sharp corner with any solid.
  // Its top is the lower solid's, `block` as the lower is; never stood on (what is set on the ground never stands on it);
  // the eye, the ball and the map pass it. A solid
  // that later moves, turns, changes height or is switched off (a door, a gate, a lift, a rising stone) switches its
  // chamfers off. opts.keepGaps: a gap narrower than him with floor beyond it stays open (LBA1's maze). opts.avoid:
  // [{ x, z, r }] (an exit's trigger): no chamfer within r + 0.8. Returns the chamfers added.
  // (globalThis.__noFills: none, for the tests' A/B; a chamfer's `off`: switched off by a test)
  smoothNotches(cols, opts) {
    const g = this.notchesGen(cols, opts);
    for (;;) { const s = g.next(); if (s.done) return s.value; }
  }
  // (PERF-284) the same pass as a generator: it yields after each solid's pairs (where a slice may end: nothing may change
  // the solids before it is resumed), its value the chamfers added
  *notchesGen(cols, { r = 0.4, keepGaps = false, avoid = [], maxAngle = 100 } = {}) {
    if (globalThis.__noFills || NOTCH_OLD) return [];
    // (a chamfer may leave a corner of its own with a solid, if it is no sharper than this: he slides out of it — the
    //  sweep lists corners of 60-75° and judges sharper ones)
    const EASED = 115;
    const ok = (c) => c.enabled && !c.stair && !c.tread && !c.fill && !(c.ri > 0) && (c.type === 'box' || c.type === 'cyl') && Number.isFinite(c.top);
    const S = cols.filter(ok); if (!S.length) return [];
    const tok = (this._fillTok = (this._fillTok || 0) + 1);
    S.forEach((c, i) => { c._ni = i; c._nt = tok; });   // (its place in S for this call; _ns: the last a it was paired with)
    const sd = (c, x, z) => {
      if (c.type === 'cyl') return Math.hypot(x - c.x, z - c.z) - c.r;
      const dx = x - c.x, dz = z - c.z, ex = Math.abs(dx * c.cos - dz * c.sin) - c.hw, ez = Math.abs(dx * c.sin + dz * c.cos) - c.hd;
      return ex > 0 || ez > 0 ? Math.hypot(Math.max(ex, 0), Math.max(ez, 0)) : Math.max(ex, ez);
    };
    const grad = (c, x, z) => { const e = 1e-3, gx = sd(c, x + e, z) - sd(c, x - e, z), gz = sd(c, x, z + e) - sd(c, x, z - e), L = Math.hypot(gx, gz) || 1; return [gx / L, gz / L]; };
    // (the solids that stop him with his feet at y: as stops(), switched-off ones too while they are tested)
    const stopsAt = (c, y) => !c.stair && !((c.top <= y + STEP_UP && !(c.block && c.top > y + BLOCK_LOW)) || c.bottom > y + 1.7);
    const live = (c) => c.enabled;
    const lim = (c) => (c.block ? c.top - BLOCK_LOW : c.top - STEP_UP);
    const around = (x, z, R) => {
      const out = new Set();
      for (let ix = Math.floor((x - R) / this.cell); ix <= Math.floor((x + R) / this.cell); ix++) for (let iz = Math.floor((z - R) / this.cell); iz <= Math.floor((z + R) / this.cell); iz++) for (const c of this.grid.get(this._key(ix, iz)) || NONE) if (live(c)) out.add(c);
      return out;
    };
    // the floor he stands on at (x, z) where both a and b stop him (null: none, or the sea)
    const floorAt = (x, z, a, b) => {
      const yl = Math.min(lim(a), lim(b)) - 0.01;
      const y = this._ground(x, z, yl - STEP_UP);
      if (!(y < yl) || (y < WATER_FLOOR && !this._brick) || !stopsAt(a, y) || !stopsAt(b, y)) return null;
      return y;
    };
    // how far apart two solids stand (two convex shapes: the nearest is at a corner of one of them); ≤ 0: touching
    const corners = (c) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [c.x + i * c.hw * c.cos + j * c.hd * c.sin, c.z - i * c.hw * c.sin + j * c.hd * c.cos]);
    const gap = (a, b) => {
      if (a.type === 'cyl' && b.type === 'cyl') return Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r;
      if (a.type === 'cyl') return sd(b, a.x, a.z) - a.r;
      if (b.type === 'cyl') return sd(a, b.x, b.z) - b.r;
      let g = Infinity;
      for (const [x, z] of corners(a)) g = Math.min(g, sd(b, x, z));
      for (const [x, z] of corners(b)) g = Math.min(g, sd(a, x, z));
      return g;
    };
    const perim = (c) => (c.type === 'cyl' ? 2 * Math.PI * c.r : 4 * (c.hw + c.hd));
    // the points round c's outline at distance r (every ~7 cm, the crossings then halved down; once per solid)
    const cache = new Map();
    const contour = (c) => { let p = cache.get(c); if (!p) cache.set(c, p = outline(c, r)); return p; };
    const outline = (c, off) => {
      const pts = [], st = 0.07;
      if (c.type === 'cyl') { const R = c.r + off, n = Math.max(16, Math.ceil(2 * Math.PI * R / st)); for (let i = 0; i < n; i++) { const t = (i / n) * 2 * Math.PI; pts.push([c.x + Math.sin(t) * R, c.z + Math.cos(t) * R]); } return pts; }
      const L = [], hw = c.hw, hd = c.hd;
      const seg = (x0, z0, x1, z1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / st)); for (let i = 0; i < n; i++) L.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]); };
      const arc = (cx, cz, a0) => { const n = Math.max(2, Math.ceil(off * Math.PI / 2 / st)); for (let i = 0; i < n; i++) { const t = a0 + (i / n) * Math.PI / 2; L.push([cx + Math.cos(t) * off, cz + Math.sin(t) * off]); } };
      seg(hw + off, -hd, hw + off, hd); arc(hw, hd, 0); seg(hw, hd + off, -hw, hd + off); arc(-hw, hd, Math.PI / 2);
      seg(-hw - off, hd, -hw - off, -hd); arc(-hw, -hd, Math.PI); seg(-hw, -hd - off, hw, -hd - off); arc(hw, -hd, 1.5 * Math.PI);
      for (const [lx, lz] of L) pts.push([c.x + lx * c.cos + lz * c.sin, c.z - lx * c.sin + lz * c.cos]);
      return pts;
    };
    // (inside a third solid that stands over both: no spot to stand, whatever the floor)
    const inThird = (a, b, x, z) => { const yl = Math.min(lim(a), lim(b)); for (const c of this.near(x, z)) if (c !== a && c !== b && c.enabled && !c.stair && c.top > yl + STEP_UP && c.bottom < yl - 2 && sd(c, x, z) < r - 0.02) return true; return false; };
    // the tips between a and b: where his circle touches both, clear of every other solid, their faces > maxAngle apart
    // the sharpest corner he stands in at (x, z) as the sweep measures it: the solids within 5 cm of his circle, the two
    // whose faces are most apart (degrees)
    const worstAt = (x, z, y) => {
      const n = [];
      for (const c of this.near(x, z)) if (c.enabled && stopsAt(c, y) && sd(c, x, z) < r + 0.05) n.push(grad(c, x, z));
      let w = 0;
      for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) w = Math.max(w, Math.acos(Math.max(-1, Math.min(1, n[i][0] * n[j][0] + n[i][1] * n[j][1]))) * 180 / Math.PI);
      return w;
    };
    // a fill just added makes a corner sharper than EASED where he stands against it: every spot round it at his radius
    // that he could stand on (no solid closer), judged as the sweep judges (worstAt), other fills included
    const sharpBy = (f, y) => {
      for (const [px, pz] of outline(f, r)) {
        let fr = true;
        for (const c of this.near(px, pz)) if (c !== f && c.enabled && stopsAt(c, y) && sd(c, px, pz) < r - 0.02) { fr = false; break; }
        if (fr && worstAt(px, pz, y) > EASED) return true;
      }
      return false;
    };
    // (check: every spot where he touches both, as the sweep would judge it there: a chamfer's own corners)
    const tips = (a, b, check = false) => {
      const out = [], pts = contour(a), reach = b.bound + r + 0.1;
      let prev = null;
      for (let i = 0; i <= pts.length; i++) {
        const p = pts[i % pts.length];
        if (Math.abs(p[0] - b.x) > reach || Math.abs(p[1] - b.z) > reach) { prev = null; continue; }
        const f = sd(b, p[0], p[1]) - r;
        if (prev && (prev.f < 0) !== (f < 0)) {
          let p0 = prev.p, p1 = p, f0 = prev.f;
          for (let k = 0; k < 12; k++) { const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], fm = sd(b, m[0], m[1]) - r; if ((fm < 0) === (f0 < 0)) { p0 = m; f0 = fm; } else p1 = m; }
          const x = (p0[0] + p1[0]) / 2, z = (p0[1] + p1[1]) / 2;
          const na = grad(a, x, z), nb = grad(b, x, z), ang = Math.acos(Math.max(-1, Math.min(1, na[0] * nb[0] + na[1] * nb[1]))) * 180 / Math.PI;
          const y = (check || ang > maxAngle) && !inThird(a, b, x, z) ? floorAt(x, z, a, b) : null;
          if (y != null) {
            let free = true;
            for (const c of this.near(x, z)) if (c !== a && c !== b && c.enabled && stopsAt(c, y) && sd(c, x, z) < r - 0.02) { free = false; break; }   // (a cell lists every solid within 1 m: _insert)
            if (free) out.push(check ? { x, z, y, ang: worstAt(x, z, y) } : { x, z, y, na, nb, ang });
          }
        }
        prev = { p, f };
      }
      return out;
    };
    const added = [];
    // (a chamfer is switched off with either solid, or when either moves, turns or changes height)
    const seal = (f, a, b) => {
      f.par = [a, b];
      const snap = [a, b].map((c) => [c, c.x, c.z, c.rot || 0, c.top, c.r, c.hw]);
      f.off = false;
      // (GARBAGE-2412: the two solids' numbers read by their index: the loop's iterators were garbage at each asking, and a
      //  filler is asked for by every query of its cell)
      if (GARBAGE2412.on) Object.defineProperty(f, 'enabled', { configurable: true, get() {
        if (this.off) return false;
        for (let i = 0; i < 2; i++) { const s = snap[i], c = s[0]; if (!c.enabled || c.x !== s[1] || c.z !== s[2] || (c.rot || 0) !== s[3] || c.top !== s[4] || c.r !== s[5] || c.hw !== s[6]) return false; }
        return true;
      } });
      else Object.defineProperty(f, 'enabled', { configurable: true, get() { if (this.off) return false; for (const [c, x, z, rt, t, rr, hw] of snap) if (!c.enabled || c.x !== x || c.z !== z || (c.rot || 0) !== rt || c.top !== t || c.r !== rr || c.hw !== hw) return false; return true; } });
      return f;
    };
    // a slot between a and b narrower than him (the tips `all` at its mouths): filled along its length, so a drop into it
    // from above (off a crate, a winch's drum) does not wedge him there either; kept on the same terms as a chamfer
    const slotFill = (a, b, all) => {
      const y = all[0].y, pts = outline(a, 0);
      let ca = null, best = Infinity;
      for (const [px, pz] of pts) { const d = sd(b, px, pz); if (d < best) { best = d; ca = [px, pz]; } }
      if (!ca || best <= 0.01 || best >= 2 * r - 0.02) return null;
      const gb = grad(b, ca[0], ca[1]), cbx = ca[0] - gb[0] * best, cbz = ca[1] - gb[1] * best;
      const vx = (cbx - ca[0]) / best, vz = (cbz - ca[1]) / best, wx = -vz, wz = vx, m0x = (ca[0] + cbx) / 2, m0z = (ca[1] + cbz) / 2;
      const reach = (sg) => { let t = 0; for (; t <= 3; t += 0.04) { const px = m0x + wx * t * sg, pz = m0z + wz * t * sg, da = sd(a, px, pz), db = sd(b, px, pz); if (da < 0 || db < 0 || da + db >= 2 * r - 0.02) break; } return t; };
      const TP = reach(1), TN = reach(-1);
      if (TP > 2.9 || TN > 2.9) return null;
      // (all of it or none: a part would leave a pocket in the rest)
      for (const k of [1]) {
      const tp = TP * k, tn = TN * k;
      let gm = best;
      for (let t = -tn; t <= tp; t += 0.04) { const px = m0x + wx * t, pz = m0z + wz * t; gm = Math.max(gm, sd(a, px, pz) + sd(b, px, pz)); }
      const mx = m0x + wx * (tp - tn) / 2, mz = m0z + wz * (tp - tn) / 2;
      let f = { type: 'box', x: mx, z: mz, hw: (tp + tn) / 2, hd: gm / 2 + 0.04, rot: Math.atan2(-wz, wx), top: Math.min(a.top, b.top), bottom: Math.max(a.bottom, b.bottom), block: !!(a.top <= b.top ? a : b).block, noStand: true, seeThrough: true, noBall: true, camSkip: true, noCamOcc: true, fill: true, slot: true, wall: WALL512 && !!(a.wall || b.wall) };   // (never stood on: what is placed by the ground (a sign, a person) must not stand on it)
      f.cos = Math.cos(f.rot); f.sin = Math.sin(f.rot); f.bound = Math.hypot(f.hw, f.hd);
      const local = [...around(mx, mz, f.bound + 2 * r)].filter((c) => stopsAt(c, y));
      const far = 1.3 * r + 0.1;
      let more = false;
      for (let lx = -f.hw - r; lx <= f.hw + r && !more; lx += 0.05) for (let lz = -f.hd - r; lz <= f.hd + r; lz += 0.05) {
        const px = mx + lx * f.cos + lz * f.sin, pz = mz - lx * f.sin + lz * f.cos;
        if (sd(f, px, pz) >= r || all.some((t) => Math.hypot(px - t.x, pz - t.z) <= far)) continue;
        let fr = true; for (const c of local) if (sd(c, px, pz) < r - 1e-3) { fr = false; break; }
        if (fr) { more = true; break; }
      }
      if (more) continue;
      this.add(f);
      if (sharpBy(f, y)) { this.remove(f); f = null; }
      if (f) return seal(f, a, b);
      }
      return null;
    };
    const tryFill = (a, b, T, all) => {
      const { x, z, y, na, nb } = T;
      if (avoid.some((d) => Math.hypot(x - d.x, z - d.z) < d.r + 0.8)) return null;
      let bmx = na[0] + nb[0], bmz = na[1] + nb[1]; const mL = Math.hypot(bmx, bmz);
      if (mL < 1e-3) return null; bmx /= mL; bmz /= mL;   // (the bisector, out of the tip)
      const local = [...around(x, z, 2.5 + r)].filter((c) => stopsAt(c, y));
      const free0 = (px, pz) => { for (const c of local) if (sd(c, px, pz) < r - 1e-3) return false; return true; };
      // (LBA1's maze: a corridor narrower than him stays as it is)
      if (keepGaps) for (let d = 0.6; d <= 1.6; d += 0.2) { const bx = x - bmx * (r + d), bz = z - bmz * (r + d); if (sd(a, bx, bz) > 0 && sd(b, bx, bz) > 0 && free0(bx, bz)) return null; }
      const top = Math.min(a.top, b.top), lower = a.top <= b.top ? a : b, bottom = Math.max(a.bottom, b.bottom);
      // (square to the bisector first; turned up to 30° either way where that face would meet a solid sharply: a crate
      //  standing askew)
      for (const da of [0, 0.26, -0.26, 0.52, -0.52]) {
      const mx = bmx * Math.cos(da) - bmz * Math.sin(da), mz = bmx * Math.sin(da) + bmz * Math.cos(da), ux = -mz, uz = mx;   // (out of the tip; along the chamfer)
      const cm = Math.min(na[0] * mx + na[1] * mz, nb[0] * mx + nb[1] * mz), qx = x - mx * r * cm, qz = z - mz * r * cm;   // (on the chord through his touch points)
      if (cm <= 0.05) continue;
      for (let s = 0; s <= 0.5001; s += 0.05) {
        // his rest square to the face: clear of both by 7 cm (the sweep counts what is within 4 cm)
        const rx = qx + mx * (s + r), rz = qz + mz * (s + r);
        if (sd(a, rx, rz) < r + 0.07 || sd(b, rx, rz) < r + 0.07) continue;
        // the face's ends: where a line 4 cm behind it is 2 cm into a or b (a chord along both ends' faces, a slot's mouth,
        // never goes into them)
        const fx = qx + mx * s, fz = qz + mz * s, bx = fx - mx * 0.04, bz = fz - mz * 0.04;
        const tmax = r + 2 * s + 0.2;
        const end = (sg) => { for (let t = 0; t <= tmax; t += 0.01) { const px = bx + ux * t * sg, pz = bz + uz * t * sg; if (sd(a, px, pz) <= -0.02 || sd(b, px, pz) <= -0.02 || sd(a, px + mx * 0.04, pz + mz * 0.04) <= -0.02 || sd(b, px + mx * 0.04, pz + mz * 0.04) <= -0.02) return t; } return null; };
        const t1 = end(1), t0 = end(-1);
        if (t1 == null || t0 == null) continue;
        const back = s + 0.12, cx = fx + ux * (t1 - t0) / 2 - mx * back / 2, cz = fz + uz * (t1 - t0) / 2 - mz * back / 2;
        const f = { type: 'box', x: cx, z: cz, hw: (t1 + t0) / 2, hd: back / 2, rot: Math.atan2(-uz, ux), top, bottom, block: !!lower.block, noStand: true, seeThrough: true, noBall: true, camSkip: true, noCamOcc: true, fill: true, wall: WALL512 && !!(a.wall || b.wall) };
        f.cos = Math.cos(f.rot); f.sin = Math.sin(f.rot); f.bound = Math.hypot(f.hw, f.hd);
        if (sd(f, x, z) > r - 0.02) continue;   // (it must cover the tip)
        // it takes nothing but the tip: every spot he could stand on before and is kept from now lies in the tip (or in
        // another tip of the same two: the far mouth of a slot, chamfered too)
        const far = 1.3 * (s + r) + 0.1;
        let bad = f.bound > 2.5;
        for (let lx = -f.hw - r; lx <= f.hw + r && !bad; lx += 0.05) for (let lz = -f.hd - r; lz <= f.hd + r; lz += 0.05) {
          const px = cx + lx * f.cos + lz * f.sin, pz = cz - lx * f.sin + lz * f.cos;
          if (sd(f, px, pz) >= r || all.some((t) => Math.hypot(px - t.x, pz - t.z) <= far) || !free0(px, pz)) continue;
          bad = true; break;
        }
        if (bad) return null;
        // no new sharp corner with any solid (with a and b, flat-faced, its corners are the bisector's: under 90°)
        this.add(f);
        let sharp = false;
        sharp = sharpBy(f, y);
        if (sharp) { this.remove(f); continue; }
        return seal(f, a, b);
      }
      }
      return null;
    };
    const T0 = this.terrain;
    for (const a of S) {
      const ia = a._ni, sk = tok * 1e6 + ia;
      for (const k of a._cells) for (const b of this.grid.get(k) || NONE) {
        if (b === a || b._ns === sk) continue; b._ns = sk;
        if (b._nt === tok && b._ni < ia) continue;
        if (a.rockToe && b.rockToe) continue;   // (the rocks' toe cells among themselves: a grid of heights, cliffs.js rockFootColliders)
        if (Math.abs(a.x - b.x) > a.bound + b.bound + 2 * r + 0.1 || Math.abs(a.z - b.z) > a.bound + b.bound + 2 * r + 0.1 || !ok(b)) continue;
        if (Math.hypot(a.x - b.x, a.z - b.z) > a.bound + b.bound + 2 * r + 0.1) continue;
        const yl = Math.min(lim(a), lim(b));
        if (Math.max(a.bottom, b.bottom) - 1.7 >= yl) continue;   // (no floor both stop him on)
        // (small solids on ground as high as their tops less a step, slope allowed: a rock's toe, a kerb)
        if (a.bound < 1 && b.bound < 1 && Math.min(T0.heightAt(a.x, a.z), T0.heightAt(b.x, b.z)) - 0.7 >= yl) continue;
        const g = gap(a, b);
        if (g > 2 * r + 0.1) continue;   // (wider apart than he is: he never touches both)
        // (two boxes turned alike (or a quarter turn) that touch: their union's inner corners are square, never sharp —
        //  the rocks' toe cells, a building's parts)
        if (g <= 0.01 && a.type === 'box' && b.type === 'box') { const d = Math.abs(Math.sin(2 * ((a.rot || 0) - (b.rot || 0)))); if (d < 0.02) continue; }
        // (round the shorter outline: the same tips)
        const [p, q] = perim(a) <= perim(b) ? [a, b] : [b, a];
        const all = tips(p, q);
        if (all.length && !keepGaps && g > 0.01) { const f = slotFill(p, q, all); if (f) added.push(f); }
        for (const T of all) {
          if (added.some((f) => sd(f, T.x, T.z) < r - 0.02)) continue;   // (another chamfer fills it already)
          const f = tryFill(p, q, T, all); if (f) added.push(f);
        }
      }
      yield;   // (PERF-284: a slice may end here)
    }
    if (avoid.length && this.unfillNear(avoid)) return added.filter((f) => this.colliders.includes(f));   // (a slot's fill by an exit too)
    return added;
  }

  // NOTCHES-275: the solids added since the last call that no area's pass has seen (the story's props, set in play)
  // A chamfer that a new solid makes a sharp corner with (it was kept without it) is taken out, and its two solids are
  // looked at again with the new one.
  smoothFresh(opts) {
    const f = this._fresh.filter((c) => c._nt === undefined); this._fresh.length = 0;
    if (!f.length) return NONE;
    const again = new Set();
    for (const c of f) for (const k of c._cells || []) for (const q of this.grid.get(k) || NONE) {
      if (!q.fill || !q.par || again.has(q) || Math.hypot(q.x - c.x, q.z - c.z) > q.bound + c.bound + 1) continue;
      again.add(q);
    }
    for (const q of again) { this.remove(q); for (const p of q.par) { p._nt = undefined; if (!f.includes(p)) f.push(p); } }
    return this.smoothNotches(f, opts);
  }

  // NOTCHES-275: no chamfer within reach of a door's trigger ([{ x, z, r }], r + pad): a door is walked up to as built
  unfillNear(pts, pad = 0.4) {
    let n = 0;
    for (const p of pts) for (const c of this.near(p.x, p.z).slice()) {
      if (!c.fill || !c.par) continue;
      const dx = p.x - c.x, dz = p.z - c.z, ex = Math.abs(dx * c.cos - dz * c.sin) - c.hw, ez = Math.abs(dx * c.sin + dz * c.cos) - c.hd;
      const d = ex > 0 || ez > 0 ? Math.hypot(Math.max(ex, 0), Math.max(ez, 0)) : Math.max(ex, ez);
      if (d < (p.r || 0.9) + pad) { this.remove(c); n++; }
    }
    return n;
  }

  // STUCK-282: an unseen fill across a slot narrower than him (gap 1 cm – maxGap) between a round solid `a` and a solid
  // `b`, for a builder that knows its slot (smoothNotches finds most; where a third solid crowds the mouth it keeps none).
  // To a round `b`: a box from centre to centre as wide as the smaller (with the two a capsule, no corner). To a box `b`:
  // 0.9 as wide as a, from where a is that wide to 4 cm into b's nearest face. From the lower bottom to the lower top;
  // only where both stop him on the slot's floor; never stood on, seen through, off the camera; off when either solid
  // is. Returns it, or null.
  closeSlot(a, b, { maxGap = 0.85 } = {}) {
    if (STUCK282_OLD || a.type !== 'cyl') return null;
    let ux, uz, s0 = 0, s1, w, g;
    if (b.type === 'cyl') {
      const d = Math.hypot(b.x - a.x, b.z - a.z); g = d - a.r - b.r;
      if (!(g > 0.01 && g < maxGap)) return null;
      ux = (b.x - a.x) / d; uz = (b.z - a.z) / d; s1 = d; w = Math.min(a.r, b.r);
    } else {
      const dx = a.x - b.x, dz = a.z - b.z, lx = Math.max(-b.hw, Math.min(b.hw, dx * b.cos - dz * b.sin)), lz = Math.max(-b.hd, Math.min(b.hd, dx * b.sin + dz * b.cos));
      const qx = b.x + lx * b.cos + lz * b.sin, qz = b.z - lx * b.sin + lz * b.cos, d = Math.hypot(qx - a.x, qz - a.z); g = d - a.r;
      if (!(g > 0.01 && g < maxGap)) return null;
      // (0.9 of a's width, from where a is that wide: its corners on a's round, the solids beside a not crowded)
      ux = (qx - a.x) / d; uz = (qz - a.z) / d; s1 = d + 0.04; w = a.r * 0.9; s0 = Math.sqrt(a.r * a.r - w * w);
    }
    // (only where both stop him on the slot's floor: its middle, from under the lower top)
    const mx = a.x + ux * (a.r + g / 2), mz = a.z + uz * (a.r + g / 2);
    const fy = this.groundAt(mx, mz, Math.min(a.top, b.top) - STEP_UP - 0.01);
    if (!Number.isFinite(fy) || !this.stops(a, fy) || !this.stops(b, fy)) return null;
    const f = this.add({ type: 'box', x: a.x + ux * (s0 + s1) / 2, z: a.z + uz * (s0 + s1) / 2, hw: (s1 - s0) / 2, hd: w, rot: Math.atan2(-uz, ux), top: Math.min(a.top, b.top), bottom: Math.min(a.bottom ?? -50, b.bottom ?? -50),
      noStand: true, seeThrough: true, noBall: true, camSkip: true, noCamOcc: true, fill: true, slot: true, wall: WALL512 && !!(a.wall || b.wall) });
    f.pair = [a, b]; f.off = false;   // (not `par`: smoothFresh takes out the chamfers by a new solid, never this)
    Object.defineProperty(f, 'enabled', { configurable: true, get() { return !this.off && a.enabled && b.enabled; } });
    return f;
  }

  // take a collider out (NOTCHES-275: a chamfer tried and not kept)
  remove(c) {
    for (const k of c._cells || []) { const arr = this.grid.get(k); const i = arr ? arr.indexOf(c) : -1; if (i >= 0) arr.splice(i, 1); }
    const i = this.colliders.lastIndexOf(c); if (i >= 0) this.colliders.splice(i, 1);
  }

  // Standing on bare terrain steeper than walkable? Returns the downhill direction (actors slide and can't
  // jump from there — otherwise a cliff can be climbed by hopping from one steep landing to the next).
  steepAt(x, z, y = Infinity, limit = STAND_SLOPE) {
    this._ground(x, z, y); if (this._brick) return null;
    const e = 0.25, H = (a, b) => this.terrain.heightAt(a, b);
    const gx = (H(x + e, z) - H(x - e, z)) / (2 * e), gz = (H(x, z + e) - H(x, z - e)) / (2 * e);
    const s = Math.hypot(gx, gz);
    return s > limit ? { slope: s, dx: -gx / s, dz: -gz / s } : null;
  }

  // Is there a solid brick at this point above height y? (noGuard: not counting the harbour's unseen lip guards,
  // island.js lipGuards: the way of a rescue's hop, actors.js findFooting)
  blockedAt(x, z, y, r = 0, noGuard = false) {
    for (let ni = 0, NL = this.near(x, z); ni < NL.length; ni++) { const c = NL[ni];
      if (!c.enabled || (noGuard && c.lipGuard)) continue;
      if ((c.top > y + STEP_UP || (c.block && c.top > y + BLOCK_LOW)) && c.bottom < y + 1.6 && this._inside(c, x, z, r)) return true;
    }
    return false;
  }

  // Is the point (x, y, z) inside a solid brick, within r? (projectiles: no step-up allowance)
  solidAt(x, z, y, r = 0) {
    for (let ni = 0, NL = this.near(x, z); ni < NL.length; ni++) { const c = NL[ni];
      if (!c.enabled || c.seeThrough && c.noBall) continue;
      if (c.top > y - r && c.bottom < y + r && this._inside(c, x, z, r)) return true;
    }
    return false;
  }

  // ... and which one (ACTION-SOUND-2: the ball's bounce asks what it struck), or null
  solidCollider(x, z, y, r = 0) {
    for (let ni = 0, NL = this.near(x, z); ni < NL.length; ni++) { const c = NL[ni];
      if (!c.enabled || c.seeThrough && c.noBall) continue;
      if (c.top > y - r && c.bottom < y + r && this._inside(c, x, z, r)) return c;
    }
    return null;
  }

  // Is the point inside a collider that is seen through but stops the ball (a chain-link fence, a railing; not one
  // marked noBall)? Line of sight passes these, solidAt does not: the aim uses this to leave out what the ball can't reach.
  // (F: only these, from ballFencesAlong: the same answer anywhere on that line)
  ballFenceAt(x, z, y, r = 0, F = null) {
    if (F) {
      for (let i = 0; i < F.length; i++) { const c = F[i];
        if (c.top > y - r && c.bottom < y + r && this._inside(c, x, z, r) && c._cells.includes(this._key(Math.floor(x / this.cell), Math.floor(z / this.cell)))) return true;
      }
      return false;
    }
    for (let ni = 0, NL = this.near(x, z); ni < NL.length; ni++) { const c = NL[ni];
      if (c.enabled && c.seeThrough && !c.noBall && c.top > y - r && c.bottom < y + r && this._inside(c, x, z, r)) return true;
    }
    return false;
  }
  // The fences ballFenceAt could find anywhere on the line from a to b, `pad` metres longer at both ends (STUTTER-2212: the
  // aim's search asks at hundreds of points of one line, and a cell lists every solid near it, most of them no fence)
  ballFencesAlong(ax, az, bx, bz, pad = 0, r = 0) {
    const out = [], C = this.cell, d = Math.hypot(bx - ax, bz - az), ux = d > 1e-6 ? (bx - ax) / d : 0, uz = d > 1e-6 ? (bz - az) / d : 0;
    const x0 = Math.floor((Math.min(ax, bx) - pad) / C), x1 = Math.floor((Math.max(ax, bx) + pad) / C), z0 = Math.floor((Math.min(az, bz) - pad) / C), z1 = Math.floor((Math.max(az, bz) + pad) / C);
    for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
      const L = this.grid.get(this._key(ix, iz)) || NONE;
      for (let i = 0; i < L.length; i++) { const c = L[i];
        if (!c.seeThrough || c.noBall) continue;
        const t = Math.max(-pad, Math.min(d + pad, (c.x - ax) * ux + (c.z - az) * uz)), R = (c.type === 'cyl' ? c.r : Math.hypot(c.hw, c.hd)) + r * 1.5 + 0.01;
        if (Math.hypot(ax + ux * t - c.x, az + uz * t - c.z) <= R && !out.includes(c) && c.enabled) out.push(c);
      }
    }
    return out;
  }
  // ... anywhere on the straight line from a to b, stopping `margin` metres (horizontally) short of b
  ballFenceBetween(ax, ay, az, bx, by, bz, margin = 0, r = 0, F = null) {
    const d = Math.hypot(bx - ax, bz - az);
    if (d <= margin) return false;
    const n = Math.ceil((d - margin) / 0.1), k = (d - margin) / d;
    // (GARBAGE-2412: ballFenceAt's own tests written out: each point's x, z, y and r handed over were four new objects)
    if (GARBAGE2412.on) {
      if (F && !F.length) return false;
      const C = this.cell; let ci = NaN, cj = NaN, L = F;
      for (let i = 1; i <= n; i++) {
        const t = (i / n) * k, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ay + (by - ay) * t;
        if (!F) { const ix = Math.floor(x / C), iz = Math.floor(z / C); if (ix !== ci || iz !== cj) { ci = ix; cj = iz; L = this.grid.get(this._key(ix, iz)) || NONE; } }
        for (let f = 0; f < L.length; f++) { const c = L[f];
          if (!F && (!c.seeThrough || c.noBall) || !(c.top > y - r && c.bottom < y + r)) continue;
          const dx = x - c.x, dz = z - c.z;
          if (c.type === 'cyl') { const q = Math.hypot(dx, dz); if (!(q < c.r + r && !(c.ri > 0 && q <= c.ri - r))) continue; }
          else { const lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos; if (!(Math.abs(lx) < c.hw + r && Math.abs(lz) < c.hd + r)) continue; }
          if (F ? c._cells.includes(this._key(Math.floor(x / C), Math.floor(z / C))) : c.enabled) return true;
        }
      }
      return false;
    }
    for (let i = 1; i <= n; i++) {
      const t = (i / n) * k;
      if (this.ballFenceAt(ax + (bx - ax) * t, az + (bz - az) * t, ay + (by - ay) * t, r, F)) return true;
    }
    return false;
  }

  // Move an actor (pos: Vector3, radius) by dx,dz with sliding + step/slope rules.
  // (GC-STREET: a method, not a closure made at every move; the ground asked without groundInfo's object)
  _tryMove(actor, p, nx, nz) {
    const g = this._ground(nx, nz, p.y), brick = this._brick;
    if (g < seaFloor(actor) && !brick && !actor.canSwim) return false; // (a floor or stairs below sea level are not sea)
    if (this._stairWall && !this._inStairWall(p.x, p.z, p.y)) return false;   // (STAIRBACK-613: a flight's back or side is a wall)
    const rise = g - p.y;
    if (actor.onGround) {
      if (rise > STEP_UP) return false;
      // terrain steeper than MAX_SLOPE is a cliff; bricks are steps
      if (!brick && rise > 0.01 && rise > Math.hypot(nx - p.x, nz - p.z) * MAX_SLOPE) return false;
    } else if (rise > 0.25) return false;
    // FALL-613: in the air, ground over the feet that is too steep to stand on is a wall, not a ledge to land on: a slide
    // down a face steeper than SLIDE_SLOPE goes in short falls, and each one's 0.25 m let him walk up the face it slid
    // down (the hop-pack's one storey went to 3.55 m up a Hamalayi cliff). Asked only for such a rise
    else if (FALL613 && !brick && rise > 0.01 && this.steepAt(nx, nz, p.y)) return false;
    return true;
  }

  move(actor, dx, dz) {
    const p = actor.pos;
    const r = actor.radius;
    let nx = p.x + dx, nz = p.z + dz;
    if (!this._tryMove(actor, p, nx, nz)) {
      if (this._tryMove(actor, p, p.x + dx, p.z)) { nx = p.x + dx; nz = p.z; }
      else if (this._tryMove(actor, p, p.x, p.z + dz)) { nx = p.x; nz = p.z + dz; }
      else { nx = p.x; nz = p.z; }
    }
    // push out of blocking bricks
    for (let it = 0; it < 2; it++) {
      let walls = null;
      for (let ni = 0, NL = this.near(nx, nz); ni < NL.length; ni++) { const c = NL[ni];
        const up = c.wall && this._wallUp(actor, c);
        if (!c.enabled || (c.stair && !up)) continue; // (stairs: the height under the feet decides, step by step; WALL512: one no walk reaches, a wall to a jump from under it)
        if (((c.top <= p.y + STEP_UP && !(c.block && c.top > p.y + BLOCK_LOW)) && !up) || c.bottom > p.y + 1.7) continue;
        if (up) { (walls ||= []).push(c); continue; }
        const push = this._push(c, nx, nz, r);
        if (push) { nx += push.x; nz += push.z; }
      }
      // WALL512: in the air those walls last, so no other brick's push (a crate stack he came down past, a gap narrower
      // than him to the wall behind it) leaves him in one, to land on its top (Vesk's store, the stack at x 8.6 z 55.1,
      // 0.36 m from the wall at z 56.5). On foot the order is as it was.
      if (walls) for (const c of walls) { const push = this._push(c, nx, nz, r); if (push) { nx += push.x; nz += push.z; } }
    }
    // the push may have shoved us into the sea or up a cliff — refuse in that case
    if (!this._tryMove(actor, p, nx, nz) && !this._outOfSolid(actor, p, nx, nz)) { nx = p.x; nz = p.z; }
    p.x = nx; p.z = nz;
  }

  // STUCK-287: the refusal above kept him where he stood even when that is inside a solid. He came down off a rock toe's
  // top 0.07 m from its face (0.33 m into it), on ground of slope 1.2: walkable across, not up (MAX_SLOPE 1.1), not steep
  // enough to slide (1.485). Every push out went up that slope and was refused, so he stood in the rock and no key moved
  // him (Citadel -124.5, -75.5). Standing in a solid that stops him (over 5 cm in), the push out is taken when it ends on
  // ground he can stand on: no sea, at most a step up, not too steep to stand. Asked only when the push was refused.
  _outOfSolid(actor, p, nx, nz) {
    if (STUCK287_OLD || !actor.onGround) return false;
    let deep = 0;
    for (let ni = 0, NL = this.near(p.x, p.z); ni < NL.length && deep <= 0.05; ni++) { const c = NL[ni];
      if (!this.stops(c, p.y)) continue;
      const push = this._push(c, p.x, p.z, actor.radius);
      if (push) deep = Math.max(deep, Math.hypot(push.x, push.z));
    }
    if (deep <= 0.05) return false;
    const g = this._ground(nx, nz, p.y), brick = this._brick;
    if ((g < seaFloor(actor) && !brick && !actor.canSwim) || g - p.y > STEP_UP) return false;
    if (this._stairWall && !this._inStairWall(p.x, p.z, p.y)) return false;   // (STAIRBACK-613)
    return !this.steepAt(nx, nz, p.y);
  }

  // WALL512: in the air, from more than a step under this wall's top. A slab overhead (its bottom over a step above his
  // take-off: a stair's underside) only when he comes at it from outside — where he stands before the move is not in it
  // (over 5 cm): rising under it, in its footprint, is no push sideways (under a stair's slab that threw him 3 cells,
  // x 16.8 z 20.6). One standing from his floor stops him even from inside it (a crate's push on foot can leave him half
  // in a wall: Vesk's store, x 8.5 z 56).
  _wallUp(actor, c) {
    if (!WALL512 || actor.onGround || !Number.isFinite(actor.airFrom) || c.top <= actor.airFrom + STEP_UP) return false;
    if (c.bottom <= actor.airFrom + STEP_UP) return true;
    const p = actor.pos, push = this._push(c, p.x, p.z, actor.radius);
    return !push || Math.hypot(push.x, push.z) <= 0.05;
  }

  // Does this brick stop an actor whose feet are at y? (the bricks move() pushes him out of)
  stops(c, y) {
    return c.enabled && !c.stair && !((c.top <= y + STEP_UP && !(c.block && c.top > y + BLOCK_LOW)) || c.bottom > y + 1.7);
  }

  // How far a circle (x, z, r) with the feet at y reaches into the bricks that stop an actor there (the same bricks
  // move() pushes him out of); 0: clear of them all. (DEPOT-CORNER: a save made where he stood wedged, game.unwedge)
  // PHYS-GRAZE: _inside is the box widened by r, a square corner; _push takes the corner as round. In the corner of
  // that square beyond the round one (up to 0.41 r from the box's corner, clear of it) there is no push, and that read
  // as a whole radius in: rounding the end of the chapter-17 stall's counter Twinsen "stood 0.4 m in a brick", and
  // PINCH-1212 (actors.js) let him through Ondine behind it. No push is no overlap: 0 there. Any real overlap as before
  overlapAt(x, z, y, r) {
    let worst = 0;
    for (let ni = 0, NL = this.near(x, z); ni < NL.length; ni++) { const c = NL[ni];
      if (!this.stops(c, y) || !this._inside(c, x, z, r)) continue;
      const push = this._push(c, x, z, r);
      if (push) worst = Math.max(worst, Math.hypot(push.x, push.z));
      else if (!PHYSGRAZE) worst = Math.max(worst, r);
    }
    return worst;
  }

  // Vertical integration; returns true when landing this frame. (actor.gravity: an actor's own for the moment — the
  // hero's jump, actors.js JUMP — else GRAVITY)
  fall(actor, dt) {
    const p = actor.pos;
    const g = this.groundAt(p.x, p.z, p.y), brick = this._brick;
    actor.groundY = g;
    if (actor.onGround) actor.airFrom = p.y;   // (WALL512: where the feet left the ground, above)
    if (actor.onGround) {
      actor._faceV = 0;
      if (p.y - g > 0.6 || (FALL613 && this._offFace(actor, p, g, brick))) {
        actor.onGround = false; actor.vy = 0; actor._fall613 = null;
        // (FALL-613: a slide that leaves its face (steeper than SLIDE_SLOPE, so it is no ground state) keeps the face's
        //  speed: it goes on down the face off the ground, as fast as the face takes it (FACE_SLIDE_V at most), instead
        //  of a fall from rest every few frames, 2-3 m/s down a cliff)
        if (FALL613 && actor.sliding && !brick) {
          const st = this.steepAt(p.x, p.z, p.y);
          if (st) { actor._faceV = Math.min(FACE_SLIDE_V, 5 * st.slope); actor.vy = -actor._faceV; actor._faceY = p.y; }
        }
      }
      else { p.y = g; actor.vy = 0; this._onFoot(actor, p, brick); return false; }
    }
    if (actor.vy > 0) actor._faceV = 0;   // (rising: a jump, the hop-pack, a rescue's hop; no face slide)
    // FPS30: the fall as a 60 fps step makes it, at any step: 60's step (vy -= g·h; y += vy·h, h = 1/60) is the exact arc
    // of a take-off g/120 slower, so y += (vy − g·(dt + 1/60)/2)·dt is that arc exactly — identical to before at 60 fps,
    // and a jump at 30 (or 144) rises as high and lands when it does at 60 (at 30 it was 5 cm lower, at 144 3 cm higher)
    const gr = actor.gravity || GRAVITY;
    p.y += (actor.vy - gr * (dt + 1 / 60) * 0.5) * dt;
    actor.vy -= gr * dt;
    if (p.y <= g) {
      const fv = actor._faceV;
      // (FALL-613 face slide: meeting a face too steep to stand on while it still takes him down (this frame lower by
      //  at least half the face's speed), he goes on along it off the ground: held to the face, at most the face's
      //  speed (down a cliff, FACE_CLIFF, at gravity's pace), carried across it downhill so that the face takes him down
      //  at that speed. Held back (a brink's lip, a rock), or on ground he stands on, he lands, and Hero.slideStep, its
      //  side steps and its rescue take over. One steepAt a frame of it)
      if (fv && !brick && actor.prevPos && actor.prevPos.y - g > fv * dt * 0.5) {
        const st = this.steepAt(p.x, p.z, g);
        if (st) {
          p.y = g;
          if (st.slope <= FACE_CLIFF) { actor.vy = Math.max(actor.vy, -fv); actor._faceY = g; }   // (a cliff: falling on)
          if (actor.vel) { const hs = Math.min(5, Math.max(fv, -actor.vy) / st.slope); actor.vel.set(st.dx * hs, st.dz * hs); }
          return false;
        }
      }
      p.y = g;
      // (the face slide's own speed is no fall: a landing from it is felt as a fall from rest from where the face last held
      //  him, as a slide that ran off a drop was before: a cliff below a face hurts as it did)
      const impact = fv ? -Math.max(1e-3, Math.sqrt(2 * gr * Math.max(0, actor._faceY - g))) : actor.vy;
      actor.vy = 0; actor._faceV = 0;
      actor.onGround = true;
      this._onFoot(actor, p, brick);
      return impact;
    }
    return false;
  }

  // FALL-613: where the feet last stood on the ground (fall()'s own record; any other placement leaves it behind, and a
  // record far away reads as a placement: the drop is then taken as before)
  _onFoot(actor, p, brick) {
    if (!FALL613) return;
    const f = (actor._fall613 ||= { x: 0, z: 0, brick: false });
    f.x = p.x; f.z = p.z; f.brick = brick;
  }

  // FALL-613: is the drop under the feet more than ground he walks down? A drop of up to 0.6 m was taken in one frame
  // whatever the slope, so a face steeper than he can stand on was walked down at 60 fps (up to 0.47 m a frame: 0.08 m
  // across a face of slope ~6, the Desert's shore bank) and fallen down at 30 (row 195). Now it is the walk's own rule,
  // per metre crossed, at any frame rate: a brick under the feet, now or where they last stood, is a step (as before,
  // up to 0.6 m); bare ground is walked down where it is no steeper than he stands on (steepAt's MAX_SLOPE·1.35, per
  // metre crossed since the feet last stood; in a slide, SLIDE_SLOPE), or where it ends on ground he can stand on (a crease, a terrain step: as
  // before). Otherwise the feet leave the ground and he falls, as at 30 fps. Asked only for a drop steeper than that
  // (steepAt: 4 heights, a few times on a slope's way down; never on level ground or a stair).
  _offFace(actor, p, g, brick) {
    const drop = p.y - g, f = actor._fall613;
    if (drop <= FALL_EPS || brick || !f || f.brick) return false;
    const run = Math.hypot(p.x - f.x, p.z - f.z);
    if (run > 1.5) return false;   // (placed, not walked: the drop as before)
    if (drop <= run * (actor.sliding ? SLIDE_SLOPE : STAND_SLOPE) + FALL_EPS) return false;
    return !!this.steepAt(p.x, p.z, p.y);
  }

  // Line of sight that stops `margin` metres short of b (for targets mounted on, or inside, a collider)
  clearTo(ax, ay, az, bx, by, bz, margin = 0.7) {
    const d = Math.hypot(bx - ax, by - ay, bz - az);
    if (d <= margin) return true;
    const k = (d - margin) / d;
    return this.lineOfSight(ax, ay, az, ax + (bx - ax) * k, ay + (by - ay) * k, az + (bz - az) * k);
  }

  // Ray-march line of sight between two points (used by guards' vision).
  lineOfSight(ax, ay, az, bx, by, bz) {
    const d = Math.hypot(bx - ax, bz - az);
    const n = Math.ceil(d / 0.25); // fine enough not to step over a thin wall
    // (GARBAGE-2412: the same tests at the same points; the ground asked through heightQ's one array, the cell's list looked
    //  up when the line comes into another cell, _inside written out: ~10 000 decimal numbers a frame of aiming were objects)
    if (GARBAGE2412.on && this.terrain.heightQ) {
      const T = this.terrain, C = this.cell;
      let ci = NaN, cj = NaN, L = NONE;
      for (let i = 1; i < n; i++) {
        const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ay + (by - ay) * t;
        _lq[0] = x; _lq[1] = z; T.heightQ(_lq);
        if (_lq[2] > y) return false;
        const ix = Math.floor(x / C), iz = Math.floor(z / C);
        if (ix !== ci || iz !== cj) { ci = ix; cj = iz; L = this.grid.get(this._key(ix, iz)) || NONE; }
        for (let k = 0; k < L.length; k++) { const c = L[k];
          if (c.seeThrough || !(c.top > y && c.bottom < y) || !c.enabled) continue;
          const dx = x - c.x, dz = z - c.z;
          if (c.type === 'cyl') { const q = Math.hypot(dx, dz); if (q < c.r && !(c.ri > 0 && q <= c.ri)) return false; }
          else if (Math.abs(dx * c.cos - dz * c.sin) < c.hw && Math.abs(dx * c.sin + dz * c.cos) < c.hd) return false;
        }
      }
      return true;
    }
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ay + (by - ay) * t;
      if (this.terrain.heightAt(x, z) > y) return false;
      for (let ni = 0, NL = this.near(x, z); ni < NL.length; ni++) { const c = NL[ni];
        if (!c.seeThrough && c.top > y && c.bottom < y && c.enabled && this._inside(c, x, z)) return false;   // (STUTTER-2212: a filler's `enabled` is worked out at each asking: asked last)
      }
    }
    return true;
  }
}
