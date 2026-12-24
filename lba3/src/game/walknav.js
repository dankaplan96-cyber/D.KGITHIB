// WORLD-LIFE (WORKLIST #37): the game-side walking planner for ambient residents. The player-input test harness has
// its own planner (tests/lib/player.js P.plan); this one asks the same questions of the same physics (ground height,
// water, slope, a solid brick in the way) so a resident never walks where Twinsen could not, plus what a person
// minds: a wall's shoulder, a tree's branches, a doorway, a stretch of rough grass when a path runs alongside.
//
//   nav.request(from, to, { key }) → job {done, ok, pts[{x,z}]}   a time-sliced A* (a fixed number of expansions a
//                                                                frame, never wall-clock: the same on every machine)
//   nav.step(budget)                                              runs the queued jobs
//   nav.planSync(from, to)                                        the same, at once (tests, prefetch)
//   nav.walkable(x, z) / nav.lineOK(a, b)                         the queries a resident's steering uses
//
// The grid is 0.5 m; a cell is looked at once and remembered. A route is smoothed to its corners (a string pull over
// cells that were checked) and cached by its two ends, so each stop-to-stop leg of a daily round is planned once.
//
// INTERIOR-LIFE: the same planner indoors. A room is a FLOOR here (addFloor: a box of the world and the height of its
// floor): every interior stands on floor bricks out over the sea, at y 0 (or a raised level: the baggage claim's upper
// hall), where the open-air rules (ground under MIN_GROUND is the shore, a low brick on land is a bench) do not apply. On a
// floor a cell is walkable when the ground there is that floor (not a stair, a platform or a gallery), nothing taller
// than a step stands within the body's reach (walls, counters, tables) and no low piece of furniture is underfoot
// (chairs, stools, a plant's stand: a person walks round them, as on the street round a bench). An indoor planner may use
// a finer grid and a tighter reach (options: cell, safeR, hugR, lowR: the berth given low furniture): a room's ways are narrower than the street's
// (src/game/walkers.js, Walkers indoor).
import { WATER_FLOOR } from '../engine/physics.js';
import { streetDist } from './town.js';
import { GARBAGE2412 } from '../engine/garbage2412.js';
import { SOFTCAST612B } from './sweep612.js';   // (SUITE-SWEEP-612b: the smoothed route keeps the raw route's room round the story's people)

const CELL = 0.5, SAFE_R = 0.42, HUG_R = 0.95, MIN_GROUND = 0.35, MAX_SLOPE = 0.7, MAX_STEP = 0.5;
// KESHWALK-2412 (FEEDBACK-REGISTRY row 520; ?keshwalk=old as before): Kesh's three residents (Safi, Tamu, Bashir,
// walkrounds.js) had no route for nine of their eleven legs and stood where they were. (a) A search gave up at 9,000 cells:
// since the oasis lies on the south shore (DESERT-1812 D1) a leg to it is 71–127 m of way and opens up to 14,600. It goes
// on to 20,000 now: `step`'s cells a frame are the same, a long leg is only planned over more frames (122 for the longest),
// once. The other areas' longest found leg opens 8,000, so no other route changes. (b) The quay flight (FINISH-2112,
// finish2112desert.js), the one way from the beach at the cool room up into the town, is walked ground (`deck`) to them:
// its eight steps read as low bricks to go round
export const KESHWALK = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('keshwalk') !== 'old'; } catch { return true; } })();
const MAX_CELLS = KESHWALK ? 20000 : 9000;
const K = (ix, iz) => (ix + 8192) * 16384 + (iz + 8192);

