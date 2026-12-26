// WORLD-LIFE (WORKLIST #37): residents who walk. A Resident is an NPC (the same models, talk prompt and voices) that is
// not placed by the story: it follows a daily round of stops (src/game/walkrounds.js), walking between them over the
// game's own walkable ground (src/game/walknav.js), and does what a person does at each: sits on a bench, stands at the
// well, browses the stall, tends a flower bed, carries a basket home, chats with a neighbour, goes in at its own door.
//
//   - Avoidance: a resident steps round the hero, round the story's people and round each other (the right-hand rule, so
//     two who meet head on pass), slows or waits when someone stands in the way, and never pushes anyone: actors have no
//     bodies in the physics, so "never pushing the hero" is that a resident keeps out of his way, not the reverse.
//   - Stuck: a resident that stops making progress plans again from where it stands; stuck again, it is put on its way
//     (or at its stop) where the camera cannot see it; in view it waits and tries again, and gives the stop up in the end.
//   - Talk: spoken to, a resident stops, turns and talks (its mouth moves with its voice, voice.js driveMouth), then
//     goes on. The story's own people (anyone a chapter places) are not Residents and stay exactly where they are put.
//   - Cost: only residents near the hero (or in view) are simulated every frame; the rest are stepped twice a second along
//     their route with no physics and no animation (a stand-in for "where they would be"), and a resident out of sight
//     is not drawn at all (the camera culls it, FarCull hides it far off).
//   - The town's state (G1 world-life): a stop may belong to one of two states of the town, `stage: 0` (the well is dry:
//     chapter 1, and chapter 2 until the valves are open) or `stage: 1` (the water is back, hot, the project's heat
//     posts lit). A resident skips the other state's stops, and when the state changes the ones standing at the wrong
//     stops move on within a few seconds. Nothing is saved: the state is read from the story's own flags each frame.
// A resident's state is not saved: after a load every resident starts its round again at its first stop.
//   - Indoors (INTERIOR-LIFE, src/game/roomlife.js): the people of Citadel's interiors are Residents too, with a manager of
//     their own (game.roomWalkers: `new Walkers(game, { indoor: true })`; a definition with `indoor: true` joins it). Its
//     planner walks the rooms' floors (walknav.js addFloor) on a finer grid; a resident of the room the hero is in is
//     simulated every frame, every other one is stepped in the abstract state (no physics, no animation), as a street
//     resident far off is. The two spaceports' people (`outdoor`) are in it too, tiered as the street's are (near the hero
//     and in view: in full). The street's manager and its residents are unchanged by it.
import * as THREE from 'three';
import { NPC, contactRadius } from './actors.js';
import { LOOKS } from './characters.js';
import { WalkNav } from './walknav.js';
import { mat } from '../engine/rig.js';
import { dampAngle, rng, clamp } from '../engine/math.js';
import { spoken } from './i18n.js';
import { workSpot, workStep, knockStep, storySig, standsAt, STEP_ACTS } from './workhands.js';
import { head613Stop } from './head613.js';   // (HEAD-613: `?head613=old`)
import { POPIN, inSight, live, showing } from './popin240.js';   // (POPIN-240: one rule for "can he see it"; the fade-in)
import { W298 } from './walk298.js';
import { HP1 } from './hamapolish1.js';   // (HAMA-POLISH-1: a walker keeps its heading while it plans; `?hamapolish1=old`)
import { DBRK } from './desertbreak.js';   // (DESERT-BREAK: the last step up to a stop's work keeps the feet on the ground: stepTick)
import { S1412 } from './small1412.js';   // (SMALL-1412: on the slot itself, the feet on the ground: stepTick)
// POP-613 (the user, 7.12: "after a few seconds from the start of the chapter many NPCs teleported", "when Twinsen came up
// from the well"): in the abstract state (out of view or far off: tier 2) a resident's position walked on twice a second
// but its body was left where it was last drawn (no sync); minutes in the well's cave, and as he came up — the chapter's
// card over, the walkers awake — every resident's body caught up with its position in one frame: 14 of them 2.5-54 m in
// view (tests/pop613.mjs). Now the body follows each abstract step, on the ground under it (wake()). `?pop613=old`: as before.
const POP613 = typeof location === 'undefined' || !/[?&]pop613=old\b/.test(location.search);
const WALK613 = typeof location === 'undefined' || !/[?&]walk613=old\b/.test(location.search);   // (WALK-298: a calm reaction to the others round it; ?walk298=old as before)
import { ROUNDHERO612B, PASSSIDE612B, SOFTCAST612B, ZDOORS612B } from './sweep612.js';   // (SUITE-SWEEP-612b: round Twinsen when he blocks the way; the side away from him)
const DIRECT_ACTS = new Set(['tinker', 'kneelWork', 'kneelLook', 'reach', 'reachHigh', 'tapTurn', 'touchWater', 'setDown', 'potting', 'wipe']);

const DAY = 360;                       // seconds in a resident's "day": stops may keep to part of it (when: [from, to] of 0..1)
const FULL_R = 60, REDUCED_R = 110;    // metres: simulated every frame / a third of the frames; beyond (or out of view): abstract
const NEAR_R = 14;                     // metres: simulated every frame in view; out of the view a third of the frames (it may be about to come round)
const CLOSE_R = 6;                     // metres: always simulated every frame, in view or not (WC-4: was NEAR_R for both)
const STATICS_T = 0.1;                 // s: how often the list of the story's people near the hero is made again (their positions are read live)
const OTHERS_R = 6;                    // m: the residents a walker steers round are those this near (its reach is under 3.5 m)
// ORBIT-5.12 (a tester's report of residents and the walkers test: Brix circled Twinsen standing in the street for four
// minutes): a corner of its route that Twinsen or a story person stands on is passed once it has been held within
// ORBIT_R of it for ORBIT_T s. It had to
// come within 0.55 m of the corner to go on to the next one, and that body was there: it stepped round, came back to the
// corner and stepped round again, for ever. ?orbit=old: as before
const ORBIT = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('orbit') !== 'old'; } catch { return true; } })();
const ORBIT_R = 2.2, ORBIT_T = 3;
const _orbitOthers = [];
// SITFIT-512 (tests/solidnpc.mjs's bench sit, FIX-TESTS 5.12): a broad sitter (a Grobo; a Rabbibunny since GIRTH512) sank
// 2.6–3.3 cm into the seat. Its height on the seat came from the underside of the thighs between the legs only, and the
// outer side of its hips and thighs, at the seat's front edge, hangs lower. Now every part of the body over the seat's
// depth rests on it (the lowest point at each depth, the whole width: sitShape's profile). Only ever lifts the sitter, at
// most 10 cm. ?sitfit=old: as before
const SITFIT = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('sitfit') !== 'old'; } catch { return true; } })();
const PROF_Z0 = -1.2, PROF_DZ = 0.01, PROF_N = 280;   // (the profile's bins along the way it faces, m from its feet's point)
// SHAREBENCH-512 (tests/solidnpc.mjs's two minutes of the town, FIX-TESTS 5.12: Zed and Ume, Felix and Marda inside each
// other at a bench). Two rounds that share a bench (Zed took Ume's and Felix Marda's in NPCS-179; Ume and Marda came back
// on 29.11) meet there: one sits, the other stands by it. The sit's slide onto the seat and the stand's slide back to the
// bench's slot moved the body without regard to anyone, so the sitter got up into the one standing at the slot, or sat
// down through someone passing. Now it sits only with room on the way to the seat, and gets up to the slot, or a place
// round it, once that is clear; it waits seated for one (at most a minute, then as before).
// ?sharebench=old: as before
const SPOTS = [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.5], [0.6, 0.5], [-0.6, 0.5], [1.1, 0], [-1.1, 0], [1.1, 0.5], [-1.1, 0.5], [1.6, 0], [-1.6, 0], [1.6, 0.5], [-1.6, 0.5]];   // (along the bench, further out: m from the slot)
const SHARE = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('sharebench') !== 'old'; } catch { return true; } })();
// SITCHECK-1712 (the owner's photo in the terminal, 17.12: "fixed several times and still people sit in the air"): one rule
// for every round, whatever moved the furniture: a stop's seat is sat on only when something solid stands at the seat's
// height under it (a chair's, a bench's, a stool's collider); with nothing there he stands by it instead. ?sitcheck1712=old
// SLOWMO-1712 (the owner, 17.12: "sometimes people walk in slow motion"): the walk's cycle follows the pace (GAIT-CADENCE),
// so a resident asked for a third of its pace — the last metre to its stop, someone in its way — crept with a slow-motion
// stride. Now a person walks or stands: under half its pace it stops and waits (and after 3 s goes round at 0.7 of it),
// otherwise at least 0.7 of it; its last steps to a stop keep 0.7. ?slowmo1712=old: as before
const SLOWMO = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('slowmo1712') !== 'old'; } catch { return true; } })();
const SITCHECK = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('sitcheck1712') !== 'old'; } catch { return true; } })();
// GAVE-512 (tests/solidnpc.mjs's shared bench, FIX-TESTS 5.12: Brix stood by his lane-top bench for good). A stop it
// could not get to once (no route, or none in time: arrivedElsewhere) was had where it stood, and the stand-in, without
// its bench, door or pair, took the stop's place in the round for the rest of the session: Brix never sat on that bench
// again. Now the stand-in is for that visit only; the round gets its stop back as it leaves. ?gave512=old: as before
const GAVE = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('gave512') !== 'old'; } catch { return true; } })();
const hashId = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const A = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);
// (P36, the user 15.11, with a picture of the square: "people still walk in slow motion". GAIT-CADENCE (v60) gave a slow
//  walker short quick steps, but the rounds' own speeds stayed at 0.6-1.0 m/s, half Twinsen's 2.0: the whole square drifted
//  at a crawl beside him. A resident strolls at 1.1-1.3 m/s now (a person's ordinary pace is 1.2-1.4), the order of the
//  rounds kept (an elder still the slowest; 1.3 and over, the quick ones and the children, as they were); the walk's cycle
//  follows its speed as before)
export const strollPace = (s) => (s >= 1.3 ? s : s + (1.3 - s) * 0.75);
// a stop's state(s) of the town: none (every state), one, or a list (TOWN-LIFE-3)
export const stageOk = (s, stage) => s.stage == null || (Array.isArray(s.stage) ? s.stage.includes(stage) : s.stage === stage);

// ------------------------------------------------------------------ what a resident may carry
const CARRY = {
  basket: () => {
    const g = new THREE.Group();
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.115, 0.13, 10, 1, true), mat('#b88a4a', { side: THREE.DoubleSide }));
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 10), mat('#8a6430'));
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.014, 5, 12, Math.PI), mat('#8a6430'));
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), mat('#d8c64a'));
    wick.position.y = -0.16; base.position.y = -0.22; arch.position.y = -0.1; fruit.position.set(0.02, -0.15, 0.01);
    g.add(wick, base, arch, fruit);
    return g;
  },
  crate: () => {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.3), mat('#a67a48'));
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.375, 0.05, 0.315), mat('#6a4a2a'));
    box.position.set(0, -0.2, 0.12); band.position.set(0, -0.2, 0.12);
    g.add(box, band);
    return g;
  },
  can: () => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.17, 10), mat('#5a8ab8', { metalness: 0.3 }));
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.2, 6), mat('#5a8ab8', { metalness: 0.3 }));
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 5, 10, Math.PI), mat('#3a5a80'));
    body.position.y = -0.16; spout.position.set(0, -0.12, 0.17); spout.rotation.x = 1.0; arch.position.y = -0.08; arch.rotation.y = Math.PI / 2;
    g.add(body, spout, arch);
    return g;
  },
  // INTERIOR-LIFE: a traveller's case (the spaceports, the ticket office): a small leather case with a handle and straps
  case: () => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.13), mat('#7a4a2a'));
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 5, 10, Math.PI), mat('#3a2414'));
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.31, 0.14), mat('#c8a050'));
    body.position.y = -0.2; handle.position.y = -0.05; strap.position.set(0.1, -0.2, 0);
    const strap2 = strap.clone(); strap2.position.x = -0.1;
    g.add(body, handle, strap, strap2);
    return g;
  },
  // FLOW-613 (wave 1b, the owner's yes): a coil of rope, Tobb's from the stall to the quay while the well is dry (the
  //  well's rope is the harbour's: a clue without a word). Two tori, no shadow of its own
  rope: () => {
    const g = new THREE.Group(), m = mat('#b89a62');
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 6, 14), m), b = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 14), m);
    a.position.set(0, -0.22, 0.06); b.position.set(0.03, -0.25, 0.08); b.rotation.z = 0.3;
    g.add(a, b);
    return g;
  },
  sack: () => {
    const g = new THREE.Group();
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.17, 9, 7), mat('#c8b48a'));
    s.scale.set(1, 1.2, 0.9); s.position.set(0, -0.2, 0.05);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), mat('#a8946a')); knot.position.set(0, -0.02, 0.05);
    g.add(s, knot);
    return g;
  },
};

// TECH-ART-1: each kind is built once and a carrier holds a copy of it that shares the template's geometry and its
// (cached) materials. Before, every pick-up built fresh geometries that nobody freed: 20 in 180 s of Zeelich's street
// in chapter 3, each a new set of GPU buffers. The templates belong to this module and are never disposed or edited; a
// carrier only moves, hides or drops its own copy. (The copy is made by hand: Object3D.clone's `new Mesh()` makes a
// default material and geometry for every mesh only to replace them.)
const CARRY_T = new Map();
const share = (o) => {
  const c = o.isMesh ? new THREE.Mesh(o.geometry, o.material) : new THREE.Group();
  c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale);
  c.castShadow = o.castShadow; c.receiveShadow = o.receiveShadow; c.visible = o.visible;
  for (const ch of o.children) c.add(share(ch));
  return c;
};
const carryOf = (kind) => { if (!CARRY_T.has(kind)) CARRY_T.set(kind, CARRY[kind]()); return share(CARRY_T.get(kind)); };

