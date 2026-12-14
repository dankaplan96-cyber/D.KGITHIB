// POPIN-240 (the main tester, 30.11: "NPCs sometimes appear out of nowhere very close, while others are visible at a
// much greater drawing distance"). Measured with tests/popin240.mjs (the frame's own actor cull run after every step:
// who is drawn, the first frame each one is drawn again, how far, why it was not, whether behind cover).
//
// The causes: the game decided "can the player see this?" in four different ways, three of them "beyond 70 m from
// Twinsen (or the camera) is out of sight" while the far cull draws people to the fog's end (Citadel: 182 m, the isles
// 260-320 m), and some places did not ask at all:
//   - a person the chapter makes present (Story.refreshCast: not there → there) was shown where the chapter put them,
//     in plain view, a few metres from the camera (walkOn walks only someone already there, or with a `from`);
//   - a resident given back to the streets (citizens.js after the evacuation, a queue let go, interiors.js) was put at
//     its stop at once (Resident.reset), in view or not;
//   - a resident coming out of its house appeared on the doorstep (insideTick), in view;
//   - a story person's cast round, Twinsen 40 m off, snapped them back on their mark (roomlife.js release) in view;
//   - the residents' rescue and the town's state changes (walkers.js unseen), story.seen (walkOn, stepMoves) and
//     chapter 1's walkers (chapter1.js unseen) took anything beyond 70 m as unseen: put there in plain view at 70-180 m.
//
// One rule (inSight below), used by all of them: a point is in sight when it is within the far cull's reach and short
// of the fog's edge of sight (three quarters of the way from the fog's start to its end: a person there is mostly fog),
// inside the camera's view, and not behind cover (the lines from the camera to the head and to the chest are both
// blocked by the colliders or the ground: physics.lineOfSight). People appear only where it is false — out of the
// view, behind a wall or a door, at the fog's edge. One exception remains: the story's own walks (story.seen: walkOn,
// stepMoves; chapter 1's walkers), whose waits must end, keep their 70 m as well (the cap below) — a chapter's people
// are never held up by a far glimpse (tests/chapter8.mjs), so someone already there may still be put down in view
// between 70 m and the fog's edge (Citadel ~148 m); for them the rule only adds the cover. Where an appearance in sight cannot be put off (the chapter needs
// the person there now, a resident's every stop is in sight, a door), it fades in over FADE_T s: the body's material
// (characters.js LbaMaterial) has a dissolve level, a uniform of its own (the same program, the same draws; 1 draws
// it as before), and its small parts — eyes, mouth, kit, what it carries — come at half way.
//
// `?popin240=old`: everything as before (POPIN.on false): the 70 m rules, no fade.
import * as THREE from 'three';

const Q = typeof location !== 'undefined' ? location.search : '';
// (fades, deferred: counts for the tests; calls, ms: inSight's own, `measure` on: tests/popin240.mjs)
// ROOMSIGHT-1412 (the owner, 14.12: "I talked with Arthur in the house and he teleported outside"; and chapter 2's
// well: "the people talking to Twinsen vanish"): in a room the camera looks in through the wall it cuts away, so the line
// from the lens to anyone inside crossed that wall's collider and they read as "behind cover", out of sight: a story
// walk (Story.walkOn / stepMoves) then put them on their new place at once, in plain view. In a room (not an outdoor
// one) the cover test is not asked: in the view is in sight. `?roomsight=old`: as before.
export const ROOMSIGHT = !/[?&]roomsight=old\b/.test(Q);
export const POPIN = { on: !/[?&]popin240=old\b/.test(Q), FADE_T: 0.3, EDGE: 0.75, fades: 0, deferred: 0, measure: false, calls: 0, sights: 0, ms: 0 };
if (typeof window !== 'undefined') window.__popin240 = POPIN;

