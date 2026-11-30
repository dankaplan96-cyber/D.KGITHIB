// MENU-BTN / P242 (the user, 30.11: a new player got wedged in a crystal room and had to clip out; "make sure nobody
// gets stuck in places like this in the whole game!!"): the pause menu's "I'm Stuck". It closes the menu and puts
// Twinsen on standable ground he can walk away from, near where he is, or back where he came in. Never somewhere new:
// no gate, door or locked place is ever skipped, and no save is written.
//
// The rule, in order (each target must be FREE, below):
//   0. overlapping something solid (a wedge between two colliders): main.js unwedge() first (within 3 m, the same
//      floor, through nothing but what he already stands in), as a loaded save does (DEPOT-CORNER)
//   1. 'here'  where he stands is free (the probe walks him away): the nearest open footing 1–6 m off on that same
//              walkable ground, a straight clear hop (he was snagged, not shut in)
//   2. 'hop'   shut in (a pocket he jumped or fell into): the nearest footing within 6 m outside the pocket that a hop
//              reaches the way SLIDE-RESCUE's does (actors.js findFooting: up to 1.2 m higher or 3 m lower, nothing solid
//              and no rising ground across the line; indoors on the room's floor); its 2.6 m bank scramble only while
//              he is sliding, as there (from flat ground it could lift him onto a ledge over a gate)
//   3. 'safe'  the area's last safe spot (main.js lastSafe: the last level spot outdoors, the room's entry indoors), if
//              free and not in the pocket. (After a reload it is the loaded spot, the stuck one: hence 4)
//   4. 'spawn' the room's or region's own spawn (R.spawn), on the island the game's start (POI.start): where an area is
//              entered, never behind its gates, and nothing from the session's history
// A second press within 90 s near where the last one put him goes one step further down the list (the probe misjudged).
//
// FREE: a bounded walk probe from the spot with the real physics (physics.move with his radius, 0.5 m steps in eight
// directions, step-ups, slopes, drops up to 3 m; never into the sea, never onto a face too steep to stand on; indoors
// inside the room's shell) reaches ground 6 m away, or (in a room) the room's spawn. Cost: one press, a few
// thousand probe moves (at most MAX_NODES per probe, MAX_PROBES probes): well under a frame's worth of milliseconds on
// open ground, a few tens in a tight pocket; nothing per frame.
//
// CONTRACT
//   stuckBlocked(game, from)  '' when the button is offered (from: the state the pause menu was opened from), else why
//   unstick(game)             moves him; returns { how: 'wedge'|'here'|'hop'|'safe'|'spawn', x, z, from: {x, z} }
//   UNSTICK                   { last } for tests: the last rescue's record (how, probes, ms)
import { WATER_FLOOR } from '../engine/physics.js';
import { POI } from './world.js';

const STEP = 0.5;          // m between the probe's points
const FREE_OUT = 6;        // m from the start the probe must reach (or the room's spawn) for the spot to be free
const MAX_NODES = 1600;    // points one probe may visit
const MAX_PROBES = 14;     // hop targets probed before going on to the safe spot
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const TIERS = ['here', 'hop', 'safe', 'spawn'];
export const UNSTICK = { last: null };

// why "I'm Stuck" is not offered now ('' when it is): only over play (not a talk, a story scene, a ride, a flight —
// the Dino-Fly's flight is a story scene, game.cine —, a door's fade), not while he is down, not in a boss's arena
export function stuckBlocked(g, from = g.pausedFrom) {
  const h = g.hero;
  if (!h || !g.physics) return 'none';
  if (g.cine || g.cutscene || (from && from !== 'play')) return 'scene';
  if (h.dead || h.hp <= 0) return 'dead';
  if (g.trans) return 'wait';
  if (g.benching || g.room?.id === 'arena') return 'arena';
  if (typeof document !== 'undefined' && document.querySelector('#bossbar') && !document.querySelector('#bossbar').classList.contains('hidden')) return 'boss';
  return '';
}

const inShell = (R, x, z) => !R?.bounds?.length || R.bounds.some((b) => x > b.x0 + 0.3 && x < b.x1 - 0.3 && z > b.z0 + 0.3 && z < b.z1 - 0.3);