// ------------------------------------------------------------------ the manager (one per game)
export class Walkers {
  constructor(game, { indoor = false } = {}) {
    this.game = game;
    this.res = [];
    this.indoor = indoor;
    // (INTERIOR-LIFE: indoors a 0.25 m grid — a bar's back, a shop's counter gap are narrower than any lane — and the
    //  body's own 0.45 m reach (the physics pushes a body that close off a stool or a counter: a route planned nearer
    //  stuck there), the walls' shoulders costed from 0.8 m; a chair or a stool's foot given a 0.3 m berth, not the street's
    //  half metre round a bench: the tables' chairs would close the room)
    this.nav = indoor ? new WalkNav(game, { cell: 0.25, safeR: 0.45, hugR: 0.8, lowR: 0.3 }) : new WalkNav(game);
    this.nav.pathDist = indoor ? null : game.world.pathDist;
    this.rounds = null;           // set by walkrounds.js
    this.pairs = new Map();
    this.stamp = -1; this.frozen = false; this.statics = [];
    this.frustum = new THREE.Frustum(); this._m = new THREE.Matrix4(); this._v = new THREE.Vector3();
    this.hero = { x: 0, z: 0, inside: false, room: null }; this.cam = { x: 0, z: 0 };
    this.dayT = 0;
    this.stage = this.stageNow(); this.pippa = null;
    this.stats = { full: 0, reduced: 0, abstract: 0, ms: 0, frames: 0 };
    this.measure = false;         // (tests / the perf probe: time every resident's update)
    this.debug = false;           // (debugging: each walker's last steering numbers, Resident.dbg; WC-4: no longer made while measuring)
    this.doors = indoor ? [] : (game.world.houses || []).filter((h) => h.door).map((h) => ({ x: h.door.x, z: h.door.z, r: 1.0 }));
    this.nav.keepOut = this.doors;
  }
  // the nearest doorway to a point (a house's own, and the story's: a resident does not stand in one)
  doorDist(x, z) {
    let d = 1e9;
    for (const o of this.doors) d = Math.min(d, Math.hypot(o.x - x, o.z - z) - o.r);
    return d;
  }
  add(r) { this.res.push(r); }
  // the doors a walker keeps out of (a doorway is for the one who goes through it)
  setKeepOut(list) { this.nav.keepOut = list; this.nav.cells.clear(); this.nav.cache.clear(); }
  // once a frame (the first resident to update asks)
  prep() {
    const g = this.game;
    if (this.stamp === g.time) return;
    this.stamp = g.time;
    this.dayT = ((g.time / DAY) % 1 + 1) % 1;
    const h = g.hero, R = g.room;
    this.hero.x = h.pos.x; this.hero.z = h.pos.z; this.hero.inside = !!R && !R.outdoor; this.hero.room = this.hero.inside ? R.id : null;
    // (P36: where the camera is too — a story shot far from Twinsen, as the water's return shows the square while he is at a
    //  valve, simulates who stands near the lens; a resident tiered by his distance alone could be stepped in the abstract
    //  state there, a pose sliding along twice a second)
    this.cam.x = g.camera.position.x; this.cam.z = g.camera.position.z; this.cam.away = Math.hypot(this.cam.x - h.pos.x, this.cam.z - h.pos.z) > 25;
    // the town's state: 0 the well is dry, 1 the water is back (hot)
    const stage = this.stageNow();
    if (stage !== this.stage) { this.stage = stage; this.stageChanged(); }
    this.frozen = (g.state === 'cutscene' && !(g.cutLive && g.cutLive === g.cutscene)) || g.state === 'cinematic' || g.state === 'cinematicEnd' || !!g.reveal?.on;
    // the camera's frustum (matrices as of the last drawn frame: a frame behind is fine for this)
    const cam = g.camera;
    cam.updateMatrixWorld();
    this._m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this._m);
    // the story's people near the hero: obstacles a resident walks round (WC-4: who they are is looked over ten times a
    //  second, not every frame: their positions are read live, and they stand where they are put or walk a small round)
    if (!(g.time - (this._statT ?? -9) < STATICS_T) || g.time < this._statT) {
      this._statT = g.time;
      this.statics.length = 0;
      for (const n of g.npcs) {
        if (n.ambient || !n.present) continue;
        const dx = n.pos.x - h.pos.x, dz = n.pos.z - h.pos.z;
        if (dx * dx + dz * dz < 4900) this.statics.push(n);
      }
    }
    // the story's people on Citadel (where they stand now): routes keep clear of them; the cast's make-up is part of a route's key
    // (INTERIOR-LIFE: indoors none of this, nor the stall keeper's sorting below: the street's manager does it)
    if (this.indoor) { this.nav.step(120); return; }
    // (SUITE-SWEEP-612b: Zeelich's house doors, once it is built: the strip before each — 2.2 m out, 0.7 m either side,
    //  DOOR-CLEAR's — crossed only where there is no other way. The planner knew Citadel's doors only: Rezz's way from
    //  the gate to the ship ran across house 3's front. A cost, not a wall: the stops by a door that lead in stay reached)
    if (ZDOORS612B && !this._zDoors) {
      const Z = g.regions?.built?.('zeelich');
      if (Z?.houseDoors) {
        this._zDoors = true;
        const list = [];
        for (const [i, d] of Z.houseDoors.entries()) { const a = Z.houseFacing?.[i] ?? 0, fx = Math.sin(a), fz = Math.cos(a); for (const o of [0.4, 1.1, 1.8]) list.push({ x: d.x + fx * o, z: d.z + fz * o, r: 0.9 }); }
        this.nav.setCostOut(list);
      }
    }
    if (g.time - (this._castT ?? -9) > 0.5) {   // (twice a second is plenty: they stand where they are put)
      this._castT = g.time;
      const soft = this.nav.soft; soft.length = 0; let sig = '';
      this.pippa = null;
      // (WC-4: where the chapter put them, n.placed, not where they stand now: a story person on a small round (WC-2) changed
      //  the key every half second, and every resident's leg was planned again; the walk itself steers round them live)
      // (SUITE-SWEEP-612b: on the island the hero is on, not on Citadel only: on Zeelich's street Rezz's way to the gate ran
      //  through where a Mosquibee and Oku stand, and he stepped round them off his route)
      const cx = SOFTCAST612B && !this.hero.inside && Math.abs(h.pos.x) >= 300 ? h.pos.x : 0;   // (in a house: Citadel's, as before)
      this.nav.softClear = cx !== 0;   // (SUITE-SWEEP-612b: and its smoothed legs keep that room there; Citadel's routes as they were)
      for (const n of g.npcs) if (!n.ambient && n.present && Math.abs(n.pos.x - cx) < 300) { const q = n.placed && n.placed.x != null ? n.placed : n.pos; soft.push(q); sig += Math.round(q.x) + ',' + Math.round(q.z) + ';'; if (n.def.id === 'pippa') this.pippa = n; }
      if (sig !== this.nav.sig) { this.nav.sig = sig; if (this.nav.cache.size > 300) this.nav.cache.clear(); }
    }
    this.nav.step(120);
    // the stall keeper sorts her fruit while no one is by (a story person: only her pose and which way she faces are set here,
    // nothing else of hers; with Twinsen near she is hers again and turns to him as every story person does)
    const pi = this.pippa, st = g.world.stall;
    if (pi && st && !pi.controlled && !pi.listenTo && Math.hypot(pi.pos.x - st.x, pi.pos.z - st.z) < 0.6) {   // (only at her own place: a later chapter may stand her elsewhere)
      const d = Math.hypot(pi.pos.x - h.pos.x, pi.pos.z - h.pos.z), far = !g.room && d > 5.5;
      if (far && !pi.forceAnim && !pi.talking) pi.forceAnim = 'tinker';
      else if (!far && pi.forceAnim === 'tinker') pi.forceAnim = null;
      // (she stands in front of her counter, facing the well: sorting, she turns to the counter, and back; within 3.4 m of
      //  Twinsen she is her own again and turns to him, as every story person does)
      if (pi.forceAnim === 'tinker' || (!pi.forceAnim && !pi.talking && d > 3.4)) {
        const want = st.a + (pi.forceAnim === 'tinker' ? Math.PI : 0), dt = Math.min(0.1, Math.max(0, g.time - (this._pt ?? g.time)));
        pi.angle = dampAngle(pi.angle, want, 4, dt);
      }
      this._pt = g.time;
    }
  }
  // (TOWN-LIFE-3: and 2, the evacuation (chapter 8): the heat posts dark, the town packing; a stop may name several states,
  //  `stage: [0, 1]`)
  stageNow() { const g = this.game, ix = g.story.index; return (ix === 0 || (ix === 1 && !g.flags.c1_water)) ? 0 : g.story.cur?.key === 'evacuation' ? 2 : 1; }
  // the town's state changed (the valves opened): whoever stands at a stop of the other state moves on soon, one after another
  // (one nobody sees is put on its way at once, as after a load: the rounds were made before the save's flags were in)
  stageChanged() {
    for (const r of this.res) {
      const s = r.stops[r.ri];
      if (!s || stageOk(s, this.stage) || r.st !== 'dwell') continue;
      if (this.unseen(r.pos.x, r.pos.z, r.pos.y)) r.reset();
      else r.tmr = Math.min(r.tmr, 1.5 + r.rnd() * 5);
    }
  }
  inView(x, y, z, r = 1.6) { this._v.set(x, y + 0.9, z); return this.frustum.containsPoint(this._v) || this._sphere(r); }
  _sphere(r) { const s = _sph; s.center.copy(this._v); s.radius = r; return this.frustum.intersectsSphere(s); }
  tierOf(r) {
    if (this.force != null) return this.force;   // (tests: simulate every resident in full, wherever the hero is)
    if (this.indoor && !r.def.outdoor) return r.def.room && r.def.room === this.hero.room ? 0 : 2;   // (INTERIOR-LIFE: the hero's room in full, the others abstract; a spaceport's people as the street's, below)
    const dx = r.pos.x - this.hero.x, dz = r.pos.z - this.hero.z, dH = Math.hypot(dx, dz);
    // (P36: the nearer of Twinsen and the camera, outdoors: a cut-away shot sees what stands near the lens)
    //  (only when the camera is away from him: the play camera's own few metres change nothing)
    const d = this.hero.inside || !this.cam.away ? dH : Math.min(dH, Math.hypot(r.pos.x - this.cam.x, r.pos.z - this.cam.z));
    if (this.hero.inside || d > REDUCED_R + 40) return 2;
    if (d < CLOSE_R) return 0;
    // (WC-4: one 6–14 m off and out of the camera's view is stepped a third of the frames, with their time: nobody sees it,
    //  and the frame it comes into view it is simulated in full again)
    if (!this.inView(r.pos.x, r.pos.y, r.pos.z)) return d < NEAR_R ? 1 : 2;
    return d < FULL_R ? 0 : d < REDUCED_R ? 1 : 2;
  }
  // can the camera not see this point (a place to put a stuck resident back on its way)?
  unseen(x, z, y) {
    const d = Math.hypot(x - this.hero.x, z - this.hero.z);
    if (this.indoor && this.hero.inside) return d > 40 || (d > 6 && !this.inView(x, y, z, 2.2));   // (another room: out of sight; outdoors, the street's rule below)
    if (this.hero.inside) return true;
    // (POPIN-240: out of sight by the one rule — out of the view, behind cover, at the fog's edge — not "beyond 70 m",
    //  where the far cull still draws a person: popin240.js inSight; ?popin240=old as before)
    if (POPIN.on) return d > 6 && !inSight(this.game, x, y, z, 2.2);
    if (d > 70) return true;
    return d > 6 && !this.inView(x, y, z, 2.2);
  }
  // the other bodies a walker keeps clear of: the hero and the story's people (statics), and the other residents
  others(self, out) {
    out.length = 0;
    const h = this.game.hero;
    out.push(h);
    for (const n of this.statics) out.push(n);
    // (one the story or a test took off the streets is not there; WC-4: one further than OTHERS_R is out of its reach)
    const sx = self.pos.x, sz = self.pos.z;
    for (const r of this.res) if (r !== self && r.present && !r.away && !r.inside && Math.abs(r.pos.x - sx) < OTHERS_R && Math.abs(r.pos.z - sz) < OTHERS_R) out.push(r);
    return out;
  }
  // a resident's pair mate meets it: both leave together
  pair(id) { let p = this.pairs.get(id); if (!p) this.pairs.set(id, (p = { ready: new Set(), until: 0, speaker: null, turnT: 0 })); return p; }
}
const _sph = new THREE.Sphere();

// ------------------------------------------------------------------ one resident
export class Resident extends NPC {
  constructor(game, def) {
    super(game, def);
    this.ambient = true;
    const W = def.indoor ? (game.roomWalkers ||= new Walkers(game, { indoor: true })) : (game.walkers ||= new Walkers(game));
    W.add(this);
    this.W = W;
    this.speed = def.indoor ? (def.speed || 1.1) : strollPace(def.speed || 1.1);   // (P36's pace outdoors; rooms keep their own: tight stops overshot at 1.2+ m/s, interior-life's Ama in the terminal's cabinet)
    const mesh = this.rig.mesh;
    if (def.tint && mesh?.material?.color) mesh.material.color.set(def.tint);
    if (def.scale) this.rig.root.scale.multiplyScalar(def.scale);
    this.bodyR = contactRadius(def.char, this.rig.root.scale.x * (this.rig.girth512 || 1));   // (its girth: the hero and the others keep out of it)
    this.rnd = rng(hashId(def.id));
    this.stops = [];
    this.ri = 0; this.st = 'dwell'; this.tmr = 0;
    this.path = null; this.wi = 0; this.job = null;
    this.carrying = null; this.carryMesh = null; this.walkFrom = { x: 0, z: 0 };
    this.vel = 0; this.gait = 0;
    this.engaged = false; this.hold = 0; this.yieldT = 0; this.yieldV = null;
    this.stuckT = 0; this.replans = 0; this.lastRescue = -99; this.rescues = 0;
    // (PERF-SUBMIT, smoothness: the reduced tier's every-3rd-frame step and the abstract tier's half-second tick start at a
    //  phase of the resident's own, so the street's residents don't all take theirs in the same frame — a regular bump
    //  in the frame time every 3rd frame and every 30th; each one's own rate is unchanged)
    { const h0 = hashId(def.id) >>> 0; this.accA = ((h0 % 30) / 60); this.accB = 0; this.skipN = (h0 >>> 5) % 3; }
    this.tier = 2; this.noGate = 0;
    this.sit = null; this.inside = false; this.insideT = 0; this.away = null;
    this.log = [];               // the last few things it did (tests and debugging)
    if (def.round) this.setRound(def.round.map((s) => ({ ...s })), def.start || 0);
  }
  // the story gave the streets back: it starts its round again at the stop it was on
  reset() {
    this.engaged = false; this.inside = false; this.hold = 0; this.sit = null; this.path = null; this.job = null; this.insideT = 0;
    const stage = this.W.stageNow();
    for (let k = 0; k < this.stops.length && !stageOk(this.stops[this.ri], stage); k++) this.ri = (this.ri + 1) % this.stops.length;
    const s = this.stops[this.ri];
    this.slotAt(s); this.arrived(s, true);
    return { x: s.x, z: s.z, a: s.a ?? this.angle };
  }
  // POPIN-240: the story gives it back (citizens.js after the evacuation or a queue let go, story/interiors.js): in play
  // it is not put down in sight. One standing in view walks on from where it stands to its next stop; one coming back
  // starts at the first stop of its round, from its own, that is out of sight (or at its own, fading in: Story.refreshCast).
  // ?popin240=old, a scene change's black or a load: reset() as before
  giveBack() {
    if (POPIN.on && this.stops.length && live(this.game)) {
      const g = this.game, W = this.W, stage = W.stageNow();
      if (this.present && !this.away && !this.inside && !W.unseen(this.pos.x, this.pos.z, this.pos.y)) {
        this.engaged = false; this.hold = 0; this.sit = null; this.path = null; this.job = null; this.insideT = 0; this.wk = null;
        this.note('given back: walks on'); this.leave();   // (from here to its next stop, planned afresh)
        return { x: this.pos.x, z: this.pos.z, a: this.angle };
      }
      const n = this.stops.length;
      for (let k = 0; k < n; k++) {
        const i = (this.ri + k) % n, q = this.stops[i];
        if (!stageOk(q, stage) || q.door) continue;   // (not at a door: it would go straight in)
        if (!inSight(g, q.x, g.physics.groundAt(q.x, q.z, this.groundHint(q.x, q.z)), q.z, 2.2)) { if (i !== this.ri) POPIN.deferred++; this.ri = i; break; }
      }
    }
    return this.reset();
  }
  // the round is given once the world is ready (walkrounds.js); the resident starts part-way through its first stop
  setRound(stops, start = 0) {
    // (NO-AIR: a stop it works at — its hands on a table, a crate, a rim, a door — is stood at an arm's length from the
    //  thing: workhands.js workSpot; the stops were set a metre off, and the hands worked on the air between)
    for (const s of stops) {
      if (s.seat || s.pair || s._ws) continue;
      const an = this.actAnim(s); s._ws = true;
      if (an === 'idle' || an === 'wipe' || s.act === 'warm' || s.door) continue;   // (a door: the last step to it is the knock's own, knockTick — its stop stays where a route ends)
      const nav = this.W.nav;
      const m = workSpot(this.game, s.x, s.z, s.a, an, { y: this.game.physics.groundAt(s.x, s.z, this.groundHint(s.x, s.z)), ok: nav?.walkable ? (x, z) => nav.walkable(x, z) : null });
      if (m) { s.x = m.x; s.z = m.z; }
    }
    for (const s of stops) head613Stop(this.def.id, s);   // (HEAD-613: a stop whose head was in the thing, moved: head613.js)
    this.stops = stops;
    this.ri = start % stops.length;
    const stage = this.W.stageNow();
    for (let k = 0; k < stops.length && !stageOk(stops[this.ri], stage); k++) this.ri = (this.ri + 1) % stops.length;   // (it starts at a stop of the town's state)
    const s = this.stops[this.ri];
    for (let i = 0; i <= this.ri; i++) if (stops[i].carry !== undefined) this.carrySet(stops[i].carry);   // (what it holds at this point of its round)
    this.slotAt(s);
    this.tmr = s.dur ? s.dur[0] + (s.dur[1] - s.dur[0]) * this.rnd() * 0.8 : 4;
    this.st = 'dwell';
    this.arrived(s, true);
  }
  // its area was built (src/main.js addActors gave it its definition): it starts its round now
  placeAt(p) {
    if (this.def.round && !this.stops.length) { this.setRound(this.def.round.map((s) => ({ ...s })), this.def.start || 0); return; }
    super.placeAt(p);
  }
  note(s) { this.log.push(`${this.game.time.toFixed(1)} ${s}`); if (this.log.length > 24) this.log.shift(); }
  get stop() { return this.stops[this.ri]; }
  get here() { return this.pos; }

