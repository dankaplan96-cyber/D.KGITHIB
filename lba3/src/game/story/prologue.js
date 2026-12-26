// LBA3 – "The Awakening", chapter 1 "The Well" (key 'well'; the code still calls it the prologue).
//
// Twelve years after LBA2. The square's well has stopped giving water.
// Zoe sends Twinsen to look. On the way (CH1-LONGER: each step a person's want and one of Twinsen's tools):
//  - the lid key: Mira won't unlock the town well for what she calls a pipe fault in Gilbert's street. Zoé, gone
//    next door, brings the proof: their kettle furred with warm crystals since breakfast ("pipes don't grow those").
//  - the lid: unlocked, it is rusted to the rim. Gilbert swears by a kick (Aggressive); the ball only bounces off.
//  - the rope: Xil's rope ladder for Doran's stamp on his unloading permit. Doran sleeps through anything but the
//    harbour bell, which hangs out of reach (the magic ball rings it). Arthur knows the trick too.
//  - optional: overheard in Discreet mode, Tim confesses the warm stone; more lie on top of the bay rocks, three
//    rocks a jump apart (Athletic): a warm stone and a few kashes.
// At the bottom: warm water, crystals that weren't there before, and the magic ball pulled toward the wall. Then
// Sendell speaks. Every step is a flag (saved); a save from before CH1-LONGER plays the steps it hasn't passed.
import { BIG, bigCard } from '../bigchapters2412.js';
import { ACT } from '../../engine/rig.js';   // (FACE-ACT: the brief's directed beats; ?acting=old)
import * as THREE from 'three';
import { crystalGem, linkedCore, asShell } from '../crystallook.js';
import { POI } from '../world.js';
import { hintWindow } from '../ch1718.js';   // (CH17-ENTRY: the council-of-both-worlds talk, chapters 9–16)
import { pierOff, pierAng } from '../island.js';
import { t, STR } from '../i18n.js';
import { STUCK287_OLD } from '../../engine/physics.js';
const WATER613 = typeof location === 'undefined' || !/[?&]water613=old\b/.test(location.search);   // (DEADENDS-613 C8: the water office's line by period; ?water613=old: "Closed for now.")
const hasStr = (k) => STR.en[k] !== undefined;
import { ChapterBase } from './base.js';
// the asylum register's find (CLOVER-BALANCE option A, the user, 25.11: kashes in place of a clover leaf)
export const REGISTER_KASHES = 10;
import { playOpening } from './opening.js';
import { lba1EnemyDefs } from '../lba1places.js';
import { mergeStatic } from '../../engine/merge.js';
import { revealBeat, solidAt } from './revealcam.js';
import { HomeTap } from './hometap.js';
import { OpeningSteps } from './openingsteps.js';
import { Well71 } from './well71.js';
import { CH1291_OLD } from '../wellworks.js';
import '../text/well.js';
import { P206 } from '../puzzles206.js';   // (PUZZLES-206, ?puzzles206=1: the lid gives at the hinge that squeaks)
import '../text/puzzles206.js';
import { angleDiff } from '../../engine/math.js';
import { OBJHEAD613 } from '../objhead613.js';   // (OBJ-HEAD-613 O10: the well's headline)
import { FLOW613 } from '../hint613.js';   // (FLOW-613: the rope named at the harbour once it is needed; the journal's Hint)
import '../text/objhead613.js';
// MAGIC-3 (docs/lba-maturity/MAGIC-613-BUILD.md): a word from home in chapters 12, 13, 15 and 16: Zoé's and Arthur's
// idle_<id>_<chapter> lines (text/common.js) for those chapters; `?magic613c=old`: "Hello, Twinsen." there, as before
const MAGIC613C = typeof location === 'undefined' || !/[?&]magic613c=old\b/.test(location.search);
const SNEAKLOOK = typeof location === 'undefined' || !/[?&]sneaklook=old\b/.test(location.search);   // (SNEAKLOOK-1612: overheard, the kids face each other)
const HOME613 = new Set(['idle_zoe_balances', 'idle_arthur_balances', 'idle_zoe_survey', 'idle_arthur_survey', 'idle_zoe_shell', 'idle_arthur_shell', 'idle_zoe_core', 'idle_arthur_core']);
import { DOORS613, offer613 } from '../doors613.js';   // (DOORS-613: the doors that said nothing; ?doors613=old)
import { CP1 } from '../citadelpolish1.js';   // (CITADEL-POLISH-1: Tim and Lulu off the square's ring of steps)
import { P117, geo117 } from '../props117.js';   // (ORDER-117: the bell's post and the bell rebuilt in Blender; ?props117=old: before)
// GLEB-299 (the user, 2.12: no character falls back to Twinsunian): Doran's snore has no English file (not words), so it was
// voiced as Twinsunian; now it is read in the box, unvoiced, as narration. `?gleb299=old`: as before
// SNEAK-613 (a tester, 6.12: "in Citadel, the side story where you sneak up on the kids: standing beside them and switching
// to Discreet starts the scene at once"): the kids overhear only a Twinsen who came within reach already in Discreet
// mode (Discreet while still 3.6 m or more from Tim, and kept since). Switching beside them does nothing; a step back
// out of reach and in again, quietly, does. ?sneak613=old: as before (Discreet within 3.6 m, however he got there)
const SNEAK613 = !(typeof location !== 'undefined' && /[?&]sneak613=old\b/.test(location.search));
const SNORE299 = !(typeof location !== 'undefined' && /[?&]gleb299=old\b/.test(location.search));

const V = POI.village;
const _pullTmp = new THREE.Vector3(), _handTmp = new THREE.Vector3(); // (Sendell's pull, no per-frame allocation)
// the well's lid: on the rim (local y), in two halves split down the middle along x (LID-HALVES, the user 30.11: "it
// will look better"). LID-AWAY (APPROVALS-1, the user 1.12: the front half swung up "into Twinsen's face"): both halves end
// up on the far side (+z, where Gilbert and Mira stand), nothing rises toward the front (−z: the pull and the kick spot).
// LID-ACCORDION (ANSWERS-269, the user 1.12: "the two halves hinged together, folding like an accordion to one side, the
// far side, so the near side is open to climb in from"): the halves fold together like an accordion's two leaves:
//   - the back half is hinged to the rim on its outer edge (z = LID_R − 0.04) and swings up and back by LID_OPEN, past
//     upright, leaning away from the shaft;
//   - the front half is hinged to it along the seam, on the underside (the inside of the fold): as the back half rises
//     the seam rises with it, a ^, the front half's edge riding back over the rim toward the far side; by upright the two
//     have closed together, and the front half lies folded flat against the back half's underside (FOLD_GAP off it),
//     the pair standing on the far rim. The near side is open.
//   The lid's straight sides by the roof's posts (LID_XC: the half discs' corners cut along x = ±LID_XC, over the rim's
//   stone) keep it clear of the posts (inner faces at ±0.93) shut and through the whole fold; swept against the well's
//   top (posts, beam, roof, the rope and bucket aside) in tools/lid-accordion-shots.mjs.
const LID_Y = 0.92, LID_R = 0.97, LID_XC = 0.9, LID_OPEN = 1.78, LID_SWING = 0.55, SEAM_Y = -0.036, SEAM_HX = -0.2;
// PUZZLES-206: the back half's hinge sits mid-way along its outer edge (sound). The front half's is a strap hinge (LID-AWAY;
// it was a knuckle on the front half's outer edge): its knuckle on the seam, its long strap across the front half to near
// the front rim, rusted nearly through: it squeaks and flakes at the strap's front end when the lid is pulled, and a kick
// from the front half's side of the rim (WEAK_SIDE −z: within KICK_ARC of that bearing from the well's middle) breaks it.
// KICK_FLOOR kicks anywhere shake it loose all the same. (LID-ACCORDION: the kick at the front half's edge is the push
// that folds the lid back on itself, the seam rising.)
const WEAK_SIDE = -1, KICK_ARC = 0.96, KICK_FLOOR = 3;
// LID-ACCORDION: a half of the lid, 7 cm thick, centred on y: the half disc (s +1: z ≥ 0, −1: z ≤ 0) with its two corners
// cut straight along x = ±LID_XC (the roof's posts' line)
function halfDisc(s) {
  const zc = Math.sqrt(LID_R * LID_R - LID_XC * LID_XC), a0 = Math.atan2(zc, LID_XC), sh = new THREE.Shape();
  sh.moveTo(-LID_XC, 0); sh.lineTo(LID_XC, 0); sh.lineTo(LID_XC, s * zc);
  for (let i = 1; i <= 12; i++) { const a = a0 + (Math.PI - 2 * a0) * i / 12; sh.lineTo(LID_R * Math.cos(a), s * LID_R * Math.sin(a)); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false });
  g.rotateX(Math.PI / 2); g.translate(0, 0.035, 0);   // (the shape's y → z, its depth → down: centred on y = 0)
  g.setIndex([...Array(g.attributes.position.count).keys()]);   // (indexed, as the half's other parts: one merged draw)
  return g;
}
// the harbour bell: its post on the quay at the pier's mouth, the bell hanging over the way onto the pier (Doran naps by it)
const BELL = { x: -119.2, z: 41.4, arm: 0.8, h: 2.95 };
// the bay rocks (the bay south-west of Twinsen's house, by the path to the lighthouse): three boulders stepping out
// into the shallows, each about a jump (1.0 m) higher than the last — too high to walk up (0.55 m), never a gap
// over the sea between them (a jump over the sea would be refused mid-air: physics.js WATER_FLOOR)
const BAY = [{ x: -67.4, z: 96.2, r: 1.15 }, { x: -68.9, z: 97.36, r: 1.05 }, { x: -70.36, z: 98.49, r: 1.0 }];
const BAY_RISE = [0.95, 1.95, 2.95];   // over the highest sand round the first rock
// OPENING-TUT: Zoé in the yard, back from next door with their kettle, between the garden standpipe and the picket fence:
// in view as he steps out of the door, off the way north and out of the barrels' throwing lane (west of the door)
// (CRIT-263: by the fence, 0.55 m east and 0.65 m north of where she stood. There she closed the yard's south way — the
//  strip between the garden pipe and the neighbours' fence — 0.34 m from the lamp post and 0.73 m from the fence, less than
//  his body; STUCK-SWEEP's box in the pipe-to-post notch had shut the other way round. From the strip he could not get to
//  the tap's step or the door, and walked up against her ("Talk" by the tap: ui-p92 B1). Now 1.84 m from the post, the
//  tap 1.9 m off (1.6 m before))
const ZOE_YARD = { x: -42.05, z: 74.35 };
// the two barrels against the house's north wall (town.js: the 'home-barrels' giver): the yard's practice target for the
// magic ball (a generous one: both barrels, from the lid to the ground)
// (OPENING-TUT-2: 0.95 → 1.25. The two barrels' colliders reach 0.85 m from their middle, and the ball is tested for a
//  target from where it stands before each sub-step's move: from some spots on the path (P31's tests: x −45.0, z 73.2) it
//  met the near barrel's collider while still 0.96-1.0 m from the middle and bounced off with no hit. Now a mandatory
//  step, it registers wherever the ball touches either barrel)
const BARREL_R = 1.25, BARREL_Y = 0.55;

export class Prologue extends ChapterBase {
  constructor(story) {
    super(story);
    this.tremorT = 50;
    this.home = new HomeTap(this);   // CAMPAIGN-1: the kitchen tap, the knocking, the yard's standpipe, the pool and the growth (hometap.js)
    this.steps = new OpeningSteps(this);   // OPENING-TUT-2 (P31): the yard as Zoé's errand, one step at a time (openingsteps.js)
    this.well = new Well71(this);   // WELL-71: the well's bottom — the bucket, the wash room, the strainer tick (well71.js)
  }

