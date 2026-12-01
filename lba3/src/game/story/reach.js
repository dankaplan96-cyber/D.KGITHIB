// NO-AIR (the user, 10.11.2026: "no actions in the air"): Twinsen's hand on a real thing. Each one-shot clip of the rig
// puts his right hand at a known place from where he stands and faces — measured on the hero's rig, 11.11.2026
// (forward m, to his right m, up m, the time into the clip the hand is there):
//   pickup 0.59 · 0.44 · 0.49 · 0.5 s      setDown 0.61 · 0.42 · 1.05 · 0.6 s     tinker 0.55 · 0.38 · 1.17–1.26 (working)
//   touchWater 0.59 · 0.43 · 1.36 · 0.6 s  reach 0.60 · 0.42 · 1.48 · 0.5 s (held)
// So a thing he handles is built at one of those heights, the clip is the one for its height, and he is stood where the
// hand meets it: standFor(). A touch point is { x, z, a, clip } (world metres; a: the way he faces it).
const HAND = {
  pickup: { f: 0.59, r: 0.44, t: 0.5, dur: 1.0 },
  setDown: { f: 0.61, r: 0.42, t: 0.6, dur: 1.2 },
  tinker: { f: 0.55, r: 0.38, t: 0.5, dur: 1.3 },
  touchWater: { f: 0.59, r: 0.43, t: 0.65, dur: 1.3 },
  reach: { f: 0.6, r: 0.42, t: 0.5, dur: 1.2 },
};
// where he stands, facing `a`, for the clip's hand to be at (x, z)
export function standFor(clip, x, z, a) {
  const H = HAND[clip] || HAND.reach;
  return { x: x - Math.sin(a) * H.f + Math.cos(a) * H.r, z: z - Math.cos(a) * H.f - Math.sin(a) * H.r };
}
// CRIT-263: a stance his body cannot take — inside a brick that stops him (the core's branch cock: its stance 0.15 m into
// the housing's box) — is moved to where the walk's own push-out puts him (physics.move, as actors.js boxedIn probes
// it), when that is near (≤ 0.5 m) and clear. Before, the walk pressed into the brick until it gave up (0.9 s: actors.js
// steerStep's stuck rule) and the hand then worked from where he had been pushed to anyway: the same spot, a second
// late (the hand met the cock 1.4 s after E, not 0.5 s). A clear stance (nearly all of them) is kept as it is
const _st = { pos: { x: 0, y: 0, z: 0 }, radius: 0.4, onGround: true, vy: 0 };
export function clearStance(h, s) {
  const P = h.game?.physics;
  if (!P?.overlapAt || !P.move) return s;
  const r = h.radius ?? 0.4, y = P.groundAt(s.x, s.z, h.pos.y + 0.5);
  if (!(P.overlapAt(s.x, s.z, y, r) > 0.01)) return s;
  _st.pos.x = s.x; _st.pos.y = y; _st.pos.z = s.z; _st.radius = r; _st.onGround = true;
  for (let i = 0; i < 3; i++) P.move(_st, 0, 0);
  const x = _st.pos.x, z = _st.pos.z;
  if (Math.hypot(x - s.x, z - s.z) > 0.5 || P.overlapAt(x, z, P.groundAt(x, z, y + 0.5), r) > 0.01) return s;
  return { x, z };
}
// a touch point with the spot he stands on worked out (`front`, as the tests and the walk use it)
export const touch = (x, z, a, clip, extra = {}) => ({ x, z, a, clip, front: standFor(clip, x, z, a), ...extra });
// he steps to the spot (story/life.js leaves a marked walk alone), turns to face the thing, and the clip plays; fn runs
// as the hand meets it. dur: the clip's length when the work takes longer (the hand is there from its contact time on)
// cancel (FIX-195 / P197): runs, at most once and never after fn, when the player takes over the steps (a held move, a hit)
// or another action replaces the clip before the hand meets the thing: a guard the caller set ("busy") goes with it.
// Without it the guard stayed set and the thing's prompt never came back until a reload (the Hamalayi lift's winch).
export function handTo(h, p, fn, dur = null, cancel = null) {
  const H = HAND[p.clip] || HAND.reach, d = dur ?? H.dur;
  let over = false;
  const run = () => { if (over) return; over = true; fn(); };
  const drop = () => { if (over) return; over = true; cancel?.(); };
  run.cancel = drop;
  const go = () => { h.angle = p.a; h.act(p.clip, d, run, Math.max(0, d - H.t)); };
  h.walkTo([clearStance(h, p.front || standFor(p.clip, p.x, p.z, p.a))], { a: p.a, speed: 1.6, then: go, fail: go, cancel: drop });
  if (h.steer) h.steer.indoor = true;
}