// one 0.5 m step of the probe from point a toward (bx, bz), as he would walk it: the landing point, or null
function stepTo(g, a, bx, bz, r) {
  const P = g.physics, pr = { pos: { x: a.x, y: a.y, z: a.z }, radius: r, onGround: true }, p = pr.pos;
  const n = 5, dx = (bx - a.x) / n, dz = (bz - a.z) / n;
  for (let i = 0; i < n; i++) {
    P.move(pr, dx, dz);
    const gi = P.groundInfo(p.x, p.z, p.y);
    if (gi.h < p.y - 3 || (gi.h < WATER_FLOOR && !gi.brick)) return null;
    p.y = gi.h;
  }
  if (Math.hypot(p.x - bx, p.z - bz) > 0.12) return null;
  if (P.steepAt(p.x, p.z, p.y)) return null;
  const R = g.room;
  if (R && !R.outdoor && !inShell(R, p.x, p.z)) return null;
  return { x: p.x, y: p.y, z: p.z };
}

const keyOf = (o, x, y, z) => `${Math.round((x - o.x) / STEP)},${Math.round((z - o.z) / STEP)},${Math.round(y / 0.5)}`;

// the walk probe from spot s: { free, nodes (in the order reached), seen (their keys) }
function probe(g, s, goal, r) {
  const seen = new Set([keyOf(s, s.x, s.y, s.z)]), nodes = [s];
  for (let i = 0; i < nodes.length && nodes.length < MAX_NODES; i++) {
    const a = nodes[i];
    if (Math.hypot(a.x - s.x, a.z - s.z) >= FREE_OUT || (goal && Math.hypot(a.x - goal.x, a.z - goal.z) < 1.2 && Math.abs(a.y - goal.y) < 1)) return { free: true, nodes, seen };
    for (const [ux, uz] of DIRS) {
      const bx = a.x + ux * STEP, bz = a.z + uz * STEP;
      const k0 = keyOf(s, bx, a.y, bz);
      if (seen.has(k0)) continue;
      const b = stepTo(g, a, bx, bz, r);
      if (!b) continue;
      const k = keyOf(s, b.x, b.y, b.z);
      if (seen.has(k)) continue;
      seen.add(k); nodes.push(b);
    }
  }
  return { free: false, nodes, seen };
}

// somewhere he can stand: actors.js footingAt (no steep, nothing solid, level all round) and clear of every collider
function standable(g, h, x, z, y) {
  const P = g.physics, R = g.room;
  if (R && !R.outdoor && (!inShell(R, x, z) || !g.onRoomFloor(R, { x, z }))) return false;
  return h.footingAt(x, z, y) && P.overlapAt(x, z, y, h.radius + 0.05) === 0;
}

// a hop's straight way from p to (x, z) landing at g: no rock, post or wall across it, no ground rising over it
function clearHop(g, p, x, z, gy, r) {
  const P = g.physics, T = P.terrain, top = Math.max(p.y, gy), m = Math.ceil(Math.hypot(x - p.x, z - p.z) / 0.25);
  for (let k = 1; k < m; k++) {
    const t = k / m, sx = p.x + (x - p.x) * t, sz = p.z + (z - p.z) * t;
    if (T.heightAt(sx, sz) > top + 0.4 || P.blockedAt(sx, sz, top, r * 0.7)) return false;
  }
  return true;
}

// the room's (or the island's) way in, at ground height
function spawnOf(g) {
  const R = g.room, s = R ? R.spawn : POI.start;
  if (!s || !Number.isFinite(s.x) || !Number.isFinite(s.z)) return null;
  return { x: s.x, z: s.z, y: g.physics.groundAt(s.x, s.z), a: s.a };
}