// GARBAGE-2412: a search's own lists, used again by the next search. Each route made three Maps, a Set and two lists that
// grew by doubling over several frames (~45 KB a frame in the walk, the grown tables into the old memory), and every cost
// put into a Map was a new object. Here one table by the cell's key (open addressing: the slot holds the key, the cost,
// the key before it, closed or not, the cell) and the open list as two number arrays. The same keys, costs and
// comparisons in the same order: the same cells opened, the same route. (stamp: a slot of an earlier search is empty)
const NOKEY = -2147483648;
const dist = (a, b) => Math.sqrt(a * a + b * b);   // (engine/fastmath.js's Math.hypot, short enough to be written into the loop)
class Search {
  constructor() { this.stamp = 0; this.n = 0; this.hn = 0; this._size(1024); this.F = new Float64Array(512); this.H = new Int32Array(512); }
  _size(cap) {
    this.cap = cap; this.mask = cap - 1;
    this.st = new Int32Array(cap); this.key = new Int32Array(cap); this.prev = new Int32Array(cap); this.shut = new Uint8Array(cap);
    this.g = new Float64Array(cap); this.cell = new Array(cap).fill(null);
  }
  begin() { this.stamp++; this.n = 0; this.hn = 0; }
  // the key's slot, or -1
  find(k) {
    const S = this.st, Q = this.key, m = this.mask, s = this.stamp;
    for (let i = Math.imul(k, 0x9E3779B1) >>> 7 & m; ; i = i + 1 & m) { if (S[i] !== s) return -1; if (Q[i] === k) return i; }
  }
  // the key's slot, made when there is none (cost: none yet)
  slot(k) {
    if (this.n * 2 >= this.cap) this._grow();
    const S = this.st, Q = this.key, m = this.mask, s = this.stamp;
    let i = Math.imul(k, 0x9E3779B1) >>> 7 & m;
    for (; S[i] === s; i = i + 1 & m) if (Q[i] === k) return i;
    S[i] = s; Q[i] = k; this.prev[i] = NOKEY; this.shut[i] = 0; this.g[i] = 1e18; this.cell[i] = null; this.n++;
    return i;
  }
  _grow() {
    const { cap, st, key, prev, shut, g, cell, stamp } = this;
    this._size(cap * 2); this.n = 0;
    for (let i = 0; i < cap; i++) if (st[i] === stamp) { const j = this.slot(key[i]); this.prev[j] = prev[i]; this.shut[j] = shut[i]; this.g[j] = g[i]; this.cell[j] = cell[i]; }
  }
  // the open list, WalkNav._push and _pop's own heap (the cost of the entry to push stands in the slot i)
  push(i) {
    if (this.hn === this.F.length) { const F = new Float64Array(this.hn * 2), H = new Int32Array(this.hn * 2); F.set(this.F); H.set(this.H); this.F = F; this.H = H; }
    this.H[this.hn++] = this.key[i];
  }
  up() {
    const F = this.F, H = this.H; let i = this.hn - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (F[p] <= F[i]) break; const t = F[p]; F[p] = F[i]; F[i] = t; const u = H[p]; H[p] = H[i]; H[i] = u; i = p; }
  }
  pop() {
    const F = this.F, H = this.H, top = H[0], n = --this.hn;
    if (n) {
      F[0] = F[n]; H[0] = H[n];
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < n && F[l] < F[m]) m = l;
        if (r < n && F[r] < F[m]) m = r;
        if (m === i) break;
        const t = F[m]; F[m] = F[i]; F[i] = t; const u = H[m]; H[m] = H[i]; H[i] = u; i = m;
      }
    }
    return top;
  }
}