  // ---------------------------------------------------------------- actors
  npcDefs() {
    const W = this.game.world, R = this.game.rooms;
    const well = W.well;
    const kids = { x: V.x - 7, z: V.z + 8 };
    // (CITADEL-POLISH-1: Lulu stood 1.3 m east of Tim, on the square's lower ring step (its top 0.22 m over the street):
    //  her feet were in the stone. She stands south-east of him now, on the street beside the ring, the two still 1.3 m
    //  apart and face to face. ?citadelpolish1=old: as it was)
    const lulu = CP1 ? { x: kids.x + 0.55, z: kids.z + 1.18 } : { x: kids.x + 1.3, z: kids.z }, kidsA = Math.atan2(lulu.x - kids.x, lulu.z - kids.z);
    return [
      { id: 'zoe', name: 'n_zoe', char: 'zoe', color: '#ffb0d0', ...R.house.npcSpots.zoe, angle: R.house.npcSpots.zoe.a, look: { tunic: '#3f9a6a', robe: '#3f9a6a', hair: '#8a3a1a', ponytail: true, skin: '#f0c49b' } },
      // (ARTHUR-12: twelve; his model and size are LOOKS.arthur's — `look` is only the fallback palette — and his own
      // pose is at his boat, as place() puts him: the small boy's 0.62 scale and 'hide' crouch are gone)
      { id: 'arthur', name: 'n_arthur', char: 'arthur', color: '#ffe070', ...R.house.npcSpots.arthur, angle: R.house.npcSpots.arthur.a, look: { tunic: '#2a66d9', pants: '#f2ead6', hair: '#6a3a1a' }, anim: 'kneelWork' },
      { id: 'gilbert', name: 'n_gilbert', char: 'gilbert', color: '#ffb070', x: well.x + 2.4, z: well.z + 1.6, angle: Math.atan2(-1.2, 1.3), look: { tunic: '#b8483b', pants: '#5a4a3a', hair: '#c0c0c0', beard: '#c0c0c0', skin: '#e6b993' }, anim: 'talk' },
      { id: 'mira', name: 'n_mira', char: 'mira', color: '#d8a8ff', x: well.x + 1.2, z: well.z + 2.9, angle: Math.atan2(1.2, -1.3), look: { tunic: '#3b5bb8', pants: '#3b5bb8', ears: '#f4e9dc', skin: '#f4e9dc', hair: '#f4e9dc', apron: '#dfe6f5' }, anim: 'talk' },
      { id: 'pippa', name: 'n_pippa', char: 'pippa', color: '#ffb070', x: W.stall.x, z: W.stall.z, angle: W.stall.a, look: { tunic: '#e58a3a', pants: '#6a4a8a', ears: '#f4e9dc', apron: '#ffffff', skin: '#f4e9dc', hair: '#f4e9dc' } },
      { id: 'doran', name: 'n_doran', char: 'doran', color: '#8fd3ff', x: W.pierStart.x, z: W.pierStart.z + 2.2, angle: Math.PI, look: { tunic: '#2f8a6a', pants: '#3a4a6a', hat: '#d8b94a', trunk: true, skin: '#8fa3b8', hair: '#8fa3b8', scale: 1.15 }, anim: 'doze' },
      { id: 'xil', name: 'n_xil', char: 'xil', color: '#9fffc8', x: W.pierEnd.x + pierOff(3.1, -0.65).x, z: W.pierEnd.z + pierOff(3.1, -0.65).z, angle: pierAng(Math.PI / 2 + 0.3), look: { tunic: '#6a3a9a', robe: '#6a3a9a', skin: '#7fc8a8', hair: '#7fc8a8', scale: 1.12 } },
      { id: 'tim', name: 'n_tim', char: 'tim', color: '#ffd27a', x: kids.x, z: kids.z, angle: kidsA, look: { tunic: '#e0c03a', pants: '#3a5a9a', scale: 0.7, hair: '#c06a2a' }, anim: 'talk' },
      { id: 'lulu', name: 'n_lulu', char: 'lulu', color: '#ff9ad0', x: lulu.x, z: lulu.z, angle: kidsA + Math.PI, look: { tunic: '#e05a9a', robe: '#e05a9a', scale: 0.66, hair: '#2a1a10' } },
      // Joe the Elf, Twinsen's old friend from LBA2, by the square (he only chats: baseTalk's idle_joe lines)
      { id: 'joe', name: 'n_joe', char: 'joe', color: '#9fe89a', x: V.x + 6.5, z: V.z - 7.5, angle: -2.4 },
      // LBA1's Spheros, back on Citadel (looks sphero1/sphero2): Pom by the square, Madam Rondo with her poodle
      { id: 'sphero1', name: 'n_sphero1', char: 'sphero1', color: '#9fe0a0', x: V.x + 2, z: V.z + 10, angle: Math.PI },
      { id: 'sphero2', name: 'n_sphero2', char: 'sphero2', color: '#e8c890', x: V.x + 8, z: V.z - 3.5, angle: -Math.PI / 2 },
      // Twinsun's wizards (src/game/wizards.js): Bersimon in his tent; the rector and Ker'aooc at the School of Magic
      { id: 'bersimon', name: 'n_bersimon', char: 'bersimon', color: '#7fe0e8', ...(R.wtent?.npcSpots?.bersimon || { x: 0, z: 0, a: 0, pending: true }), angle: R.wtent?.npcSpots?.bersimon?.a ?? 0 },
      { id: 'magus', name: 'n_magus', char: 'magus', color: '#9fc8ff', ...(R.school?.npcSpots?.magus || { x: 0, z: 0, a: 0, pending: true }), angle: R.school?.npcSpots?.magus?.a ?? 0 },
      // SEWERS-1 (S-4): Fosse, the sewer man (LBA2's grumbling sewer worker, twelve years on), at the old hall's east pier
      { id: 'fosse', name: 'n_fosse', char: 'farmerC_b', color: '#c8b070', ...(R.sewer?.npcSpots?.fosse || { x: 0, z: 0, a: 0, pending: true }), angle: R.sewer?.npcSpots?.fosse?.a ?? 0 },
      { id: 'keraooc', name: 'n_keraooc', char: 'keraooc', color: '#b0e0ff', ...(R.school?.npcSpots?.keraooc || { x: 0, z: 0, a: 0, pending: true }), angle: R.school?.npcSpots?.keraooc?.a ?? 0 },
    ];
  }

  enemyDefs() {
    // (and LBA1's places, open in every chapter: src/game/lba1places.js)
    return (this.game.rooms.well?.mites || []).map((p, i) => ({ id: 'mite' + i, kind: 'mite', ...p })).concat(lba1EnemyDefs(this.game.rooms));
  }