  // ---------------------------------------------------------------- stops
  // put it at a stop's slot (its standing place), facing as the stop says
  slotAt(s) {
    this.pos.set(s.x, this.game.physics.groundAt(s.x, s.z, this.groundHint(s.x, s.z)), s.z);
    this.angle = this.targetAngle = s.a ?? this.angle;
    this.vy = 0; this.onGround = true; this.sit = null;
    this.sync();
  }
  // the height to look for the ground from: the terrain's, or the level of a world whose ground is floor bricks (Zeelich)
  groundHint(x, z) { const L = this.W.nav.levelAt(x, z); return (L != null ? L : this.game.physics.terrain.heightAt(x, z)) + 0.3; }
  nextIndex(from) {
    const n = this.stops.length, day = this.W.dayT, stage = this.W.stage;
    for (let k = 1; k <= n; k++) {
      const i = (from + k) % n, s = this.stops[i];
      if (s.when && (day < s.when[0] || day > s.when[1])) continue;
      if (!stageOk(s, stage)) continue;   // (a stop of another state of the town)
      return i;
    }
    return (from + 1) % n;
  }
  // it has reached stop s (arrive at its slot): do what the stop says
  // (far: WALK-298, it stands short of its slot — someone is by it — and the stop is had from there: a free bench is not
  //  sat on from there, the sit's slide onto the seat would go through whoever stands in front of it)
  arrived(s, instant = false, far = false) {
    this.path = null; this.job = null; this.stuckT = 0; this.replans = 0; this.vel = 0;
    this.wk = undefined;   // (NO-AIR: the last step up to the stop's thing is still to take: stepTick)
    // (dwellTick: the stop settles before it turns. A hop of under 1.5 m along the same work — Velo from his till to the
    //  printer beside it and back — is no arrival to settle from: it turns back to its work at once. Settling, he stood
    //  1.4 s side-on to his till after every 0.8 m hop: interior-life, 22.11)
    const hop = this.hop = !instant && !!this.walkFrom && Math.hypot(s.x - this.walkFrom.x, s.z - this.walkFrom.z) < 1.5;
    this.arrivedAt = instant ? -9 : this.game.time - (hop ? 1.2 : 0);
    this.tmr = s.dur ? s.dur[0] + (s.dur[1] - s.dur[0]) * this.rnd() : 3;
    this.gestT = 1 + this.rnd() * 2;
    if (!stageOk(s, this.W.stage)) this.tmr = Math.min(this.tmr, 0.5 + this.rnd() * 3);   // (it walked here before the town changed: no point staying)
    if (s.pair) { this.st = 'pairwait'; this.waitT = 0; this.W.pair(s.pair).ready.add(this.def.id); this.note('wait for ' + s.pair); return; }
    if (s.seat && this.canSit() && !this.benchTaken(s.seat) && !far && this.roomToSit(s) && this.seatThere(s)) { this.sitDown(s, instant); return; }
    if (s.door) { this.st = 'knock'; this.tmr = instant ? 0.2 : 0.9; this.angle = this.targetAngle = s.a; this.kGo = instant ? 0 : undefined; this.kIn = 1.1; return; }
    this.st = 'dwell';
    if (s.seat) this.targetAngle = s.seat.a;   // (one who cannot sit stands by the bench, looking where a sitter would)
    else if (s.a != null) this.targetAngle = s.a;
    if (instant && this.targetAngle != null) this.angle = this.targetAngle;   // (INTERIOR-LIFE: reached unseen, in the abstract state: it faces its stop's way when it comes into view)
    this.note('at ' + (s.id || s.act));
  }
  leave() {
    this.rig.handsFree = false;
    const s = this.stop;
    // (NO-AIR: it goes on from the stop's own slot. Seen, it has stepped back already — stepTick; unseen, it is put there)
    if (this.wk) { if (this.wk.in > 0.01 && Math.hypot(s.x - this.pos.x, s.z - this.pos.z) < this.wk.in + 0.5) { this.pos.x = s.x; this.pos.z = s.z; } this.wk = null; }
    this.wkTry = false;
    // what it picks up here it carries on from here
    if (s.carry !== undefined) this.carrySet(s.carry);
    if (GAVE && s._gave && s._orig && this.stops[this.ri] === s) this.stops[this.ri] = s._orig;   // (GAVE-512: the stop back in its round)
    const i = this.nextIndex(this.ri), nxt = this.stops[i];
    this.ri = i;
    // (P36: a stop put in for once — the well's gathering, townplay.js wellJoy — is taken out of the round as it is left)
    if (s._once) { const k = this.stops.indexOf(s); if (k >= 0 && this.stops.length > 1) { this.stops.splice(k, 1); if (this.ri > k) this.ri--; } }
    // (a leg from the stop's own slot is planned once for the whole session; from anywhere else it is planned afresh)
    const fromSlot = Math.hypot(s.x - this.pos.x, s.z - this.pos.z) < 1.0 && !s.slotless;
    this.planTo(nxt, fromSlot ? `${this.def.id}:${s.id}>${nxt.id}` : null);
  }
  planTo(s, key, avoid = null) {
    this.st = 'plan'; this.planT = 0;
    this.job = this.W.nav.request(this.pos, s, { key, prio: 1, avoid });
    this.note('plan → ' + (s.id || s.act));
  }
  // ---------------------------------------------------------------- carrying
  carrySet(kind) {
    if (kind === this.carrying) return;
    if (this.carryMesh) { this.carryMesh.parent?.remove(this.carryMesh); this.carryMesh = null; }
    this.carrying = kind || null;
    if (!kind || !CARRY[kind]) return;
    const hand = this.rig.j?.armR?.hand;
    if (!hand) return;
    const m = carryOf(kind);
    if (kind === 'sack') { m.position.set(0.0, 0.1, -0.02); }
    hand.add(m);
    this.carryMesh = m;
  }
  // ---------------------------------------------------------------- sitting
  // SOLID-NPC (the user, 29.10: a resident sat inside a bench, the body through the backrest, the legs through the seat).
  // The sitter is put on the bench's own seat: its bottom on the seat's top, its back in front of the backrest, its shins
  // in front of the seat's edge, facing away from the backrest. Where the bottom and the back of THIS body are in the sit
  // pose (a Grobo's hips are low and its belly wide, a Rabbibunny's legs long, a child small) is measured once per body
  // from the posed mesh (sitShape); the bench's shape is the seat's (walkrounds.js seatAt: BENCHES in town.js, island.js,
  // citydress.js, zeelich's). Its coat's back panel folds under it on the seat instead of hanging down through it.
  seatPose(s) {
    const seat = s.seat, sp = seat.spec || BENCH_RED, sh = this.sitShape(), sx = Math.sin(seat.a), sz = Math.cos(seat.a);
    // along the way it faces from the bench's middle: back clear of the backrest, shins clear of the seat's edge
    // (0.07 m clear of the backrest: hair hanging down the back swings with the head as it dozes and looks about)
    const zl = Math.max(sp.back + 0.07 - sh.back, sp.front + 0.015 - sh.shin);
    const y0 = this.game.physics.groundAt(s.x, s.z, this.groundHint(s.x, s.z));   // (the ground in front of the bench: the bench's own collider must not count)
    // (SITFIT-512: the lowest part of the body anywhere over the seat's depth, not only between the legs)
    let bottom = sh.bottom;
    if (SITFIT && sh.prof) {
      const b0 = Math.max(0, Math.floor((sp.back - zl - PROF_Z0) / PROF_DZ)), b1 = Math.min(PROF_N - 1, Math.floor((sp.front - zl - PROF_Z0) / PROF_DZ));
      for (let b = b0; b <= b1; b++) bottom = Math.min(bottom, sh.prof[b]);
    }
    return { x: seat.x + sx * zl, z: seat.z + sz * zl, y0, y1: y0 + sp.seatY + 0.008 - bottom, bottom };
  }
  // an Esmer's body is one robe from the shoulders to the ground (rig.robeLegs, no hips to bend): it cannot sit on a
  // bench without the robe going through the seat, so at a bench stop it stands by the bench instead
  // (the same for a long dress or robe down to the ankles (hem under 0.3: Oda's, the user's photo of 2.11 by the statue): its
  //  rigid skirt panels hang through the seat's slats; a knee-length tunic or coat sits as before)
  canSit() { const L = LOOKS[this.def.char]; return L?.race !== 'esmer' && !((L?.outfit === 'dress' || L?.outfit === 'robe') && (L?.hem ?? 1) < 0.3); }
  // two rounds may share a bench (Brix's and Ume's by the lane's planter): one seat to a bench, the second stands by it
  benchTaken(seat) { return this.W.res.some((r) => r !== this && !r.away && r.sit?.seat && Math.hypot(r.sit.seat.x - seat.x, r.sit.seat.z - seat.z) < 0.3 && r.st !== 'sitout'); }
  sitDown(s, instant) {
    this.st = 'sitin';
    const p = this.seatPose(s);
    this.sit = { from: { x: this.pos.x, z: this.pos.z }, to: { x: p.x, z: p.z }, t: 0, dur: instant ? 0.001 : 0.8, a: s.seat.a, ya: p.y0, yb: p.y1, y: p.y1, down: true, seat: s.seat, bottom: p.bottom };
    if (instant) this.angle = this.targetAngle = s.seat.a;
    this.note('sit');
  }
  standUp(s, to = s) {
    this.st = 'sitout'; this.benchWait = 0;
    const y0 = this.game.physics.groundAt(to.x, to.z, this.groundHint(to.x, to.z));
    this.sit = { from: { x: this.pos.x, z: this.pos.z }, to: { x: to.x, z: to.z }, t: 0, dur: 0.8, a: s.a != null ? s.a : null, ya: this.pos.y, yb: y0, y: this.pos.y, down: false };
  }
  // SHAREBENCH-512: nobody where its place on the seat is, nor near the slide there from where it stands
  // (SITCHECK-1712: a collider under the seat's middle whose top is at the seat's height or above it, and whose bottom is
  //  below it: the chair, the bench, the stool. The floor, a rug or nothing at all: no seat, he stands by it)
  seatThere(s) {
    if (!SITCHECK) return true;
    const P = this.game.physics, sp = s.seat.spec || BENCH_RED, x = s.seat.x, z = s.seat.z;
    const y0 = P.groundAt(x, z, this.groundHint(x, z)), sy = y0 + (sp.seatY ?? 0.5);
    for (const c of P.near(x, z)) {
      if (!c.enabled || !P._inside(c, x, z, 0.12)) continue;
      if (c.top >= sy - 0.15 && c.bottom <= sy - 0.05) return true;
    }
    if (!this._noSeat) { this._noSeat = true; this.note('no seat under ' + (s.id || 'stop')); }
    return false;
  }
  roomToSit(s) {
    if (!SHARE) return true;
    const p = this.seatPose(s);
    return this.bodyFree(p.x, p.z) && this.slideFree(this.pos.x, this.pos.z, p.x, p.z);
  }
  // SHAREBENCH-512: a slide from (x0, z0) to (x1, z1) passes nobody closer than 0.85 of the two girths (a brush, no more)
  slideFree(x0, z0, x1, z1) {
    const me = this.bodyR || 0.45, W = this.W, h = this.game.hero, dx = x1 - x0, dz = z1 - z0, L2 = dx * dx + dz * dz || 1e-9;
    const near = (b, R) => { const k = clamp(((b.pos.x - x0) * dx + (b.pos.z - z0) * dz) / L2, 0, 1); return Math.hypot(x0 + dx * k - b.pos.x, z0 + dz * k - b.pos.z) < (me + R) * 0.85; };
    if (near(h, h.radius)) return false;
    for (const n of W.statics) if (near(n, n.bodyR ?? n.radius ?? 0.45)) return false;
    for (const r of W.res) if (r !== this && r.present && !r.away && !r.inside && near(r, r.bodyR ?? 0.45)) return false;
    return true;
  }
  // SHAREBENCH-512: where it gets up to: the bench's slot, else the nearest free place round it (along the bench up to
  // 1.6 m to either side, or half a metre further out), clear of everyone, of bricks and on its ground; null: none yet
  standSpot(s) {
    const P = this.game.physics, a = s.seat.a, ax = Math.cos(a), az = -Math.sin(a), fx = Math.sin(a), fz = Math.cos(a), gy = this.sit?.ya ?? this.pos.y;
    for (const [o, f] of SPOTS) {
      const x = s.x + ax * o + fx * f, z = s.z + az * o + fz * f;
      if (!this.bodyFree(x, z) || !this.slideFree(this.pos.x, this.pos.z, x, z)) continue;
      if (o || f) { const g = P.groundAt(x, z, gy + 0.5); if (Math.abs(g - gy) > 0.3 || P.blockedAt(x, z, g + 0.05, this.radius)) continue; }
      if ((o || f) && this.W.useSpotNear?.(x, z)) continue;   // (and off a spot where Twinsen stands to use something: Pell got up from the terminal's seat onto the board's reading spot)
      return { x, z };
    }
    return null;
  }
  // the coat's back and side panels lie on the seat under it (the rig's sit pose leaves the back panel hanging straight
  // down from the waist, through the seat): after the rig's own pose, every frame it sits
  foldCoat() {
    const S = this.rig.j?.skirt;
    if (!S) return;
    S.B.rotation.x = -1.4; S.L.rotation.x = Math.min(S.L.rotation.x, -1.25); S.R.rotation.x = Math.min(S.R.rotation.x, -1.25);
  }
  // where this body's bottom, back and shins are in the sit pose, relative to its feet's point (metres, the way it faces
  // +z): measured once per body and size from the posed mesh, the rig put back as it was
  sitShape() {
    const key = this.def.char + (this.rig.standIn ? '#s' : '') + '@' + this.rig.root.scale.x.toFixed(3);   // (POLY-RETRY: a stand-in's own)
    let sh = SIT_SHAPES.get(key);
    if (sh) return sh;
    const rig = this.rig, root = rig.root, j = rig.j, anim = rig.anim ?? 'idle';
    rig.play('sit'); for (let i = 0; i < 8; i++) rig.update(0.5, 0);
    this.foldCoat();
    root.updateMatrixWorld(true);
    const inv = _m4.copy(root.matrixWorld).invert(), sc = root.scale.x;
    const loc = (o) => o.getWorldPosition(_v1).applyMatrix4(inv).clone();
    const hip = loc(j.legL.hip), hip2 = loc(j.legR.hip), knee = loc(j.legL.knee);
    const legX = Math.max(Math.abs(hip.x), Math.abs(hip2.x));
    const pts = [];
    root.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.geometry?.attributes?.position || o === this.carryMesh) return;
      let c = o; while (c && c !== root) { if (c === this.carryMesh) return; c = c.parent; }
      const pa = o.geometry.attributes.position, step = Math.max(1, Math.floor(pa.count / 2500));
      for (let i = 0; i < pa.count; i += step) { _v1.fromBufferAttribute(pa, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, _v1); _v1.applyMatrix4(o.matrixWorld).applyMatrix4(inv); pts.push(_v1.x, _v1.y, _v1.z); }
    });
    // the bottom: the underside of the thighs (between the hips and the knees, over the legs)
    let bottom = 9;
    for (let i = 0; i < pts.length; i += 3) { const x = pts[i], y = pts[i + 1], z = pts[i + 2]; if (z > hip.z + 0.03 && z < knee.z - 0.1 && Math.abs(x) < legX + 0.12 && y > hip.y - 0.4) bottom = Math.min(bottom, y); }
    if (bottom > 8) bottom = hip.y - 0.1;
    // the back: the rearmost point from the seat up to the backrest's top (0.55 m over the seat)
    let back = 9, shin = 9, foot = 9;
    for (let i = 0; i < pts.length; i += 3) { const y = pts[i + 1], z = pts[i + 2]; if (y > bottom + 0.03 && y < bottom + 0.55 / sc) back = Math.min(back, z); if (y < bottom - 0.02 && z > hip.z) shin = Math.min(shin, z); foot = Math.min(foot, y); }
    if (back > 8) back = hip.z - 0.15;
    if (shin > 8) shin = knee.z - 0.08;
    sh = { bottom: bottom * sc, back: back * sc, shin: shin * sc, foot: foot * sc, knee: knee.z * sc };
    // (SITFIT-512: the lowest point at each depth, the whole width, down to 10 cm under the thighs: seatPose rests the
    //  part of it over the seat on the seat. The legs hanging in front of the seat lie further down and are left out)
    //  (every vertex, not the sample above: the lowest are a few at the outer thigh, which a sample misses; once per body)
    if (SITFIT) {
      const prof = (sh.prof = new Float32Array(PROF_N).fill(9)), lo = bottom - 0.1 / sc;
      root.traverse((o) => {
        if (!o.isMesh || !o.visible || !o.geometry?.attributes?.position) return;
        let c = o; while (c && c !== root) { if (c === this.carryMesh) return; c = c.parent; }
        const pa = o.geometry.attributes.position;
        _m4b.multiplyMatrices(inv, o.matrixWorld);
        for (let i = 0; i < pa.count; i++) {
          _v1.fromBufferAttribute(pa, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, _v1); _v1.applyMatrix4(_m4b);
          if (_v1.y < lo) continue;
          const b = Math.floor((_v1.z * sc - PROF_Z0) / PROF_DZ);
          if (b >= 0 && b < PROF_N && _v1.y * sc < prof[b]) prof[b] = _v1.y * sc;
        }
      });
    }
    SIT_SHAPES.set(key, sh);
    rig.play(anim); for (let i = 0; i < 8; i++) rig.update(0.5, 0);
    // (CPU-WALK: the matrices put back too. The measure above left every part's matrix in the sit pose; the pose put back
    //  is often the very numbers it had, and the shown-world update (drawcull.js) recomputes only what changed, so a part
    //  that did not move afterwards was drawn seated — a resident's arm or hat for several frames: `?walkcheck`)
    root.updateMatrixWorld(true);
    return sh;
  }
  // ---------------------------------------------------------------- talking with the player (src/game/story/citizens.js)
  engage() { this.engaged = true; this.hold = 0; this.stuckT = 0; this.vel = 0; this.gait = 0; this.yieldT = 0; this.note('talk'); }
  release() { this.engaged = false; this.hold = 0.7; }
  // SOLID-NPC: the hero walks on into it (Hero.keepApart): it steps out of his way, to the side of his line it already
  // stands on and a little back, at a walk, through the physics (never into a wall or off its ground); seated, talking,
  // at its door or indoors it stays where it is
  giveWay(hx, hz, vx, vz) {
    if (this.engaged || this.held || this.sit || this.inside || this.away || this.st === 'knock' || this.st === 'seated') return;
    if (this.yieldT > 0.2) return;
    const dx = this.pos.x - hx, dz = this.pos.z - hz, d = Math.hypot(dx, dz) || 1, v = Math.hypot(vx, vz) || 1;
    const ux = vx / v, uz = vz / v, side = Math.sign(ux * dz - uz * dx) || (this.rnd() < 0.5 ? -1 : 1);
    let yx = -uz * side * 0.85 + (dx / d) * 0.35, yz = ux * side * 0.85 + (dz / d) * 0.35;
    const l = Math.hypot(yx, yz) || 1; yx /= l; yz /= l;
    this.yieldV = { x: yx, z: yz }; this.yieldT = 0.8;
    if (W298.on) this.sAv = this.sV = null;
    this.note('gives way');
  }
  yieldTick(dt) {
    this.yieldT -= dt;
    const P = this.game.physics, x0 = this.pos.x, z0 = this.pos.z, sp = Math.max(0.9, this.speed);
    this.moveClear(this.yieldV.x * sp * dt, this.yieldV.z * sp * dt, this.W.others(this, _others));
    P.fall(this, dt);
    this.angle = dampAngle(this.angle, Math.atan2(this.yieldV.x, this.yieldV.z), 6, dt);
    const v = dt > 0 ? Math.hypot(this.pos.x - x0, this.pos.z - z0) / dt : 0;
    this.gait += (v - this.gait) * Math.min(1, dt * 8);
    const walkA = this.walkClip(W298.on);
    this.animate(walkA ? 'walk' : 'idle', dt, walkA ? this.gait : 0);
  }
  // walking or standing, by its pace (WALK-298: with a margin — walk above WALK_ON, stand below WALK_OFF — not at one
  // threshold, where a pace about it changed the clip every few frames)
  walkClip(N) {
    if (!N) return this.gait > 0.12;
    return (this.walkAn = this.walkAn ? this.gait > W298.WALK_OFF : this.gait > W298.WALK_ON);
  }

  // ---------------------------------------------------------------- the frame
  update(dt) {
    const W = this.W;
    if (W.measure) { const t0 = performance.now(); this._update(dt); W.stats.ms += performance.now() - t0; return; }
    this._update(dt);
  }
  _update(dt) {
    const W = this.W;
    W.prep();
    if (this.controlled) return;   // (a few steps the story walks it itself: story/survey.js stroll)
    if (this.held) { this.heldTick(dt); return; }   // (OREN-GUARDIAN OG-2: kept where the story stood it)
    if (this.away || W.frozen || !this.stops.length) return;   // (no round yet: its area is not built)
    if (this.engaged) { this.engagedTick(dt); return; }
    const tier = W.tierOf(this);
    if (tier !== this.tier) { if (this.tier === 2) this.wake(); this.tier = tier; }
    if (tier === 2) {
      this.accA += dt;
      if (this.accA < 0.5) return;
      const d = this.accA; this.accA = 0;
      W.stats.abstract++;
      this.abstractTick(d);
      if (POP613 && !this.inside && !this.away) this.wake();   // (POP-613: the body where the position is)
      return;
    }
    if (tier === 1) {
      this.accB += dt;
      if (++this.skipN % 3 !== 0) return;
      dt = this.accB; this.accB = 0;
      W.stats.reduced++;
    } else { if (this.accB) { dt += this.accB; this.accB = 0; } W.stats.full++; }   // (back in full: the frames it skipped are its time too)
    this.tick(dt, tier);
  }
  // leaving the abstract state: stand on the ground it is over
  wake() {
    if (this.sit) this.pos.y = this.st === 'sitout' ? this.sit.yb : this.sit.y;   // (seated: on the seat)
    else if (!this.inside) this.pos.y = this.game.physics.groundAt(this.pos.x, this.pos.z, this.groundHint(this.pos.x, this.pos.z));
    this.vy = 0; this.onGround = true;
    this.sync();
  }
  // OREN-GUARDIAN OG-2: a chapter keeps a resident standing where it put it (a queue at the square's gate), off its round
  // and spoken to by the chapter (story/citizens.js leaves it alone); when the chapter no longer places it, citizens.js
  // gives it its round back (reset). storyHold(p): put it there; heldTick: stand, turn to him when he is near.
  storyHold(p) {
    this.held = true; this.heldA = p.a ?? this.angle;
    this.engaged = false; this.sit = null; this.inside = false; this.insideT = 0; this.st = 'dwell'; this.path = null; this.job = null;
    this.yieldT = 0; this.hold = 0; this.vel = 0; this.gait = 0;
    this.rig.root.visible = true;
  }
  heldTick(dt) {
    const h = this.game.hero, near = this.talking || this.listenTo || Math.hypot(h.pos.x - this.pos.x, h.pos.z - this.pos.z) < 4;
    const want = this.listenTo && this.listenTo !== this ? this.angleTo(this.listenTo) : near ? this.angleTo(h) : this.heldA;
    this.angle = dampAngle(this.angle, want, 6, dt);
    this.animate(this.talking ? 'talk' : this.listenTo ? 'listen' : 'idle', dt, 0);
  }
  // being talked to: stop, turn to him, and the talk animation when it is the one speaking
  engagedTick(dt) {
    const h = this.game.hero;
    if (this.st !== 'sitin' && this.st !== 'seated') this.angle = dampAngle(this.angle, this.angleTo(h), 6, dt);
    const seated = this.st === 'seated' || this.st === 'sitin';
    this.rig.play(seated ? 'sit' : this.game.time < (this.flinchUntil613 || 0) ? 'hurt' : this.talking ? 'talk' : 'idle');   // (MAGIC-1: a ball or a strike close by: the recoil first, townreact613.js)
    this.placeRig();
    this.rig.update(dt, 0);
    if (seated) this.foldCoat();
    this.placeCarry(seated);
    this.sync();
  }

  // ---------------------------------------------------------------- the simulation (tier 0 and 1)
  tick(dt, tier) {
    const g = this.game, P = g.physics, W = this.W, s = this.stop;
    if (this.yieldT > 0 && !this.sit) { this.yieldTick(dt); return; }
    if (this.hold > 0) { this.hold -= dt; this.animate('idle', dt, 0); return; }
    if (this.st !== 'walk') this.separate(dt);
    // (TOWN-LIFE-3: a stop with `play` — the children's games, a broom at a doorstep — is run by townplay.js while it is
    //  there: dwelling, chatting with its mate or seated; walking to it and planning are this file's as before)
    if (s?.play && W.play && W.play.tick(this, dt, s)) return;
    switch (this.st) {
      case 'dwell': return this.dwellTick(dt, s);
      case 'pairwait': return this.pairTick(dt, s);
      case 'chat': return this.chatTick(dt, s);
      case 'knock': return this.knockTick(dt, s);
      case 'inside': return this.insideTick(dt, s);
      case 'sitin': case 'sitout': return this.sitTick(dt, s);
      case 'seated': return this.seatedTick(dt, s);
      case 'plan': return this.planTick(dt, s);
      case 'walk': return this.walkTick(dt, tier);
      default: this.st = 'dwell';
    }
  }
  // the pose for a stop's act
  actAnim(s) {
    if (s.id && standsAt(this.def.id, s.id)) return 'idle';   // (NO-AIR: nothing there a hand can be on: workhands.js AIR_STOPS)
    switch (s.act) {
      case 'tend': return 'kneelWork';
      case 'water': return 'potting';
      case 'draw': return 'reach';
      case 'browse': return 'tinker';
      case 'rest': return 'wipe';
      case 'put': return 'setDown';
      case 'knock': return 'tapTurn';
      case 'dip': return 'touchWater';
      case 'warm': return 'reach';   // (a hand held out to a heat post)
      // (the rooms' rounds name the rig's own work clips: they play as named, not as idle)
      default: return DIRECT_ACTS.has(s.act) ? s.act : 'idle';
    }
  }
  animate(anim, dt, speed) {
    this.rig.play(anim);
    this.placeRig();
    this.rig.update(dt, speed);
    if (anim === 'sit') this.foldCoat();
    this.placeCarry(anim === 'sit');
    this.sync();
  }
  // what it carries is set down on the seat beside it while it sits (held, it would hang through the bench), and taken up
  // again as it stands
  placeCarry(seated) {
    const m = this.carryMesh;
    if (!m) return;
    const root = this.rig.root, hand = this.rig.j?.armR?.hand;
    if (seated && m.parent !== root) {
      const sh = this.sitShape(), sc = root.scale.x, drop = CARRY_DROP[this.carrying] ?? 0.25;
      // (SITFIT-512: on the seat where this sit put the body's lowest point, so a sitter lifted onto the seat leaves it there)
      root.add(m); m.position.set(-Math.max(0.45, (this.bodyR || 0.45) + 0.1) / sc, (this.sit?.bottom ?? sh.bottom) / sc + drop, (sh.back + 0.22) / sc); m.rotation.set(0, 0, 0);
    } else if (!seated && hand && m.parent !== hand) {
      hand.add(m); m.position.set(0, this.carrying === 'sack' ? 0.1 : 0, this.carrying === 'sack' ? -0.02 : 0);
    }
  }
  // NO-AIR: the last step up to the thing a stop works at (as a knock's to its door), and back to the stop's slot before
  // it goes on. The slot is where its route ends, a walking body's berth off the thing; where the hands find nothing in
  // reach from there (workhands.js stands the action down: rig.standFor), the work is done an arm's length from the thing
  // instead (workStep: the place is free and level, the way to it too). Only then: a stop whose thing is in reach from
  // the slot is worked from the slot, as it always was. Not into a doorway's keep-out, not by one of the story's people
  // or where they are put, not onto another resident or the hero: then it stays at the slot.
  // stepFor: where, for this stop (kept with the stop until the story's flags change what stands there); with it
  // `need`: true once the slot has been found out of reach (the next time it steps up at once), false when the thing
  // was out of reach from the stepped place as well (it stays at the slot).
  stepFor(s, an = this.actAnim(s)) {
    if (s.seat || s.pair || s.door || s.play || s._gave || s.act === 'warm' || s.noStep) return null;
    const g = this.game, sig = storySig(g);
    if (s._st && s._st.sig === sig && s._st.an === an) return s._st.m;
    const W = this.W, keep = W.nav.keepOut || [];
    const ok = (x, z) => { if (W.doorDist(x, z) < 0.95) return false; for (const d of keep) if (Math.hypot(x - d.x, z - d.z) < d.r + 0.2) return false; return true; };
    const m = workStep(g, s.x, s.z, s.a, an, { y: g.physics.groundAt(s.x, s.z, this.groundHint(s.x, s.z)), ok, girth: this.bodyR, scale: this.rig.root.scale.y || 1 });
    s._st = { sig, an, m, need: undefined };
    return m;
  }
  // (whoever stands there now: the hero, the story's people — and where they are put — or another resident)
  stepFree(m) {
    const W = this.W, h = this.game.hero;
    if (Math.hypot(h.pos.x - m.x, h.pos.z - m.z) < 0.9) return false;
    for (const n of W.statics) if (Math.hypot(n.pos.x - m.x, n.pos.z - m.z) < 1.0 || (n.placed && n.placed.x != null && Math.hypot(n.placed.x - m.x, n.placed.z - m.z) < 1.0)) return false;
    for (const r of W.res) if (r !== this && r.present && !r.away && !r.inside && Math.hypot(r.pos.x - m.x, r.pos.z - m.z) < 0.8) return false;
    return true;
  }
  // (true: this frame was the step's)
  stepTick(dt, s) {
    let K = this.wk;
    if (K === undefined) {
      K = this.wk = null; this.wkTry = false;
      // (first onto the slot itself: a walk ends within a step of it, and the hands are placed from where the stop was set)
      const d0 = Math.hypot(s.x - this.pos.x, s.z - this.pos.z), works = STEP_ACTS.has(this.actAnim(s)) && !(s.seat || s.pair || s.door || s.play || s._gave || s.act === 'warm' || s.slotless);
      if (works && d0 > 0.04 && d0 < 0.4 && !this._onSlot && (!W298.on || this.bodyFree(s.x, s.z))) { this._onSlot = true; this.wk = { x: s.x, z: s.z, in: 0, go: true, back: false, slot: true }; return this.stepTick(dt, s); }
      this._onSlot = false;
      // (where to, is looked for only once it is seen stood down at the slot — dwellTick: what is drawn there is read, and
      //  a place nobody looks at is not drawn. Known from an earlier visit: at once)
      const T = s._st && s._st.sig === storySig(this.game) && s._st.an === this.actAnim(s) ? s._st : null, m = T && T.need ? T.m : null;
      if (!T && Math.hypot(s.x - this.pos.x, s.z - this.pos.z) < 0.7 && !(s.seat || s.pair || s.door || s.play || s._gave || s.act === 'warm' || s.noStep)) this.wkTry = true;
      else if (m && Math.hypot(s.x - this.pos.x, s.z - this.pos.z) < 0.7 && this.stepFree(m)) {
        K = this.wk = { x: m.x, z: m.z, in: 0, go: true, back: false };
        // (reached unseen — after a load, or in the abstract state: it is there already as it comes into view)
        if (this.arrivedAt === -9) { this.pos.x = m.x; this.pos.z = m.z; if (DBRK) this.stepFeet(); this.angle = this.targetAngle = s.a ?? this.angle; K.go = false; K.in = m.moved; this.sync(); }
      }
    }
    if (!K) return false;
    if (K.go || K.back) {
      const tx = K.back ? s.x : K.x, tz = K.back ? s.z : K.z, dx = tx - this.pos.x, dz = tz - this.pos.z, d = Math.hypot(dx, dz);
      // (pushed off it meanwhile — the hero walked into it: no step from wherever it is now)
      if (d > 1.7) { if (K.back) { this.wk = null; this.leave(); } else this.wk = null; return K.back; }
      const sp = Math.min(this.speed, 1.0) * clamp(d / 0.5, 0.4, 1), step = Math.min(d, sp * dt);
      if (d > 1e-4) { this.pos.x += dx / d * step; this.pos.z += dz / d * step; if (DBRK) this.stepFeet(S1412 && K.slot ? 0 : 0.04); }   // (SMALL-1412: onto the slot, never under the ground there)
      // (after a hop along its work — arrived — the last few centimetres onto the slot are a sidestep: it turns to the work)
      if (K.slot && this.hop && this.targetAngle != null) this.angle = dampAngle(this.angle, this.targetAngle, 4, dt);
      // (WALK-613: a step onto its work's slot turns no faster than a walking turn, and in its last 0.3 m keeps its heading:
      //  pressed by its neighbours round a crowded slot — the Hamalayi's well, chapter 7 — the way to a slot a hand away
      //  swung with every push, and it shook 8-25° a frame; the last step onto its own slot, under 0.4 m, is a sidestep: it
      //  turned back to it the moment it stopped)
      else if (WALK613 && W298.on) { if (d > 0.3 && !K.slot) { const a1 = dampAngle(this.angle, Math.atan2(dx, dz), 9, dt), da = Math.atan2(Math.sin(a1 - this.angle), Math.cos(a1 - this.angle)), mt = W298.MAX_TURN * dt; this.angle += clamp(da, -mt, mt); } }
      else if (d > 0.08) this.angle = dampAngle(this.angle, Math.atan2(dx, dz), 9, dt);
      if (d - step < 0.02) {
        this.pos.x = tx; this.pos.z = tz;
        if (K.back) { this.wk = null; this.gait = 0; this.animate('idle', dt, 0); this.leave(); return true; }
        // (SMALL-1412: the step onto the slot is the walk's last few centimetres: its feet are not left under the ground
        //  there, all the way and at the last snap onto the slot (Corin's greens stall on Principal Island's 34 % slope: 4-4.5
        //  cm under it for the whole stop, the step lagging the slope and the snap unfollowed). Over it the 4 cm leeway stays
        //  as before: the stepped place's height is planned from it — Grum at Lhar's cart, tests/work-step.mjs)
        if (K.slot) { if (S1412 && DBRK) this.stepFeet(0); this.wk = undefined; this.arrivedAt = this.game.time - (this.hop ? 1.2 : 0.9); this.animate('idle', dt, 0); return true; }   // (on the slot: now as an arrival there)
        K.go = false; K.in = Math.hypot(K.x - s.x, K.z - s.z); this.arrivedAt = this.game.time - 0.9;
      }
      this.gait += (sp - this.gait) * Math.min(1, dt * 8);
      this.animate('walk', dt, Math.max(0.3, this.gait));
      return true;
    }
    return false;
  }
  // DESERT-BREAK (FEEDBACK-REGISTRY row 343): workSpot lets the stepped place be up to 0.2 m above or below the slot,
  // and the step moved only x and z: Sefna, at her washing line on Kesh's slope (the core chapter), worked 0.2 m in the
  // air. On the way and at the place the feet follow the ground under them (looked for from just above the feet, so a
  // deck or a floor stays the surface). `?desertbreak=old`: the slot's height all the way.
  // (kept within 4 cm of it, not snapped: a rise of a hand's width under a cart's step stays as the hands' layer planned it — tests/work-step.mjs)
  stepFeet(under = 0.04) { const P = this.game.physics, y = P.groundAt(this.pos.x, this.pos.z, this.pos.y + 0.3); if (y > -1e8 && Math.abs(y - this.pos.y) <= 0.3) this.pos.y = clamp(this.pos.y, y - under, y + 0.04); }
  dwellTick(dt, s) {
    const h = this.game.hero;
    if (this.stepTick(dt, s)) return;
    // it turns to whoever comes close (as the story's own people do), else to what the stop looks at
    // (STOP-TURN, 8.11.2026: the stop first, then the turn. Turning at once on arrival, a stop that ended facing away from
    //  its view (Oda by the bench she does not sit on: 140°) became one move of five steps; now it stands in its two steps
    //  and turns 1.2 s later, a turn of its own (the rig's stepping turn). A small turn (< 0.3 rad) goes on at once)
    const dh = this.distTo(h), want = dh < 3.0 && !s.act?.match(/tend|water|draw|warm/) ? this.angleTo(h) : this.targetAngle;
    const settling = this.game.time - (this.arrivedAt ?? -9) < 1.2 && want != null && Math.abs(Math.atan2(Math.sin(want - this.angle), Math.cos(want - this.angle))) > 0.3;
    if (want != null && !settling) {
      // (WALK-298 follow-up, the tester: "more natural movement": a stop's big turn — 170° to face the bench's way — began at
      //  12 rad/s, a spin on the spot; now at most STAND_TURN rad/s, about half a turn a second; a small one as before)
      const a0 = this.angle; this.angle = dampAngle(this.angle, want, 4, dt);
      if (W298.on) { const d = Math.atan2(Math.sin(this.angle - a0), Math.cos(this.angle - a0)), m = W298.STAND_TURN * dt; if (Math.abs(d) > m) this.angle = a0 + Math.sign(d) * m; }
    }
    // in the way of a door or of someone the story put here: move on soon
    this.tmr -= dt;
    this.keepClear(dt, s);
    // (a stop with `gest`: now and then a shrug or a sigh over the dry well, a breath out at the warm post)
    if (s.gest && (this.gestT -= dt) <= 0) { this.rig.doGesture(s.gest[Math.floor(this.rnd() * s.gest.length)]); this.gestT = 3 + this.rnd() * 4; }
    if (this.tmr <= 0) { if (this.wk && this.wk.in > 0.01) { this.wk.back = true; this.tmr = 0; } else this.leave(); }   // (stepped up to its thing: first back to the slot, stepTick)
    this.rig.handsFree = s.act === 'warm';   // (a hand held out to a heat post's warmth is not on it: workhands.js leaves it be)
    // (NO-AIR 3: the work begins once it faces its thing. Begun while still turning — it arrives heading the way it walked —
    //  the hands' layer looked for the thing along the wrong line, found nothing and stood the action down for the whole
    //  stop; and turned to Twinsen it worked at the air beside him. It stands while it turns, and stands turned to him)
    //  (faced: within two degrees, and then exactly — the hands are placed along the stop's own line)
    const an = this.actAnim(s), off = an === 'idle' || this.targetAngle == null ? 0 : Math.abs(Math.atan2(Math.sin(this.targetAngle - this.angle), Math.cos(this.targetAngle - this.angle))), faced = off < 0.04;
    if (faced && off > 0 && want === this.targetAngle) this.angle = this.targetAngle;
    this.animate(faced ? an : 'idle', dt, 0);
    // (NO-AIR: stood down — nothing in reach from here. From the slot: the last step up to the thing, now and at once the
    //  next time. From the stepped place too: it keeps to its slot the next time)
    if (this.rig.standFor && !s._gave) {
      if (this.wkTry) { this.wkTry = false; const m = this.stepFor(s); if (m && this.stepFree(m)) { s._st.need = true; this.wk = { x: m.x, z: m.z, in: 0, go: true, back: false }; } else if (m) s._st = null; else if (s._st) s._st.need = false; }   // (somebody in the way: asked again the next time; nothing to step up to: it keeps to its slot)
      else if (this.wk && !this.wk.go && !this.wk.back && this.wk.in > 0.01 && s._st) s._st.need = false;
    }
  }
  // a pair meets: each waits for the other, then they talk (the one who sees the other waiting starts it; the other joins)
  pairTick(dt, s) {
    const P = this.W.pair(s.pair), mate = this.W.res.find((r) => r.def.id === s.mate);
    this.waitT += dt;
    this.angle = dampAngle(this.angle, mate ? this.angleTo(mate) : this.targetAngle ?? this.angle, 5, dt);
    if (mate?.st === 'chat' && P.until > this.game.time) { this.st = 'chat'; this.chatInit(s); }
    else if (mate && mate.st === 'pairwait') {
      P.until = this.game.time + this.tmr; P.speaker = this.def.id; P.turnT = 1.5 + this.rnd() * 2;
      this.st = 'chat'; this.chatInit(s);
    } else if (this.waitT > 45) { P.ready.delete(this.def.id); this.note('mate never came'); this.leave(); return; }
    this.animate('idle', dt, 0);
  }
  chatInit(s) { this.W.pair(s.pair).ready.delete(this.def.id); this.chatT = 0; this.gestT = 1 + this.rnd() * 2; }
  chatTick(dt, s) {
    const g = this.game, P = this.W.pair(s.pair), mate = this.W.res.find((r) => r.def.id === s.mate);
    this.angle = dampAngle(this.angle, mate ? this.angleTo(mate) : this.angle, 5, dt);
    const mine = P.speaker === this.def.id;
    if (mine) {
      P.turnT -= dt;
      if (P.turnT <= 0) { P.speaker = s.mate; P.turnT = 2.2 + this.rnd() * 2.6; }
    }
    // the speaker talks (the talk pose gestures; the mouth opens and closes in words and breaths), the other listens and nods
    this.chatT += dt;
    if (mine) {
      const w = Math.sin(this.chatT * 13.1) * Math.sin(this.chatT * 7.3 + 1.2), breath = Math.sin(this.chatT * 2.3) > -0.35 ? 1 : 0.15;
      this.rig.speakMouth(clamp(0.3 + 0.6 * Math.abs(w), 0, 1) * breath, 0.3 * Math.sin(this.chatT * 5));
      this.animate('talk', dt, 0);
    } else {
      this.gestT -= dt;
      if (this.gestT <= 0) { this.rig.doGesture(this.rnd() < 0.7 ? 'nod' : 'shrug'); this.gestT = 2 + this.rnd() * 3; }
      this.animate('listen', dt, 0);
    }
    if (g.time >= P.until) { this.note('chat over'); this.leave(); }
  }
  knockTick(dt, s) {
    // at its own door: a hand to the latch, a step in, gone for a while
    // (NO-AIR: first the last step up to the door, so that the hand is on it: its stop is where the route ends, a
    //  walking body's berth off the wall and out of any arm's reach of the leaf; the step in is that much shorter)
    if (this.kGo === undefined) {
      // (kept with the stop for where it arrived, until the story's flags change: the look at what is drawn is not free)
      const key = storySig(this.game) + '|' + Math.round(this.pos.x * 10) + '|' + Math.round(this.pos.z * 10);
      if (s._kn?.key !== key) s._kn = { key, m: s.act === 'noknock' ? null : knockStep(this.game, this.pos.x, this.pos.z, this.angle, { y: this.pos.y, girth: this.bodyR, scale: this.rig.root.scale.y || 1 }) };
      const m = s._kn.m;
      this.kGo = m ? m.moved : 0; this.kIn = 1.1 * Math.max(0.3, 1 - this.kGo / 0.55);   // (a door two metres off — the islands', Zeelich's — is walked up to)
    }
    if (this.kGo > 0.005) {
      const step = Math.min(this.kGo, dt * 1.1); this.kGo -= step;
      this.pos.x += Math.sin(this.angle) * step; this.pos.z += Math.cos(this.angle) * step;
      this.animate('walk', dt, 1.1);
      return;
    }
    this.tmr -= dt;
    if (this.tmr > 0.5 || s.act === 'noknock') this.animate('tapTurn', dt, 0);
    else {
      const k = 1 - this.tmr / 0.5, step = dt * (this.kIn ?? 1.1);
      this.pos.x += Math.sin(this.angle) * step; this.pos.z += Math.cos(this.angle) * step;
      this.animate('walk', dt, 1.1);
    }
    if (this.tmr <= 0) this.goInside(s);
  }
  goInside(s) {
    this.inside = true; this.insideT = s.dur ? s.dur[0] + (s.dur[1] - s.dur[0]) * this.rnd() : 10; this.st = 'inside';
    this.setPresent(false);
    this.note('in');
  }
  insideTick(dt, s) {
    this.insideT -= dt;
    if (this.insideT > 0) return;
    // it comes out where it went in (the front of its door), a moment's pause, and on
    this.inside = false; this.setPresent(true);
    this.placeAtSlot(s);
    showing(this);   // (POPIN-240: on the doorstep in sight: it fades in)
    this.st = 'dwell'; this.tmr = 1.2; this.targetAngle = null;
    this.note('out');
  }
  placeAtSlot(s) {
    this.pos.set(s.x, this.game.physics.groundAt(s.x, s.z, this.groundHint(s.x, s.z)), s.z);
    this.angle = s.a + Math.PI; this.targetAngle = null; this.sync();
  }
  sitTick(dt, s) {
    const S = this.sit; S.t += dt;
    const k = clamp(S.t / S.dur, 0, 1), e = k * k * (3 - 2 * k);
    const st = this.st;
    if (S.a != null) this.angle = dampAngle(this.angle, S.a, 7, dt);
    // onto the seat (its height, SOLID-NPC: seatPose) as the sit pose comes in, off it as the stand comes
    const a = S.from, b = S.to;
    this.pos.x = a.x + (b.x - a.x) * e; this.pos.z = a.z + (b.z - a.z) * e;
    const ky = S.down ? clamp((k - 0.3) / 0.7, 0, 1) : clamp(k / 0.6, 0, 1), ey = ky * ky * (3 - 2 * ky);
    this.pos.y = S.ya + (S.yb - S.ya) * ey;
    if (st === 'sitin') this.animate(k > 0.35 ? 'sit' : 'idle', dt, 0);
    else this.animate(k < 0.55 ? 'sit' : 'idle', dt, 0);
    if (k >= 1) {
      if (st === 'sitin') { this.st = 'seated'; this.note('seated'); }
      else { this.sit = null; this.arrivedAfterStand(); }
    }
  }
  seatedTick(dt, s) {
    this.tmr -= dt;
    this.animate('sit', dt, 0);
    if (this.tmr > 0) return;
    // (SHAREBENCH-512: up only where there is room; it looks again every half second. One standing by the bench stays its
    //  stop's time, up to 40 s: after a minute it gets up as before, so nobody who never moves keeps it seated for good)
    if (SHARE && (this.benchWait ?? 0) < 60) {
      const to = this.standSpot(s);
      if (!to) { this.tmr = 0.5; this.benchWait = (this.benchWait ?? 0) + 0.5; return; }
      this.standUp(s, to); return;
    }
    this.standUp(s);
  }
  arrivedAfterStand() {
    this.angle = this.targetAngle = this.angle;
    this.st = 'dwell'; this.tmr = 0;   // (straight on: the sitting was the stop)
    this.leave();
  }
  // a door or one of the story's people it is standing close to for too long
  keepClear(dt, s) {
    if (s.seat || s.door) return;
    const W = this.W; let near = W.doorDist(this.pos.x, this.pos.z) < 0.9;
    for (const n of W.statics) if (!near && Math.hypot(n.pos.x - this.pos.x, n.pos.z - this.pos.z) < 1.0) { near = true; break; }
    if (near) { this.clearT = (this.clearT || 0) + dt; if (this.clearT > 5) { this.clearT = 0; this.tmr = Math.min(this.tmr, 0); this.note('made room'); } } else this.clearT = 0;
  }

  // ---------------------------------------------------------------- planning and walking
  planTick(dt, s) {
    this.planT += dt;
    // (HAMA-POLISH-1, feedback-guard ch07 WALK: it keeps the heading it has while its leg is planned. targetAngle is still
    //  the stop it leaves (a tag stop faces its lawn's middle, a play turns the child away from it): a child leaving its game
    //  turned toward that at 3/s, then back to its path as the walk began, a quick back-and-forth of 25-31 degrees.
    //  Every stop it arrives at sets its own way again; ?hamapolish1=old: as before)
    if (!HP1) this.angle = dampAngle(this.angle, this.targetAngle ?? this.angle, 3, dt);
    this.animate('idle', dt, 0);
    const j = this.job;
    if (!j || !j.done) { if (this.planT > 40) { this.note('plan timed out'); this.arrivedElsewhere(); } return; }
    if (!j.ok || !j.pts || j.pts.length < 1) { this.noRoute(); return; }
    this.startWalk(j.pts);
  }
  noRoute() {
    this.noPath = (this.noPath || 0) + 1;
    this.note('no route to ' + (this.stop.id || '?'));
    if (this.noPath >= 2) { this.noPath = 0; this.arrivedElsewhere(); return; }
    this.planTo(this.stop, null);
  }
  // it cannot get to the stop: it stays where it is and has its stop's time here instead, then goes on with the round
  // (it looks the way the stop looks, turning as at any stop once it has settled: it kept the last stop's heading, and
  //  Tavi, given up on the shelf behind the café's counter, stood with his back to it — interior-life, 22.11)
  arrivedElsewhere() {
    const s = this.stop;
    this.st = 'dwell'; this.tmr = 2 + this.rnd() * 3; this.stops[this.ri] = { ...s, seat: null, door: null, pair: null, act: 'idle', _gave: true, slotless: true, _orig: s._orig || s };
    this.path = null; this.job = null; this.wk = undefined;
    this.arrivedAt = this.game.time;
    const a = s.seat ? s.seat.a : s.a; if (a != null) this.targetAngle = a;
  }
  startWalk(pts) {
    this.path = pts; this.wi = 0; this.walkFrom = { x: this.pos.x, z: this.pos.z };
    // (the first point is the cell it started in: skip it when it is behind)
    if (pts.length > 1 && Math.hypot(pts[0].x - this.pos.x, pts[0].z - this.pos.z) < 0.9) this.wi = 1;
    this.st = 'walk'; this.stuckT = 0; this.noPath = 0; this.lastPos = { x: this.pos.x, z: this.pos.z, t: this.game.time }; this.waitT = 0;
    this.sAv = null; this.sV = null; this.heldT = 0; this.heldTaken = false; this.walkAn = this.gait > W298.WALK_ON;   // (WALK-298: its steering round others starts afresh)
  }
  // along the path to the stop's slot, round whoever is in the way
  walkTick(dt, tier) {
    const g = this.game, P = g.physics, W = this.W, s = this.stop, path = this.path, N = W298.on;
    if (!path) { this.st = 'dwell'; return; }
    while (this.wi < path.length - 1 && Math.hypot(path[this.wi].x - this.pos.x, path[this.wi].z - this.pos.z) < 0.55) this.wi++;
    if (ORBIT && this.wi < path.length - 1) {   // (only once it has been held by that corner ORBIT_T s: passing someone near a corner it keeps its route)
      const p = path[this.wi], held = Math.hypot(p.x - this.pos.x, p.z - this.pos.z) < ORBIT_R && this.cornerTaken(p);
      if (this.orbWi !== this.wi) { this.orbWi = this.wi; this.orbT = 0; }
      this.orbT = held ? this.orbT + dt : 0;
      if (this.orbT > ORBIT_T) { this.wi++; this.orbT = 0; this.note(`round ${p.x.toFixed(1)},${p.z.toFixed(1)}: someone stands on that corner`); }
    }
    const last = this.wi >= path.length - 1;
    const bx = last ? s.x : path[this.wi].x, bz = last ? s.z : path[this.wi].z;
    const gx = bx - this.pos.x, gz = bz - this.pos.z, d = Math.hypot(gx, gz);
    if (last && (d < 0.35 || (d < 0.6 && this.stuckT > 0.7))) { this.arrived(s); return; }   // (held up a step short of its slot by a bench's edge or a bin: that is the stop)
    // (WALK-298: its stop is right by someone — the bench it walks to is taken, the sitter in front of it; another stands on
    //  its slot — and it can come no nearer: it stands where it is, as at its stop. Not at a door: it waits for the doorway)
    // (USESPOT-612: never where Twinsen stands to use something: Pell, her queue place taken, stood on the terminal's board spot)
    if (N && last && this.heldT > (s.door ? 6 : W298.HOLD) && (d < W298.STOP_R || (this.heldTaken && d < W298.TAKEN_R)) && !(d > 0.35 && W.useSpotNear?.(this.pos.x, this.pos.z))) { this.arrived(s, false, true); return; }
    // it steers for a point a little way ahead on the route's own line (not for the corner itself): after a sidestep round
    // someone it comes back to the line the route was checked along, instead of cutting across whatever lies between
    const ax0 = this.wi > 0 ? path[this.wi - 1].x : this.walkFrom.x, az0 = this.wi > 0 ? path[this.wi - 1].z : this.walkFrom.z;
    const sdx = bx - ax0, sdz = bz - az0, sL = Math.hypot(sdx, sdz) || 1;
    const kk = clamp(((this.pos.x - ax0) * sdx + (this.pos.z - az0) * sdz) / (sL * sL), 0, 1);
    const look = Math.min(sL, kk * sL + 1.4) / sL;
    const tx = ax0 + sdx * look, tz = az0 + sdz * look;
    let dx = tx - this.pos.x, dz = tz - this.pos.z, dl = Math.hypot(dx, dz);
    if (dl < 0.05) { dx = gx; dz = gz; dl = Math.max(d, 1e-4); }
    const ux = dx / dl, uz = dz / dl;
    // ------------------------------------------------ avoidance: the right-hand rule (everyone sidesteps the same way, so
    // two who meet head on pass), room round everyone, slow or wait when someone stands in the way
    let ax = 0, az = 0, slow = 1, blocked = false, mx = 0, mz = 0;   // (WALK-298: m: round the other residents, eased below)
    for (const b of W.others(this, _others)) {
      const rx = this.pos.x - b.pos.x, rz = this.pos.z - b.pos.z, dd = Math.hypot(rx, rz);
      const rr = (this.bodyR || 0.45) + (b.bodyR ?? b.radius ?? 0.45) + (b.isHero ? 0.75 : b.ambient ? 0.35 : 0.8), reachD = rr + 1.1;
      if (dd > reachD || dd < 1e-3) continue;
      const w = (reachD - dd) / reachD, ahead = (-rx * ux - rz * uz) / dd;   // > 0: in front of it
      if (ahead > 0.1) {
        // (BENCHES-1: round the hero or a story person it steps to the usual side unless that side is the more crowded — a
        //  wall or a trunk at the two places it would pass through, or someone else standing by them: Twinsen in the 2.2 m
        //  gap between the south house's corner and the original's tree, which the lane's old bench used to close (the child
        //  stepped into the wall and waited), or between Twinsen and Sphero at the square's south corner (a wide circle).
        //  The same round a resident standing still (Ume by a bench she does not sit on: Pico stepped in between her and the
        //  bench and stuck); two walking residents keep the one rule, so two who meet head on pass. The side is chosen once,
        //  as it comes up to them along its route, and kept while they stay in its way: chosen again from where it has stepped
        //  to, it turned back and forth, wedged between Twinsen and Gilbert by the well)
        // (WALK-298: round another resident, walking ones too, the side is kept while it passes; with the same room both
        //  ways, the side away from them — the right-hand rule's side could be the one they stand on, and the step
        //  aside then went straight at them. Two who meet head on see each other on the same side, so they still pass)
        let side = 1;
        if (!b.ambient || b.st !== 'walk' || N) {
          const ms = (this.passSides ||= new Map());
          let mem = ms.get(b);
          const away = () => ((b.pos.x - this.pos.x) * -uz + (b.pos.z - this.pos.z) * ux > 0.15 ? -1 : 1);
          if (mem && g.time - mem.t < 1.0) side = mem.side;
          else if (N && b.ambient && b.st === 'walk') {
            side = away();
            // (ORBIT-5.12: its side to pass is a wall — Brix down the lane by the house front, Tobb coming up it: he stepped
            //  into the wall and the two stood nose to nose until both gave their stops up. It keeps to the wall and lets
            //  the other pass on its own side)
            if (ORBIT) { const me = this.bodyR || 0.45, o2 = me + 0.5, y = this.pos.y + 0.05; if (P.blockedAt(this.pos.x - uz * o2 * side, this.pos.z + ux * o2 * side, y, me)) side = 0; }
          }
          else {
            const me = this.bodyR || 0.45, o = (b.bodyR ?? b.radius ?? 0.45) + me + 0.1, y = this.pos.y + 0.05;
            const crowd = (sd) => { let n = 0; for (let k = 1; k <= 2; k++) { const px = b.pos.x - uz * o * k * sd, pz = b.pos.z + ux * o * k * sd;
              if (P.blockedAt(px, pz, y, me)) n += 2;
              for (const c of _others) if (c !== b && !c.ambient && Math.hypot(c.pos.x - px, c.pos.z - pz) < me + (c.bodyR ?? c.radius ?? 0.45) + 1.3) n += 2; } return n; };   // (a person by it as much as a wall: it keeps a berth of 0.8 m from them, and half a metre more to pass between)
            const c1 = crowd(1), c2 = crowd(-1);
            if (c1 > c2) side = -1;
            else if (N && b.ambient && c1 === c2) side = away();
            // (SUITE-SWEEP-612b: round Twinsen standing clearly on the right-hand side — half a metre or more off its line —
            //  it steps to the other: the courier stepped toward him, walked into him and stood there. Nearly dead ahead, the
            //  usual side as before)
            else if (N && PASSSIDE612B && b.isHero && c1 === c2 && (b.pos.x - this.pos.x) * -uz + (b.pos.z - this.pos.z) * ux > 0.5) side = -1;
          }
          if (mem) { mem.side = side; mem.t = g.time; } else ms.set(b, { side, t: g.time });   // (WC-4: kept, not made anew each frame)
        }
        if (N && b.ambient) { mx += -uz * w * 1.7 * side; mz += ux * w * 1.7 * side; } else { ax += -uz * w * 1.7 * side; az += ux * w * 1.7 * side; }
        if (side === 0) slow = Math.min(slow, 0.15);   // (ORBIT-5.12: walled on its side: it waits while the other passes)
        const gap = dd - rr;
        // (the hero and the story's people it waits for; another resident standing about it just steps round, slowly)
        if (ahead > 0.55 && gap < 1.0) { slow = Math.min(slow, Math.max(b.ambient ? 0.45 : 0, clamp(gap / 1.0, 0.0, 1))); if (gap < 0.3 && !b.ambient) blocked = true; }
      }
      if (N && b.ambient) { mx += (rx / dd) * w * 0.9; mz += (rz / dd) * w * 0.9; } else { ax += (rx / dd) * w * 0.9; az += (rz / dd) * w * 0.9; }
    }
    // (WALK-298: the reaction to the other residents is eased over TAU s; the route's own way, and the way round the hero
    //  and the story's people — BENCHES-1's, as before — are not)
    if (N) { const S = this.sAv || (this.sAv = { x: mx, z: mz }), k = 1 - Math.exp(-dt / W298.TAU); S.x += (mx - S.x) * k; S.z += (mz - S.z) * k; ax += S.x; az += S.z; }
    let vx = ux + ax, vz = uz + az;
    const vl = Math.hypot(vx, vz) || 1; vx /= vl; vz /= vl;
    // never into someone's reach: the hero's and the story's people (they stand where they are put), and never into another resident (SOLID-NPC); no component of the
    // move goes toward them inside 1.15 m, and inside 0.95 m it steps back
    // (WALK-298: the rule comes in over a band of BAND m outside that line, not at it: switched on and off as it walked
    //  along someone's rim, the way it wanted to go jumped from frame to frame. The bodies themselves are kept apart by
    //  moveClear, at the girths, as before)
    let nearD = 1e9, nbx = 0, nbz = 0, nb = null, nbHard = 0;   // (WALK-298: the nearest body that holds it, and the way from it to this one)
    const BAND = N ? W298.BAND : 0;
    for (const b of _others) {
      const rx = this.pos.x - b.pos.x, rz = this.pos.z - b.pos.z, dd = Math.hypot(rx, rz), hard = (this.bodyR || 0.45) + (b.bodyR ?? b.radius ?? 0.45) + (b.ambient ? 0.05 : 0.3);
      if (dd >= hard + BAND || dd < 1e-3) continue;
      if (dd >= hard && !b.ambient) continue;   // (the band: round another resident only)
      const nx = rx / dd, nz = rz / dd, into = -(vx * nx + vz * nz), f = N && b.ambient ? Math.min(1, (hard + BAND - dd) / BAND) : 1;
      if (into > 0) { vx += nx * into * f; vz += nz * into * f; }
      if (dd < hard - 0.15) { vx += nx * 0.7; vz += nz * 0.7; }
      if (N && dd < hard && dd < nearD) { nearD = dd; nbx = nx; nbz = nz; nb = b; nbHard = hard; }
    }
    // (WALK-298: the rule above can leave next to nothing of the way it wants to go — it was heading straight at someone. Its
    //  heading is not turned to what is left over (that direction is noise: it flipped back and forth ~10 times a second).
    //  At its stop it stands (held); on the way it slides round them on its side)
    let held = false;
    if (N) {
      if (Math.hypot(vx, vz) < W298.COLLAPSE && nb) {
        // (its slot itself is in their way — the bench's slot, its sitter in front of it: no way round leads there)
        const taken = last && Math.hypot(s.x - nb.pos.x, s.z - nb.pos.z) < nbHard + 0.1;
        if (last && (d < W298.STOP_R || (taken && d < W298.TAKEN_R))) { held = true; this.heldTaken = taken; }
        else {
          // (along their rim: the way that goes on toward its route; straight at them, the side it chose to step to)
          const sd = this.passSides?.get(nb)?.side ?? 1, qx = -uz * sd, qz = ux * sd;
          let t1x = -nbz, t1z = nbx; const du = t1x * ux + t1z * uz;
          if (du < -0.1 || (Math.abs(du) <= 0.1 && t1x * qx + t1z * qz < 0)) { t1x = -t1x; t1z = -t1z; }
          vx = t1x; vz = t1z;
        }
      }
      this.heldT = held ? (this.heldT || 0) + dt : Math.max(0, (this.heldT || 0) - dt * 0.5);
      // (and the way it heads is eased over TAU_V s: what it answers is where it means to go, not each frame's sum)
      const V = this.sV || (this.sV = { x: vx, z: vz }), k = 1 - Math.exp(-dt / W298.TAU_V);
      V.x += (vx - V.x) * k; V.z += (vz - V.z) * k;
    }
    let sp = held ? 0 : this.speed * slow * (last ? clamp(d / 1.2, 0.35, 1) : 1);
    if (SLOWMO && !held) {   // (SLOWMO-1712: walk or stand, never creep)
      const f = slow * (last ? clamp(d / 0.6, 0.7, 1) : 1);
      if (f < 0.5) { sp = 0; blocked = true; } else sp = this.speed * Math.max(f, 0.7);
    }
    if (blocked) { this.waitT += dt; if (this.waitT > 3) sp = Math.max(sp, this.speed * (SLOWMO ? 0.7 : 0.45)); }   // (it eases round after a while)
    else this.waitT = Math.max(0, this.waitT - dt);
    this.vel += (sp - this.vel) * Math.min(1, dt * 4);
    // ------------------------------------------------ move by the game's own collision rules
    const x0 = this.pos.x, z0 = this.pos.z, want = !N ? Math.atan2(vx, vz) : held || Math.hypot(this.sV.x, this.sV.z) < 0.25 ? this.angle : Math.atan2(this.sV.x, this.sV.z);
    if (N) {   // (WALK-298: and turns no faster than MAX_TURN rad/s — a walking person's turn, not a snap round)
      const a1 = dampAngle(this.angle, want, 7, dt), da = Math.atan2(Math.sin(a1 - this.angle), Math.cos(a1 - this.angle)), m = W298.MAX_TURN * dt;
      this.angle += clamp(da, -m, m);
    } else this.angle = dampAngle(this.angle, want, 7, dt);
    const dAng = Math.abs(Math.atan2(Math.sin(want - this.angle), Math.cos(want - this.angle)));
    const align = Math.max(0.15, Math.cos(Math.min(1.4, dAng)));
    const step = this.vel * dt * align;
    if (step > 1e-4) this.moveClear(Math.sin(this.angle) * step, Math.cos(this.angle) * step, _others);
    P.fall(this, dt);
    const v = dt > 0 ? Math.hypot(this.pos.x - x0, this.pos.z - z0) / dt : 0;
    this.gait += (v - this.gait) * Math.min(1, dt * 8);
    const walkA = this.walkClip(N);
    this.animate(walkA ? 'walk' : 'idle', dt, walkA ? this.gait : 0);
    if (this.W.debug) this.dbg = { slow: +slow.toFixed(2), blocked, sp: +sp.toFixed(2), v: +v.toFixed(2), d: +d.toFixed(2), wi: this.wi, n: path.length, stuck: +this.stuckT.toFixed(1), vel: +this.vel.toFixed(2), held, want: +want.toFixed(3) };   // (tests: what it was doing)
    // ------------------------------------------------ stuck: it wants to go and does not get anywhere
    // (WALK-298: wanting to go is any pace it asks for, not only above 0.3 of its own: slowed for someone in its way and on
    //  the last metre to its stop it asked for less, and never counted as stuck — it stayed there for good)
    // (SUITE-SWEEP-612b: held up by Twinsen or a story person, easing on after 3 s and still not getting anywhere, it is
    //  stuck too: it stood behind him for good, and unstick plans its way round him)
    if (sp > (N ? 0.12 : 0.3) * this.speed && v < 0.25 * sp && (!blocked || (ROUNDHERO612B && this.waitT > 3))) this.stuckT += dt; else this.stuckT = Math.max(0, this.stuckT - dt * 0.5);
    if (this.stuckT > 1.4) this.unstick();
  }
  // SOLID-NPC: a step by the physics that never takes it into anyone's body (the hero's, the story's people's, another
  // resident's: the two girths, bodyR): the part of the step toward someone it touches is dropped (it slides round
  // them), and a step that still ends inside someone, closer than it was, is not taken
  moveClear(dx, dz, others) {
    const P = this.game.physics, x0 = this.pos.x, z0 = this.pos.z, me = this.bodyR || 0.45;
    for (const b of others) {
      const R = me + (b.isHero ? b.radius : (b.bodyR ?? b.radius ?? 0.45)), rx = x0 - b.pos.x, rz = z0 - b.pos.z, d = Math.hypot(rx, rz);
      if (d >= R + Math.hypot(dx, dz) + 0.02 || d < 1e-4) continue;
      const nx = rx / d, nz = rz / d, into = -(dx * nx + dz * nz);
      if (into > 0 && d < R + into + 0.02) { dx += nx * into; dz += nz * into; }
    }
    P.move(this, dx, dz);
    // indoors, low furniture (a chair, a stool: under STEP_UP, so the physics lets a body over it) is walked round, not
    // through: the route keeps 0.3 m from it (walknav lowR), but a sidestep round someone could carry a body into it —
    // Mrs Lomba, giving way to Old Ressa between the terminal's café table and the wall, walked into its chair. A step
    // that goes further into one is not taken; along one axis, if that does not
    if (this.W.indoor) {
      const x1 = this.pos.x, z1 = this.pos.z, d0 = this.lowDepth(x0, z0) + 1e-4;
      if (this.lowDepth(x1, z1) > d0) {
        const y = this.pos.y, w0 = P.overlapAt(x0, z0, y, this.radius) + 1e-4, ok = (x, z) => this.lowDepth(x, z) <= d0 && P.overlapAt(x, z, y, this.radius) <= w0;
        if (ok(x1, z0)) this.pos.z = z0;
        else if (ok(x0, z1)) this.pos.x = x0;
        else { this.pos.x = x0; this.pos.z = z0; }
      }
    }
    for (const b of others) {
      const R = me + (b.isHero ? b.radius : (b.bodyR ?? b.radius ?? 0.45));
      const d1 = Math.hypot(this.pos.x - b.pos.x, this.pos.z - b.pos.z), d0 = Math.hypot(x0 - b.pos.x, z0 - b.pos.z);
      if (d1 < R - 0.01 && d1 < d0 - 1e-4) { this.pos.x = x0; this.pos.z = z0; return; }
    }
  }
  // how far a point (0.15 m round it: the legs) is into low furniture at its feet: a chair, a stool, a low table (walknav
  // lowBrick's kind: 0.25–0.7 m over the floor; a route keeps 0.3 m from it at its cells' middles, 0.18 m between them)
  lowDepth(x, z) {
    const P = this.game.physics, y = this.pos.y;
    let d = 0;
    for (const c of P.near(x, z)) {
      if (!c.enabled || c.stair || c.top - y < 0.25 || c.top - y > 0.7 || c.bottom > y + 0.4) continue;
      const p = P._push(c, x, z, 0.15);
      if (p) d = Math.max(d, Math.hypot(p.x, p.z));
    }
    return d;
  }
  // WALK-298: is (x, z) clear of everyone's body (the hero's, the story's people's, the other residents': SOLID-NPC's girths)?
  bodyFree(x, z) {
    const me = this.bodyR || 0.45, W = this.W, h = this.game.hero, hit = (b, R) => Math.hypot(b.pos.x - x, b.pos.z - z) < me + R - 0.01;
    if (hit(h, h.radius)) return false;
    for (const n of W.statics) if (hit(n, n.bodyR ?? n.radius ?? 0.45)) return false;
    for (const r of W.res) if (r !== this && r.present && !r.away && !r.inside && hit(r, r.bodyR ?? 0.45)) return false;
    return true;
  }
  // standing about (not seated, not walking: a stop, a chat, a wait), it steps out of another resident it overlaps, at a
  // shuffle (two whose stops lie close stand side by side, not inside each other); through the physics
  separate(dt) {
    if (this.sit || this.inside || this.engaged) return;
    const me = this.bodyR || 0.45;
    let px = 0, pz = 0;
    for (const r of this.W.res) {
      if (r === this || !r.present || r.inside || r.away) continue;
      const R = me + (r.bodyR || 0.45), rx = this.pos.x - r.pos.x, rz = this.pos.z - r.pos.z;
      if (Math.abs(rx) >= R || Math.abs(rz) >= R) continue;
      const d = Math.hypot(rx, rz);
      if (d >= R) continue;
      // (both step apart, half each; from one who is seated it steps the whole way)
      const k = r.sit ? 1 : 0.5;
      if (d < 1e-3) { const a = this.rnd() * 6.283; px += Math.sin(a) * R * k; pz += Math.cos(a) * R * k; } else { px += (rx / d) * (R - d) * k; pz += (rz / d) * (R - d) * k; }
    }
    const l = Math.hypot(px, pz);
    if (l < 1e-3) return;
    const m = Math.min(l, 0.8 * dt);
    this.game.physics.move(this, (px / l) * m, (pz / l) * m);
  }
  // ORBIT-5.12: someone who stands where they are put (Twinsen, a story person) is on this corner of its route
  cornerTaken(p) {
    const me = this.bodyR || 0.45;
    for (const b of this.W.others(this, _orbitOthers)) if (!b.ambient && Math.hypot(b.pos.x - p.x, b.pos.z - p.z) < me + (b.bodyR ?? b.radius ?? 0.45) + 0.3) return true;
    return false;
  }
  unstick() {
    const g = this.game, W = this.W;
    this.stuckT = 0;
    this.replans++;
    this.note(`stuck at ${this.pos.x.toFixed(1)},${this.pos.z.toFixed(1)} (replan ${this.replans})`);
    const s = this.stop;
    // (SUITE-SWEEP-612b: whoever stands where they are put and held it up — Twinsen, a story person — the new route goes
    //  round, where there is a way: planned again as it was, it walked back into him every time)
    const avoid = ROUNDHERO612B ? this.holders() : null;
    if (this.replans <= 2) {   // plan again from here
      this.planTo(s, null, avoid);
      return;
    }
    // out of sight: put it further along its way (or at the stop), no one sees it
    if (W.unseen(this.pos.x, this.pos.z, this.pos.y)) {
      const path = this.path;
      // (POLISH: only to a point the camera can't see either — the first such point along the way, or the stop. Before,
      //  after five replans it was put on the next point even in view: a child seen sliding 30 m across the plaza)
      let q = null;
      // (WALK-298: and nobody's body there — a bench's slot with its sitter in front of it was one)
      const free = (x, z) => !W298.on || this.bodyFree(x, z);
      if (path) for (let i = this.wi; i < path.length; i++) { const p = path[i]; if (Math.hypot(p.x - this.pos.x, p.z - this.pos.z) > 2.5 && W.unseen(p.x, p.z, this.pos.y) && free(p.x, p.z)) { q = p; break; } }
      if (!q && W.unseen(s.x, s.z, this.pos.y) && free(s.x, s.z)) q = s;
      if (q) {
        this.pos.set(q.x, g.physics.groundAt(q.x, q.z, this.groundHint(q.x, q.z)), q.z);
        this.sync();
        this.rescues++; this.note(`put on its way at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
        this.replans = 0;
        this.planTo(s, null);
        return;
      }
    }
    // in view: wait a while and try again; in the end give the stop up
    if (this.replans > 7) { this.note('gave the stop up'); this.replans = 0; this.arrivedElsewhere(); return; }
    this.planTo(s, null, avoid);
  }
  // SUITE-SWEEP-612b: those near it who stand where they are put (Twinsen, the story's people): a disc each, its berth
  // round them, for the planner to go round
  holders() {
    const out = [], me = this.bodyR || 0.45;
    for (const b of this.W.others(this, _orbitOthers)) {
      if (b.ambient) continue;
      const R = b.isHero ? b.radius : (b.bodyR ?? b.radius ?? 0.45);
      if (Math.hypot(b.pos.x - this.pos.x, b.pos.z - this.pos.z) < me + R + 1.6) out.push({ x: b.pos.x, z: b.pos.z, r: me + R + 0.75 });
    }
    if (out.length) this.note(`round ${out.map((o) => `${o.x.toFixed(1)},${o.z.toFixed(1)}`).join(' ')}`);
    return out.length ? out : null;
  }

  // ---------------------------------------------------------------- the abstract state (out of view or far off)
  abstractTick(dt) {
    const s = this.stop;
    switch (this.st) {
      case 'plan': {
        const j = this.job;
        if (!j || !j.done) { this.planT += dt; if (this.planT > 40) this.arrivedElsewhere(); return; }
        if (!j.ok || !j.pts) { this.noRoute(); return; }
        this.startWalk(j.pts); return;
      }
      case 'walk': {
        let left = this.speed * dt, path = this.path;
        if (!path) { this.st = 'dwell'; return; }
        while (left > 0 && this.wi < path.length) {
          const wp = path[this.wi], dx = wp.x - this.pos.x, dz = wp.z - this.pos.z, d = Math.hypot(dx, dz);
          if (d <= left) { this.pos.x = wp.x; this.pos.z = wp.z; left -= d; this.wi++; }
          else { this.pos.x += dx / d * left; this.pos.z += dz / d * left; this.angle = Math.atan2(dx, dz); left = 0; }
        }
        if (this.wi >= path.length) {
          this.pos.x = s.x; this.pos.z = s.z;
          this.arrived(s, true);
          if (this.st === 'sitin') { this.pos.x = this.sit.to.x; this.pos.z = this.sit.to.z; this.pos.y = this.sit.y; this.st = 'seated'; }
          if (this.st === 'knock') this.goInside(s);
        }
        return;
      }
      case 'dwell': this.tmr -= dt; if (this.tmr <= 0) this.leave(); return;
      case 'seated': this.tmr -= dt; if (this.tmr <= 0) { this.sit = null; this.pos.x = s.x; this.pos.z = s.z; this.st = 'dwell'; this.tmr = 0; this.leave(); } return;
      // (seated in the abstract state: put on its seat as the walk's end above does — it went 'seated' where it stood, at
      //  the stop's slot on the ground in front of the bench, and showed sitting inside the bench when it came into view:
      //  the user's "a woman sits INSIDE the bench" by the statue)
      case 'sitin': if (this.sit) { this.pos.x = this.sit.to.x; this.pos.z = this.sit.to.z; this.pos.y = this.sit.y; if (this.sit.a != null) this.angle = this.targetAngle = this.sit.a; this.sit.t = this.sit.dur; } this.st = 'seated'; return;
      case 'sitout': this.sit = null; this.st = 'dwell'; this.tmr = 0; this.leave(); return;
      case 'knock': this.goInside(s); return;
      case 'inside': this.insideTick(dt, s); return;
      case 'pairwait': {
        const P = this.W.pair(s.pair), mate = this.W.res.find((r) => r.def.id === s.mate);
        this.waitT += dt;
        if (mate && (mate.st === 'pairwait' || mate.st === 'chat')) { if (mate.st === 'pairwait') { P.until = this.game.time + this.tmr; P.speaker = this.def.id; } this.st = 'chat'; this.chatInit(s); this.chatEnd = P.until; }
        else if (this.waitT > 45) { P.ready.delete(this.def.id); this.leave(); }
        return;
      }
      case 'chat': { const P = this.W.pair(s.pair); if (this.game.time >= P.until) this.leave(); return; }
      default: this.st = 'dwell';
    }
  }
}
const _others = [];
const CARRY_DROP = { basket: 0.235, crate: 0.335, can: 0.25, sack: 0.37, case: 0.35, rope: 0.4 };   // (from the item's hand point down to its base)
const SIT_SHAPES = new Map(), _m4 = new THREE.Matrix4(), _m4b = new THREE.Matrix4(), _v1 = new THREE.Vector3();
// the red slatted bench (town.js, island.js): the seat's top over its feet, the backrest's front face and the seat's
// front edge along the way the sitter faces (m, from the bench's middle); other benches give their own (seat.spec)
export const BENCH_RED = { seatY: 0.485, back: -0.25, front: 0.225 };

// ------------------------------------------------------------------ P116: a minor resident's remark over its head
// The user's pick (23.11, built 24.11; docs/lba3-audit/dialogue.md decision 3, LBA2's overhead lines): a minor resident's
// one short line is said over its head instead of in the dialogue box: the camera stays, the keys stay his, the game
// runs on. The resident stops and turns to him (its own talk handler's engage / talking, as for the box) and speaks
// with its voice; the line stays a few seconds by its length; E again or walking off closes it.
// Who: a person the story's director tags `minor` (story/index.js npcDefs: a definition from the residents' modules —
// the streets', the rooms', the islands', Zeelich's, the Hamalayi's, the shield's, the hostel's — never from a chapter's
// cast or a side story, never a shopkeeper), not held by a chapter, not the objective's person (its star). What: the
// talk's whole answer is ONE line by that person — no second line, no chain (base.js chain's `more`), no choice, no
// scene, no flag, coin or life changed by it — and a short one: at most REMARK_MAX_CH characters of its English source
// (so English and Hebrew decide alike) and at most three sentences since TESTER-FIXES, two before ("..." ends none). Two: the residents' lines are mostly
// two short ones ("The ferry's late. It's always late."); with one sentence only a few percent of them would ever be a
// remark (docs/lba-maturity/P116.md). ?remarks=strict keeps one sentence (the brief's first wording, for the user's
// pick). Anything else is the dialogue box, as before: the talk's say calls are replayed unchanged. ?remarks=box: the
// old way (the before pictures).
// (TESTER-FIXES, the desktop's 68.1: of four residents by the square only Oda's line went overhead; Brix's "Shh. I'm
//  resting my eyes. They've seen a lot.", Dot's "I'm carrying a message. It's a secret. It's for the baker." and Garrick's
//  81-character line opened the box: idle one-liners of three short sentences. A remark now: up to REMARK_MAX_CH
//  characters and REMARK_SENT sentences; a longer one, a fourth sentence, a chain or a choice keeps the box)
const REMARK_MAX_CH = 95, REMARK_SENT = 3, REMARK_AWAY = 6.5;   // (characters of the English line; m: walked this far off, it closes)
const REMARK_Q = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('remarks');
const PICK_COUNTER = /^[a-z]+_n_/;           // (a line set's "which one next" counter: life.js, zeelife.js, kesh.js pick)
export class Remarks {
  constructor(game) {
    this.game = game; this.cur = null; this.el = null; this.log = [];
    this.on = REMARK_Q !== 'box';
  }
  // a short line: the English source (spoken) so both languages decide alike; "..." (or "…") ends no sentence
  static short(text, en, most = REMARK_Q === 'strict' ? 1 : REMARK_SENT) {
    const s = String(en || text || '').trim();
    if (!s || s.length > REMARK_MAX_CH || /\n/.test(s)) return false;
    return s.replace(/\.{2,}|…/g, ',').split(/[.!?]+["'’”)\]]*\s+(?=\S)/).length <= most;
  }
  minor(n) {
    const g = this.game, d = n?.def;
    if (!this.on || !d?.minor || d.noTalk || n.held || n.controlled || g.room?.noRemarks) return false;
    // (the objective's person — a star on it, as INTERACT-PICK reads them — keeps the box: its words are the way on)
    const ms = g.story?.markers?.() || [];
    return !ms.some((m) => m.kind === 'star' && Number.isFinite(m.x) && Math.hypot(m.x - n.pos.x, m.z - n.pos.z) < 0.6);
  }
  // Twinsen's E on `n`: run(), the story's talk, with its say calls held; a minor resident's one short line goes over its
  // head, everything else is said as it would have been (box() first: the Follow camera's two-shot, main.js)
  talk(n, run, box) {
    const g = this.game;
    if (!this.minor(n)) { box(); run(); return false; }
    const rec = [], own = Object.prototype.hasOwnProperty.call(g, 'say') ? g.say : null;
    const f = g.flags || {}, f0 = { ...f }, h = g.hero, hp0 = h?.hp, c0 = h?.coins, st0 = g.state;
    g.say = (...a) => { rec.push(a); };
    try { run(); } finally { if (own) g.say = own; else delete g.say; }
    let why = rec.length !== 1 ? 'calls' : g.state !== st0 || g.cutscene || g.cine || g.trans ? 'scene' : null;
    if (!why) {
      const [, lines, , sp, , opt] = rec[0];
      if (sp !== n) why = 'speaker';
      else if (!Array.isArray(lines) || lines.length !== 1 || typeof lines[0] !== 'string') why = 'lines';
      else if (opt?.more) why = 'chain';
      else if (h && (h.hp !== hp0 || h.coins !== c0)) why = 'gift';
      else if (Object.keys(f).some((k) => f[k] !== f0[k] && !PICK_COUNTER.test(k)) || Object.keys(f0).some((k) => !(k in f))) why = 'flag';
      else if (!Remarks.short(lines[0], spoken(lines[0]))) why = 'long';
    }
    this.log.push({ id: n.def.id, why: why || 'remark' }); if (this.log.length > 40) this.log.shift();
    if (why) { box(); for (const a of rec) g.say(...a); return false; }
    this.show(n, rec[0]);
    return true;
  }
  // (PLACES-164: `o.away`, m: a line said to him from further off (a worker by her cart as he throws at the brake) stays
  //  up until he is this far; REMARK_AWAY otherwise)
  show(n, [name, lines, done, , color], o = {}) {
    const g = this.game, text = lines[0];
    this.close('next');
    if (!this.el) {
      const el = (this.el = document.createElement('div'));
      el.className = 'remark';
      (document.getElementById('floats') || document.body).appendChild(el);
    }
    const el = this.el;
    el.textContent = text;
    el.style.setProperty('--spk', color || n.def.color || '#ffffff');
    el.style.display = 'block'; el.style.opacity = '0';
    // (the time to read it: as the box's AUTO-TALK reads a line, at least 2.6 s; the slow text speed a little longer)
    const words = text.split(/\s+/).length, slow = (g.hud?.textRate ?? 50) < 40 ? 1.3 : 1;
    const own = { talking: !n.talking, engaged: !!n.engage && !n.engaged };
    if (own.talking) n.talking = true;
    if (own.engaged) n.engage();
    this.cur = { n, done, own, name, text, away: o.away ?? REMARK_AWAY, t: Math.min(7, Math.max(2.6, 1.6 + words * 0.32)) * slow, w: el.offsetWidth, hgt: el.offsetHeight };
    // its voice, as the box's (voice.js Babble: the line's utterance planned at once; the mouth follows: driveMouth)
    const B = g.audio?.babble;
    if (B) { B.start(name); B.chars(text, 0, 1); }
    this.place();
  }
  // why: 'time' (read), 'key' (E again), 'away' (walked off), 'state' (a box, a menu, a scene, a door), 'next'
  close(why = 'time') {
    const C = this.cur, g = this.game;
    if (!C) return;
    this.cur = null;
    if (this.el) this.el.style.display = 'none';
    const B = g.audio?.babble;
    if (B && B.key === C.name && !g.hud?.talking) B.stop();
    this.log.push({ id: C.n.def.id, closed: why }); if (this.log.length > 40) this.log.shift();
    // the talk's own end (talking off, release, its save) as when the box closes; then what this put on, taken off
    const rec = [], own = Object.prototype.hasOwnProperty.call(g, 'say') ? g.say : null;
    g.say = (...a) => { rec.push(a); };
    try { C.done?.(); } finally { if (own) g.say = own; else delete g.say; }
    if (C.own.talking) C.n.talking = false;
    if (C.own.engaged && C.n.engaged) C.n.release?.();
    for (const a of rec) g.say(...a);   // (a talk that turned out to go on: its next line in the box, as before)
  }
  update(dt) {
    const C = this.cur, g = this.game;
    if (!C) return;
    const n = C.n, h = g.hero;
    if (g.state !== 'play' || g.trans) { this.close('state'); return; }
    g.audio?.babble?.pump?.();
    C.t -= dt;
    if (C.t <= 0 && g.audio?.babble?.dubbing && g.audio.babble.key === C.name) C.t = 0.4;   // (P170: a dubbed remark is heard to its end, then read for 0.4 s)
    if (C.t <= 0) { this.close('time'); return; }
    if (!n.present || n.inside || n.away || Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) > C.away) { this.close('away'); return; }
    this.place();
  }
  // over its head, kept inside the screen (its size measured when it was shown). The head: the rig's height as the
  // dialogue's speaker marker reads it (main.js updateBubble); a bounding box of the whole body stood a two-line bubble
  // about 100 px off a head seen close (ears, a carried load, a skinned mesh's rest-pose bounds)
  place() {
    const C = this.cur, n = C.n, el = this.el, g = this.game;
    const top = (n.rig.height || 2.0) * (n.rig.root.scale.y || 1);
    n._rmTop = top;   // (the tests read where the head is)
    const v = (this._v ||= new THREE.Vector3()).set(n.pos.x, n.pos.y + top + 0.08, n.pos.z).project(g.camera);
    if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) { el.style.visibility = 'hidden'; return; }
    const W = innerWidth, H = innerHeight, m = 8;
    const x = clamp((v.x + 1) / 2 * W, C.w / 2 + m, Math.max(C.w / 2 + m, W - C.w / 2 - m)), y = clamp((1 - v.y) / 2 * H, C.hgt + 14, H - m);
    el.style.left = x.toFixed(0) + 'px';
    el.style.top = y.toFixed(0) + 'px';
    el.style.opacity = String(clamp(C.t / 0.3, 0, 1));
    el.style.visibility = '';
    C.x = x; C.y = y;
  }
}