const _fr = new THREE.Frustum(), _m = new THREE.Matrix4(), _s = new THREE.Sphere(), _fw = new THREE.Vector3();
// can the play camera see a person standing at (x, y, z) (y: the feet; a person's head ~1.6 m over them)?
// (cap: a nearer limit in m from the camera, for the story's own walks — story.seen, chapter 1's walkers — whose waits
//  must end: there "out of sight" keeps their old 70 m as well, so the cover test only ever lets them go sooner; a
//  chapter's people are never held up by a far glimpse — tests/chapter8.mjs, the children sent to the depot)
export function inSight(g, x, y, z, r = 1.6, cap = Infinity) {
  if (!POPIN.measure) return sight(g, x, y, z, r, cap);
  const t0 = performance.now(), v = sight(g, x, y, z, r, cap);
  POPIN.ms += performance.now() - t0; POPIN.calls++;
  return v;
}
function sight(g, x, y, z, r, cap) {
  const cam = g?.camera; if (!cam) return false;
  if (y == null || !Number.isFinite(y)) y = g.physics?.groundAt(x, z) ?? 0;
  const c = cam.position, dx = x - c.x, dy = y + 0.9 - c.y, dz = z - c.z, d = Math.hypot(dx, dy, dz);
  const fog = g.scene?.fog;
  if (d > cap) return false;
  if (d >= Math.max(fog?.far ?? 0, 250) + 10) return false;   // (beyond what the far cull draws: drawcull.js FarCull)
  // (the edge of sight: past three quarters of the fog, a person is mostly the fog's colour; in view depth, as the fog)
  if (fog && fog.far < 800) {
    _fw.set(0, 0, -1).transformDirection(cam.matrixWorld);
    if (dx * _fw.x + dy * _fw.y + dz * _fw.z > fog.near + POPIN.EDGE * (fog.far - fog.near)) return false;
  }
  cam.updateMatrixWorld();
  _m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_m);
  _s.center.set(x, y + 0.9, z); _s.radius = r;
  if (!_fr.intersectsSphere(_s)) return false;
  // (behind cover: both the head and the chest hidden from the lens)
  const P = g.physics;
  if (POPIN.measure) POPIN.sights++;
  if (ROOMSIGHT && g.room && !g.room.outdoor) return true;   // (ROOMSIGHT-1412: the cut-away wall is no cover)
  if (P && !P.lineOfSight(c.x, c.y, c.z, x, y + 1.5, z) && !P.lineOfSight(c.x, c.y, c.z, x, y + 0.9, z)) return false;
  return true;
}
// is the game's play on screen (not a scene change's black, a cut-scene, a reveal, the title)?
export const live = (g) => (g.state === 'play' || g.state === 'dialog') && !g.trans && !g.cutscene && !g.reveal?.on && !g.preparing;

// ---------------------------------------------------------------- the fade-in
const FADES = new Map();
let ticker = null;
// a person shown in sight: its body dissolves in over FADE_T s (POPIN on only; never the hero)
export function fadeIn(n) {
  if (!POPIN.on || !n?.rig?.root || n.isHero) return false;
  const g = n.game, m = n.rig.mesh?.material, U = m?.fade240;
  if (!U) return false;   // (a sculpted body without the material's level: shown as before)
  const was = FADES.get(n);
  if (was) { was.t0 = g.time; U.value = 0; return true; }
  const parts = [];
  n.rig.root.traverse((o) => { if ((o.isMesh || o.isSprite) && o.visible && o.material !== m) { parts.push(o); o.visible = false; } });
  U.value = 0;
  FADES.set(n, { t0: g.time, U, parts });
  POPIN.fades++;
  if (!ticker && g.world?.updaters) { ticker = () => tick(g); g.world.updaters.push(ticker); }
  return true;
}
function done(n, F) {
  F.U.value = 1;
  for (const o of F.parts) if (!o.visible) o.visible = true;
  F.parts.length = 0;
  FADES.delete(n);
}
function tick(g) {
  if (!FADES.size) return;
  for (const [n, F] of FADES) {
    const k = (g.time - F.t0) / POPIN.FADE_T;
    if (!n.present || !POPIN.on || k >= 1 || k < 0) { done(n, F); continue; }
    F.U.value = Math.max(0, k);
    if (k >= 0.5 && F.parts.length) { for (const o of F.parts) if (!o.visible) o.visible = true; F.parts.length = 0; }
  }
}
// the level a person is drawn at now (1: in full; the tests)
export const fadeOf = (n) => { const F = FADES.get(n); return F ? F.U.value : 1; };
// a person the game is about to show at its place: fade it in if that is in sight (POPIN on, play on screen)
export function showing(n) {
  if (!POPIN.on || !n?.present || !live(n.game)) return false;
  return inSight(n.game, n.pos.x, n.pos.y, n.pos.z, 1.2) ? fadeIn(n) : false;
}