  // Esmer cargo on the pier, stamped with the energy project's emblem
  decorate() {
    this.home.build();   // (CAMPAIGN-1: its things in the house, the yard and the cave, each once its area is built)
    this.well.build();   // (WELL-71: the ticks and the works' targets, once the well is built)
    if (!this.once('citadel')) return;
    const W = this.game.world, scene = W.root;
    const e = W.pierEnd;
    const crate = new THREE.MeshStandardMaterial({ color: '#5a6a80', roughness: 0.5, metalness: 0.4 });
    const emblem = new THREE.MeshStandardMaterial({ color: '#7fe8ff', emissive: '#2ab0e0', emissiveIntensity: 1.5 });
    for (const [dx, dz, s] of [[0.9, 0.85, 1], [0.9, -0.55, 0.8], [1.9, 0.25, 0.9]]) { // (at the very end of the pier, clear of the project lift)
      // (CITADEL-ORIG-2: the pier's end is the stone L's leg now, turned a quarter: pierOff turns the offsets with it)
      const o = pierOff(dx, dz), f = pierOff(0, s / 2 + 0.01), x = e.x + o.x, z = e.z + o.z;
      const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), crate);
      m.position.set(x, e.y + s / 2, z); m.rotation.y = pierAng(0); m.castShadow = true; scene.add(m);
      const em = new THREE.Mesh(new THREE.CircleGeometry(s * 0.25, 6), emblem);
      em.position.set(x + f.x, e.y + s / 2, z + f.z); em.rotation.y = pierAng(0); scene.add(em);
      W.physics.add({ type: 'box', x, z, hw: s / 2, hd: s / 2, rot: pierAng(0), top: e.y + s, seeThrough: true });
    }
    // STUCK-287: the three stand across the leg's whole width, 0.05-0.5 m apart, the west rail 0.08 m off. Off their tops
    // he dropped into the gaps: a seam between two tops (physics reads a box 5 cm in from its edges) took him down too,
    // and pushed out of both he ended up inside one; the corner behind the small one by the rail had a fill that is never
    // stood on (physics.js smoothNotches), so he fell through it and stood in it, 0.3-0.7 m into the crates, held each way
    // until a jump or the last net (Citadel -125.91, 50.91; -126.02, 50). Now, unseen: the gaps and seams between the
    // three are a top at the lowest crate's height, 15 cm into each (off one he lands on it, never between); the corner
    // is closed, and the rail beside them and that corner stand over his jump off their tops (walked off a top over the
    // rail, he came down outside it on the coping's 0.4 m lip, held there by a bollard). In the leg's frame: dx along it from its
    // end, dz across (pierOff turns them). ?stuck287=old: as before
    if (!STUCK287_OLD) {
      const fill = (dx0, dx1, dz0, dz1, top, more) => { const o = pierOff((dx0 + dx1) / 2, (dz0 + dz1) / 2);
        W.physics.add({ type: 'box', x: e.x + o.x, z: e.z + o.z, hw: (dx1 - dx0) / 2, hd: (dz1 - dz0) / 2, rot: pierAng(0), top, seeThrough: true, noBall: true, camSkip: true, noCamOcc: true, tread: 'crates', ...more }); };
      fill(0.5, 1.6, -0.3, 0.7, e.y + 0.8);   // (between the two in front and the third, under their edges)
      const wall = { noStand: true }, high = e.y + 1 + 1.9;   // (over his jump's reach off the tallest top: actors.js JUMP 1.19 m and a step)
      fill(0.5, 2.35, -1.27, -1.03, high, wall);   // (the rail)
      fill(1.2, 2.35, -1.03, -0.15, high, wall);   // (the corner behind the small one, from the rail to the third)
    }
    // (the harbour master's shed that stood here, a box and a slab, is built with the harbour: island.js, I-3)
    this.buildLid(); this.buildBell(); this.buildBay();
  }

  // CH1-LONGER: the well's lid (padlocked, then rusted to the rim, then kicked open: it stays open in later chapters).
  // LID-HALVES: two halves; the back one on its hinge at its outer edge, the front one hinged to it along the seam
  // (LID-ACCORDION: they fold together to the far side); the padlock's hasp holds them over the seam.
  buildLid() {
    const W = this.game.world, wx = W.well.x, wz = W.well.z, y = W.H(wx, wz) + LID_Y;
    const wood = new THREE.MeshStandardMaterial({ color: '#7a5634', roughness: 0.92 });
    const rust = new THREE.MeshStandardMaterial({ color: '#8a4f2c', roughness: 0.75, metalness: 0.35 });
    const iron = new THREE.MeshStandardMaterial({ color: '#4a4c52', roughness: 0.45, metalness: 0.6 });
    // (PUZZLES-206: the seam's hinge flaking orange; with `?puzzles206=old` both hinges are dark iron)
    const sound = new THREE.MeshStandardMaterial({ color: '#4c4844', roughness: 0.75, metalness: 0.35 });
    const weak = P206 ? new THREE.MeshStandardMaterial({ color: '#c8703a', roughness: 0.75, metalness: 0.35 }) : sound;
    const pivots = [];
    for (const s of [1, -1]) {   // (s: +1 the back half, hinged at +z; −1 the front half, hinged on the seam under the back one)
      const pivot = new THREE.Group(), half = new THREE.Group();
      if (s > 0) { pivot.position.set(wx, y, wz + (LID_R - 0.04)); W.root.add(pivot); half.position.z = -(LID_R - 0.04); }
      else { pivot.position.set(0, SEAM_Y, 0); pivots[0].children[0].add(pivot); half.position.y = -SEAM_Y; }   // (a child of the back half: it rides with it)
      pivot.add(half);
      // the half disc (the seam along x through the middle; LID-ACCORDION: its two corners cut straight along the posts'
      // line, x = ±LID_XC), its cut face closed by a thin board
      half.add(new THREE.Mesh(halfDisc(s), wood));
      const seam = new THREE.Mesh(new THREE.BoxGeometry(LID_XC * 2 - 0.02, 0.07, 0.012), wood); seam.position.z = s * 0.006; half.add(seam);
      for (const dx of [-0.42, 0.42]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.085, LID_R * 0.92), rust); b.position.set(dx, 0.01, s * LID_R * 0.48); half.add(b); }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 12), rust); ring.position.set(s > 0 ? -0.2 : 0.2, 0.055, s * 0.2); ring.rotation.x = Math.PI / 2; half.add(ring);   // (the front half's east of its strap)
      // its hinge: the back half's a knuckle along its outer edge and a strap onto it; the front half's (LID-AWAY) a strap
      // hinge: the knuckle along the seam, a long strap across the front half, a short leaf onto the back half
      if (s > 0) {
        const knuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.34, 8), sound); knuckle.rotation.z = Math.PI / 2; knuckle.position.set(0, 0.03, LID_R - 0.05); half.add(knuckle);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.36), sound); strap.position.set(0, 0.05, LID_R - 0.22); half.add(strap);
        const strapB = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.24), weak); strapB.position.set(SEAM_HX, 0.05, 0.14); half.add(strapB);
      } else {
        const knuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.3, 8), weak); knuckle.rotation.z = Math.PI / 2; knuckle.position.set(SEAM_HX, 0.005, -0.03); half.add(knuckle);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.62), weak); strap.position.set(SEAM_HX, 0.05, -0.33); half.add(strap);
      }
      // (each half is one draw: planks, bands, ring and hinge merged with their roughness in the vertices)
      mergeStatic(half, { recolor: true, retex: true });
      pivots.push(pivot);
    }
    // the hasp across the seam and the padlock on it (gone once the key has opened it)
    const lock = new THREE.Group(); lock.position.set(wx + 0.55, y + 0.035, wz); W.root.add(lock);
    const hasp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.3), rust); hasp.position.set(0, 0.01, 0); lock.add(hasp);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.06), iron); body.position.set(0, 0.1, 0); lock.add(body);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.013, 5, 10, Math.PI), iron); shackle.position.set(0, 0.16, 0); lock.add(shackle);
    lock.userData.keep = true; mergeStatic(lock, { recolor: true, retex: true });
    // (pivot: the back half's, the one the tests read; its rotation.x is LID_OPEN once open, as the one lid's was)
    // (hinge: where the weak hinge squeaks and flakes: its strap's front end, on the front half near the rim, LID-AWAY)
    this.lid = { pivot: pivots[0], pivots, lock, x: wx, z: wz, y, t: null, shake: null, hinge: { x: wx + SEAM_HX, y: y + 0.05, z: wz + WEAK_SIDE * 0.6 } };
  }
  // both halves at an opening of k (0 shut … 1 open; to 1.06 in the overshoot). LID-ACCORDION: the back half turns +x, up
  // and back by phi; the front half (on the seam's hinge, under it) folds by `fold` against it: until upright its front
  // edge rides on the rim (its angle from level: the seam's height over the rim / its depth), then it closes the last of
  // the way against the back half's underside (folded flat by LID_OPEN, and after). pivots[1].rotation.x = −fold.
  lidOpenTo(k) {
    const L = this.lid, phi = LID_OPEN * k, up = Math.PI / 2;
    const ride = (p) => p + Math.asin(Math.max(0, Math.min(1, (SEAM_Y * Math.cos(p) + (LID_R - 0.04) * Math.sin(p)) / LID_R)));   // (≥ 0: shut, flat)
    let fold;
    if (phi <= up) fold = ride(phi);
    else { const a = ride(up), u = Math.min(1, (phi - up) / (LID_OPEN - up)); fold = a + (Math.PI - a) * u * u * (3 - 2 * u); }
    L.pivots[0].rotation.x = phi; L.pivots[1].rotation.x = -Math.min(Math.PI, fold);
  }
  // the lid's look for its state: 'locked' (padlock on), 'stuck' (padlock off, still down), 'open' (both halves up, leaning)
  setLid(state, animate = false) {
    const L = this.lid; if (!L) return;
    L.lock.visible = state === 'locked';
    L.shake = null; for (const p of L.pivots) p.rotation.z = 0;   // (PUZZLES-206: a shiver cut short)
    if (state === 'open') { if (animate) L.t = 0; else { L.t = null; this.lidOpenTo(1); } }
    else { L.t = null; this.lidOpenTo(0); }
  }
  lidState(f = this.f) { return f.pr_lidOpen || f.inWell || f.prologueDone ? 'open' : f.pr_lidStuck ? 'stuck' : 'locked'; }
  // PUZZLES-206: a kick from (x, z) lands on the weak hinge: his bearing from the well's middle within KICK_ARC of the
  // weak hinge's (the front half's outer edge: about 1.7 m of the walk round the rim, away from Gilbert and Mira)
  lidWeakSide(x, z) {
    const L = this.lid, a = Math.atan2(x - L.x, z - L.z), aw = Math.atan2(0, WEAK_SIDE);
    return Math.abs(angleDiff(a, aw)) < KICK_ARC;
  }
  // the weak hinge answers a pull or a kick elsewhere: a squeak at it, a puff of rust flakes, the lid shivers
  lidSqueak(delay = 0) {
    const g = this.game, L = this.lid; if (!L) return;
    const go = () => { g.audio.play('tapSqueak', L.hinge); g.particles.burst(L.hinge.x, L.hinge.y + 0.05, L.hinge.z, '#b0602c', 9, 1.0); L.shake = 0; };
    if (delay > 0) this._squeakT = { t: delay, fn: go }; else go();
  }
  // a kick or a punch at the stuck lid (with the switch): the weak side opens it; elsewhere it thuds, the weak hinge
  // squeaks in answer, and the misses count toward the floor (the third kick anywhere shakes the weak hinge loose)
  kickLid206() {
    const g = this.game, f = this.f, h = g.hero, L = this.lid;
    if (!L || f.pr_lidOpen) return;
    if (this.lidWeakSide(h.pos.x, h.pos.z)) return this.kickLid();
    f.p206_lidMiss = (f.p206_lidMiss || 0) + 1;
    if (f.p206_lidMiss >= KICK_FLOOR) { this.kickLid(true); return; }
    g.impact(L.x, L.y + 0.05, L.z, 'wood', 'blocked'); g.audio.play('thump', L);
    this.lidSqueak(0.35);
    this.pending = { t: 0.6, fn: () => this.chain([['hero', f.p206_lidMiss >= 2 ? 'p206_lid_miss2' : 'p206_lid_miss1']], () => g.save(false)) };
  }

  // CH1-LONGER: the harbour bell on its post at the pier head. Its rope is long gone; the magic ball rings it.
  buildBell() {
    const W = this.game.world, PH = W.physics, gy = PH.groundAt(BELL.x, BELL.z, 4);
    const wood = new THREE.MeshStandardMaterial({ color: '#6b4a2e', roughness: 0.9 });
    const brass = new THREE.MeshStandardMaterial({ color: '#c9a040', roughness: 0.3, metalness: 0.8, emissive: '#6a4a10', emissiveIntensity: 0.45 });
    const post = new THREE.Group(); post.position.set(BELL.x, gy, BELL.z); W.root.add(post);
    // (ORDER-117: a squared post on a collar under a pyramid cap, the arm on a curved brace, an iron hanger; built for
    //  BELL's arm of 0.8 m, mirrored for a negative one)
    const B117 = P117 && geo117('bellpost', 0, null, true);
    if (B117) {
      const m = new THREE.Mesh(B117, wood); m.castShadow = true; post.add(m);
      const h = new THREE.Mesh(geo117('bellpost', 1, null, true), new THREE.MeshStandardMaterial({ color: '#3a3a3a', roughness: 0.9 })); h.castShadow = true; post.add(h);   // (a plain colour: merged with the wood into one draw, recolor)
      if (BELL.arm < 0) post.scale.z = -1;
    } else {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, BELL.h + 0.1, 8), wood); pole.position.y = (BELL.h + 0.1) / 2; pole.castShadow = true; post.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, Math.abs(BELL.arm) + 0.2), wood); arm.position.set(0, BELL.h, BELL.arm / 2); post.add(arm);
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.6), wood); brace.position.set(0, BELL.h - 0.25, BELL.arm * 0.32); brace.rotation.x = BELL.arm < 0 ? -0.75 : 0.75; post.add(brace);
    }
    mergeStatic(post, { recolor: true });
    // the bell swings from the arm's end (kept apart from the merge: it moves)
    const swing = new THREE.Group(); swing.position.set(BELL.x, gy + BELL.h - 0.05, BELL.z + BELL.arm); swing.scale.setScalar(1.5); W.root.add(swing);
    const prof = [[0.001, -0.345], [0.2, -0.345], [0.21, -0.33], [0.17, -0.28], [0.11, -0.16], [0.085, -0.03], [0.05, 0.02], [0.001, 0.02]].map(([a, b]) => new THREE.Vector2(a, b));
    const bell = new THREE.Mesh((P117 && geo117('bellpost', 2, null, true)) || new THREE.LatheGeometry(prof, 16), brass); swing.add(bell);   // (ORDER-117: the crown's loop, a band at the sound bow)
    const clap = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), brass); clap.position.y = -0.33; swing.add(clap);
    // what is left of the rope: a short frayed stub
    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.2, 5), new THREE.MeshStandardMaterial({ color: '#b89a68', roughness: 1 })); stub.position.y = -0.46; swing.add(stub);
    mergeStatic(swing, { recolor: true });
    PH.add({ type: 'cyl', x: BELL.x, z: BELL.z, r: 0.14, top: gy + BELL.h + 0.1, noStand: true, seeThrough: true });
    this.bell = { swing, x: BELL.x, y: gy + BELL.h - 0.35, z: BELL.z + BELL.arm, t: null, dings: 0 };
  }

  // CH1-LONGER: the bay rocks and the warm stones on the top one
  buildBay() {
    const W = this.game.world, PH = W.physics;
    let base = -9;
    const r0 = BAY[0];
    for (let a = 0; a < 16; a++) base = Math.max(base, PH.groundAt(r0.x + Math.sin(a * Math.PI / 8) * (r0.r + 0.6), r0.z + Math.cos(a * Math.PI / 8) * (r0.r + 0.6), 3));
    const rock = new THREE.MeshStandardMaterial({ color: '#958c7e', roughness: 0.95 });
    const top = new THREE.MeshStandardMaterial({ color: '#a8a090', roughness: 0.95 });
    const grp = new THREE.Group(); W.root.add(grp);
    this.bay = BAY.map((b, i) => {
      const t = base + BAY_RISE[i], bottom = -3;
      // a boulder: a ball of radius rs cut flat where it is as wide as the collider (the top he stands on), its lower
      // half drawn down to the sea floor; the sides pushed in and out a little (weathered), the flat top left flat
      const rs = b.r * 1.3, yc = Math.sqrt(rs * rs - b.r * b.r), cy = t - yc, down = (cy - bottom) / rs;
      const geo = new THREE.IcosahedronGeometry(1, 3), P0 = geo.attributes.position;
      for (let k = 0; k < P0.count; k++) {
        const ux = P0.getX(k), uy = P0.getY(k), uz = P0.getZ(k);
        const n = 1 + Math.sin(ux * 4.1 + i * 2.3) * Math.cos(uz * 3.7 - i) * 0.08 + Math.sin(uy * 5.3 + ux * 2 + i) * 0.05;
        let x = ux * rs, y = uy * rs, z = uz * rs;
        if (y >= yc) { y = yc; } else { x *= n; z *= n; if (y < 0) y *= down; }
        P0.setXYZ(k, x, y, z);
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, rock); m.position.set(b.x, cy, b.z); m.rotation.y = i * 1.3; m.castShadow = m.receiveShadow = true; grp.add(m);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(b.r * 0.98, 14), top); cap.rotation.x = -Math.PI / 2; cap.position.set(b.x, t + 0.005, b.z); cap.receiveShadow = true; grp.add(cap);
      PH.add({ type: 'cyl', x: b.x, z: b.z, r: b.r, top: t });
      return { ...b, top: t };
    });
    mergeStatic(grp, { recolor: true });
    // the warm stones: three small crystals wedged on the top rock, the near one the one he takes
    // (CRYSTALS-ONE-LOOK: the well's faceted crystal, a translucent shell over a core that glows with it: crystallook.js)
    const R = this.bay[2], glow = asShell(new THREE.MeshStandardMaterial({ color: '#d8fbff', emissive: '#56d8ff', emissiveIntensity: 1.2, roughness: 0.25 }), 0.8), glowCore = linkedCore(glow);
    // (ROTATE-STALL: `keep` — their glow pulses (update, below) and the near one is taken — so the draw batches leave them
    //  out: batched, they left their 48 m cell on the first pulse after every arrival in Citadel and the cell was rebuilt
    //  in view, then rejoined at the next arrival (drawbatch.js readmit) and left again. Drawn on their own, as they were
    //  after leaving: the same picture)
    const stones = new THREE.Group(); stones.userData.keep = true; W.root.add(stones);
    const take = new THREE.Group(); take.userData.keep = true; W.root.add(take);
    const crystal = (parent, dx, dz, s, rx, rz) => { const c = crystalGem(glow, glowCore, { v: Math.round(dx * 10), hs: s }); c.scale.y = 1.7; c.position.set(R.x + dx, R.top + s * 0.9, R.z + dz); c.rotation.set(rx, dx * 3, rz); parent.add(c); };
    crystal(stones, -0.32, 0.18, 0.11, 0.2, -0.3); crystal(stones, -0.18, 0.36, 0.08, -0.25, 0.35);
    crystal(take, 0.05, -0.05, 0.14, 0.1, 0.15);
    mergeStatic(stones, { recolor: false });
    this.stones = { rest: stones, take, mat: glow, x: R.x, z: R.z, top: R.top };
  }

  // ---------------------------------------------------------------- flow
  // A new game opens with the in-engine opening (opening.js); it ends in the house with control and the
  // first objective. `?nocine` (developers, tests) goes straight to that end state.
  start() {
    const g = this.game;
    if (new URLSearchParams(location.search).has('nocine')) {
      g.enterRoom('house', null, true, true);
      const end = g.rooms.house.npcSpots.twinsen;
      g.hero.pos.set(end.x + 2.0, 0, end.z - 1.5);
      g.hero.angle = Math.atan2(-1, 0.25);
      this.afterOpening();
      return;
    }
    this.opening = playOpening(this.story);
    this.opening.start();
  }
  // the end state of the opening (played or skipped): where everyone is, the flags, control, objective, save
  afterOpening() {
    const g = this.game, f = this.f;
    f.intro = true; f.opening = true;
    f.pr_v2 = 1;   // (CAMPAIGN-1: a game begun with the home thread, hometap.js)
    f.pr_tut2 = 1;   // (OPENING-TUT-2: a game begun with the yard's steps, openingsteps.js; a save without it never sees them)
    this.home.reset();
    this.steps.reset();
    if (!this.game.hero.hasBall) f.ballHint = true; // (Zoé said "Take your magic ball": the objective shows that step)
    const film = !!this.opening;
    this.opening = null;
    this.ferryAway();
    this.story.refreshCast();
    g.hud.show(true);
    document.querySelector('#touch')?.classList.toggle('hidden', !g.touch);
    g.camRig.cine = false;
    g.camRig.override = null;
    g.setState('play');
    // (the first goal comes up in the objective panel for a few seconds as control comes back, in either HUD: CLAR-2)
    g.updateObjective();
    g.audio.setMood('home');
    g.save(false);
    // (BIGCH-2412: the first big chapter has its card too, once the film is over; the goal comes up again after it)
    if (BIG && film) { bigCard(g, 'well'); this.story.holdForCard([], () => { g.hud._goal = null; g.updateObjective(); }); }
  }
  // while the prologue runs after the opening: Zoé went next door (the neighbours' house), Arthur is at his boat
  // (for later chapters this is the family's default: at home; a chapter that wants them elsewhere says so)
  place(id) {
    const f = this.f, g = this.game;
    // Doran naps by his shed until the bell (or, in a save from before CH1-LONGER, his stamp) wakes him
    if (id === 'doran') { if (!this.isCur()) return undefined; const s = g.world.pierStart; return { x: s.x, z: s.z + 2.2, a: Math.PI, anim: f.pr_bell || f.stamp ? null : 'doze' }; }
    if (id !== 'zoe' && id !== 'arthur') return undefined;
    const home = g.rooms.house.npcSpots[id];
    if (id === 'arthur') return { x: home.x, z: home.z, a: home.a, anim: 'kneelWork' };
    // (OPENING-TUT: back from next door with the neighbours' kettle, in the yard: the film saw her go; the player meets her
    //  as he steps out, on his way. The cup that kept her at the sink is gone)
    if (f.opening && !f.prologueDone && this.isCur()) {
      const d = g.world.houses[0].door, ox = d.x + Math.sin(g.world.houses[0].ry) * 1.4, oz = d.z + Math.cos(g.world.houses[0].ry) * 1.4;
      return { x: ZOE_YARD.x, z: ZOE_YARD.z, a: Math.atan2(ox - ZOE_YARD.x, oz - ZOE_YARD.z), anim: 'idle' };
    }
    return { x: home.x, z: home.z, a: home.a, anim: null };
  }

  items() {
    const f = this.f, out = [];
    if (f.pr_kettle && !f.key) out.push({ id: 'kettle', icon: 'crystal' });
    if (f.key && !f.prologueDone) out.push({ id: 'lidkey', icon: 'key' });
    if (f.stamp && !f.rope) out.push({ id: 'stamp', icon: 'stamp' });
    if (f.rope && !f.inWell) out.push({ id: 'rope', icon: 'rope' });
    if (f.pr_stones && !f.prologueDone) out.push({ id: 'warmstone', icon: 'pearl' });
    return out;
  }
  // what Twinsen has found out: each line shows once it is true (an open line reads as a need, never as done yet)
  journal() {
    const f = this.f;
    return [
      { key: 'pr_j_well', done: !!f.wellSeen, show: true },
      { key: 'pr_j_lock', done: !!f.key, show: f.wellSeen && !f.key },
      { key: 'pr_j_mira', done: !!f.key, show: f.pr_miraNo && !f.key },
      { key: 'pr_j_kettle', done: !!f.key, show: f.pr_kettle },
      { key: 'pr_j_key', done: true, show: f.key },
      { key: P206 ? 'p206_j_lid' : 'pr_j_lid', done: !!f.pr_lidOpen, show: f.pr_lidStuck && !f.pr_lidOpen && !f.inWell },   // (an open line: gone once the lid is open)
      { key: 'pr_j_deep', done: !!f.rope, show: (FLOW613 ? f.pr_deep || f.pr_xilRope : f.pr_deep || f.metXil) && !f.rope },   // (FLOW-613: "too deep" once he has looked, or asked Xil)
      { key: 'pr_j_doran', done: !!f.stamp, show: f.metXil && !f.stamp && !f.rope },   // (gone once Doran has stamped)
      { key: 'pr_j_rope', done: true, show: f.rope },
      { key: 'pr_j_tim', done: !!f.pr_stones, show: f.timConfessed },
      { key: 'pr_j_stones', done: true, show: f.pr_stones },
      { key: 'pr_j_cave', done: true, show: f.inWell },
      { key: 'pr_j_sendell', done: true, show: f.sendellHeard },
      ...this.home.journal(),
    ].filter((l) => l.show).map(({ key, done }) => ({ key, done }));
  }
  objective() {
    const f = this.f, h = this.game.hero;
    const s = (ok, key) => `<span class="s ${ok ? 'ok' : ''}">◆ ${t(key)}</span>`;
    if (f.prologueDone) return `<b>${t('pr_obj_done')}</b>`;
    if (!h.hasBall) return `<b>${t('pr_obj_well')}</b>` + (f.ballHint ? s(false, 'pr_obj_ball') : '');
    { const st = this.steps.objective(); if (st) return `<b>${t('pr_obj_well')}</b><span class="s">◆ ${st}</span>`; }   // (OPENING-TUT-2: the yard's step first)
    if (f.inWell && f.w71_recess && !f.sendellHeard) return `<b>${t('pr_obj_nodes')}</b><span class="s">◆ ${f.nodes || 0}/3</span>`;   // (WELL-NODES)
    if (f.inWell) return `<b>${t('pr_obj_cave')}</b>`;   // (WELL-71: no checklist down there; the water leads)
    if (!f.wellSeen) return `<b>${t('pr_obj_well')}</b>`;
    // the lid: its key (Mira wants proof first), then the rust; the rope (Xil, for Doran's stamp); Tim and his stones
    const lid = f.key ? 'pr_obj_lid' : f.pr_miraNo && !f.pr_kettle ? 'pr_obj_proof' : 'pr_obj_key';
    const rope = f.metXil && !f.stamp ? 'pr_obj_doran' : 'pr_obj_rope';
    // (OBJ-HEAD-613 O10: the headline is the thing to fetch, or the kick while the lid is stuck (the kick's own step is
    //  then the headline); with nothing left to fetch, the way down as before)
    // FLOW-613 (the owner's design, QUEST-GUIDANCE.he.md example 2): while the lid is locked the one person is Mira by the
    // well; the rope comes up only once he has looked down the open shaft (or asked Xil, or has it), and it is "the
    // harbour" until he has met Xil. ?flow613=old: the rope from the first look at the well, by Xil's name
    if (FLOW613 && OBJHEAD613) {
      const kick = f.key && f.pr_lidStuck && !f.pr_lidOpen, known = this.ropeKnown();
      const rope2 = !known ? null : f.metXil ? 'oh_pr_rope' : 'h613_pr_rope';
      const head = kick ? t(P206 ? 'oh_pr_kick206' : 'oh_pr_kick', { b: this.game.hud.kref('b3'), k: this.game.hud.kref('interact') })
        : t(!f.key && !f.rope && known ? (f.metXil ? 'oh_pr_both' : 'h613_pr_both') : !f.key ? 'oh_pr_key' : !f.rope && rope2 ? rope2 : 'pr_obj_descend');
      return `<b>${head}</b>` + (kick ? '' : s(!!f.pr_lidOpen, lid)) + (known ? s(f.rope, rope) : '') + s(f.timConfessed, 'pr_obj_tim') + (f.timConfessed ? s(!!f.pr_stones, 'pr_obj_stones') : '');
    }
    if (OBJHEAD613) {
      const kick = f.key && f.pr_lidStuck && !f.pr_lidOpen;
      const head = kick ? t(P206 ? 'oh_pr_kick206' : 'oh_pr_kick', { b: this.game.hud.kref('b3'), k: this.game.hud.kref('interact') }) : t(!f.key && !f.rope ? 'oh_pr_both' : !f.key ? 'oh_pr_key' : !f.rope ? 'oh_pr_rope' : 'pr_obj_descend');
      return `<b>${head}</b>` + (kick ? '' : s(!!f.pr_lidOpen, lid)) + s(f.rope, rope) + s(f.timConfessed, 'pr_obj_tim') + (f.timConfessed ? s(!!f.pr_stones, 'pr_obj_stones') : '');
    }
    return `<b>${t('pr_obj_descend')}</b>` + s(!!f.pr_lidOpen, lid) + s(f.rope, rope) + s(f.timConfessed, 'pr_obj_tim') + (f.timConfessed ? s(!!f.pr_stones, 'pr_obj_stones') : '');
  }

  // FLOW-613: the rope is a need he knows of: he has looked down the open well, asked Xil for one, or has the stamp or the
  // rope already
  ropeKnown(f = this.f) { return !!(f.pr_deep || f.pr_xilRope || f.stamp || f.rope); }
  // FLOW-613: the journal's Hint for the well's steps (hint613.js): a direction, then the place, then the action
  hint() {
    if (!FLOW613) return null;
    const f = this.f, g = this.game, W = g.world, h = g.hero;
    if (this.steps.on) return this.steps.hint();
    if (f.prologueDone || f.inWell || !h.hasBall || g.room) return null;
    const K = (a) => g.hud?.key?.(a) ?? a, at = (n, label) => (n?.present ? { x: n.pos.x, z: n.pos.z, label } : null);
    const well = { x: W.well.x, z: W.well.z, label: 'pr_map_well' };
    if (!f.wellSeen) return { id: 'pr:well', dir: 'h613_pr_well_dir', place: 'h613_pr_well_pl', sol: null, mark: well };
    if (!f.key) {
      if (f.pr_miraNo && !f.pr_kettle) return { id: 'pr:proof', dir: 'pr_j_mira', place: 'h613_pr_proof_pl', sol: 'h613_pr_proof_sol', mark: at(this.npc('zoe'), 'n_zoe') };
      return { id: f.pr_kettle ? 'pr:show' : 'pr:lock', dir: f.pr_kettle ? 'pr_j_kettle' : 'pr_j_lock', place: 'h613_pr_mira_pl', sol: 'h613_pr_mira_sol', mark: at(this.npc('mira'), 'n_mira') };
    }
    if (!f.pr_lidOpen) {
      if (!f.pr_lidStuck) return { id: 'pr:lid', dir: 'pr_j_key', place: 'h613_pr_lid_pl', sol: null, mark: well };
      return { id: 'pr:kick', dir: P206 ? 'p206_j_lid' : 'pr_j_lid', place: 'h613_pr_lid_pl', sol: [P206 ? 'p206_nudge_kick' : 'pr_nudge_kick', { b: K('b3'), k: K('interact') }], mark: well };
    }
    if (f.rope) return { id: 'pr:back', dir: 'h613_pr_back_dir', place: 'h613_pr_well_pl', sol: ['h613_pr_down_sol', { k: K('interact') }], mark: well };
    if (!this.ropeKnown()) return { id: 'pr:down', dir: 'h613_pr_down_dir', place: 'h613_pr_well_pl', sol: ['h613_pr_down_sol', { k: K('interact') }], mark: well };
    // (the doc's order: "the harbour" first, Xil's name only in the solution; Doran's bell once Xil has asked for his stamp)
    if (f.metXil && !f.stamp && !f.pr_bell) return { id: 'pr:bell', dir: 'pr_j_doran', place: 'h613_pr_doran_pl', sol: ['pr_nudge_bell', { ball: K('ball') }], mark: this.bell ? { x: this.bell.x, z: this.bell.z } : at(this.npc('doran'), 'n_doran') };
    if (f.metXil && !f.stamp) return { id: 'pr:doran', dir: 'pr_j_doran', place: 'h613_pr_doran_pl', sol: null, mark: at(this.npc('doran'), 'n_doran') };
    return { id: 'pr:rope', dir: 'pr_j_deep', place: 'h613_pr_rope_pl', sol: 'h613_pr_rope_sol', mark: at(this.npc('xil'), f.metXil ? 'n_xil' : 'h613_harbour') };
  }

  markers() {
    const f = this.f, g = this.game, m = [];
    const gold = '#ffcf4a';
    const npc = (id) => g.npcs.find((n) => n.def.id === id);
    if (!g.hero.hasBall) return m;
    if (this.steps.on) return this.steps.markers();   // (OPENING-TUT-2: the yard's step, not the well yet)
    // (INTERACT-PICK, P115 (4): back up out of the cave before its crystals, the way down is the well again: its star,
    //  so the map shows where the objective is and the well's "Go down" keeps the key from Gilbert beside it)
    if ((!f.inWell || !g.room) && !f.prologueDone) m.push({ x: g.world.well.x, z: g.world.well.z, kind: 'star', color: gold, r: 8, edge: true, label: t('pr_map_well') });
    // (Mira wants proof first: Zoé has it, next door)
    if (f.wellSeen && !f.key) { const n = npc(f.pr_miraNo && !f.pr_kettle ? 'zoe' : 'mira'); if (n?.present) m.push({ x: n.pos.x, z: n.pos.z, kind: 'star', color: gold, r: 6, edge: true, ...(n.def.id === 'zoe' ? { label: t('n_zoe') } : {}) }); }
    // (FLOW-613: the harbour's star once the rope is needed, named the harbour until he has met Xil)
    if (FLOW613 && f.wellSeen && !f.rope && this.ropeKnown()) { const d = f.metXil && !f.stamp, n = npc(d ? 'doran' : 'xil'); m.push({ x: n.pos.x, z: n.pos.z, kind: 'star', color: gold, r: 6, edge: true, label: t(d ? 'n_doran' : f.metXil ? 'n_xil' : 'h613_harbour') }); }
    else if (!FLOW613 && f.wellSeen && !f.rope) { const n = npc(f.metXil && !f.stamp ? 'doran' : 'xil'); m.push({ x: n.pos.x, z: n.pos.z, kind: 'star', color: gold, r: 6, edge: true, label: t(f.metXil && !f.stamp ? 'n_doran' : 'n_xil') }); }
    if (f.timConfessed && !f.pr_stones && !f.inWell && this.bay) { const b = this.bay[0]; m.push({ x: b.x, z: b.z, kind: 'star', color: gold, r: 5, edge: true, label: t('pr_map_rocks') }); }
    return m;
  }

  // outdoor doors you can walk into
  doors() {
    const d = this.game.world.houses[0].door;
    return [{ x: d.x, z: d.z, r: 0.9, room: 'house' }];
  }

  // where an interior exit leads
  exitTo(to) {
    const W = this.game.world;
    if (to === 'outdoor') {
      const h = W.houses[0];
      return { x: h.door.x + Math.sin(h.ry) * 1.4, z: h.door.z + Math.cos(h.ry) * 1.4, a: h.ry };
    }
    return { x: W.well.x + 1.8, z: W.well.z - 1.6, a: 0 };
  }

  // can the player leave this room yet?
  canExit(room) {
    if (room.id === 'well' && this.well.lift) return false;   // (WELL-71: carried back to the ledge, never up the rope)
    if (room.id === 'house' && !this.game.hero.hasBall) {
      this.chain([['hero', 'pr_tw_ballfirst']], () => { this.f.ballHint = true; this.game.updateObjective(); });
      return false;
    }
    return true;
  }

  // world interactions that exist in every chapter (called by the director)
  baseInteractables(consider, dist, cur) {
    const g = this.game, W = g.world;
    if (!g.room) {
      // (LBA-CITADEL: the director's own doors too — the places of LBA2's Citadel opened inside their buildings, the
      //  tavern and the rest, open in every chapter — so their houses are not offered as locked)
      const open = new Set([...cur.doors(), ...(this.story.doors?.() || [])].map((d) => d.house));
      // (PURPOSES: the 'shop' house is Tibbo's counter, its door story/shops.js's)
      W.houses.forEach((h, i) => { if (i > 0 && h.id !== 'shop' && !open.has(h.id)) consider(dist(h.door.x, h.door.z), 1.6, { kind: 'locked', id: h.id, label: 'p_door' }); });
      // (WORLD-80: the original's other doors, shut: the islet's dome, the plateau's, the passage's two ends; only
      // from the door's own level, not from the slope above it)
      // (LBA-CITADEL-9: a shut door the director opens, the plateau's to Tralu's cave, is a door now: { house: its id })
      for (const d of W.shutDoors || []) if (!open.has(d.id) && Math.abs(g.hero.pos.y - d.y) < 1.6) consider(dist(d.x, d.z), 1.6, { kind: 'shut', id: d.id, label: 'p_door' });
      // (DOORS-613: the station's control room and project office, outside the chapters that open them)
      if (DOORS613) {
        const st = W.station, live = [...cur.doors(), ...(this.story.doors?.() || [])];
        offer613([...(st ? [{ id: 'st_control', ...st.control.door }, { id: 'st_office', ...st.office.door }] : []), ...(W.quiet613 || [])], live, g.hero, consider, dist);
      }
      if (!W.chest.open) consider(dist(W.chest.x, W.chest.z), 2.2, { kind: 'chest', label: 'p_open' });
    } else {
      for (const s of g.room.searches) if (!g.searched.includes(s.id)) consider(dist(s.x, s.z), s.r, { kind: 'roomsearch', spot: s, label: s.label || 'p_search' });
      // (WORLD-80 step 3: an outdoor region's shut doors, Desert Island's old places: desertold.js)
      // (DOORS-1: every house door on Zeelich's islands and street is one; where the story has a door into the same
      //  house (a bar, a hotel, a temple) that one is offered, not "Locked.")
      const live = g.room.shutDoors?.length ? [...cur.doors(), ...(this.story.doors?.() || [])].filter((e) => e.x != null) : [];
      // (PURPOSES: the kept old houses on Desert Island are lived in: their doors are story/purposes.js's, d.own)
      for (const d of g.room.shutDoors || []) if (!d.own && Math.abs(g.hero.pos.y - d.y) < 1.6 && !live.some((e) => Math.hypot(e.x - d.x, e.z - d.z) < 2.2)) consider(dist(d.x, d.z), 1.6, { kind: 'shut', label: 'p_door', ...(DOORS613 && d.id ? { id: d.id } : {}) });   // (DOORS-613 D8: its own w_door_<id> where one is written)
      // (DOORS-613: the room's drawn doors that said nothing, builders' quiet613 marks)
      if (DOORS613 && g.room.quiet613) offer613(g.room.quiet613, [...cur.doors(), ...(this.story.doors?.() || []), ...(g.room.exits || [])], g.hero, consider, dist);
    }
  }
  interactables(consider, dist) {
    const g = this.game, W = g.world, f = this.f, h = g.hero;
    this.home.interactables(consider, dist);
    this.well.interactables(consider, dist);
    if (!g.room) {
      // (the rusted lid: in Aggressive the prompt is a kick, as LBA's behaviours change what Twinsen does to the world)
      const kick = f.key && !f.pr_lidOpen && !f.inWell && !f.prologueDone && h.behaviour === 'aggressive';
      consider(dist(W.well.x, W.well.z), 2.6, { kind: 'well', label: kick ? 'p_kick' : 'p_well', kick });
      consider(dist(W.gate.x, W.gate.z), 3.0, { kind: 'fortgate', label: 'p_gate' });
      // CH1-LONGER: the harbour bell (until it has rung), the bay rocks from the sand, the warm stones from the top
      const B = this.bell, S = this.stones;
      if (B && !f.pr_bell && !f.prologueDone) consider(dist(B.x, B.z), 2.3, { kind: 'bell', label: 'p_look' });
      if (this.bay && !f.pr_stones && h.pos.y < this.bay[0].top - 0.4) consider(dist(this.bay[0].x, this.bay[0].z), this.bay[0].r + 1.6, { kind: 'rocks', label: 'p_look' });
      if (S && !f.pr_stones && Math.abs(h.pos.y - S.top) < 0.5) consider(dist(S.x, S.z), 1.4, { kind: 'stones', label: 'p_take' });
    }
  }

  interact(it) {
    const g = this.game, f = this.f, h = g.hero;
    if (this.home.interact(it) || this.well.interact(it)) return true;
    switch (it.kind) {
      case 'roomsearch':
        if (this.asylumSearch(it)) return true;
        if (it.spot.id !== 'cupboard') return false;
        g.searched.push(it.spot.id);
        h.hasBall = true;
        // (I-24: the found-object box and dance first, as LBA2 shows the ball when it is taken; then his line and the keys)
        g.found('ball', 'it_ball', () => g.say('n_hero', t('pr_cupboard'), () => { g.hud.toast('pr_toast_ball', { ball: g.hud.kref('ball'), map: g.hud.kref('map') }); g.updateObjective(); g.save(false); }, h));
        return true;
      case 'well':
        if (f.prologueDone) { g.say('n_hero', t('pr_well_after'), null, h); return true; }
        if (!f.wellSeen) { f.wellSeen = true; g.updateObjective(); }
        if (!f.key) { g.say('n_hero', t('pr_well_locked'), () => g.updateObjective(), h); return true; }
        // the padlock opens; the lid is rusted to the rim (Gilbert, if he is by the well, has advice)
        if (!f.pr_lidOpen) {
          if (it.kick) { h.angle = Math.atan2(g.world.well.x - h.pos.x, g.world.well.z - h.pos.z); h.act('kick', 0.55, () => (P206 ? this.kickLid206() : this.kickLid()), 0.2); return true; }
          if (!f.pr_lidStuck) {
            f.pr_lidStuck = true; this.setLid('stuck'); g.audio.play('clunk');
            if (P206) this.lidSqueak(0.25);   // (PUZZLES-206: the pull: one hinge squeaks and flakes, the other holds)
            const near = (id) => { const n = this.speaker(id); return n?.present && n.distTo(h) < 9; };
            const lines = [['hero', 'pr_well_stuck'], ...(P206 ? [['hero', 'p206_lid_squeak']] : []), ...(near('gilbert') ? [['gilbert', 'pr_gil_kick']] : []), ...(near('gilbert') && near('mira') ? [['mira', 'pr_mira_kick']] : [])];
            // (INTERACT-PICK, P115 (6): the keys come with Gilbert's "Give it a good kick", not 10 s later after the talk)
            const mira = lines.some(([w]) => w === 'mira');
            const keys = (i, id, key) => { if (mira) this.kickBeat(key); if (key === 'pr_gil_kick' && g.tutorial?.tips) g.hud.toast(P206 ? 'p206_nudge_kick' : 'pr_nudge_kick', { b: g.hud.kref('b3'), k: g.hud.kref('interact') }, 4200); };
            this.chain(lines, () => { if (mira) this.kickAfter(); g.updateObjective(); g.save(false); }, keys);
            return true;
          }
          // (PUZZLES-206: pulled again, the same hinge squeaks: the clue can always be had again)
          if (P206) { this.lidSqueak(0.2); this.chain([['hero', 'p206_lid_tug']]); return true; }
          this.chain([['hero', 'pr_well_stuck2']]);
          return true;
        }
        if (!f.rope) { f.pr_deep = true; g.say('n_hero', t('pr_well_rope'), () => g.updateObjective(), h); return true; }
        g.say('n_hero', t('pr_well_go'), () => { g.audio.play('doorIn'); g.enterRoom('well'); }, h);
        return true;
      case 'bell':
        f.pr_bellSeen = true;
        this.chain([['hero', 'pr_bell_look']], () => g.updateObjective());
        return true;
      case 'rocks':
        // (the jump's keys, as at the Whispering Cliffs' stones: main.js hitTarget)
        this.chain([['hero', 'pr_rocks_look']], () => g.hud.toast('hint_jump', { b: g.hud.kref('b2'), k: g.hud.kref('action') }));
        return true;
      case 'stones':
        f.pr_stones = true;
        this.stones.take.visible = false;
        g.audio.play('chest');
        this.chain([['hero', f.timConfessed ? 'pr_stones_take' : 'pr_stones_take0']], () => {
          h.coins += 10; g.audio.play('coin'); g.hud.float('+10', { x: h.pos.x, y: h.pos.y + 1.6, z: h.pos.z });
          g.updateObjective(); g.save(false); g.found('warmstone', 'pr_toast_stone');
        });
        return true;
      case 'fortgate':
        g.audio.play('doorLocked');
        g.say('', [t('pr_fort')]);
        return true;
    }
    return false;
  }

  // FunFrock's asylum (LBA1), in every chapter (ASYLUM-1: from chapter 1 on, the generic search below took them and
  // said "Nothing here."): the old register in the office; Twinsen's old cell, his marks, the warm pipe, a find
  asylumSearch(it) {
    const g = this.game, f = this.f, h = g.hero;
    if (it.spot.id === 'asylum_register') {
      g.searched.push(it.spot.id); g.audio.play('search');
      this.chain([['hero', 'asy_register1'], ['hero', 'asy_register2']], () => { h.coins += REGISTER_KASHES; g.audio.play('coin'); g.hud.toast('a_toast_kashes', { n: REGISTER_KASHES }); g.hud.stats?.(h); g.save(false); });   // (CLOVER-BALANCE option A: kashes, no longer a clover leaf)
      return true;
    }
    if (it.spot.id === 'as_cell') {
      g.searched.push(it.spot.id); f.as_cell = true;
      this.chain([['hero', 'as_cell1'], ['hero', 'as_cell2'], ['hero', 'as_cell3']], () => {
        g.audio.play('chest');
        for (let i = 0; i < 5; i++) g.pickups.spawn('coin', it.spot.x, g.physics.groundAt(it.spot.x, it.spot.z, h.pos.y + 1) + 1, it.spot.z, { pop: true });
        g.save(false);
      });
      return true;
    }
    return false;
  }
  // WATER-613 (DEADENDS-613 C8: the water office said "Closed for now." in every chapter): a line for each period
  waterDoorLine() {
    const keys = this.story.chapters.map((c) => c.key), k = this.story.cur?.key, i = keys.indexOf(k), late = keys.indexOf('council');
    if (k === 'well' && !this.f.c1_water) return 'w_door_water_dry';
    if (k === 'evacuation') return 'w_door_water_evac';
    if (late >= 0 && i >= late) return 'w_door_water_late';
    return 'w_door_water_back';
  }
  baseInteract(it) {
    const g = this.game, f = this.f, h = g.hero;
    switch (it.kind) {
      // (C-4, CONNECTIONS_AUDIT.md: a locked door names its reason in one line, text/world.js w_door_<id>; the
      //  neighbours' line about the well is chapter 1's only)
      case 'locked': {
        if (it.id === 'nbr' && this.story.index === 0) { g.audio.play('doorLocked'); g.say('n_hero', t('pr_locked'), null, h); return true; }
        g.audio.play('doorLocked');   // (ACTION-SOUND: the handle against its lock, not the interface's refusal)
        if (it.id === 'water' && WATER613) { g.say('', [t(this.waterDoorLine())]); return true; }
        g.say('', [hasStr('w_door_' + it.id) ? t('w_door_' + it.id) : t('w_door_shut')]);
        return true;
      }
      case 'shut':
        if (!it.look) g.audio.play('doorLocked');   // (DOORS-613: a sealed opening has no handle to rattle)
        if (it.key) { if (it.hero) g.say('n_hero', [t(it.key)], null, h); else g.say('', [t(it.key)]); return true; }   // (DEADENDS67: a mark's own line, Twinsen's where it says so)
        if (it.id === 'water' && WATER613) { g.say('', [t(this.waterDoorLine())]); return true; }
        g.say('', [hasStr('w_door_' + it.id) ? t('w_door_' + it.id) : t('w_door_shut')]);
        return true;
      case 'chest':
        g.world.chest.open = true;
        f.chest = true;
        g.audio.play('chest');
        for (let i = 0; i < 8; i++) g.pickups.spawn('coin', g.world.chest.x, g.physics.groundAt(g.world.chest.x, g.world.chest.z) + 1.2, g.world.chest.z, { pop: true });
        g.say('', [t('pr_chest')]);
        return true;
      case 'roomsearch':
        if (this.asylumSearch(it)) return true;
        g.searched.push(it.spot.id);
        g.audio.play(it.spot.reward ? 'search' : 'searchEmpty');   // (ACTION-SOUND: something there, or nothing: heard apart)
        if (it.spot.reward) g.pickups.spawn(it.spot.reward, it.spot.x, g.physics.groundAt(it.spot.x, it.spot.z) + 1, it.spot.z, { pop: true });
        else g.say('n_hero', t('gen_search_nothing'), null, h);
        return true;
    }
    return false;
  }
  pippaKey() { return this.story.index > 0 ? 'pr_pippa_shop' : this.f.pr_pippaMet ? 'pr_pippa_again' : 'pr_pippa'; }
  // an NPC the current chapter has nothing special for
  baseTalk(npc) {
    const id = npc.def.id;
    // (DIALOGUE-EDIT: "I hear the well's broken" was her line in every chapter that has nothing of its own for her,
    //  the network's Citadel included; now the well only in chapter 1, once, and a plain shop line after)
    if (id === 'pippa') return this.chain([['pippa', this.pippaKey()]], () => { this.f.pr_pippaMet = true; this.game.openShop(); });
    // the Weather Wizard tops up Twinsen's magic, the healing wizard his life (LBA2's Ker'aooc "treats everybody")
    const h = this.game.hero;
    if (id === 'bersimon' && h.mp < h.mpMax) { h.mp = h.mpMax; this.game.audio.play('heal'); this.game.hud.toast('wz_toast_magic'); }
    if (id === 'keraooc' && h.hp < h.maxHp) { h.hp = h.maxHp; this.game.audio.play('heal'); this.game.hud.toast('wz_toast_heal'); }
    // (CH17-ENTRY: in chapters 9–16, Joe and Xil each pass on the talk of a council of both worlds, once; ?ch1718=old none)
    if (hintWindow(this.story) && (id === 'joe' || id === 'xil') && !this.f['c17_h_' + id]) {
      this.f['c17_h_' + id] = true;
      return id === 'joe' ? this.chain([['joe', 'c17_h_joe']]) : this.chain([['xil', 'c17_h_xil']]);
    }
    let key = 'idle_' + id + '_' + this.story.cur.key; const own = 'idle_' + id;
    if (!MAGIC613C && HOME613.has(key)) key = 'idle_generic';   // (MAGIC-3's lines off: the generic hello)
    if (t(key) === key && Array.isArray(t(own))) { const all = t(own); return this.game.say('n_' + id, [all[Math.floor(Math.random() * all.length)]]); }
    this.chain([[id, t(key) !== key ? key : 'idle_generic']]);
  }

  // FACE-ACT-2 (the user's facial-acting brief: "an ordinary resident: after hearing something absurd, let them hold
  // Twinsen's gaze for a beat and return to their work. A small reaction can carry the joke"). Mira, chatting with Gilbert
  // by the well, hears his cure for everything ("Give it a good kick. That's how I fix everything"): as he gets to it her
  // eyes go to Twinsen, then her head, dry; she says her line to Twinsen, not to Gilbert, who takes it as agreement;
  // after it she holds Twinsen's gaze a beat more, her eyes go back to Gilbert first, her head after, a flicker of
  // amusement, and she is back at her chat with him (kickAfter). Directed in time by main.js lineBeat/beatAt; `?acting=old`:
  // none of it
  kickBeat(key) {
    const g = this.game, mira = this.speaker('mira'), gil = this.speaker('gilbert'), h = g.hero;
    if (!mira?.rig?.setFace || !gil) return;
    const M = mira.rig;
    if (key === 'pr_gil_kick') g.lineBeat = () => {
      M.setFace('neutral');
      g.beatAt(2.3, () => { M.gazeAt = g.headOf(h); M.gazeT = 3; M.setFace('skeptical', 0.55, 12); });
      g.beatAt(2.75, () => { mira.listenTo = h; });
    };
    else if (key === 'pr_mira_kick') g.lineBeat = () => {
      M.setFace('skeptical', 0.9, 12); M.gazeAt = g.headOf(h); M.gazeT = 8;
      gil.rig?.setFace?.('pleased', 0.6, 5);
    };
  }
  kickAfter() {
    const g = this.game, mira = this.speaker('mira'), gil = this.speaker('gilbert'), h = g.hero;
    if (!ACT || !mira?.rig?.setFace || !gil) return;
    const M = mira.rig;
    mira.listenTo = h; M.gazeAt = g.headOf(h); M.gazeT = 2;
    // (kept through a next line: talked to again at once, she would otherwise stay turned to Twinsen)
    g.beatAt(1.2, () => { M.gazeAt = g.headOf(gil); M.gazeT = 2.5; }, true);
    g.beatAt(1.5, () => { if (mira.listenTo === h) mira.listenTo = gil; M.setFace('amused', 0.4, 1.8); }, true);
    g.beatAt(3.2, () => { if (mira.listenTo === gil) mira.listenTo = null; }, true);
  }

  talk(npc) {
    const g = this.game, f = this.f, h = g.hero;
    const id = npc.def.id;
    const c = (lines, done) => { this.chain(lines, done); return true; };
    if (this.home.talk(npc)) return true;
    switch (id) {
      case 'zoe':
        if (f.prologueDone) return c([['zoe', 'pr_zoe_after']]);
        if (this.steps.talk()) return true;   // (OPENING-TUT-2: asked again during the yard's steps: what she wants now)
        // next door: she has been round the neighbours' taps, and brings the proof Mira wants (CH1-LONGER)
        if (f.opening && !g.room && !f.key) {
          if (!f.pr_kettle) {
            return c([...(f.pr_miraNo ? [['hero', 'pr_tw_miraNo']] : []), ['zoe', 'pr_zoe_kettle'], ['hero', 'pr_tw_kettle'], ['zoe', f.pr_miraNo ? 'pr_zoe_kettle2b' : 'pr_zoe_kettle2']], () => {
              f.pr_kettle = true; f.zoeNext = true; g.updateObjective(); g.save(false); g.found('kettle', 'pr_toast_kettle');
            });
          }
          return c([['zoe', 'pr_zoe_kettle_wait']]);
        }
        return c([['zoe', h.hasBall ? 'pr_zoe_go' : 'pr_zoe_ball']]);
      case 'arthur':
        if (f.prologueDone) return c([['arthur', 'pr_ar_after']]);
        // (asked again while Doran sleeps on Xil's permit, he knows how to wake him: he and Tim tried it)
        // (DIALOGUE-EDIT: the sneaking hint only once the kids have brushed him off; before, what Arthur saw; after, Tim told)
        return c([['arthur', f.metXil && !f.pr_bell && !f.stamp ? 'pr_ar_bell' : f.timConfessed ? 'pr_ar_told' : f.kidsAsked ? 'pr_ar_hint' : 'pr_ar_early']]);
      case 'gilbert': case 'mira':
        if (!f.key) {
          // Mira opens the town well only for a fault at the spring: the kettle crystals show it is one
          const give = () => { f.key = true; f.wellSeen = true; h.hasKey = true; g.updateObjective(); g.save(false); g.found('lidkey', 'pr_toast_key'); };
          const show = [['hero', 'pr_tw_kettle2'], ['mira', 'pr_mira_kettle'], ['mira', 'pr_mira_2b'], ['gilbert', 'pr_gil_3']];
          if (!f.pr_row) {
            const row = [['gilbert', 'pr_gil_1'], ['mira', 'pr_mira_1'], ['gilbert', 'pr_gil_2']];
            if (f.pr_kettle) return c([...row, ...show], () => { f.pr_row = true; give(); });
            return c([...row, ['hero', 'pr_tw_well'], ['mira', 'pr_mira_no'], ['gilbert', 'pr_gil_no']], () => { f.pr_row = true; f.pr_miraNo = true; f.wellSeen = true; g.updateObjective(); g.save(false); });
          }
          if (f.pr_kettle) return c(show, give);
          return c([['mira', 'pr_mira_wait0']]);
        }
        // (PUZZLES-206: asked again, or after a kick in the wrong place, Gilbert says where: the one that complains)
        if (f.pr_lidStuck && !f.pr_lidOpen && P206 && (f.p206_gilAsk || f.p206_lidMiss)) return c([['gilbert', 'p206_gil_hinge']]);
        if (f.pr_lidStuck && !f.pr_lidOpen) { this.chain([['gilbert', 'pr_gil_kick'], ['mira', 'pr_mira_kick']], () => { this.kickAfter(); if (P206) f.p206_gilAsk = true; }, (i, w, key) => this.kickBeat(key)); return true; }
        return c([[id, id === 'gilbert' ? 'pr_gil_wait' : 'pr_mira_wait']]);
      case 'xil':
        if (f.rope) return c([['xil', 'pr_xil_after']]);
        if (f.stamp) {
          return c([['xil', 'pr_xil_3'], ['xil', 'pr_xil_4']], () => {
            f.rope = true; f.wellSeen = true; g.updateObjective(); g.save(false); g.found('rope', 'pr_toast_rope');
          });
        }
        // (only the bell wakes Doran: Xil saw it when the barge came in; once it has rung, that is moot)
        // (DIALOGUE-2: once he has seen the well he asks for a rope, once: the objective names Xil's rope from then on)
        const rope = f.wellSeen && !f.pr_xilRope ? [['hero', 'pr_tw_xil_rope'], ['xil', 'pr_xil_rope']] : [];
        const asked = () => { if (rope.length) f.pr_xilRope = true; };
        if (f.metXil) return c([['xil', 'pr_xil_2'], ...(f.pr_bell ? [] : [['xil', 'pr_xil_bell']]), ...rope], () => { asked(); g.save(false); });
        return c([['xil', 'pr_xil_1'], ['xil', 'pr_xil_2'], ...(f.pr_bell ? [] : [['xil', 'pr_xil_bell']]), ...(rope.length ? rope : [['hero', 'pr_tw_xil']])], () => { f.metXil = true; asked(); g.updateObjective(); g.save(false); });
      case 'doran':
        if (f.stamp) return c([['doran', 'pr_doran_after']]);
        // asleep: nothing but the harbour bell wakes him (CH1-LONGER)
        if (!f.pr_bell) return c([[SNORE299 ? 'narrator' : 'doran', 'pr_doran_snore'], ['hero', f.metXil ? 'pr_tw_snore2' : 'pr_tw_snore']]);
        if (!f.metXil) return c([['doran', 'pr_doran_awake']]);
        return c([['hero', 'pr_tw_doran'], ['doran', 'pr_doran_2'], ['doran', 'pr_doran_3']], () => this.giveStamp());
      case 'tim': case 'lulu':
        if (f.timConfessed) return c([[id, id === 'tim' ? 'pr_tim_after' : 'pr_lulu_after']]);
        if (f.overheard) {
          return c([['hero', 'pr_tw_tim'], ['tim', 'pr_tim_3'], ['tim', 'pr_tim_4'], ['hero', 'pr_tw_tim2']], () => {
            f.timConfessed = true;
            g.pickups.spawn('clover', npc.pos.x, npc.pos.y + 1, npc.pos.z, { pop: true });
            g.updateObjective(); g.save(false);
          });
        }
        f.kidsAsked = true;
        return c([['tim', 'pr_tim_1'], ['lulu', 'pr_lulu_1'], ['hero', 'pr_tw_kids']]);
      case 'pippa':
        this.chain([['pippa', this.pippaKey()]], () => { f.pr_pippaMet = true; g.openShop(); });
        return true;
    }
    return false;
  }

  onEnterRoom(id) {
    const g = this.game, f = this.f;
    if (id === 'well') {
      g.audio.setMood('storm');
      if (!f.inWell) {
        f.inWell = true;
        f.nodes = 0;
        g.updateObjective();
        this.well.onEnter(true);   // (WELL-71: the pump's cycle down here, on the well's one clock: well71.js)
        // (WELL-71: warm water round his feet as he lands: the home thread's game says so too)
        const lines = () => this.chain([['hero', this.home.on ? 'prh_cave_in' : 'pr_cave_1'], ...(this.home.on ? [['hero', 'prh_pool_1']] : []), ...(f.pr_stones ? [['hero', 'pr_cave_stones']] : [])], () => g.save(false));
        // (FACE-ACT, the brief's "Twinsen at the well": first his hand to the warm water, the flinch and the second look
        //  (rig.js touchPool, 3.3 s), then his lines; `?acting=old`: the lines at once, as before)
        if (ACT && g.hero?.act) g.hero.act('touchPool', 3.3, lines, 0); else lines();
      } else this.well.onEnter(false);
    }
  }
  onExitRoom(id) {
    if (id === 'well') { this.game.hud?.boss?.(null); this.well._bar = undefined; this.well.clearMites?.(); }
  }

  // ---------------------------------------------------------------- CH1-LONGER: the lid, the bell, Doran's stamp
  giveStamp() {
    const g = this.game, f = this.f;
    f.stamp = true; f.pr_bell = true;
    const d = this.npc('doran'); if (d) d.forceAnim = null;
    g.updateObjective(); g.save(false); g.found('stamp', 'pr_toast_stamp');
  }
  // the ball rings the bell: it swings and tolls; Doran jumps up. With Xil's errand in hand Twinsen asks for the stamp
  // straight away; without it, Doran is awake and grumpy (the stamp waits for Xil's word)
  ringBell() {
    const g = this.game, f = this.f, B = this.bell;
    f.pr_bell = true; B.t = 0; B.dings = 0;
    g.particles.burst(B.x, B.y, B.z, '#ffe08a', 12, 2.5);
    const d = this.npc('doran'); if (d) d.forceAnim = null;
    g.updateObjective();
    // (the words a moment later, once the bell has been heard)
    this.pending = { t: 0.9, fn: () => {
      if (f.stamp) return;
      if (f.metXil) this.chain([['doran', 'pr_doran_bell'], ['hero', 'pr_tw_bell'], ['doran', 'pr_doran_2'], ['doran', 'pr_doran_3']], () => this.giveStamp());
      else this.chain([['doran', 'pr_doran_bell'], ['hero', 'pr_tw_bell0'], ['doran', 'pr_doran_bell0']], () => g.save(false));
    } };
  }
  // the rusted lid gives to a kick: the well's prompt in Aggressive (E), or the fists / the glove when they are the
  // weapon in hand (Aggressive's action strikes with what is equipped: the ball by default, which only bounces off)
  meleeHit(o) {
    const g = this.game, f = this.f, L = this.lid, h = g.hero;
    // (TUT-MYSTERY: a kick or a punch at the near barrel moves it too: a player who tries it is not sent to the ball)
    const Rb = this.home.parts.barrel;
    if (!g.room && Rb && !Rb.aside && !f.pr_barrel && this.home.on && !o.hitSet.has(Rb) && o.inArc(Rb.x0, Rb.z0, 0.9)) { o.hitSet.add(Rb); g.audio.play('pipeKnock', { x: Rb.x0, z: Rb.z0 }); this.revealJoint('kick'); return true; }
    if (this.well.meleeHit(o)) return true;   // (WELL-71: the strainer turns a kick or a punch)
    if (g.room || !L || f.prologueDone || f.inWell || f.pr_lidOpen || o.hitSet.has(L)) return false;
    if (Math.abs(h.pos.y - g.physics.groundAt(L.x, L.z)) > 1.2 || !o.inArc(L.x, L.z, 1.1)) return false;
    o.hitSet.add(L);
    if (!f.key) {
      g.impact(L.x, L.y, L.z, 'wood', 'blocked');
      if (!this._padlockSaid) { this._padlockSaid = true; this.pending = { t: 0.3, fn: () => this.chain([['hero', 'pr_lid_padlock']]) }; }
      return true;
    }
    if (P206) this.kickLid206(); else this.kickLid();
    return true;
  }
  kickLid(floor = false) {
    const g = this.game, f = this.f, L = this.lid, h = g.hero;
    if (!L || f.pr_lidOpen) return;
    f.pr_lidOpen = true; f.pr_lidStuck = true;
    this.setLid('open', true);
    g.audio.play('break'); g.audio.play('clang'); g.camRig.shake(0.3);
    g.particles.burst(L.x, L.y + 0.1, L.z, '#9a5a32', 22, 3);
    const gil = this.speaker('gilbert'), line = floor ? 'p206_lid_floor' : 'pr_lid_kicked';   // (PUZZLES-206: the floor's own line)
    this.pending = { t: 0.5, fn: () => this.chain([['hero', line], ...(gil?.present && gil.distTo(h) < 9 ? [['gilbert', 'pr_gil_told']] : [])], () => { g.updateObjective(); g.save(false); }) };
  }

  // FERRY-1 (the user, 4.11: the project's ship stood docked all through chapter 1, then "arrived" again in chapter 2):
  // the ferry the resident boards in the opening sails on its round once the opening is over (nobody is at the harbour
  // to see it go: the opening ends in the house), and chapter 2 brings it back with Vesk (chapter1.js startArrival).
  ferryAway() { this.game.world.ferry?.setVisible?.(false); }

  // restore world state from saved flags
  applyFlags() {
    const g = this.game, f = this.f;
    if (this.isCur()) this.ferryAway();   // (not at the pier at all before chapter 2: the opening film doesn't show it either)
    this.home.applyFlags();
    this.steps.applyFlags();
    if (f.chest) { g.world.chest.open = true; g.world.chest.openT = 1; }
    g.world.well?.setWater?.(!!f.c1_water || (this.story.index ?? 0) > 1);   // (WELL-DRY: dry until chapter 2's water returns)
    g.hero.hasKey = !!f.key;
    this.setLid(this.lidState());
    if (this.bell) { this.bell.t = null; this.bell.swing.rotation.set(0, 0, 0); }
    if (this.stones) this.stones.take.visible = !f.pr_stones;
    this.pending = null;
    this._squeakT = null;
    // (WELL-71: the three dark crystals wake only with Sendell; an old save's node count no longer lights them, and the
    //  old barrier is gone: a save that finished the old well loads as before)
    const R = g.rooms.well;
    if (R?.nodes) R.nodes.forEach((n, i) => { n.lit = false; if (f.sendellHeard || f.prologueDone || (f.w71_nodes & (1 << i))) this.lightNode(n, true); });
    // (WELL-NODES: the ones he woke. CH1-291: also when he has woken none: a save from inside the old well kept the old
    //  count (nodes: 2), so the first crystal he woke read 3/3, the next 4/3)
    if (!f.sendellHeard && (CH1291_OLD ? f.w71_nodes : !f.prologueDone)) f.nodes = [0, 1, 2].filter((i) => (f.w71_nodes || 0) & (1 << i)).length;
    this.well.applyFlags();
  }

  lightNode(n, silent = false) {
    // (the node's own look — the flash, the ring over the floor, the glow and its light — is the well room's updater,
    // interiors.js: it reads `lit` and `quiet`; a node restored from a save is awake at once, with no flash)
    n.lit = true; n.quiet = silent;
    if (silent) return;
    const g = this.game;
    this.f.nodes = (this.f.nodes || 0) + 1;
    g.audio.play('heal');
    g.particles.burst(n.x, n.y, n.z, '#bff8ff', 26, 4);   // (sparks: a bright core and a wider cyan spray)
    g.particles.burst(n.x, n.y, n.z, '#ffffff', 10, 6.5);
    g.hud.toast('pr_toast_node', { n: this.f.nodes });
    g.updateObjective();
    if (this.f.nodes >= 3) this.barrierT = 0.7;
  }

  openBarrier(silent = false) {
    const g = this.game, B = g.rooms.well?.barrier;
    if (!B) return;   // (WELL-71: the cave has no crystal barrier any more)
    B.group.visible = false;
    B.c.enabled = false;
    if (silent) return;
    g.audio.play('break'); g.audio.play('rumble');
    g.camRig.shake(0.6);
    const p = B.c;
    g.particles.burst(p.x, 1.5, p.z, '#bff8ff', 60, 6);
    g.updateObjective();
    g.save(false);
  }

  ballHit(p) {
    const g = this.game, f = this.f;
    if (!g.room) {
      // the harbour bell rings; the rusted lid only shrugs the ball off (it wants a kick)
      const B = this.bell, L = this.lid;
      if (B && !f.pr_bell && !f.prologueDone && Math.hypot(p.x - B.x, p.y - B.y, p.z - B.z) < 0.6) { this.ringBell(); return true; }
      // (anywhere over the lid under the roof's beam: a throw at it from the square flies about 0.6 m over the rim)
      if (L && f.pr_lidStuck && !f.pr_lidOpen && Math.hypot(p.x - L.x, p.z - L.z) < LID_R && p.y > L.y - 0.3 && p.y < L.y + 0.8) {
        if (!this._lidBall) { this._lidBall = true; this.pending = { t: 0.4, fn: () => this.chain([['hero', 'pr_lid_ball']]) }; }
        return true;
      }
      // OPENING-TUT: the barrels by the house, the yard's practice target (the ball's own hit flash and sparks, a hollow
      // knock and a puff of dust; the first time, Twinsen's word). Each throw hits them once, as any target
      const T = this.barrels();
      if (T && Math.hypot(p.x - T.x, p.z - T.z) < BARREL_R && p.y > T.y - BARREL_Y - 0.1 && p.y < T.y + 0.75) {
        g.audio.play('pipeKnock', T); g.particles.burst(T.x, T.y + 0.45, T.z, '#c8a070', 10, 1.6);
        T.hits = (T.hits || 0) + 1;
        g.tutorial?.event('target');
        if (!f.pr_barrel) this.revealJoint('ball');
        return true;
      }
      return false;
    }
    // (WELL-71: in the well the ball's targets are the room's own — the jammed bucket, the strainer, its clasp:
    //  well71.js — Game.ballHitTest asks them itself; the three dark crystals are no longer struck)
    return false;
  }
  // TUT-MYSTERY (REVIEW-TASKS task 4, PUZZLES item 1): the barrels hit (or kicked) the first time. In a game with the
  // home thread (hometap.js) the near barrel shuffles aside and shows the supply joint Twinsen mended yesterday: it held,
  // but it weeps warm water and is furred like the kettle — the fault comes up the line from the square. Zoé, if she is
  // by, concedes the film's "It worked yesterday." — last, so his lines are read with the joint in view (he turns to
  // whoever speaks, and the camera with him). Saves from before the thread: the old single line
  revealJoint(how) {
    const g = this.game, f = this.f, h = g.hero;
    f.pr_barrel = true;
    const moved = this.home.on && this.home.knockBarrel(true);
    const first = how === 'ball' ? [['hero', f.pr_arTrick ? 'pr_barrel_hit_ar' : 'pr_barrel_hit']] : [];
    if (!moved) { if (first.length) this.pending = { t: 0.5, fn: () => this.chain(first, () => g.save(false)) }; return; }
    const zoe = this.speaker('zoe'), near = zoe?.present && zoe.distTo(h) < 12;
    this.pending = { t: 1.1, fn: () => this.chain([...first, ['hero', 'prh_joint_1'], ['hero', 'prh_joint_2'], ...(near ? [['zoe', 'prh_joint_zoe']] : [])], () => { g.updateObjective(); g.save(false); }) };
  }
  // the bell is a target the ball's aim curves toward, from the quay (it hangs out of reach); so are the yard's barrels
  // (the normal aim assist: Settings, Aim assist; offered only with a clear line to them, as every target)
  ballTargets() {
    const g = this.game, f = this.f, B = this.bell, h = g.hero;
    if (g.room || f.prologueDone) return [];
    const T = this.barrels();
    if (T && Math.hypot(h.pos.x - T.x, h.pos.z - T.z) < 16) return [T];
    if (!B || f.pr_bell || Math.hypot(h.pos.x - B.x, h.pos.z - B.z) > 16) return [];
    return [{ x: B.x, y: B.y, z: B.z }];
  }
  // the yard's two barrels as one target: their middle, half way up (null where the town has none)
  barrels() {
    if (this._barrels !== undefined) return this._barrels;
    const gv = this.game.world?.givers?.find((x) => x.id === 'home-barrels');
    if (!gv) return null;
    return (this._barrels = { x: gv.x, y: this.game.physics.groundAt(gv.x, gv.z) + BARREL_Y, z: gv.z, r: BARREL_R });
  }

  // Sendell's call: the ball is pulled into the crystal vein.
  //  0.00–0.52  Twinsen's throw winds up (the rig's 'throw': the ball held high behind the head, in his hand), the ball
  //             trembling and brightening as the vein calls it;
  //  0.52       the whip: the ball leaves the hand (it is pulled out of it, not thrown: it takes up the hand's own
  //             path first and is drawn off it over 0.2 s, so nothing snaps);
  //  0.52–1.80  an eased flight to the vein, on a rising arc with a small spiral, trail and halo all along;
  //  1.80–2.25  it sinks into the crystal: a flash and a ring where it goes in, then it shrinks and dims away to nothing.
  // (every phase is on the clock `cut`, so 30 and 60 fps play the same; the words start at 2.6)
  startSendell() {
    const g = this.game, h = g.hero, R = g.rooms.well;
    this.f.sendellHeard = true;
    g.setState('cutscene');
    g.cutscene = (dt) => this.updateSendell(dt);
    this.cut = 0; this.spoke = false; this.absorbed = false; this.released = false; this.woke = 0; this.back = false;
    g.ball.state = 'held';
    g.ball.holder = h;
    g.ball.mesh.visible = true;
    g.ball.track = true; g.ball.sn = 0; g.ball.span = 0.9; // (a slow pull: a longer trail, so the path reads)
    g.ball.mesh.scale.setScalar(1);
    g.ball.followHand();
    g.audio.play('rumble');
    this.veinTarget = new THREE.Vector3(R.vein.x + 0.3, R.vein.y + 0.3, R.vein.z - 0.7);
    g.audio.cue('revelation');
    this.glow = { on: false, k: 0 };
    if (!R.updaters.includes(this.glowU)) R.updaters.push(this.glowU ??= (dt2) => this.sendellGlow(dt2));
    this.sendellShots();
    this.shot?.('hand');
  }

  // SENDELL-CINE (the user, 4.11: "make it cinematic: close-ups, a more impressive staging and camera"): the call as a
  // run of shots laid over the same clock and the same lines (revealcam.js beats: no flag, line or save changes; with
  // beats off — ?nocine, the tests' fixed stepping — it plays in the room's view as before). The wind-up over his
  // shoulder, the ball's flight from the side, the vein taking it in close, then his face and the vein in turn as Sendell
  // speaks: Twinsen always on the left looking right at the vein (one screen direction). Every lens stands inside the
  // last chamber, out of the rock, and looks north or west, into the cave's standing walls (its south and east walls
  // are cut away for the play view); the hero stands still all through, so the spots are worked out once.
  sendellShots() {
    const g = this.game, h = g.hero, R = g.rooms.well, V = R.vein, T = this.veinTarget, B = g.ball;
    const beat = revealBeat(g, { room: 'well', in: 0.45 });
    this.beat = beat;
    this.shot = null;
    if (!beat) return;
    const cx = V.x - 8, cz = V.z + 5.1;   // (the cave's centre: the vein stands at (8, -5.1) in its frame, interiors.js)
    const box = { x0: cx + 5.0, x1: cx + 10.05, z0: cz - 6.0, z1: cz + 6.4 };
    const H = h.pos.clone(), fy = H.y;
    let fx = T.x - H.x, fz = T.z - H.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
    // (the side a lens stands on: square to his line to the vein, toward the chamber's open east side)
    let sx = -fz, sz = fx; if (sx < 0) { sx = -sx; sz = -sz; }
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const at = (f, s, y) => V3(H.x + fx * f + sx * s, fy + y, H.z + fz * f + sz * s);
    // in the chamber and out of the rock: drawn toward what it looks at until it is
    const fit = (p, look) => {
      p.x = Math.min(box.x1, Math.max(box.x0, p.x)); p.z = Math.min(box.z1, Math.max(box.z0, p.z)); p.y = Math.max(fy + 0.3, Math.min(fy + 3.4, p.y));
      for (let i = 0; i < 24 && solidAt(g, p.x, p.y, p.z, 0.3); i++) p.lerp(look, 0.12);
      return p;
    };
    const head = V3(H.x, fy + 1.9, H.z);   // (his eyes stand about 2 m up)
    const ballAt = () => (B.mesh.visible ? B.mesh.position : T);
    // a framing that eases its lens `creep` m toward what it looks at over `secs`, from the moment it is shown
    const still = (pos, look, fov, creep = 0, secs = 4) => { const p0 = fit(pos.clone(), look), lk = look.clone(), s0 = t0; return () => { const k = Math.min(1, (beat.t - s0) / secs), e = k * (2 - k); return { pos: p0.clone().lerp(lk, (creep / Math.max(0.1, p0.distanceTo(lk))) * e), look: lk, fov }; }; };
    let t0 = 0;
    const S = {
      // the wind-up, low over his right shoulder: the ball trembling in his raised hand, the vein beyond
      hand: () => { const p = fit(at(-2.0, 1.2, 1.4), head); return () => ({ pos: p, look: ballAt().clone().lerp(T, 0.35), fov: 46 }); },
      // the flight, from behind and beside him, panning with the ball as it is drawn from him to the wall
      fly: () => { const p = fit(at(-1.5, 2.8, 1.6), T), mid = head.clone().lerp(T, 0.5); return () => ({ pos: p, look: mid.clone().lerp(ballAt(), 0.45), fov: 54 }); },
      // the vein taking it in, wide from his open side and above: him on the left, the whole crystal fan and its flash
      // to the right (the user, 4.11: the close one was too tight: all crystal and the top of his head)
      // (GPU-7, the laptop's real-GPU picture: from 2.9 m up the lens looked over the chamber's wall into the void on the
      //  right; lower and a little wider, the cave's walls stand behind the fan)
      sink: () => still(at(-1.6, 3.2, 1.6), head.clone().lerp(T, 0.7).add(V3(0, 0.35, 0)), 64, 0.2, 1.5),
      // his face in profile, lit by the vein, room ahead of his look
      face: () => still(at(0.35, 2.7, 1.95), V3(H.x + fx * 0.35, fy + 1.8, H.z + fz * 0.35), 36, 0.2, 3),
      // Sendell: low behind him, the vein blazing over him (he is small against it)
      vein: () => still(at(-2.4, 1.3, 0.45), head.clone().lerp(T, 0.62).add(V3(0, 0.55, 0)), 52, 0.5, 5),
      // her words: from behind him and to his open side, above his head — him (the ball back in his hand), the woken
      // crystals and the vein all in the frame, slowly closing in (WELL-71, the user: the old lens stood 3.2 m back along
      // his line, and in the recess, nearer the wall, his head filled the lower left)
      close: () => still(at(-2.2, 2.4, 2.3), head.clone().lerp(T, 0.65).add(V3(0, 0.2, 0)), 58, 0.6, 4.5),
    };
    this.shot = (k, secs = 0.35) => { if (!beat.active || !S[k]) return; t0 = beat.t; beat.show(S[k](), secs); };
  }
  updateSendell(dt) {
    const g = this.game, h = g.hero, R = g.rooms.well, B = g.ball;
    this.cut += dt;
    const c = this.cut, T_REL = 0.52, T_FLY = 1.28, T_IN = T_REL + T_FLY, T_SINK = 0.45;
    const ease = (k) => k * k * (3 - 2 * k);
    h.angle = Math.atan2(R.vein.x - h.pos.x, R.vein.z - h.pos.z);
    h.rig.play(c < 1.2 ? 'throw' : 'idle');
    h.rig.update(dt, 0); h.sync();
    if (!this.released) {
      // in the hand, as it winds up: a tremble and a brightening
      B.followHand();
      this.handPos ??= new THREE.Vector3();
      this.handPos.copy(B.mesh.position);
      const w = Math.min(1, c / T_REL);
      B.mesh.position.x += Math.sin(c * 47) * 0.012 * w; B.mesh.position.y += Math.sin(c * 39) * 0.012 * w;
      B.mesh.scale.setScalar(1 + w * 0.3);
      B.mat.emissiveIntensity = 2.5 + w * 3;
      R.vein.power = w * 0.35;
      if (c >= T_REL) { this.released = true; this.p0 = this.handPos.clone(); B.flash(this.p0.x, this.p0.y, this.p0.z, 0.45, false); this.shot?.('fly', 0.3); }
    }
    if (this.released && !this.absorbed) {
      const k = Math.min(1, (c - T_REL) / T_FLY), e = ease(k);
      const p = _pullTmp.copy(this.p0).lerp(this.veinTarget, e);
      p.y += Math.sin(k * Math.PI) * 0.7;                                   // (a rising arc)
      const sp = Math.sin(k * Math.PI * 2.5) * 0.22 * (1 - k);              // (a small spiral that dies away as it nears the wall)
      p.x += Math.cos(k * 3) * sp * 0.4; p.z += sp; p.y += Math.sin(k * Math.PI * 2.5 + 1.2) * 0.12 * (1 - k);
      // the first fifth of a second still carries the hand's own path: it is drawn off the hand, not cut loose from it
      const hand = _handTmp;
      B.followHand(); hand.copy(B.mesh.position);
      const j = ease(Math.min(1, (c - T_REL) / 0.2));
      B.mesh.position.copy(hand).lerp(p, j);
      B.mesh.scale.setScalar(1.3 - 0.15 * e);
      B.mat.emissiveIntensity = 5.5 + e * 3;
      R.vein.power = 0.35 + e * 0.5;
      g.camRig.shake(0.05 * Math.sin(k * Math.PI));
      if (c >= T_IN) { this.absorbed = true; this.landPos = B.mesh.position.clone(); B.flash(this.landPos.x, this.landPos.y, this.landPos.z, 2.2); g.camRig.shake(0.3); g.audio.play('heal'); this.shot?.('sink', 0.25); }
    }
    if (this.absorbed && !this.back) {
      // into the crystal: it goes a little further in as it shrinks and dims, the vein flaring as it takes it
      const k = Math.min(1, (c - T_IN) / T_SINK), e = ease(k);
      B.mesh.position.copy(this.landPos); B.mesh.position.z -= 0.35 * e;
      B.mesh.scale.setScalar(Math.max(0.001, 1.15 * (1 - e)));
      B.mat.emissiveIntensity = 8 * (1 - e * 0.6);
      R.vein.power = 0.85 + 0.7 * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * (1 - 0.4 * k);
      if (k >= 1 && B.mesh.visible) { B.mesh.visible = false; B.track = false; B.span = 0.4; }
    }
    // WELL-71: as the vein takes it, the three dark crystals wake one after another; then the wall lets the ball go and it
    // comes home through the ball's own return (MagicBall 'return' → his hand), and only then does Sendell speak — once,
    // her one line, and the chapter ends on it (the spec: no talk after her words)
    if (this.absorbed) {
      const nodes = R.nodes || [];
      while (this.woke < nodes.length && c >= T_IN + 0.25 + this.woke * 0.35) {
        const n = nodes[this.woke++]; n.lit = true; n.quiet = false; n.t0 = null;
        g.audio.play('heal', n); g.particles.burst(n.x, n.y, n.z, '#bff8ff', 22, 4); g.particles.burst(n.x, n.y, n.z, '#ffffff', 8, 6);
      }
      if (!this.back && c >= T_IN + 1.45) {
        this.back = true;
        B.mesh.visible = true; B.mesh.scale.setScalar(1); B.mat.emissiveIntensity = 2.5; B.track = true; B.span = 0.6;
        B.pos.copy(this.landPos); B.pos.z += 0.5; B.mesh.position.copy(B.pos);
        B.flash(B.pos.x, B.pos.y, B.pos.z, 0.8, false);
        B.state = 'return'; B.retT = 0;
        this.shot?.('vein', 0.4);
      }
      if (this.back && B.state === 'return') { B.update(dt); if (c > T_IN + 7) B.toHand(true); }
    }
    if (this.back && B.state !== 'return' && c > T_IN + 2.0 && !this.spoke) {
      this.spoke = true;
      g.cutscene = null;
      // (while Sendell speaks the vein swells and motes of light rise off it: sendellGlow; her line in on the vein)
      this.chain([['sendell', 'pr_sendell_2']], () => this.endPrologue(),
        (i, id) => {
          this.glow.on = id === 'sendell'; this.shot?.('close', 0.5);
          // (the ball back in his hand, glowing, as she speaks: him, the ball and the crystals in the one frame)
          B.state = 'held'; B.holder = h; B.mesh.visible = true; B.mesh.scale.setScalar(1); B.mat.emissiveIntensity = 3.5; B.followHand();
        });
    }
  }
  // the vein while Sendell speaks: brighter, breathing with the words, a few motes of light drifting up off it (the
  // vein's own light: no new one)
  sendellGlow(dt) {
    const g = this.game, R = g.rooms.well, V = R.vein, G = this.glow;
    // (the ball's flashes and trail are aged in play only: through the scene and its lines they age here, or the release's
    // ring stood frozen round his hand, and the vein's over the crystals)
    if (g.state !== 'play' && this.f.sendellHeard && !this.f.prologueDone) g.ball.fx?.(dt);
    if (!G || (this.f.prologueDone && !G.on && G.k <= 0)) return;
    G.k = Math.max(0, Math.min(1, G.k + (G.on ? 1.6 : -1.2) * dt));
    if (G.k <= 0) { if (G.lit) { G.lit = false; V.power = 0; } return; }
    G.lit = true;
    V.power = Math.max(V.power ?? 0, G.k * (0.75 + 0.3 * Math.sin(g.time * 3.3)));
    G.acc = (G.acc ?? 0) + dt * 14 * G.k;
    for (; G.acc >= 1; G.acc--) {
      const u = Math.random() * 2 - 1;
      g.particles.spawn({ x: V.x + u * 2.0, y: 0.3 + Math.random() * 2.4, z: V.z + 0.9 + Math.random() * 0.6, vx: (Math.random() - 0.5) * 0.12, vy: 0.35 + Math.random() * 0.35, vz: 0.12,
        color: Math.random() < 0.25 ? '#d8b8ff' : '#c8faff', a: 0.75, s0: 0.07, s1: 0.025, life: 2.0 + Math.random(), grav: -0.05, drag: 0.4, drift: 0.25, add: 1, cell: 0, fi: 0.2, fo: 0.4 });
    }
  }
  endPrologue() {
    const g = this.game;
    this.f.prologueDone = true;
    g.ball.state = 'idle';
    g.ball.mesh.visible = false; g.ball.track = false; g.ball.span = 0.4; g.ball.mesh.scale.setScalar(1);
    for (const fl of g.ball.flashes || []) fl.glow.visible = fl.ring.visible = false;
    g.rooms.well.vein.power = 0;
    if (this.glow) this.glow.on = false;
    g.audio.play('victory');
    // on to chapter 1: fade out of the cave, title card, morning in the square
    g.startTransition(() => this.story.nextChapter(), this.story.nextAreas());
  }
  afterEnding() {
    // back to the surface, the ball returns home
    const g = this.game;
    g.exitRoom(this.exitTo('outdoor-well'));
  }

  update(dt) {
    const g = this.game, f = this.f, h = g.hero;
    this.home.update(dt);
    this.steps.update(dt);
    if (this.barrierT > 0 && (this.barrierT -= dt) <= 0) this.openBarrier();
    // CH1-LONGER: the lid swinging up, the bell's swing and tolls, the stones' glow, a line held back a moment
    const L = this.lid, B = this.bell, S = this.stones;
    if (this._squeakT && (this._squeakT.t -= dt) <= 0) { const fn = this._squeakT.fn; this._squeakT = null; fn(); }
    // (PUZZLES-206: the stuck lid shivers on its weak hinge for a moment when it squeaks)
    // (PUZZLES-206: the weak half lifts a hair and shivers on its hinge when it squeaks)
    if (L && L.shake != null && L.t == null && !f.pr_lidOpen) { L.shake += dt; const k = L.shake, P = L.pivots[WEAK_SIDE > 0 ? 0 : 1]; P.rotation.x = -WEAK_SIDE * 0.035 * Math.abs(Math.sin(k * 38)) * Math.exp(-k * 6); P.rotation.z = 0.02 * Math.sin(k * 31) * Math.exp(-k * 6); if (k > 0.8) { L.shake = null; P.rotation.set(0, 0, 0); } }
    // (LID-HALVES / LID-ACCORDION: the halves fold together up to the far side, a small overshoot, then rest leaning outward)
    if (L && L.t != null) { L.t += dt; const k = Math.min(1, L.t / LID_SWING), e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); this.lidOpenTo(Math.min(1.06, e)); if (k >= 1) { L.t = null; this.lidOpenTo(1); } }
    if (B && B.t != null) {
      B.t += dt;
      B.swing.rotation.x = 0.6 * Math.sin(B.t * 7.5) * Math.exp(-B.t * 0.8);
      if (B.dings < 3 && B.t >= B.dings * 0.42) { B.dings++; g.audio.play('clang'); }
      if (B.t > 6) { B.t = null; B.swing.rotation.x = 0; }
    }
    if (S && !g.room && !f.pr_stones) S.mat.emissiveIntensity = 1.1 + 0.45 * Math.sin(g.time * 2.6);
    if (this.pending && g.state === 'play' && (this.pending.t -= dt) <= 0) { const fn = this.pending.fn; this.pending = null; fn(); }
    // a nudge for a player stuck at the lid or at Doran's nap (HINTS-LESS: once, after a while, never for one who gets it)
    const W = g.world, near = (x, z, r) => !g.room && Math.hypot(h.pos.x - x, h.pos.z - z) < r;
    this.nudge(dt, 'lid', f.pr_lidStuck && !f.pr_lidOpen && !f.inWell && near(W.well.x, W.well.z, 10), 30, P206 ? 'p206_nudge_kick' : 'pr_nudge_kick', { b: g.hud.kref('b3'), k: g.hud.kref('interact') });
    if (B) this.nudge(dt, 'bell', f.metXil && !f.pr_bell && !f.stamp && near(B.x, B.z, 14), 35, 'pr_nudge_bell', { ball: g.hud.kref('ball') });
    // overhearing the kids (Discreet mode, close and quiet)
    if (h.behaviour !== 'discreet') this._sneakOut = false;
    if (!g.room && !f.overheard && h.behaviour === 'discreet') {
      const tim = this.speaker('tim'), d = tim ? h.distTo(tim) : Infinity;
      if (d >= 3.6) this._sneakOut = true;   // (SNEAK-613: Discreet before he is in reach)
      if (tim && d < 3.6 && (!SNEAK613 || this._sneakOut)) {
        f.overheard = true;
        // (SNEAKLOOK-1612: overheard, the two talk to each other, not to Twinsen: each speaker faces the other)
        if (SNEAKLOOK) { const lu = this.speaker('lulu'); if (lu) { lu.listenTo = tim; tim.listenTo = lu; } }
        this.chain([['lulu', 'pr_lulu_2'], ['tim', 'pr_tim_2a'], ['tim', 'pr_tim_2b'], ['lulu', 'pr_lulu_3']], () => g.updateObjective());
        return;
      }
    }
    // tremors once the story has started (outdoors)
    if (f.intro && !g.room && h.hasBall) {
      this.tremorT -= dt;
      if (this.tremorT <= 0) {
        this.tremorT = 55 + Math.random() * 40;
        g.camRig.shake(0.7);
        g.audio.play('rumble');
        g.particles.burst(h.pos.x, h.pos.y + 0.2, h.pos.z, '#c8b48a', 20, 3);
        // (felt and heard; said in words only for a player who turned the camera shake off)
        if (!f.tremorSeen) { f.tremorSeen = true; if (g.settings?.shake === 'off') g.hud.toast('pr_toast_tremor'); }
      }
    }
    // WELL-71: the well's bottom (the pump clock, the works, the strainer tick; in the recess the ball pulls to the wall)
    this.well.update(dt);
  }
  // (END-RESUME, base.js; CH1-291) a save made during Sendell's call (Save & Quit over the scene or her line): her flag is
  // set as the call begins and the chapter's end only after her line, so the load stood in the well with the crystals
  // lit, nothing to strike and no call: no way on. After such a load the call plays again where he stands (out of the
  // well: the chapter's end as it would have come). ?ch1291=old: as before
  endSaved() { return !CH1291_OLD && !!this.f.sendellHeard && !this.f.prologueDone; }
  resumeEnd() {
    const g = this.game;
    if (g.room && g.room === g.rooms.well && this.well.parts) { this.f.sendellHeard = false; this.startSendell(); }
    else this.endPrologue();
  }
  // (WELL-71) readying the ball in the recess: it pulls toward the wall on its own (combat.js startThrow asks first)
  throwHook() { return this.well.throwHook(); }
  // (WELL-71) his death in the strainer pool: straight back to the far ledge with full health (actors.js Hero.damage)
  catchDeath(h) { return this.well.catchDeath(h); }
}