export function unstick(g) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const h = g.hero, P = g.physics, p = h.pos, r = h.radius || 0.45;
  const from = { x: p.x, z: p.z };
  const goalSp = spawnOf(g), goal = g.room && !g.room.outdoor ? goalSp : null;
  let probes = 0;
  // a second press soon after, near where the last one put him: one step further down the list
  const L = UNSTICK.last, now = g.time || 0;
  let min = 0;
  if (L && L.room === (g.room?.id ?? null) && now - L.t < 90 && Math.hypot(p.x - L.x, p.z - L.z) < 2.5) min = Math.min(TIERS.length - 1, TIERS.indexOf(L.how === 'wedge' ? 'here' : L.how) + 1);
  // whatever he was in the middle of ends (a slide, a hop, an action, a scripted walk, the hop-pack's flight)
  h.rescue = null; h.slideAnchor = null; h.slideSide = 0; h.steer = null;
  if (h.actT > 0) { h.actT = 0; h.actCb = null; h.actNext = null; }
  const sliding = !!h.sliding;
  g.gadgets?.jet?.reset?.();
  // 0. wedged in something solid
  let how = null;
  if (P.overlapAt(p.x, p.z, p.y, r) >= 0.03 && g.unwedge()) how = 'wedge';
  h.vy = 0; h.onGround = true; p.y = P.groundAt(p.x, p.z, p.y + 0.3);
  const here = probe(g, { x: p.x, y: p.y, z: p.z }, goal, r); probes++;
  let dest = null;
  // 1. free where he stands: the nearest open footing on that same ground (the probe's own points, nearest first)
  if (here.free && how) dest = { how, x: p.x, y: p.y, z: p.z };   // (out of the wedge onto free ground: done)
  else if (here.free && min <= 0) {
    let best = null, bd = Infinity;
    for (const n of here.nodes) {
      const d = Math.hypot(n.x - p.x, n.z - p.z);
      if (d < 1 || d > 6 || d >= bd || !standable(g, h, n.x, n.z, n.y)) continue;
      best = n; bd = d;
    }
    if (best) dest = { how: 'here', ...best };
  }
  // 2. shut in: a hop out of the pocket to free ground (findFooting's rule)
  const cache = [];   // (probes already made: a target inside one of them shares its answer)
  const freeAt = (s) => {
    for (const c of cache) if (c.seen.has(keyOf(c.s, s.x, s.y, s.z))) return c.free;
    if (probes >= MAX_PROBES + 1) return false;
    const pr = probe(g, s, goal, r); probes++;
    cache.push({ s, seen: pr.seen, free: pr.free });
    return pr.free;
  };
  if (!dest && min <= 1) {
    for (const [up, maxR] of sliding ? [[1.2, 6], [2.6, 4]] : [[1.2, 6]]) {
      for (let R = 0.5; R <= maxR + 0.01 && !dest; R += 0.5) {
        const n = Math.max(12, Math.round(R * 8)), ring = [];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2, x = p.x + Math.sin(a) * R, z = p.z + Math.cos(a) * R;
          const gi = P.groundInfo(x, z, p.y + up), gy = gi.h;
          if ((gy < WATER_FLOOR && !gi.brick) || gy > p.y + up || gy < p.y - 3) continue;
          if (here.seen.has(keyOf(here.nodes[0], x, gy, z))) continue;   // (the pocket itself)
          if (!clearHop(g, p, x, z, gy, r) || !standable(g, h, x, z, gy)) continue;
          ring.push({ x, y: gy, z, s: Math.abs(gy - p.y) * 0.3 + (gy > p.y ? 0.2 : 0) });
        }
        ring.sort((A, B) => A.s - B.s);
        for (const c of ring) if (freeAt(c)) { dest = { how: 'hop', x: c.x, y: c.y, z: c.z }; break; }
      }
      if (dest) break;
    }
  }
  // 3. the last safe spot
  if (!dest && min <= 2 && g.lastSafe && Number.isFinite(g.lastSafe.x)) {
    const s = g.lastSafe, sy = P.groundAt(s.x, s.z);
    const S = { x: s.x, y: sy, z: s.z };
    if (Math.hypot(S.x - p.x, S.z - p.z) > 1.5 && !here.seen.has(keyOf(here.nodes[0], S.x, S.y, S.z)) && freeAt(S)) dest = { how: 'safe', ...S };
  }
  // 4. the way in
  if (!dest && goalSp) dest = { how: 'spawn', ...goalSp };
  if (!dest) dest = { how: 'here', x: p.x, y: p.y, z: p.z };   // (nothing at all: he stays, the motion reset)
  // the move: a short hop where SLIDE-RESCUE would hop, else put there
  const d = Math.hypot(dest.x - p.x, dest.z - p.z);
  h.resetMotion();
  if ((dest.how === 'here' || dest.how === 'hop') && d > 0.05 && d <= 6.01 && dest.y <= p.y + 1.25 && clearHop(g, p, dest.x, dest.z, dest.y, r)) {
    h.hopTo({ x: dest.x, z: dest.z, g: dest.y });
  } else if (d > 0.05) {
    p.set(dest.x, dest.y, dest.z);
    if (dest.a != null) h.angle = dest.a;
    h.vy = 0; h.onGround = true; h.sliding = false; h.hopFall = false;
    g.unwedge();
    if (!g.room || g.room.outdoor) g.lastSafe = { x: p.x, z: p.z };
    g.camRig?.snap?.();
  }
  const rec = { how: dest.how, x: dest.x, z: dest.z, from, room: g.room?.id ?? null, t: now, probes, ms: (typeof performance !== 'undefined' ? performance.now() : 0) - t0, min };
  UNSTICK.last = rec;
  return rec;
}