export class WalkNav {
  constructor(game, { cell = CELL, safeR = SAFE_R, hugR = HUG_R, lowR = 0.5 } = {}) {
    this.game = game;
    this.cell = cell; this.safeR = safeR; this.hugR = hugR; this.lowR = lowR;
    this.floors = [];           // INTERIOR-LIFE: [{x0, x1, z0, z1, y}] rooms' floors (addFloor)
    this.cells = new Map();     // key → {ok, h, c}
    this.cache = new Map();     // 'x,z>x,z' → pts
    this.jobs = [];
    this.spareS = [];           // (GARBAGE-2412: the lists of searches done, for the next: Search)
    this.keepOut = [];          // [{x, z, r}] doorways and the like: never planned through (cost, not a wall, near their edge)
    this.pathDist = null;       // (x, z) → metres to the nearest footpath (world.js)
    this.stats = { cellsMade: 0, expanded: 0, jobs: 0 };
    this.soft = [];             // [{x, z}] the story's people where they stand now: a route keeps 2 m from them when it can
    this.softClear = false;     // (SUITE-SWEEP-612b: off Citadel, the smoothed legs too — walkers.js sets it)
    this.costOut = [];          // (SUITE-SWEEP-612b: [{x, z, r}] ground a route crosses only when there is no other way —
                                //  Zeelich's door fronts, walkers.js; still walkable, so a stop there is reached)
    this.costBox = null;        // their bounds, for a quick miss
    this.sig = '';              // what the cast looks like (a route planned for another is not reused)
    this.levels = [];           // [{x0, x1, y}] where the ground is floor bricks over open sea (Zeelich): the level people walk at
    this.shores = [];           // WC-3: [{x0, x1, z0, z1, min}] boxes of low dry land (paving under MIN_GROUND): the shore's line there is `min`
  }
  addLevel(x0, x1, y) { if (!this.levels.some((l) => l.x0 === x0 && l.x1 === x1)) { this.levels.push({ x0, x1, y }); this.cells.clear(); this.cache.clear(); } }
  levelAt(x, z) {
    if (z != null && this.floors.length) { const F = this.floorAt(x, z); if (F) return F.y; }
    for (const l of this.levels) if (x >= l.x0 && x <= l.x1) return l.y;
    return null;
  }
  // INTERIOR-LIFE: a room's floor (or a level of it), once; and the floor a point is on
  addFloor(F) {
    if (this.floors.some((f) => f.x0 === F.x0 && f.x1 === F.x1 && f.z0 === F.z0 && f.z1 === F.z1 && f.y === F.y)) return;
    this.floors.push({ x0: F.x0, x1: F.x1, z0: F.z0, z1: F.z1, y: F.y });
    this.cells.clear(); this.cache.clear();
  }
  // WC-3 (storylife.js): low paving above the sea but under the shore's line (the School's plaza at 0.3 m) is land in this
  // box; every other open-air rule is unchanged there
  addShore(B) {
    if (this.shores.some((b) => b.x0 === B.x0 && b.x1 === B.x1 && b.z0 === B.z0 && b.z1 === B.z1)) return;
    this.shores.push({ x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, min: B.min });
    this.cells.clear(); this.cache.clear();
  }
  minGround(x, z) { for (const b of this.shores) if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1) return b.min; return MIN_GROUND; }
  floorAt(x, z) { for (const f of this.floors) if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1) return f; return null; }
  get P() { return this.game.physics; }
  cellOf(x, z) { return [Math.round(x / this.cell), Math.round(z / this.cell)]; }

  // everything the planner knows about one cell
  info(ix, iz) {
    const k = K(ix, iz);
    let c = this.cells.get(k);
    if (c) return c;
    const P = this.P, x = ix * this.cell, z = iz * this.cell;
    c = { ok: false, h: 0, c: 1, x, z };
    this.stats.cellsMade++;
    const F = this.floors.length ? this.floorAt(x, z) : null;
    if (F) { this.cells.set(k, this.floorCell(c, F)); return c; }
    const th = P.terrain.heightAt(x, z);
    let yref = th + 0.3, live = th >= WATER_FLOOR - 1;   // (deep water is never a way: skip the brick tests)
    if (!live) { const L = this.levelAt(x); if (L != null) { yref = L + 0.3; live = true; } }
    if (live) {
      const gi = P.groundInfo(x, z, yref), g = gi.h;
      c.h = g;
      // (a low brick standing on land — a bench, a step-up crate, a planter's rim — is something to walk round, not over: the
      //  hero may climb it, a resident does not; a pier's planks over water, and a quay's floor, are the way)
      // (WALK-STOPS: on a deck — a house's terrace at a raised level, town.js P113 — the deck is the land: its top is the
      //  base, so it is neither a raised brick nor a low one underfoot; off it, its side is a low brick as before)
      const base = gi.brick && this.deckAt(x, z, g) ? g : th >= WATER_FLOOR - 1 ? th : yref - 0.3;
      const minG = this.shores.length ? this.minGround(x, z) : MIN_GROUND;
      let ok = g >= minG && !(base >= minG && ((gi.brick && g - base > 0.3) || this.lowBrick(x, z, base))) && !P.blockedAt(x, z, g, this.safeR) && !P.steepAt(x, z, g + 0.05, MAX_SLOPE);
      if (ok) for (const d of this.keepOut) if (Math.hypot(x - d.x, z - d.z) < d.r) { ok = false; break; }
      c.ok = ok;
      if (ok) {
        let m = 1;
        if (P.blockedAt(x, z, g, this.hugR)) m += 0.7;        // a wall's shoulder, a tree's branches
        const pd = this.pathDist ? Math.min(this.pathDist(x, z), Math.max(0, streetDist(x, z)) + 0.6) : 9;
        if (pd > 1.7) m += Math.min(1, (pd - 1.7) / 5) * 0.9; // a path is the better way when one runs alongside
        for (const d of this.keepOut) { const dd = Math.hypot(x - d.x, z - d.z) - d.r; if (dd < 1.6) m += (1.6 - dd) * 2; }
        c.c = m;
      }
    }
    this.cells.set(k, c);
    return c;
  }
  // INTERIOR-LIFE: a cell on a room's floor: that floor underfoot (within 0.12 m: not a step of a stair, not a platform),
  // no wall or tall furniture within reach, no low furniture underfoot, not in a doorway; a wall's or a counter's
  // shoulder costs more, so a route keeps to the middle of the room's ways
  floorCell(c, F) {
    const P = this.P, x = c.x, z = c.z, g = P.groundInfo(x, z, F.y + 0.3).h;
    c.h = g;
    let ok = Math.abs(g - F.y) < 0.12 && !P.blockedAt(x, z, g, this.safeR) && !this.lowBrick(x, z, g, this.lowR);
    if (ok) for (const d of this.keepOut) if (Math.hypot(x - d.x, z - d.z) < d.r) { ok = false; break; }
    c.ok = ok;
    if (ok) {
      let m = 1;
      if (P.blockedAt(x, z, g, this.hugR)) m += 0.7;
      for (const d of this.keepOut) { const dd = Math.hypot(x - d.x, z - d.z) - d.r; if (dd < 1.0) m += (1.0 - dd) * 2; }
      c.c = m;
    }
    return c;
  }
  // WALK-STOPS: a deck (a collider marked `deck`: a walked level on land, the houses' terraces) whose top is the ground g here
  deckAt(x, z, g) {
    for (const c of this.P.near(x, z)) if (c.enabled && c.deck && Math.abs(c.top - g) < 0.02 && this.P._inside(c, x, z, -0.05)) return true;
    return false;
  }
  // a low solid within reach (a bench, a crate, a planter's rim: not tall enough to push anyone aside, tall enough to climb)
  lowBrick(x, z, base, r = 0.5) {
    for (const c of this.P.near(x, z)) {
      if (!c.enabled || c.stair || c.top - base < 0.25 || c.top - base > 0.7 || c.bottom > base + 0.4) continue;
      if (this.P._inside(c, x, z, r)) return true;
    }
    return false;
  }
  // (GC-STREET: the cell's indices inline, not cellOf's two-element array: walkable and lineOK run thousands of times a frame
  //  on the street, and each array was garbage)
  walkable(x, z) { return this.info(Math.round(x / this.cell), Math.round(z / this.cell)).ok; }
  // the nearest walkable cell to a point, within `maxR` metres
  nearest(x, z, maxR = 4) {
    const cx = Math.round(x / this.cell), cz = Math.round(z / this.cell);
    const c0 = this.info(cx, cz);
    if (c0.ok) return c0;
    const R = Math.ceil(maxR / this.cell);
    let best = null, bd = 1e9;
    for (let r = 1; r <= R; r++) {
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const c = this.info(cx + dx, cz + dz);
        if (!c.ok) continue;
        const d = Math.hypot(c.x - x, c.z - z);
        if (d < bd) { bd = d; best = c; }
      }
      if (best) return best;
    }
    return null;
  }
  // a straight walk a → b over walkable cells (sampled every 0.25 m)
  lineOK(a, b) {
    const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 0.25));
    let py = null;
    for (let i = 0; i <= n; i++) {
      const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
      const c = this.info(Math.round(x / this.cell), Math.round(z / this.cell));
      if (!c.ok) return false;
      if (py != null && Math.abs(c.h - py) > MAX_STEP) return false;
      py = c.h;
    }
    return true;
  }

  // ---------------------------------------------------------------- A*
  key(a, b) { return `${Math.round(a.x * 2)},${Math.round(a.z * 2)}>${Math.round(b.x * 2)},${Math.round(b.z * 2)}`; }
  // (SUITE-SWEEP-612b: `avoid` [{x, z, r}]: someone standing where they are — Twinsen, a story person — whom the walker
  //  could not get past: their disc costs a lot to cross, so the route goes round them where there is a way, and through
  //  as before where there is none. Such a route is planned for once, never cached nor taken from the cache)
  request(from, to, { key = null, prio = 0, avoid = null } = {}) {
    const ck = (key || this.key(from, to)) + '#' + this.sig;
    const hit = avoid?.length ? null : this.cache.get(ck);
    const job = { from: { x: from.x, z: from.z }, to: { x: to.x, z: to.z }, ck, done: false, ok: false, pts: null, prio, openF: null, openK: null, best: null, prev: null, closed: null, node: null, s: null, g: null, n: 0, closestD: null, closestK: undefined, S: null, cancelled: false, avoid: avoid?.length ? avoid : null };
    if (hit) { job.done = true; job.ok = hit.ok; job.pts = hit.pts; job.cached = true; return job; }
    this.jobs.push(job);
    this.stats.jobs++;
    return job;
  }
  cancel(job) { if (job) job.cancelled = true; }
  // (GARBAGE-2412: a finished or a dropped job's lists go back for the next one)
  _giveBack(job) { const S = job.S; if (S) { job.S = null; if (this.spareS.length < 3) this.spareS.push(S); } }
  _begin(job) {
    const s = this.nearest(job.from.x, job.from.z, 5), g = this.nearest(job.to.x, job.to.z, 5);
    if (!s || !g) { job.done = true; job.ok = false; job.pts = null; return; }
    if (GARBAGE2412.on) {
      const S = job.S = this.spareS.pop() || new Search();
      S.begin(); job.s = s; job.g = g;
      const i = S.slot(K(Math.round(s.x / this.cell), Math.round(s.z / this.cell)));
      S.g[i] = 0; S.cell[i] = s; S.push(i); S.F[S.hn - 1] = this._h(s, g); S.up();
      return;
    }
    job.s = s; job.g = g; job.openF = []; job.openK = []; job.best = new Map(); job.prev = new Map(); job.closed = new Set();
    const k0 = K(Math.round(s.x / this.cell), Math.round(s.z / this.cell));
    job.best.set(k0, 0); job.node = new Map([[k0, s]]);
    this._push(job.openF, job.openK, this._h(s, g), k0);
  }
  _h(a, b) { return Math.hypot(a.x - b.x, a.z - b.z) * 1.15; }
  // (PERF-CPU: swaps through a temporary, not a destructuring array: the planner runs ~120 expansions every frame)
  // (GC-STREET: the open list is two parallel arrays — the cost to sort by (F) and the cell's key (Kk) — not an array of
  //  [cost, key] pairs, one garbage pair per neighbour pushed; the same comparisons in the same order, so the same pops)
  _push(F, Kk, f, k) {
    F.push(f); Kk.push(k);
    let i = F.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (F[p] <= F[i]) break; const t = F[p]; F[p] = F[i]; F[i] = t; const u = Kk[p]; Kk[p] = Kk[i]; Kk[i] = u; i = p; }
  }
  // the cheapest entry's key, taken off the list
  _pop(F, Kk) {
    const top = Kk[0], lastF = F.pop(), lastK = Kk.pop();
    if (F.length) {
      F[0] = lastF; Kk[0] = lastK;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < F.length && F[l] < F[m]) m = l;
        if (r < F.length && F[r] < F[m]) m = r;
        if (m === i) break;
        const t = F[m]; F[m] = F[i]; F[i] = t; const u = Kk[m]; Kk[m] = Kk[i]; Kk[i] = u; i = m;
      }
    }
    return top;
  }
  // run a job for up to `n` expansions; true when it finished
  _run(job, n) {
    if (job.done) return true;
    if (!job.openF && !job.S) this._begin(job);
    if (job.done) return true;
    if (job.S) return this._runS(job, n);
    const openF = job.openF, openK = job.openK, best = job.best, prev = job.prev, closed = job.closed, node = job.node, g = job.g;
    const gk = K(Math.round(g.x / this.cell), Math.round(g.z / this.cell));
    for (let it = 0; it < n; it++) {
      if (!openF.length) { job.done = true; job.ok = false; this._finish(job, job.closestK); return true; }
      const k = this._pop(openF, openK);
      if (closed.has(k)) continue;
      closed.add(k);
      const c = node.get(k);
      job.n++; this.stats.expanded++;
      const dg = Math.hypot(c.x - g.x, c.z - g.z);
      if (job.closestD == null || dg < job.closestD) { job.closestD = dg; job.closestK = k; }
      if (k === gk || dg < 0.3) { job.done = true; job.ok = true; this._finish(job, k); return true; }
      if (job.n > MAX_CELLS) { job.done = true; job.ok = false; this._finish(job, job.closestK); return true; }
      const cx = Math.round(c.x / this.cell), cz = Math.round(c.z / this.cell), gc = best.get(k);
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dz) continue;
        const nb = this.info(cx + dx, cz + dz);
        if (!nb.ok || Math.abs(nb.h - c.h) > MAX_STEP) continue;
        if (dx && dz && (!this.info(cx + dx, cz).ok || !this.info(cx, cz + dz).ok)) continue;   // (no cutting a corner)
        const nk = K(cx + dx, cz + dz);
        if (closed.has(nk)) continue;
        let sm = 0;
        for (let si = 0, S = this.soft; si < S.length; si++) { const s = S[si], sd = Math.hypot(nb.x - s.x, nb.z - s.z); if (sd < 2.4) sm += (2.4 - sd) * 1.5; }
        if (job.avoid) for (const a of job.avoid) if (Math.hypot(nb.x - a.x, nb.z - a.z) < a.r) sm += 24;
        const cb = this.costBox;
        if (cb && nb.x > cb[0] && nb.x < cb[1] && nb.z > cb[2] && nb.z < cb[3]) for (const a of this.costOut) if (Math.hypot(nb.x - a.x, nb.z - a.z) < a.r) sm += 24;
        const ng = gc + Math.hypot(dx, dz) * this.cell * (c.c + nb.c + sm) * 0.5;
        if (ng >= (best.get(nk) ?? 1e18)) continue;
        best.set(nk, ng); prev.set(nk, k); node.set(nk, nb);
        this._push(openF, openK, ng + this._h(nb, g), nk);
      }
    }
    return false;
  }
  // (GARBAGE-2412: _run's loop over a Search, line for line)
  _runS(job, n) {
    const S = job.S, g = job.g, gk = K(Math.round(g.x / this.cell), Math.round(g.z / this.cell));
    for (let it = 0; it < n; it++) {
      if (!S.hn) { job.done = true; job.ok = false; this._finish(job, job.closestK); return true; }
      const k = S.pop(), at = S.find(k);
      if (S.shut[at]) continue;
      S.shut[at] = 1;
      const c = S.cell[at];
      job.n++; this.stats.expanded++;
      const dg = dist(c.x - g.x, c.z - g.z);
      if (job.closestD == null || dg < job.closestD) { job.closestD = dg; job.closestK = k; }
      if (k === gk || dg < 0.3) { job.done = true; job.ok = true; this._finish(job, k); return true; }
      if (job.n > MAX_CELLS) { job.done = true; job.ok = false; this._finish(job, job.closestK); return true; }
      const cx = Math.round(c.x / this.cell), cz = Math.round(c.z / this.cell), gc = S.g[at];
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dz) continue;
        const nb = this.info(cx + dx, cz + dz);
        if (!nb.ok || Math.abs(nb.h - c.h) > MAX_STEP) continue;
        if (dx && dz && (!this.info(cx + dx, cz).ok || !this.info(cx, cz + dz).ok)) continue;   // (no cutting a corner)
        const nk = K(cx + dx, cz + dz), was = S.find(nk);
        if (was >= 0 && S.shut[was]) continue;
        let sm = 0;
        for (let si = 0, L = this.soft; si < L.length; si++) { const s = L[si], sd = dist(nb.x - s.x, nb.z - s.z); if (sd < 2.4) sm += (2.4 - sd) * 1.5; }
        if (job.avoid) for (let ai = 0, A = job.avoid; ai < A.length; ai++) { const a = A[ai]; if (dist(nb.x - a.x, nb.z - a.z) < a.r) sm += 24; }
        const cb = this.costBox;
        if (cb && nb.x > cb[0] && nb.x < cb[1] && nb.z > cb[2] && nb.z < cb[3]) for (let ai = 0, A = this.costOut; ai < A.length; ai++) { const a = A[ai]; if (dist(nb.x - a.x, nb.z - a.z) < a.r) sm += 24; }
        const ng = gc + dist(dx, dz) * this.cell * (c.c + nb.c + sm) * 0.5;
        if (ng >= (was >= 0 ? S.g[was] : 1e18)) continue;
        const i = was >= 0 ? was : S.slot(nk);
        S.g[i] = ng; S.prev[i] = k; S.cell[i] = nb;
        S.push(i); S.F[S.hn - 1] = ng + dist(nb.x - g.x, nb.z - g.z) * 1.15; S.up();   // (_h)
      }
    }
    return false;
  }
  _finish(job, endK) {
    const prev = job.prev, node = job.node, raw = [], S = job.S;
    if (S) { for (let i = endK == null ? -1 : S.find(endK); i >= 0; i = S.prev[i] === NOKEY ? -1 : S.find(S.prev[i])) raw.push(S.cell[i]); this._giveBack(job); }
    // (GC-STREET: the route's cells themselves, not copies of their x, z, h: cells are never changed once made)
    else for (let k = endK; k != null; k = prev.get(k)) raw.push(node.get(k));
    raw.reverse();
    // the exact start and end the caller asked for are walkable by contract (a stop's slot), keep them as the ends
    const pts = [];
    // (SUITE-SWEEP-612b: the story's people the raw route kept its room from — `soft`, 2 m — are kept from by the straight
    //  legs too: the smoothing joined cells across them, and Rezz's way to the gate ran 0.1 m from a Mosquibee standing on
    //  Zeelich's street)
    const av = this.clearDiscs(job, raw);
    if (raw.length) {
      let i = 0; pts.push({ x: raw[0].x, z: raw[0].z });
      while (i < raw.length - 1) {
        let j = Math.min(raw.length - 1, i + 60);
        while (j > i + 1 && !(this.lineOK(raw[i], raw[j]) && this.clearOfAvoid(av, raw, i, j))) j--;
        pts.push({ x: raw[j].x, z: raw[j].z }); i = j;
      }
    }
    job.pts = pts;
    job.openF = job.openK = job.best = job.prev = job.closed = job.node = null;
    if (job.ok && !job.avoid) this.cache.set(job.ck, { ok: true, pts });
  }
  // the discs a smoothed leg keeps clear of: the job's own `avoid`, (SOFTCAST612B) the soft people near the route, and
  // (ZDOORS612B) the costOut discs near it
  setCostOut(list) {
    this.costOut = list;
    let b = null;
    for (const a of list) { if (!b) b = [1e9, -1e9, 1e9, -1e9]; b[0] = Math.min(b[0], a.x - a.r); b[1] = Math.max(b[1], a.x + a.r); b[2] = Math.min(b[2], a.z - a.r); b[3] = Math.max(b[3], a.z + a.r); }
    this.costBox = b; this.cache.clear();
  }
  clearDiscs(job, raw) {
    const out = job.avoid ? [...job.avoid] : [];
    if (SOFTCAST612B && this.softClear && this.soft.length && raw.length) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (const c of raw) { if (c.x < x0) x0 = c.x; if (c.x > x1) x1 = c.x; if (c.z < z0) z0 = c.z; if (c.z > z1) z1 = c.z; }
      for (const q of this.soft) if (q.x > x0 - 2 && q.x < x1 + 2 && q.z > z0 - 2 && q.z < z1 + 2) out.push({ x: q.x, z: q.z, r: 2.0 });
    }
    // (and the door fronts the route kept out of: the straight legs keep out of them as far as its cells did)
    const cb = this.costBox;
    if (cb && raw.length) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (const c of raw) { if (c.x < x0) x0 = c.x; if (c.x > x1) x1 = c.x; if (c.z < z0) z0 = c.z; if (c.z > z1) z1 = c.z; }
      if (x1 > cb[0] && x0 < cb[1] && z1 > cb[2] && z0 < cb[3]) for (const a of this.costOut) if (a.x > x0 - 1 && a.x < x1 + 1 && a.z > z0 - 1 && a.z < z1 + 1) out.push(a);
    }
    return out.length ? out : null;
  }
  // (SUITE-SWEEP-612b: a smoothed leg raw[i] → raw[j] comes no nearer an `avoid` disc's middle than the route's own cells
  //  between them do: the straight line would cut back through whoever the route went round)
  clearOfAvoid(avoid, raw, i, j) {
    if (!avoid) return true;
    const a = raw[i], b = raw[j], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1e-9;
    for (const o of avoid) {
      let m = o.r;
      for (let k = i; k <= j; k++) m = Math.min(m, Math.hypot(raw[k].x - o.x, raw[k].z - o.z));
      const t = Math.max(0, Math.min(1, ((o.x - a.x) * dx + (o.z - a.z) * dz) / L2));
      if (Math.hypot(a.x + dx * t - o.x, a.z + dz * t - o.z) < m - 0.05) return false;
    }
    return true;
  }
  // the queued jobs get `budget` expansions a frame between them (the oldest first)
  step(budget = 160) {
    const J = this.jobs;
    if (!J.length) return;
    // (GC-STREET: the finished and cancelled jobs dropped in place, in order, not by two new filtered arrays a frame)
    let w = 0;
    for (let i = 0; i < J.length; i++) { const j = J[i]; if (!j.cancelled && !j.done) J[w++] = j; else if (j.S) this._giveBack(j); }
    J.length = w;
    let left = budget;
    for (let i = 0; i < J.length; i++) { if (left <= 0) break; const j = J[i], before = j.n; this._run(j, left); left -= Math.max(1, j.n - before); }
    w = 0;
    for (let i = 0; i < J.length; i++) { const j = J[i]; if (!j.done) J[w++] = j; }
    J.length = w;
  }
  planSync(from, to, { key = null } = {}) {
    const j = this.request(from, to, { key });
    if (!j.done) { this.jobs = this.jobs.filter((x) => x !== j); while (!j.done) this._run(j, 2000); }
    return j;
  }
  // a path's total length
  static length(pts) { let d = 0; for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); return d; }
}
