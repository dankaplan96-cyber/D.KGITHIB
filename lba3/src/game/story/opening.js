// The opening (new game), 88 s (the notebook cut, LBA3-RUN, switchable: 88.8 s). What a player who never played LBA should
// take from it:
//   (notebook cut) the history first, over Twinsen's own sketchbook, read by his son Arthur (P127, his voice and name):
//           FunFrock ruled Twinsun with clones and teleporters; his dad, Twinsen, stood up to him; later lightning struck
//           the Dino-Fly, and on Zeelich he brought the stolen children home. Then his face over the book: where and when
//           (a caption); the last page's drawing becomes the island
//   where   Citadel Island on the planet Twinsun, twelve years after Twinsen's last adventure (a caption; the classic
//           cut adds Sendell, FunFrock and his clones in a second)
//   what changed   the Joint Project (Twinsun + Zeelich) is unloading at the harbour and promises its heat to
//           every home ("Vesk promised"); its drill turns in FunFrock's old fortress and the ground hums
//   who     Twinsen (mending the lamp), his son Arthur ("Dad!"), his wife Zoé (the tap)
//   hook    the tap stops, then runs warm; the camera goes down the well: something under the island glows
//           in time with the hum
//   first   "I'll check the well." / Zoé: "Take your magic ball." → she goes next door (the game's door transition: a
//           dip to black, then outside, the title; the notebook cut hears the door from inside), control in the house,
//           the objective "Check the well" with the step "Take the magic ball from the cupboard"
//
// Built on src/engine/cinematic.js. Every action is an event or a track on one clock; finish() puts the world in
// its end state (the same whether the scene played out or was skipped) and hands control over.
// Times are in seconds. The music cue `opening` (tools/music/tracks/opening.py) is written to these sections:
// harbour 2.5–13, the lift 13–29, home 29–41, the tap 41–59, "That's warm." 59–66.5, the decision 66.5–76,
// the title 76–83. The notebook cut's cue `opening_nb` (tools/music/tracks/opening_nb.py), on its scene clock: the notebook
// 0.6–17.6, the title over the island 17.6–22.6, then the same sections 9.6 s later to the decision's end (85.6), the tail.
import * as THREE from 'three';
import { Cinematic, voiceSeconds } from '../../engine/cinematic.js';
import { angleDiff, damp, dampAngle } from '../../engine/math.js';
import { solveHand, keepJoint, restoreJoints } from '../../engine/handik.js';
import { createCharacter } from '../characters.js';
import { ACT } from '../../engine/rig.js';   // (FACE-ACT: the brief's directed beats; ?acting=old)
import { glowSprite } from '../interiors.js';
import { MAT, Kit } from '../props.js';
import { t } from '../i18n.js';
import '../text/opening.js';
import { SHIFT, pierW, pierAng } from '../island.js';
import { createMiteRig } from '../enemies.js';
import { CRITIC } from '../critic2412.js';
import { sunDiscs, banner, heatPost, postCrystal, crate, dispose as disposeProps } from './opening188.js';

// LBA3-RUN: two cuts of the film. `notebook` (the default by the user's pick, 23.11) and `classic` (the film as it was, 88 s:
// ?opening=classic or localStorage lba3_opening = 'classic'). The notebook opens on Twinsen's sketchbook, 0–NB_END s of the
// scene's clock: the history in four captions over its pages (LBA1: FunFrock's clones and teleporters, Twinsen stands up to
// him; LBA2: the storm and the Dino-Fly, the stolen children brought home from Zeelich), his face over the book twelve years
// on (where and when), and the island's drawing turning into the real island: the aerial picks up at its old 8 s, with the
// title over it. Its outside shot (old 75.2–81.6: Zoé next door, the title) is cut: the door is heard from inside; 88.8 s.
// Everything after the notebook is written below on the classic film's own clock ("old" seconds); newOf / oldOf convert
// (in the classic cut they change nothing).
export const openingCut = () => {
  // (the user's pick, 23.11: the notebook cut is the opening; ?opening=classic or lba3_opening = 'classic' plays the old film)
  // (OPENING-188, on its branch until the user approves it: the rebuilt film is the default; ?opening=old (or notebook) plays
  //  the notebook cut, the default before it; ?opening=classic the classic film)
  try {
    const v = new URLSearchParams(location.search).get('opening') || localStorage.getItem('lba3_opening');
    // (merged 29.11 behind ?opening=new until the user approves it: the notebook cut stays the default)
    // (the user approved the new film 29.11: the default; ?opening=old (or notebook) plays the notebook cut)
    // (OPENING-FRAME, the user 29.11: the rebuilt film framed by Arthur's notebook; ?opening=frame until the user approves it)
    // (the user approved the framed film 30.11: the default; ?opening=188 plays the rebuilt film without the notebook)
    return v === 'classic' ? 'classic' : v === 'old' || v === 'notebook' ? 'notebook' : v === '188' || v === 'new' ? '188' : 'frame';
  } catch { return 'frame'; }
};
// OPENING-188: the rebuilt film's clock. Its new shots (the cold open, the dawn, the ship, the drill and the vein, the rise to the
// title) are written on the scene's own clock; the beats it keeps from the classic film are written on that film's clock
// ("old" seconds) and laid on the new one by these segments: old o0..o1 plays at new n0.. (run: the old clock runs on past o1
// for that many seconds, with no old event fired, until the next segment: Zoé's walk under the rise). Between segments the old
// clock holds where the last one ended. One table: the test, the music cue (tools/music/tracks/opening188.py) and the doc
// (docs/lba-maturity/OPENING-188.md, Built) are written from it.
export const OP188_SEG = [
  { o0: -16.5, o1: 19.6, n0: 0, what: 'the cold open, the dawn, the ship (new shots); the lift: res_1, wk_1' },
  { o0: 23.8, o1: 28.62, n0: 36.1, what: 'the crate: res_2, wk_2' },
  { o0: 29.0, o1: 63.3, n0: 48.0, what: "home: the mast, the tap, the joke, the hum, \"That's warm.\"" },
  { o0: 66.5, o1: 81.25, n0: 82.3, run: 3.95, what: 'the decision; Zoé goes out (her walk runs on under the rise)' },
  { o0: 81.6, o1: 87.0, n0: 101.0, what: 'inside: the ball; the handoff to play' },
];
export const OP188_LENGTH = 106.4;
// OPENING-FRAME (docs/lba-maturity/OPENING-FRAME.md): the rebuilt film framed by the notebook. The notebook opens it (0-F0 s
// of the scene's clock: the cover, two spreads, Arthur's three lines, a dip to black); the rebuilt film plays whole, F0 s
// later; after its title the close goes in (CLOSE s: inside, the last page turned, the book shut, his last line), then its
// last shots (the ball, the handoff). On the old clock the close is a hold at 81.65 s: the room is entered at 81.6 (as in
// the rebuilt film, the first frame of the close), and nothing after it runs until the close is over.
// NBTIME-1612: the opening's lines timed to the v4 dub's lengths (?nbtime=old: as they were)
// NOSHIP-1612: the Project's ship is not seen in the opening (?opship=old: she comes in, as the approved OPENING-188 script)
const NOSHIP = typeof location === 'undefined' || !/[?&]opship=old\b/.test(location.search);
// OPV-1612 (the owner, 16.12, of the opening: "the old voices"): op_wk_1 and op_res_2, the last two lines on the pilot
// render, re-recorded on eleven_v4; the worker's subtitle as long as his new line. `?opv1612=old`: the old subtitle length
const OPV1612 = typeof location === 'undefined' || !/[?&]opv1612=old\b/.test(location.search);
const NBTIME = typeof location === 'undefined' || !/[?&]nbtime=old\b/.test(location.search);
// NBPACE-1612 (the owner, 16.12, of the opening's pace): Arthur's notebook lines at their own speed, not 1.1x; the notebook
// 1.5 s longer for them (its page turn, its dip and the music's start 1.5 s later with it). `?nbpace=old`: 12.0 s at 1.1x
const NBPACE = typeof location === 'undefined' || !/[?&]nbpace=old\b/.test(location.search);
export const OPF = { F0: NBPACE ? 13.5 : 12.0, CLOSE: 3.0 };
export const OPF_SEG = [
  ...OP188_SEG.slice(0, -1).map((s) => ({ ...s, n0: s.n0 + OPF.F0 })),
  { o0: 81.6, o1: 81.65, n0: 101.0 + OPF.F0, what: 'inside again (the close: the old clock holds at 81.65 while Arthur shuts the book)' },
  { o0: 81.65, o1: 87.0, n0: 101.05 + OPF.F0 + OPF.CLOSE, what: 'inside: the ball; the handoff to play' },
];
export function cutClock(cut) {
  if (cut === '188' || cut === 'frame') {
    const FR = cut === 'frame', F0 = FR ? OPF.F0 : 0, CL = FR ? OPF.CLOSE : 0;
    const SEG = FR ? OPF_SEG : OP188_SEG, S0 = SEG[0];
    const newOf = (o) => { for (const s of SEG) if (o >= s.o0 && o < s.o1) return s.n0 + o - s.o0; return null; };
    // (a move's end: in a segment, or the end of the one before the gap it falls in)
    const newEnd = (o) => { let e = S0.n0; for (const s of SEG) { if (o >= s.o0 && o <= s.o1) return s.n0 + o - s.o0; if (o > s.o1) e = s.n0 + s.o1 - s.o0; } return e; };
    // (a track's start: in a segment, or the start of the next one after the gap it falls in; none after the last)
    const newStart = (o) => { for (const s of SEG) { if (o < s.o0) return s.n0; if (o < s.o1) return s.n0 + o - s.o0; } return null; };
    const oldOf = (n) => {
      let s = S0;
      for (const x of SEG) if (n >= x.n0) s = x;
      return n < S0.n0 ? S0.o0 - (S0.n0 - n) : s.o0 + Math.min(n - s.n0, s.o1 - s.o0 + (s.run || 0));
    };
    return { cut, NB: 0, D2: 0, NB_END: F0, F0, CLOSE: CL, CLOSE_AT: FR ? 101.0 + F0 : null, OLD_END: 87.0, LENGTH: OP188_LENGTH + F0 + CL, MUSIC_AT: FR && NBPACE ? 2.0 : 0.5,
      MUSIC: FR ? 'opening_frame' : 'opening188', SEG, newOf, oldOf, newEnd, newStart };
  }
  if (cut !== 'notebook') {
    const id = (o) => o;
    return { cut: 'classic', NB: 0, D2: 0, NB_END: 0, OLD_END: 88.0, LENGTH: 88.0, MUSIC_AT: 2.5, MUSIC: 'opening', newOf: id, oldOf: id, newEnd: id };
  }
  const NB = 9.6, CUT0 = 75.2, CUT1 = 81.6, D2 = NB - (CUT1 - CUT0), OLD_END = 85.6;   // (scene time = old + NB up to the cut)
  return {
    cut: 'notebook', NB, D2, NB_END: 8.0 + NB, OLD_END, LENGTH: OLD_END + D2, MUSIC_AT: 0.6, MUSIC: 'opening_nb',   // (NB_END: the drawing turns into the island)
    newOf: (o) => (o < CUT0 ? o + NB : o >= CUT1 ? o + D2 : null),
    oldOf: (n) => (n < CUT0 + NB ? n - NB : n - D2),
    newEnd: (o) => (o <= CUT0 ? o + NB : o < CUT1 ? CUT0 + NB : o + D2),
  };
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// the harbour's shots and walks are written in its design frame (island.js buildHarbour); HV/HP put them where it stands
const HS = SHIFT.harbour;
const HV = (x, y, z) => V(x + HS.x, y, z + HS.z);
const HP = (x, z) => ({ x: x + HS.x, z: z + HS.z });
// CITADEL-ORIG-2: the lift, the barge and the pier's end stand on the stone L's leg now, turned a quarter about its elbow
// (island.js PIER_L): the shots, spots and walks round them are written in the old design frame and turned with them
const PV = (x, y, z) => { const q = pierW(x, z); return V(q.x, y, q.z); };
const PP = (x, z) => pierW(x, z);
const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export function playOpening(story, cut = openingCut()) {
  // (C188: the rebuilt film's body, in its own cut and in the frame's; FR: the frame, OPENING-FRAME)
  const CK = cutClock(cut), NBCUT = CK.cut === 'notebook', FR = CK.cut === 'frame', C188 = CK.cut === '188' || FR;
  const { NB, NB_END, OLD_END, MUSIC_AT, newOf, oldOf, newEnd } = CK, OPENING_LENGTH = CK.LENGTH;
  const PRE = C188 ? 17 + (CK.F0 || 0) : NB;   // (how long before old 0 s the family's hands are already at their work: the notebook, or 188's first shots)
  const g = story.game, W = g.world, R = g.rooms.house, H = g.hero, WR = g.rooms.well;
  const zoe = story.cur.npc('zoe'), arthur = story.cur.npc('arthur');
  const xil = g.npcs.find((n) => n.def.id === 'xil');   // (on the pier behind the lift: he listens in)
  const L = W.cargoLift, K = R.kitchen, TB = R.table, BT = R.boat;
  const hx = (x, z) => ({ x: R.center.x + x, z: R.center.z + z });   // house-local → world
  const hv = (x, y, z) => V(R.center.x + x, y, R.center.z + z);
  const wv = (x, y, z) => V(WR.center.x + x, y, WR.center.z + z);   // well-cave-local → world
  const harbourFocus = PV(-82, 1.8, -3);
  // (the user, 5.11: "in the opening film Vesk's ship is already in the harbour, it isn't logical": the project's
  //  ferry brings him in chapter 2 — chapter1.js startArrival — so it is not at the pier in the opening; the barge
  //  and the lift are being unloaded)
  // (OPENING-188: the approved script has the Project's ship come in and dock as the harbour wakes: she is seen arriving,
  //  without Vesk, and is gone again after the film: finish puts her back hidden, where chapter 1's arrival finds her)
  W.ferry?.setVisible?.(false);
  const bore = W.station.bore, boreY = g.physics.groundAt(bore.x, bore.z);
  const home = W.houses[0], nbr = W.houses.find((h) => h.id === 'nbr');
  const out = (hs, d) => ({ x: hs.door.x + Math.sin(hs.ry) * d, z: hs.door.z + Math.cos(hs.ry) * d });
  const homeOut = out(home, 1.4), nbrSpot = out(nbr, 1.1);   // (where the game's door puts you; where Zoé waits)

  // ---------------------------------------------------------------- cast
  const cast = [];
  const temps = [];                                   // scene-only objects, removed by finish()
  const loops = [];                                   // running sound loops, stopped by finish()
  const unseen = [];                                  // things hidden for a shot: [object, was visible, its shadow]
  // (ANIM-POLISH-3: the scene places its people's feet itself — its own planted steps and pose layers on the legs — so the rig's
  // own foot planting (plantLite) is off for the scene, and back on after it: finish)
  // (NO-AIR: nor the rig's own hand-on-the-thing layer, workhands.js: the scene's grips put every hand)
  const actor = (a) => { cast.push(a); a._speed = 0; a.rig.noFidget = true; a._plantLite = a.rig.plantLite; a.rig.plantLite = false; a._contact = a.rig.contact; a.rig.contact = null; return a; };
  const extra = (name) => {
    const rig = createCharacter(name);               // (the poly cast: assets/poly/<name>.json)
    g.scene.add(rig.root); temps.push(rig.root);
    return actor({ pos: V(0, 0, 0), angle: 0, rig, sync() { rig.root.position.copy(this.pos); rig.root.rotation.y = this.angle; } });
  };
  const put = (a, x, z, ang, anim = 'idle') => {
    a.pos.set(x, g.physics.groundAt(x, z), z);
    a.angle = ang; a._speed = 0;
    a.rig.play(anim);
    a.sync();
  };
  const play = (a, anim) => a.rig.play(anim);
  // go into an everyday action already at its held pose: the joints still ease there from wherever they are (the rig's
  // damping), without the action's own wind-up from rest
  const from = (a, anim, at = 0.6) => { a.rig.play(anim); a.rig.actionT = at; };
  // (OPEN-FILM: the eyes blink as the gaze moves on to something else, as people's do; the rig's own random blink keeps
  // going in between)
  const look = (a, p) => {
    const was = a.rig.lookAt, moved = !was !== !p || (was && p && was.distanceTo(p) > 0.4);
    if (moved && a.rig.blinkT > 0.6) a.rig.blinkT = 0.11;
    a.rig.lookAt = p;
  };
  const head = (a, h = 1.5) => V(a.pos.x, a.pos.y + h * (a.rig.root.scale.y || 1), a.pos.z);
  // (ARTHUR-12) where a kneeling Arthur's eyes are, from his head bone when the look is given: at twelve his head is
  // well above the small boy's (a fixed 0.9 × his scale had his father look at his chest)
  const eyesOf = (a) => a.rig.j.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.18 * (a.rig.root.scale.y || 1), 0));
  const loop = (name, opts) => { const h = g.audio.loop?.(name, opts); if (h) loops.push(h); return h; };
  const sfx = (name) => g.audio.play(name);
  const fade = (on, quick = true) => { const f = document.querySelector('#fade'); f.classList.toggle('quick', quick); f.classList.toggle('on', on); };

  const tw = actor(H), zo = actor(zoe), ar = actor(arthur);
  const worker = extra('worker'), resident = extra('farmerB');
  // (the worker stands a step off the lift column's base: at (-84.35, -3.05) his body was in it)
  const wkSpot = PP(-84.25, -3.1), resSpot = PP(-83.3, -4.3), column = PP(-85.0, -2.75);
  const crSpot = PP(-84.12, -3.66);   // (where the worker meets the crate: an arm's length from its near edge)
  const resSpot2 = PP(-82.3, -4.4);   // (where he stands after the drill's cutaway: clear of the crate in shot 4's view)

  // ---------------------------------------------------------------- props held in hands
  const hold = (obj, a, pos, rot, side = 'R') => { const hand = a.rig.j['arm' + side].hand; hand.add(obj); obj.position.set(...pos); obj.rotation.set(...rot); };
  const rest = (obj, parent, p, extraRot = [0, 0, 0]) => { parent.add(obj); obj.position.set(p.x, p.y, p.z); obj.rotation.set(extraRot[0], p.ry ?? 0, extraRot[2]); obj.scale.setScalar(1); };
  // where he lays the screwdriver down: under his right hand at the bottom of setDown (measured), on the table's near
  // edge by the fruit bowl — the room's own rest spot is 0.75 m from his hand, so it jumped there when let go
  // (NO-AIR: that spot, with the tool lying across him, was at his arm's end: the hand stopped 5 cm over it and the tool
  //  dropped the rest. It lies by the table's near edge now, pointing away from him, as a hand lays a tool down: the
  //  handle under his wrist at the bottom of the move — the grip `toolDown` below)
  const sdRest = { x: TB.sdRest.x - 0.6, y: TB.sdRest.y, z: TB.sdRest.z - 0.09, ry: Math.PI / 2 + 0.25 };
  const mastFitted = { x: BT.mastRest.x, y: BT.mastRest.y + 0.005, z: BT.mastRest.z, ry: BT.mastRest.ry }; // (room-local; the boat stands on Arthur's building crate)

  // ---------------------------------------------------------------- the tap
  const stream = K.stream;
  let flowWobble = 0;
  const steam = [0, 1, 2].map(() => { const s = glowSprite('#ffffff', 0.16, 0.0); s.visible = false; R.group.add(s); temps.push(s); return s; });
  let steamOn = 0, steamT = 0;
  const water = (k) => {
    stream.visible = k > 0.01;
    if (stream.visible) stream.scale.set(k, 1, k);
  };
  // where Zoé's hand goes (R5, the grips below): on the cross handle, palm down, the fingers over it toward the wall,
  // turning with the handle (0.7 of its turn: the wrist and forearm take the rest); and palm up under the spout, the
  // water landing on it (just over the watering can's handle, 1.02)
  const STREAM_PALM_Y = 1.075;
  // (OPENING-188: no cut to the well after "That's warm.": her palm stays in the stream until the line's voice is done, 63.3)
  const WET_END = C188 ? 63.25 : 62.4;
  const tapAt = () => K.handle.getWorldPosition(V(0, 0, 0));
  const fromShoulder = (p) => { const s = zo.rig.j.armR.sh.getWorldPosition(V(0, 0, 0)); return V(p.x - s.x, 0, p.z - s.z).normalize(); };
  const onTap = (liftAt) => (tt) => {
    const h = tapAt(), d = fromShoulder(h).applyAxisAngle(V(0, 1, 0), 0.7 * K.handle.rotation.y);
    const palm = h.clone().add(V(0, 0.03, 0)).addScaledVector(d, -0.01);
    if (liftAt != null) palm.y += 0.05 * sm((tt - liftAt) / 0.35);   // (letting go: the hand comes up off it)
    return { palm, fingers: d.clone().add(V(0, -0.35, 0)), normal: V(0, -1, 0) };
  };
  const inStream = () => {
    const p = V(K.spout.x, STREAM_PALM_Y, K.spout.z);
    return { palm: p, fingers: fromShoulder(p).add(V(0, -0.1, 0)), normal: V(0, 1, 0) };
  };

  // ---------------------------------------------------------------- the house as a set
  // The game draws the house as an open set (the east and south walls cut away, no ceiling) for its own camera; the
  // scene's low cameras looked over the walls into the black around the room. For the scene the house gets a
  // ceiling and its east wall back (room-local, in the room's group: hidden with it outdoors); both fade out as the
  // handoff's camera rises into the game's view (83.6–84.0), and finish() removes them.
  const setMats = [];
  const flats = new THREE.Group(); flats.name = 'openingSet';
  const caveFlat = new THREE.Group(); caveFlat.name = 'openingSetCave';
  {
    const own = (m) => { const c = m.clone(); setMats.push(c); return c; };
    const ceil = own(new THREE.MeshStandardMaterial({ color: '#4a3424', roughness: 0.95, side: THREE.DoubleSide }));
    const plaster = own(MAT.plaster('#f0e4c8')), low = own(MAT.wainscot('honey')), cap = own(MAT.wood('dark'));
    // (the Kit gives the textures their world-scale tiling, as the house's own walls have; house frame: x -13.5..4.5,
    // z -3.5..11.5, walls 3.0 high, 0.4 thick)
    const k = new Kit(flats); k.recolor = false;
    k.add(new THREE.BoxGeometry(18.8, 0.12, 15.8), ceil, -4.5, 3.06, 4.0);
    k.add(new THREE.BoxGeometry(0.4, 3.0, 15.4), plaster, 4.7, 1.5, 3.8);           // the east wall
    k.add(new THREE.BoxGeometry(0.03, 1.05, 15.0), low, 4.49, 0.525, 4.0);          // its panelling
    k.add(new THREE.BoxGeometry(0.07, 0.07, 15.0), cap, 4.47, 1.05, 4.0);           // and rail
    k.flush();
    flats.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    // the well's cave gets its east wall too (the vein's chamber is at that end: x 4.5..10.5, walls 4 m, 0.5 thick)
    const kc = new Kit(caveFlat); kc.recolor = false;
    kc.add(new THREE.BoxGeometry(0.5, 4.0, 14.5), own(MAT.stone('slate', 2)), 10.75, 2.0, 0);
    kc.flush();
    caveFlat.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  }
  const setFade = (k) => {
    for (const m of setMats) { m.transparent = k < 1; m.opacity = k; m.depthWrite = k > 0.5; m.needsUpdate = true; }
    flats.visible = k > 0.01;
  };

  // ---------------------------------------------------------------- shots (world positions)
  // (written on the old clock: a shot that starts in the cut is gone)
  const shot = (t0, t1, from, to, extra2 = {}) => (newOf(t0) == null ? null : { t0: newOf(t0), t1: newEnd(t1), from, to, ...extra2 });
  const ot = () => oldOf(cine.t);
  const P = (pos, lk, fov = 40) => ({ pos, look: lk, fov });
  const twSpot = hx(-0.45, -0.25), zoTray = hx(-1.78, -2.6), zoSink = hx(-2.42, -2.55);   // (sink: 0.12 m west of the spout's line, her right hand's side; clear of the stove)
  const cupboard = hv(-4.1, 1.25, -1.6);
  const twEnd = hx(1.55, -1.75), twEndA = Math.atan2(-1, 0.25);
  // (indoors the house is an open set like LBA2's: the south and east walls are cut away for the game's camera,
  // so every shot in it looks north or west, and is pitched so the frame stays under the wall tops)
  const shots = C188 ? [] : [   // (OPENING-188 writes its own: shots188 below)
    // 1 — Citadel Island from the air, then down over the water to the harbour (the caption: where, when)
    // (OPEN-FILM: one move from 0 to 13 s through the same three framings. It was two eased shots: the camera came to a
    // dead stop over the water at 9.0 (the frames 6.5-9.5 s are all but identical) and set off again into a 4 s dive.
    // Now it drifts over the island under the caption, gathers speed and dives over the quay's roofs to the lift
    // without stopping: position and aim on one smooth curve, the speed continuous through 9 s.)
    shot(0, 13.0, () => aerial(ot()), null),
    // 2 — the project's lift: the crate comes up off the barge; a resident asks the worker about the heat
    shot(13.0, 19.6, P(PV(-79.7, 3.3, -1.75), PV(-85.1, 2.25, -3.05), 44), P(PV(-79.9, 3.2, -1.85), PV(-85.1, 2.4, -3.1), 44)),
    // 3 — the hum: the drill turning in FunFrock's old fortress, up on the plateau, the town beyond
    shot(19.6, 23.8, P(V(bore.x + 22, boreY + 9, bore.z + 12), V(bore.x, boreY + 5, bore.z), 46), P(V(bore.x + 18, boreY + 7.6, bore.z + 10), V(bore.x, boreY + 5.6, bore.z), 46)),
    // 4 — back at the pier, a little above head height: the lantern settles; "Just the drill."; the crate is set
    // down. (The look point is on the people, 0.7 m over the deck (2.16): it was below the deck, which put their
    // heads at the top edge, cut.)
    // (from the ferry's side of the pier, so the worker answers toward us and his bend to the crate reads; from the
    // town's side the resident hid him)
    shot(23.8, 29.0, P(PV(-80.9, 3.85, 0.3), PV(-83.8, 2.8, -3.9), 44), P(PV(-81.1, 3.8, 0.1), PV(-83.8, 2.75, -4.0), 44)),
    // 5 — home: the whole family at their own things; over Arthur's shoulder: "Dad! The mast fits!"
    shot(29.0, 31.2, P(hv(4.35, 2.75, 4.35), hv(0.2, 0.6, -0.55), 44), P(hv(4.2, 2.68, 4.2), hv(0.15, 0.6, -0.58), 44)),
    // (Arthur's face: a three-quarter close-up as he shows the mast; then over his shoulder for his father's answer)
    // (ARTHUR-12: at twelve, kneeling, his eyes are at 1.2 m, not 0.85: the close-up's lens and aim 0.28 m higher,
    // the same angle; the over-the-shoulder camera 0.15 m higher so his head sits in the corner, not over his father)
    shot(31.2, 33.1, P(hv(0.4, 1.5, 2.35), hv(2.0, 1.1, 2.05), 42), P(hv(0.45, 1.48, 2.33), hv(2.0, 1.1, 2.05), 42)),
    shot(33.1, 35.0, P(hv(3.4, 2.05, 3.0), hv(0.0, 0.8, -0.5), 42), P(hv(3.3, 2.03, 2.9), hv(0.0, 0.8, -0.5), 42)),
    // 6 — Zoé at the counter, then the tap
    // (R5: from the kitchen's west end a little over her eye level, three-quarter front: her face, her hands on the tray
    // and the tap, Twinsen at his table behind her; one shot with a slow push in as she goes to the tap. Pitched so the
    // frame's top stays near the far ceiling (about 7 % of the frame, was 20 % in the side-on view from the east, her
    // profile, with a near-identical cut at 41.0); higher, it looked down on her scalp, lower it filled with ceiling)
    // (OPEN-FILM: at the tap she leans in and looks down at it, and from 1.84 m the camera saw the top and back of her head
    // through the whole business with the tap (41-45 s). As she reaches, the camera now comes down to her shoulder's height
    // and a little nearer (1.62 m, aimed at 1.44): her face in profile over her arm, the hand on the handle, the spout, and
    // Twinsen at his table behind her — the same side, the same lens family, one move with her reach instead of a cut)
    shot(35.0, 45.3, () => tapCam(ot()), null),
    // (...and as she turns from the tap to call him, her face from his side of the room: the cut on her turn)
    shot(45.3, 48.0, P(hv(-0.9, 1.75, -1.0), hv(-2.4, 1.45, -2.5), 42), P(hv(-0.95, 1.74, -1.05), hv(-2.4, 1.46, -2.52), 41)),
    // 7 — the exchange: Twinsen answers from the table; over his shoulder for hers
    // (R5: from her side of the room, his face as he answers her, Arthur at his boat behind him — the reverse of her
    // line's shot. From the west, with his head turned to her, the camera saw the back of his head and the knot)
    shot(48.0, 50.8, P(hv(-2.45, 1.8, -0.95), hv(-0.5, 1.45, -0.3), 46), P(hv(-2.4, 1.79, -0.92), hv(-0.5, 1.45, -0.3), 45)),
    shot(50.8, 53.4, () => overShoulder(), null),
    // 8 — the house hums too: dust from the beams, all three look up; Arthur knows what it is
    // (from the bed's foot: all three in one frame as the dust falls and they look up; then Arthur's close-up for his
    // line, the same angle as his first)
    shot(53.4, 54.8, P(hv(-3.0, 2.3, 3.0), hv(0.3, 1.0, -0.6), 54), P(hv(-2.9, 2.27, 2.9), hv(0.3, 1.0, -0.6), 54)),
    shot(54.8, 58.0, P(hv(0.4, 1.5, 2.35), hv(2.0, 1.1, 2.05), 42), P(hv(0.47, 1.48, 2.32), hv(2.0, 1.1, 2.05), 42)),
    // 9 — the second try: a warm trickle, steam
    shot(58.0, 60.1, P(hv(-3.5, 1.62, -3.2), hv(-2.2, 1.44, -2.7), 50), P(hv(-3.47, 1.62, -3.2), hv(-2.22, 1.43, -2.72), 49)),   // (the first try's angle, where it ended)
    // (OPEN-FILM: her face with her hand: from the stove's side at her hand's height, her palm in the stream, the steam, and
    // her face over it as she says it — the shot was the basin and her forearm, her line spoken off the frame)
    shot(60.1, 62.4, P(hv(-1.28, 1.3, -3.0), hv(-2.33, 1.3, -2.83), 56), P(hv(-1.34, 1.3, -3.0), hv(-2.33, 1.3, -2.83), 54)),   // (the palm above the subtitles)
    // 10 — where the warmth comes from: under the well, something in the rock glows with the hum
    // (inside the last chamber, low, facing the vein: the glowing rock fills the frame and pulses with the hum, the
    // pool in front; it was seen from high above through the barrier's crystals)
    shot(62.4, 66.5, P(wv(7.7, 1.55, 0.6), wv(8.0, 1.9, -6.2), 50), P(wv(7.85, 1.6, -0.8), wv(8.0, 1.95, -6.2), 48)),
    // 11 — the decision; Zoé goes out of the room toward the hall
    shot(66.5, 72.2, P(hv(-1.9, 2.05, 2.6), hv(-0.7, 1.05, -1.4), 46), P(hv(-1.8, 2.05, 2.7), hv(-0.45, 1.02, -1.15), 47)),
    // (then from the east wall: she comes toward us past him saying "Take your magic ball." — from the first camera
    // she passed behind him as she said it)
    shot(72.2, 75.2, () => goingOut(), null),
    // 13 — inside again: Twinsen turns to the cupboard (the ball); then into the game's own camera
    shot(81.6, 83.6, P(hv(3.3, 2.3, 0.3), V(twEnd.x - 1.6, 1.1, twEnd.z + 0.1), 46), P(hv(3.5, 2.6, 0.6), V(twEnd.x - 2.0, 1.05, twEnd.z + 0.1), 46)),
    // 12 — outside (the game's door transition): Zoé goes next door, past the house's new heat post; the title
    // (LBA3-RUN: not in the notebook cut)
    shot(75.2, 81.6, () => street(), null),
    shot(83.6, OLD_END, null, 'game'),
  ].filter(Boolean);
  // the opening's aerial move (0-13 s): a Catmull-Rom curve through the three framings it used to stop at (high over
  // the island; high over the water by the pier, at 9 s; low over the quay at the lift, at 13 s), the camera's position
  // and aim alike; the time warp starts from rest, passes 9 s at speed and settles at 13 s (one curve, C1 throughout)
  const AER = { pos: [HV(-34, 26, 58), HV(-50, 17, 38), PV(-72.5, 8.5, 4.0)], look: [HV(-2, 6, -38), HV(-30, 4, -42), PV(-83.4, 2.2, -3.2)] };
  const crPt = (Q, u) => {
    const i = u < 0.5 ? 0 : 1, s = Math.min(1, (u - 0.5 * i) / 0.5);
    const P1 = Q[i], P2 = Q[i + 1], P0 = i === 0 ? Q[0].clone().multiplyScalar(2).sub(Q[1]) : Q[0], P3 = i === 1 ? Q[2].clone().multiplyScalar(2).sub(Q[1]) : Q[2];
    const s2 = s * s, s3 = s2 * s, o = V(0, 0, 0);
    o.addScaledVector(P0, -s + 2 * s2 - s3).addScaledVector(P1, 2 - 5 * s2 + 3 * s3).addScaledVector(P2, s + 4 * s2 - 3 * s3).addScaledVector(P3, -s2 + s3);
    return o.multiplyScalar(0.5);
  };
  function aerial(t) {
    const N = 2.2, C = (0.5 * N / 9) * 8;   // (du/dt at 9 s from either side: 0.5·N/9)
    let u;
    if (t <= 9) u = 0.5 * Math.pow(Math.max(0, t) / 9, N);
    else { const x = Math.min(1, (t - 9) / 4); u = 0.5 + 0.5 * (3 * x * x - 2 * x * x * x + C * (x * x * x - 2 * x * x + x)); }
    const k = Math.max(0, (u - 0.5) / 0.5);
    const pos = crPt(AER.pos, u);
    pos.y += 4.2 * Math.sin(Math.PI * k) ** 2 * (1 - 0.3 * k);   // (over the quay's roofs: the coal shed's)
    return P(pos, crPt(AER.look, u), 50 - 6 * sm(k));
  }
  function tapCam(t) {
    const A0 = P(hv(-3.65, 1.84, -3.12), hv(-2.0, 1.44, -2.52)), A1 = P(hv(-3.62, 1.84, -3.15), hv(-2.1, 1.47, -2.55)), T = P(hv(-3.5, 1.62, -3.2), hv(-2.2, 1.44, -2.7));
    const k1 = sm((t - 35.0) / 5.9), k2 = sm((t - 40.5) / 1.8);
    const pos = A0.pos.clone().lerp(A1.pos, k1).lerp(T.pos, k2), lk = A0.look.clone().lerp(A1.look, k1).lerp(T.look, k2);
    return P(pos, lk, 54 - 1 * k1 - 3 * k2);
  }
  function overShoulder() {     // (behind Twinsen's shoulder, toward Zoé)
    const a = angleTo(tw, zo.pos), f = { x: Math.sin(a), z: Math.cos(a) }, r = { x: -Math.cos(a), z: Math.sin(a) };
    // (further back and wider of his shoulder: his head was a third of the frame and his shrug was out of it)
    return P(V(tw.pos.x - f.x * 1.95 + r.x * 0.95, 1.85, tw.pos.z - f.z * 1.95 + r.z * 0.95), head(zo, 1.25), 40);
  }
  // ...and as she turns for the hall the camera eases back along the wall and pans with her, so she leaves the room
  // in frame, whole, instead of walking past the lens with her head cut
  function goingOut() {
    const k = sm((ot() - 73.3) / 1.4);
    const pos = hv(3.6 + 0.3 * k, 1.95 + 0.1 * k, 0.4 + 0.55 * k);
    const lk = hv(-1.0, 1.1, -1.6).lerp(V(zo.pos.x, zo.pos.y + 1.1, zo.pos.z), 0.85 * k);
    return P(pos, lk, 46);
  }
  // in front of the house, from the lane's far side (north-east of the door, clear of the trees): she comes out by
  // the door, comes up the path toward us and turns along the lane past the neighbours' fence; the camera pans with
  // her, rising a little for the title, their red roof and green shutters ahead of her
  const stY = g.physics.groundAt(-44.4, 81.2);
  function street() {
    const k = sm((ot() - 75.2) / 6.4);
    const pos = V(-44.6 + 0.7 * k, stY + 1.75 + 0.45 * k, 81.15 + 0.2 * k);
    const her = V(zo.pos.x, zo.pos.y + 1.15, zo.pos.z), door = V(home.door.x, stY + 1.3, home.door.z), ahead = V(nbr.door.x - 4.5, stY + 1.4, nbr.door.z + 2.6);
    const lk = door.lerp(her, sm((ot() - 75.5) / 1.4)).lerp(ahead, 0.3 * sm((ot() - 77.5) / 4.0));
    // (from the title on, she is kept right of centre and low: the title sits over the middle of the sky)
    // (OPEN-FILM: higher, and from 75.8: at 77-78 s her head was under the title's second line)
    lk.add(V(-0.8, 1.0, -1.05).multiplyScalar(sm((ot() - 75.8) / 1.3)));
    return P(pos, lk, 46);
  }

  // ---------------------------------------------------------------- tracks
  const tracks = [];
  // (a track on the old clock: its function is given old seconds and its k on them; one that starts in the cut is gone, one
  // that runs into it ends where the cut starts. trackN: on the scene's own clock)
  const track = (t0, t1, fn) => {
    const n0 = CK.newStart ? CK.newStart(t0) : newOf(t0);   // (OPENING-188: a move from before a segment starts with it)
    if (n0 == null || (CK.newStart && newEnd(t1) <= n0)) return;
    tracks.push({ t0: n0, t1: newEnd(t1), fn: (k, n, dt) => fn(k >= 1 ? 1 : Math.min(1, Math.max(0, (oldOf(n) - t0) / ((t1 - t0) || 1))), oldOf(n), dt) });
  };
  const trackN = (t0, t1, fn) => tracks.push({ t0, t1, fn });
  // the title "LBA3 / The Awakening" up from n0 to n1 on the scene's own clock, as the subtitles are, with the stylesheet's
  // 1.4 s ease in and out (maturity: in the notebook cut the stylesheet's fade ran on the wall clock, and whenever the scene
  // ran ahead of it — a stepped capture, a stalled frame caught up — the title was still up as the first line came on at
  // 24.2 s. On the scene's clock it is gone at 22.6, every time; at normal speed nothing changes)
  const TITLE_FADE = 1.4;
  const titleUp = (n0, n1) => trackN(n0, n1 + TITLE_FADE, (k, n) => {
    const el = document.querySelector('#cine-title'); if (!el) return;
    el.style.transition = 'none';
    if (k >= 1) { el.classList.remove('show'); el.style.opacity = '0'; return; }   // (held at 0 to the end: finish() clears it)
    el.style.opacity = String(n < n1 ? sm((n - n0) / TITLE_FADE) : 1 - sm((n - n1) / TITLE_FADE));
  });
  // walk along points at a steady pace; the rig is told the real speed so the feet don't slide
  // (R5: `acc` / `dec`: seconds to get up to speed and to slow to a stop, so a walk starts from a standing weight
  // shift and settles instead of starting and stopping at full pace; each adds half its time to the walk)
  const walk = (a, pts, t0, speed, end = 'idle', endAngle = null, { acc = 0, dec = 0 } = {}) => {
    const seg = []; let len = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); seg.push(d); len += d; }
    const T = len / speed + (acc + dec) / 2, t1 = t0 + T;
    // distance covered after τ seconds, and the speed then
    const dist = (u) => (u < acc ? (speed * u * u) / (2 * acc) : u > T - dec ? len - (speed * (T - u) ** 2) / (2 * dec) : speed * (u - acc / 2));
    const vel = (u) => (u < acc ? (speed * u) / acc : u > T - dec ? (speed * (T - u)) / dec : speed);
    track(t0, t1, (k, tt, dt) => {
      let d = Math.min(len, Math.max(0, dist(k * T))), i = 0;
      const v = Math.max(0.15, vel(k * T));
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const p0 = pts[i], p1 = pts[i + 1], u = seg[i] ? Math.min(1, d / seg[i]) : 1;
      const x = p0.x + (p1.x - p0.x) * u, z = p0.z + (p1.z - p0.z) * u;
      a.pos.set(x, g.physics.groundAt(x, z), z);
      // (the last steps already turn toward the end facing; the rest of the turn follows on the spot: it used to snap
      // to endAngle in one frame — Zoé turned 95° at the sink at 40.93)
      let face = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      if (endAngle != null) { const e = sm((tt - (t1 - 0.4)) / 0.4) * 0.6, dd = Math.atan2(Math.sin(endAngle - face), Math.cos(endAngle - face)); face += dd * e; }
      a.angle = dampAngle(a.angle, face, 9, dt || 1 / 60);
      if (k < 1) { a._speed = v; a.rig.play('walk'); } else { a._speed = 0; a.rig.play(end); }
    });
    if (endAngle != null) turn(a, endAngle, t1, 0.35);
    return t1;
  };
  const turn = (a, ang, t0, dur = 0.45) => {
    let from = null;
    track(t0, t0 + dur, (k) => {
      from ??= a.angle;
      let d = ang - from; d = Math.atan2(Math.sin(d), Math.cos(d));
      a.angle = from + d * sm(k);
    });
  };
  const angleTo = (a, p) => Math.atan2(p.x - a.pos.x, p.z - a.pos.z);
  // a turn on the spot with the feet stepping round (the gameplay turn: turnL / turnR), then `after`
  // (R5: the feet step round under the pose layer's foot planting, one foot at a time, instead of the gameplay turn's
  // shuffle (turnL / turnR), whose alternating lift let the planted foot skate round with the body; the head leads
  // the turn and the chest follows, through the rig's turn lean)
  const pivot = (a, ang, t0, dur, during = 'idle', after = null) => {
    turn(a, ang, t0, dur);
    track(t0, t0 + dur + 0.2, (k, tt) => {
      if (tt < t0 + 0.05) a.rig.play(during);
      const d = Math.atan2(Math.sin(ang - a.angle), Math.cos(ang - a.angle));
      a.rig.turn = k < 1 && tt < t0 + dur ? Math.max(-1, Math.min(1, d * 1.5)) : 0;
      if (k >= 1 && after) a.rig.play(after);
    });
  };

  // (OPEN-FILM) a look over the shoulder past what the neck turns (the rig's head and chest reach 63 degrees): the chest
  // twists the rest of the way, up to 0.45 rad more, so the eyes get there (the worker's glance back at the man asking stopped
  // 65 degrees short, at the lift's column; Zoé's at Arthur 45)
  const reachLook = (a, t0, t1, p) => bend(a, t0, t1, () => {
    const rel = angleDiff(a.angle, Math.atan2(p().x - a.pos.x, p().z - a.pos.z));
    return { torso: [0, Math.sign(rel) * Math.min(0.45, Math.max(0, Math.abs(rel) - 1.0)), 0] };
  });

  // the lift's unload cycle on the clock
  // (OPENING-188: the drill's cutaway no longer parts the exchange's two halves: the boom swings while the worker answers, and
  //  the crate hangs over the deck as the next shot comes, without a jump at the cut; the hoist is done, and the lever thrown on
  //  to swing, while his hand is still on it: by 16.8)
  const liftU = C188 ? [[6.0, 0], [13.0, 0.16], [14.2, 0.22], [16.8, 0.45], [19.6, 0.6], [23.8, 0.64], [24.8, 0.7], [27.0, 0.88], [28.6, 1.0]]
    : [[6.0, 0], [13.0, 0.16], [14.2, 0.22], [21.0, 0.45], [24.8, 0.7], [27.0, 0.88], [28.6, 1.0]];
  track(0, 29.0, (k, tt) => {
    let u = 0;
    for (let i = 1; i < liftU.length; i++) if (tt <= liftU[i][0]) { const [a0, u0] = liftU[i - 1], [a1, u1] = liftU[i]; u = u0 + (u1 - u0) * Math.min(1, Math.max(0, (tt - a0) / (a1 - a0))); break; } else u = liftU[i][1];
    L.pose(u, true);   // (the control's lever stays where the cycle leaves it: nobody is at it when the hook is up)
    // the hum (18.6–25.0): the lantern and the hook tremble, the puddle ripples
    L.shake(Math.max(0, Math.sin(Math.min(1, Math.max(0, (tt - 18.6) / 6.4)) * Math.PI)) * 0.85);
    W.boatSurge = Math.sin(Math.min(1, Math.max(0, (tt - 1.0) / 4.0)) * Math.PI) * 0.32;
  });
  // the tap: stream thickness by time, with a sputter
  track(41.0, 72.0, (k, tt, dt) => {
    let f = 0;
    if (tt > 42.95 && tt < 43.6) f = 1;
    else if (tt >= 43.6 && tt < 43.95) f = Math.sin((tt - 43.6) * 40) > 0 ? 0.6 : 0;
    else if (tt > 59.2 && tt < 69.8) f = 0.5 + Math.sin(tt * 7) * 0.06;
    flowWobble += (dt || 0) * 30;
    water(f);
    if (f > 0) stream.scale.x = stream.scale.z = f * (1 + Math.sin(flowWobble) * 0.08);
    // (R5: while her hand is under the spout the water lands on it: the stream ends at her palm, not through it)
    const onHand = sm((tt - 60.05) / 0.3) * sm((WET_END - tt) / 0.1);
    if (f > 0) stream.scale.y = 1 + (Math.max(0.2, (K.spout.y - STREAM_PALM_Y - 0.03) / (K.spout.y - K.basin.y)) - 1) * onHand;
    steamOn = tt > 59.6 && tt < 70.0 ? Math.min(1, (tt - 59.6) / 1.2) : Math.max(0, steamOn - (dt || 0));
    steamT += dt || 0;
    steam.forEach((s, i) => {
      const ph = (steamT * 0.45 + i / 3) % 1;
      s.visible = steamOn > 0.01;
      s.position.set(K.basin.x - R.center.x + Math.sin(ph * 6 + i) * 0.03, K.basin.y + 0.08 + ph * 0.35, K.basin.z - R.center.z + 0.02);
      s.material.opacity = steamOn * Math.sin(ph * Math.PI) * 0.38;
      s.scale.setScalar(0.1 + ph * 0.14);
    });
  });
  const handle = K.handle;
  track(41.4, 42.2, (k) => { handle.rotation.y = -1.4 * sm(k); });
  track(44.0, 44.6, (k) => { handle.rotation.y = -1.4 * (1 - sm(k)); });
  track(58.55, 59.15, (k) => { handle.rotation.y = -1.6 * sm(k); });   // (R5: a quarter turn and a bit, not 2.2 rad: one grip)
  track(69.4, 69.9, (k) => { handle.rotation.y = -1.6 * (1 - sm(k)); });
  // under the island: the vein brightens and fades with the hum
  track(83.6, 84.0, (k) => setFade(1 - k));
  if (!C188) track(62.4, 66.5, (k) => { WR.vein.power =Math.sin(k * Math.PI) * 0.9 + Math.max(0, Math.sin(k * Math.PI * 5)) * 0.25 * Math.sin(k * Math.PI); });

  // walks
  // the resident waits by the lift for his word with the worker, then goes on down the pier
  // (the worker steps to the crate's side of the pier, by its west face, while the resident is still there; the
  // resident then turns away from him toward the ferry — their walks no longer meet: they passed within 0.39 m)
  walk(resident, [resSpot2, PP(-83.0, -5.0), PP(-84.4, -5.3)], 26.4, 1.2, 'idle', pierAng(Math.PI));   // (NO-AIR: 0.3 m in from the pier's edge: his left foot ended over the water)
  walk(worker, [wkSpot, crSpot], 24.6, 1.0, 'idle', angleTo({ pos: crSpot }, L.cratePierW));
  walk(zo, [zoTray, zoSink], 39.95, 1.0, 'idle', Math.PI, { acc: 0.25, dec: 0.3 });   // (there by 40.87; the turn to the tap runs into the reach)
  // Zoé out of the family room and down the hall to the front door (seen as far as the hall; the door is the cut)
  // (wide of the chair at the table's east end: the corner at hx(0.7, -1.4) took her through it)
  walk(zo, [zoSink, hx(1.15, -1.2), hx(1.25, 2.6), hx(1.2, 6.5)], 71.0, 1.45, 'idle', null, { acc: 0.35 });
  // outside: from where the game's door puts you, round the neighbours' fenced yard (the pickets of
  // citadel-layout.js run x -41.8, z 70.9–78.5 and z ≈ 77.8, x -41..-37.3) and their house, to their door on the far
  // side. (A straight line went through the fence and the house.) Only the first 8.6 m are seen; finish() puts
  // her at the door.
  walk(zo, [homeOut, { x: -43.3, z: 77.5 }, { x: -42.2, z: 79.3 }, { x: -37.6, z: 79.4 }, { x: -36.4, z: 80.9 },
    { x: -33.0, z: 81.0 }, { x: -30.4, z: 79.6 }, { x: -28.6, z: 77.7 }, nbrSpot], 75.2, 1.35, 'idle');

  // turns
  // she turns to him as her line ends (he answers to her face, not her back) and listens with her arms at rest
  pivot(zo, Math.PI, 57.35, 0.8);   // (R5: back to the tap stepping round: a plain turn skated her feet; then the reach, 58.1)
  turn(tw, -0.9, 67.4, 0.5);    // (half toward her: "I'll check the well.")
  pivot(zo, angleTo({ pos: zoSink }, twSpot), 70.0, 0.75, 'wipe');   // (R5: after she lets go of the tap, not while holding it)
  turn(tw, twEndA, 81.7, 0.7);   // to the cupboard, where the ball is

  // The scene's own pose layer: small offsets on top of the rig's actions where a hand must land on something (the
  // crate's top, the stream, the table). bend(actor, t0, t1, offsets) eases in over the first 0.3 s and out over the
  // last 0.3 s; offsets are joint rotations (torso/head/shoulder/elbow/knee, radians) and hips (metres, down < 0).
  // Each frame the last offsets are taken off before the rig updates and the new ones put on after, so the rig's
  // own damping never sees (or compounds) them.
  const bends = [];
  const bend = (a, t0, t1, o) => bends.push({ a, t0, t1, o });
  // (OPEN-FILM) a talking gesture with a shape: a small wind-up the other way (0.14 s), the move (0.3 s, a touch past
  // and back: follow-through), a hold that sinks a little while the words are said, the settle (0.5 s). Offsets as bend's.
  const gest = (a, t0, d, o) => {
    const env = (u) => {
      if (u < 0) return -0.12 * sm((u + 0.14) / 0.14);
      if (u < 0.3) return -0.12 + 1.17 * sm(u / 0.3);
      if (u < 0.5) return 1.05 - 0.05 * sm((u - 0.3) / 0.2);
      const hold = 1 - 0.08 * Math.min(1, (u - 0.5) / Math.max(0.1, d - 0.5));
      return u < d ? hold : hold * (1 - sm((u - d) / 0.5));
    };
    bend(a, t0 - 0.45, t0 + d + 0.8, (tt) => {
      const e = env(tt - t0), r = {};
      for (const [k, v] of Object.entries(o)) r[k] = Array.isArray(v) ? v.map((x) => x * e) : v * e;
      return r;
    });
  };
  const JOINT = { torso: (j) => j.torso.rotation, head: (j) => j.head.rotation, shR: (j) => j.armR.sh.rotation, elR: (j) => j.armR.el.rotation,
    shL: (j) => j.armL.sh.rotation, elL: (j) => j.armL.el.rotation, kneeL: (j) => j.legL.knee.rotation, kneeR: (j) => j.legR.knee.rotation,
    hipL: (j) => j.legL.hip.rotation, hipR: (j) => j.legR.hip.rotation };
  const applyBend = (a, sign) => {
    const j = a.rig.j, o = a._bend;
    if (!o) return;
    for (const [key, v] of Object.entries(o)) {
      if (key === 'hips') { j.hips.position.y += sign * v; continue; }
      const r = JOINT[key](j); r.x += sign * (v[0] || 0); r.y += sign * (v[1] || 0); r.z += sign * (v[2] || 0);
    }
  };
  // R5: contact poses. Two more layers on top of the rig and the bends, each set every frame from the rig's own pose
  // and taken off again before the next rig update (the joints' values are kept and put back), so the rig's damping
  // never sees them and nothing is left over when they end:
  //   grip(actor, side, t0, t1, target)   the hand on a thing: target(t) gives where the palm goes (world), which way
  //                 the fingers point and the palm faces; the shoulder and elbow are solved for the wrist (damped least
  //                 squares from the rig's own arm, so the elbow keeps the action's shape) and the hand turned to the
  //                 orientation, eased in and out over `ein` / `eout` seconds
  //   feet          a planted foot stays where it was put down: the hip turns to hold it (in place and in direction)
  //                 while the body turns or the action shifts the legs; when it can't (more than 10 cm or 0.4 rad
  //                 away) the foot steps there (lifted, 0.3 s), one foot at a time. Not while walking or kneeling.
  const saved = (a) => (a._ov ??= []);
  const keep = (a, obj) => keepJoint(saved(a), obj);
  const restore = (a) => { if (a._ov) restoreJoints(a._ov); };
  const grips = [];
  const grip = (a, side, t0, t1, target, { ein = 0.35, eout = 0.35, palm = V(0.008, -0.062, 0.012) } = {}) => grips.push({ a, side, t0, t1, target, ein, eout, palm });
  // (NO-AIR: the solve itself is src/engine/handik.js now, shared with the residents' work: src/game/workhands.js)
  // (P119) one hand going from one thing straight to the next — the mast to the deck, the tap to the stream, the crate to
  // the hook: the two holds overlapped and each was solved by its own weight, the second from where the first left the
  // arm. Their weights crossed (one easing out as the other eased in), so between them the arm went most of the way back
  // to the bare pose's — Arthur's hand dropped off the mast toward his knee for a third of a second before it came to the
  // deck. A hold that the same hand's next one starts within now hands over to it: the hand's place (and its turn) moves
  // from the one to the other over the first's own ease-out, held all the way; neither eases to the bare pose there
  let linked = false;
  const link = () => {
    linked = true;
    for (const g of grips) {
      g.next = null;
      for (const h of grips) if (h !== g && h.a === g.a && h.side === g.side && h.t0 > g.t0 && h.t0 <= g.t1 && (!g.next || h.t0 < g.next.t0)) g.next = h;
    }
    for (const g of grips) if (g.next) g.next.prev = g;
  };
  const gw = (g, tt) => (g.prev ? 1 : sm((tt - g.t0) / g.ein)) * (g.next ? 1 : sm((g.t1 - tt) / g.eout));
  const solveArm = (a, g, tt) => {
    const w = gw(g, tt);
    if (w <= 0) return;
    const T = g.target(tt);
    if (!T) return;
    solveHand(a.rig.j['arm' + g.side], g.side, T, w, saved(a), g.palm);
  };
  const _bl = { palm: V(0, 0, 0), fingers: V(0, 0, 0), normal: V(0, 0, 0) }, _blP = V(0, 0, 0);
  const _hx = V(0, 0, 0), _hy = V(0, 0, 0), _hz = V(0, 0, 0), _hm = new THREE.Matrix4(), _hqa = new THREE.Quaternion(), _hqb = new THREE.Quaternion();
  const handQ = (T, q) => {   // (the hand's turn as solveHand reads it: the fingers along -y, the palm's normal along x)
    _hy.copy(T.fingers).normalize().negate(); _hx.copy(T.normal).normalize(); _hx.addScaledVector(_hy, -_hx.dot(_hy)).normalize(); _hz.crossVectors(_hx, _hy);
    return q.setFromRotationMatrix(_hm.makeBasis(_hx, _hy, _hz));
  };
  const handover = (g) => Math.min(g.t1 - g.eout, g.next.t0);   // (from when the hand starts over to the next)
  const solveTwo = (a, g1, tt) => {
    const g2 = g1.next, A = g1.target(tt), B = g2.target(tt);
    if (!A || !B) { solveArm(a, g1, tt); return; }
    const h0 = handover(g1), k = sm((tt - h0) / Math.max(0.05, g1.t1 - h0)), w = (g1.prev ? 1 : sm((tt - g1.t0) / g1.ein)) * (g2.next ? 1 : sm((g2.t1 - tt) / g2.eout));
    if (w <= 0) return;
    _bl.palm.copy(A.palm).lerp(B.palm, k);
    const turn = A.fingers && A.normal && B.fingers && B.normal;
    if (turn) {
      handQ(A, _hqa).slerp(handQ(B, _hqb), k);   // (slerped: the tap's palm-down to the stream's palm-up is a half turn, which a mix of the two vectors passes through nothing)
      _bl.fingers.set(0, -1, 0).applyQuaternion(_hqa); _bl.normal.set(1, 0, 0).applyQuaternion(_hqa);
    }
    solveHand(a.rig.j['arm' + g1.side], g1.side, turn ? _bl : { palm: _bl.palm }, w, saved(a), _blP.copy(g1.palm).lerp(g2.palm, k));
  };
  const STEP = 0.28, NOFEET = /^(walk|run|sneak|kneel)/;
  const plantFeet = (a, tt, dt) => {
    const F = (a._feet ??= { L: { lock: null, yaw: 0, step: null, off: null }, R: { lock: null, yaw: 0, step: null, off: null } });
    const j = a.rig.j, ankle = (s) => j['leg' + s].foot.getWorldPosition(V(0, 0, 0));
    const off = !a.rig.root.visible || NOFEET.test(a.rig.anim);
    // a released foot's hold eases off (a turn's own step lifts it, or a walk starts) instead of jumping
    const residual = (f, hip, knee) => {
      if (!f.off) return;
      const d = Math.exp(-(dt || 0) * 10), o = f.off;
      o.x *= d; o.y *= d; o.z *= d; o.k *= d;
      keep(a, hip); keep(a, knee);
      hip.rotation.x += o.x; hip.rotation.y += o.y; hip.rotation.z += o.z; knee.rotation.x += o.k;
      hip.updateMatrixWorld(true);
      if (Math.abs(o.x) + Math.abs(o.y) + Math.abs(o.z) + Math.abs(o.k) < 0.002) f.off = null;
    };
    a.rig.root.updateMatrixWorld(true);
    const nat = { L: ankle('L'), R: ankle('R') };
    for (const s of ['L', 'R']) {
      const f = F[s], o = F[s === 'L' ? 'R' : 'L'], hip = j['leg' + s].hip, knee = j['leg' + s].knee, n = nat[s];
      const lifted = !f.step && n.y - nat[s === 'L' ? 'R' : 'L'].y > 0.025;      // (the action lifts it: a turn's step)
      if (off || lifted || (f.lock && Math.hypot(n.x - f.lock.x, n.z - f.lock.z) > 0.5)) { f.lock = null; f.step = null; residual(f, hip, knee); continue; }
      if (!f.lock) { residual(f, hip, knee); f.lock = ankle(s); f.yaw = a.angle + (f.off?.y || 0); continue; }
      const x0 = hip.rotation.x, y0 = hip.rotation.y, z0 = hip.rotation.z, k0 = knee.rotation.x;
      let dyaw = Math.atan2(Math.sin(f.yaw - a.angle), Math.cos(f.yaw - a.angle));
      if (!f.step && !o.step && o.lock && (Math.hypot(n.x - f.lock.x, n.z - f.lock.z) > 0.1 || Math.abs(dyaw) > 0.4)) f.step = { t0: tt, from: f.lock.clone(), yaw: f.yaw };
      let want = f.lock, lift = 0;
      if (f.step) {
        const k = Math.min(1, (tt - f.step.t0) / STEP), e = sm(k);
        want = f.step.from.clone().lerp(n, e); lift = Math.sin(k * Math.PI);
        dyaw = Math.atan2(Math.sin(f.step.yaw - a.angle), Math.cos(f.step.yaw - a.angle)) * (1 - e);
        if (k >= 1) { f.lock = n.clone(); f.yaw = a.angle; f.step = null; dyaw = 0; want = f.lock; lift = 0; }
      }
      keep(a, hip); keep(a, knee);
      hip.rotation.y += Math.max(-0.7, Math.min(0.7, dyaw));
      if (lift) { hip.rotation.x -= 0.3 * lift; knee.rotation.x += 0.6 * lift; }   // (the foot clears the floor by ~4 cm: a step, not a march, under a long dress)
      // hip flexion / abduction to bring the ankle over the planted spot (a 2×2 Newton step, twice)
      for (let it = 0; it < 2; it++) {
        hip.updateMatrixWorld(true);
        const p0 = ankle(s), ex = want.x - p0.x, ez = want.z - p0.z;
        if (Math.hypot(ex, ez) < 0.002) break;
        hip.rotation.x += 1e-3; hip.updateMatrixWorld(true); const px = ankle(s); hip.rotation.x -= 1e-3;
        hip.rotation.z += 1e-3; hip.updateMatrixWorld(true); const pz = ankle(s); hip.rotation.z -= 1e-3;
        const a11 = (px.x - p0.x) * 1000, a21 = (px.z - p0.z) * 1000, a12 = (pz.x - p0.x) * 1000, a22 = (pz.z - p0.z) * 1000, det = a11 * a22 - a12 * a21;
        if (Math.abs(det) < 1e-6) break;
        const dx = (a22 * ex - a12 * ez) / det, dz = (-a21 * ex + a11 * ez) / det;
        hip.rotation.x += Math.max(-0.35, Math.min(0.35, dx)); hip.rotation.z += Math.max(-0.35, Math.min(0.35, dz));
      }
      // (the sole stays level: the foot takes back the pitch the hip and knee offsets gave it)
      const foot = j['leg' + s].foot; keep(a, foot);
      foot.rotation.x -= (hip.rotation.x - x0) + (knee.rotation.x - k0);
      hip.updateMatrixWorld(true);
      f.off = { x: hip.rotation.x - x0, y: hip.rotation.y - y0, z: hip.rotation.z - z0, k: knee.rotation.x - k0 };
    }
  };
  // (OPEN-FILM) the head moves with the voice: a small dip into each stressed syllable (the mouth's opening, smoothed to
  // the pace of the words, not the flicker of each syllable) and, for the length of a line, the chin a little up and the
  // head a little to one side; it settles after the line. Under 3.5 degrees at most: it is speech, not nodding.
  const SIDE = new Map([[tw, 1], [zo, -1], [ar, 1], [worker, -1], [resident, 1]]);
  const speech = (a, dt) => {
    if (!(dt > 0)) dt = 0;
    const mo = a.rig.mOpen || 0;
    a._spF = damp(a._spF || 0, mo, mo > (a._spF || 0) ? 14 : 6, dt);
    a._spS = damp(a._spS || 0, mo > 0.05 ? 1 : 0, mo > 0.05 ? 3 : 1.6, dt);
    if (a._spF < 0.002 && a._spS < 0.002) return;
    const hd = a.rig.j.head; keep(a, hd);
    hd.rotation.x += 0.06 * a._spF - 0.035 * a._spS;
    hd.rotation.z += 0.04 * a._spS * (SIDE.get(a) || 1);
  };
  // everyone's rig, every frame (after the moves above)
  // (on the scene's clock from its first frame, the notebook's too; bends and grips are on the old clock: negative in the
  // notebook)
  let ttWas = null;
  trackN(0, OPENING_LENGTH, (k, n, dt) => {
    const tt = oldOf(n);
    // (OPENING-188: where its old clock jumps — a segment's start — the planted feet are let go and found again: a cut)
    if (C188 && ttWas != null && Math.abs(tt - ttWas - (dt || 0)) > 0.25) for (const a of cast) a._feet = null;
    ttWas = tt;
    for (const a of cast) {
      restore(a);
      applyBend(a, -1); a._bend = null;
      if (dt > 0) a.rig.update(dt, a._speed || 0);
      for (const b of bends) {
        if (b.a !== a || tt < b.t0 || tt > b.t1) continue;
        const w = sm((tt - b.t0) / 0.3) * sm((b.t1 - tt) / 0.3), o = a._bend ??= {};
        for (const [key, v] of Object.entries(typeof b.o === 'function' ? b.o(tt) : b.o)) {
          if (key === 'hips') o.hips = (o.hips || 0) + v * w;
          else { const c = o[key] ??= [0, 0, 0]; v.forEach((x, i) => (c[i] += x * w)); }
        }
      }
      applyBend(a, 1);
      speech(a, dt);
      a.sync();
      a.rig.root.updateMatrixWorld(true);
      if (!linked) link();
      for (const g of grips) {
        if (g.a !== a || tt < g.t0 || tt > g.t1 || (g.prev && tt <= g.prev.t1)) continue;   // (a hold being handed to: with the one before)
        if (g.next && tt >= handover(g)) solveTwo(a, g, tt); else solveArm(a, g, tt);
      }
      plantFeet(a, tt, dt);
    }
  });

  // ---------------------------------------------------------------- events
  const ev = [];
  const at = (tt, fn) => { const n = newOf(tt); if (n != null) ev.push({ t: n, fn }); };   // (old clock; in the cut: gone)
  const atN = (n, fn) => ev.push({ t: n, fn });                                              // (the scene's clock)
  atN(MUSIC_AT, () => g.audio.cue(CK.MUSIC));
  if (NBCUT) {
    // the harbour's sounds come in with the drawing turning into the island (old 8 s)
    at(8.0, () => { loop('lap'); loop('winch', { quiet: true }); });
    at(8.5, () => sfx('ropeCreak'));
    at(9.6, () => sfx('ropeCreak'));
  } else if (!C188) {   // (OPENING-188: its own, from the dawn)
    // sound of the place first, the music after a moment
    at(0, () => loop('lap'));
    at(2.2, () => sfx('ropeCreak'));
    at(3.4, () => sfx('ropeCreak'));
    at(6.2, () => loop('winch', { quiet: true }));
  }
  at(13.6, () => sfx('clunk'));
  // (NO-AIR: his left hand goes to the control's lever after the hook clunks on, and throws it as the motor starts:
  //  the grips and the arm's bend below; the rig's `reach` is a right arm held out, and the lever is on his left, the
  //  camera's side)
  at(14.2, () => { loop('motor'); look(resident, head(worker)); });
  // the worker glances back at the man asking while his hand stays on the control; Xil, on the pier behind, turns
  // to listen in, looks up at the lift when the hum shakes it, and listens again on the way back
  at(15.0, () => look(worker, head(resident)));
  reachLook(worker, 14.9, 17.1, () => resident.pos);
  at(14.8, () => { if (xil) xil.listenTo = resident; });
  at(18.7, () => { if (xil) { xil.listenTo = null; xil.rig.lookAt = V(column.x, 4.6, column.z); } });
  at(23.9, () => { if (xil) { xil.rig.lookAt = null; xil.listenTo = worker; } });   // (a hand on the lift's control)
  at(16.85, () => { play(worker, 'idle'); look(worker, head(resident)); });
  turn(worker, Math.atan2(resSpot.x - wkSpot.x, resSpot.z - wkSpot.z) - 0.35, 16.85, 0.5);
  turn(worker, angleTo({ pos: wkSpot }, column), 19.7, 0.3);
  turn(worker, Math.atan2(resSpot.x - wkSpot.x, resSpot.z - wkSpot.z) - 0.35, 23.3, 0.3);
  at(23.3, () => play(worker, 'idle'));
  // the hum: at the pier, then the drill, then the pier again
  at(18.6, () => { sfx('hum'); look(worker, L.puddle.getWorldPosition(new THREE.Vector3())); });
  at(19.2, () => sfx('rattle'));
  if (!C188) at(19.55, () => { cine.focus = V(bore.x, boreY, bore.z); W.station.setActive(true); });   // (OPENING-188: its drill comes after the exchange)
  at(20.8, () => sfx('hum'));
  // (OPENING-188: at its cut from the lift to the crate)
  at(C188 ? 23.8 : 23.75, () => { W.station.setActive(stationWas); cine.focus = harbourFocus; put(resident, resSpot2.x, resSpot2.z, Math.atan2(wkSpot.x - resSpot2.x, wkSpot.z - resSpot2.z)); });
  at(22.6, () => { look(worker, null); });
  at(23.9, () => { look(resident, head(worker)); look(worker, head(resident)); });
  // the worker answers over his shoulder, then bends to the crate and frees the hook (his hand on the crate's
  // top as it settles: the thump), straightens and watches the hook go up
  // (NO-AIR, the user 10.11: the crate came down by itself and he bowed to it with one hand afterwards. Now he meets it
  //  as it comes down, both hands on its top, and goes down with it to the deck (the thump); then his right hand frees
  //  the hook, he straightens and watches the hook go up)
  at(25.6, () => { play(worker, 'potting'); look(worker, L.crate.getWorldPosition(new THREE.Vector3())); });   // (both arms forward: the grips below put the palms on the crate)
  at(26.15, () => look(worker, head(resident)));
  at(26.4, () => look(resident, null));
  at(26.75, () => look(worker, L.crate.getWorldPosition(new THREE.Vector3()).setY(L.cratePierW.y + 0.3)));
  bend(worker, 25.6, 28.15, () => { const k = crateLow(); return { torso: [0.36 * k], kneeL: [0.12 * k], kneeR: [0.12 * k], hipL: [-0.07 * k], hipR: [-0.07 * k], hips: -0.03 * k }; });
  at(27.0, () => { sfx('thump'); });
  at(27.85, () => { play(worker, 'idle'); worker.rig.blendT = 0.45; });
  at(27.9, () => look(worker, L.crate.getWorldPosition(new THREE.Vector3()).setY(L.cratePierW.y + 2.4)));
  at(28.6, () => { stopLoop('motor'); stopLoop('winch'); look(worker, null); });
  // to the house: a short dip to black
  at(28.62, () => fade(true));
  at(29.0, () => {
    stopLoop('lap');
    g.enterRoom('house', twSpot, true, true);
    cine.focus = null;
    put(tw, twSpot.x, twSpot.z, 0, 'tinker');
    loop('room');
  });
  // "Dad! The mast fits!" / "Told you. Now the sail."
  at(31.15, () => { play(ar, 'kneelShow'); look(ar, head(tw)); });
  at(31.6, () => { play(tw, 'idle'); look(tw, eyesOf(ar)); });
  at(33.1, () => tw.rig.doGesture('nod'));
  at(35.2, () => { play(tw, 'tinker'); look(tw, null); });
  at(35.0, () => { play(ar, 'kneelWork'); look(ar, null); });
  at(36.2, () => sfx('tick'));   // (the mast home in its step, in his hand: the grips below)
  at(36.55, () => rest(BT.mast, R.group, mastFitted));   // (he lets go: it stands where his hand left it)
  // (OPEN-FILM: 35-39.5 s was four and a half seconds of the potting loop and the tinkering loop with nothing happening.
  // The mast clicks into place: both parents glance over at Arthur, and back to their work; Zoé presses the last seedling
  // in with a small nod (done), then dries her hands and sees the tap)
  at(36.3, () => look(zo, head(ar, 1.1)));
  reachLook(zo, 36.2, 37.75, () => ar.pos);
  at(36.45, () => look(tw, eyesOf(ar)));
  at(37.3, () => look(tw, null));
  at(37.6, () => look(zo, null));
  at(38.65, () => zo.rig.doGesture('nod'));
  at(39.5, () => play(zo, 'wipe'));
  // the tap (R5): her eyes go to it as she sets off from the tray; she reaches as the last step settles, her hand
  // lands on the cross handle (grip below) and turns with it; she watches the pipe knock, the water come and stop;
  // she turns it off, breathes out, lifts her hand away, and only then looks round to him and turns
  at(40.05, () => look(zo, tapAt()));
  at(40.95, () => play(zo, 'reach'));
  at(41.5, () => sfx('tapSqueak'));
  at(42.3, () => sfx('pipeKnock'));
  at(42.65, () => sfx('pipeKnock'));
  at(42.95, () => { sfx('waterRun'); g.particles.burst(K.basin.x, K.basin.y + 0.05, K.basin.z, '#cfe8ff', 6, 0.8); });
  at(43.65, () => sfx('gurgle'));
  at(42.25, () => look(zo, V(K.spout.x, K.tapY + 0.05, K.spout.z - 0.12)));   // (the knocks: up at the pipe)
  at(42.95, () => look(zo, V(K.basin.x, K.basin.y + 0.1, K.basin.z)));        // (the water)
  at(43.75, () => look(zo, V(K.spout.x, K.spout.y, K.spout.z)));              // (...and nothing: a beat on the spout)
  at(44.0, () => look(zo, tapAt()));
  at(44.45, () => zo.rig.doGesture('sigh'));
  at(44.55, () => { play(zo, 'idle'); zo.rig.blendT = 0.35; });
  at(44.7, () => look(zo, head(tw)));       // (the head leads the turn)
  pivot(zo, angleTo({ pos: zoSink }, twSpot), 44.85, 0.9, 'listen');   // (she turns from the tap to call him: he is behind her; 140°, three steps)
  // he turns round from the lamp to answer her (she is behind him: a look alone stopped at his shoulder, facing
  // the lens), and back to Arthur when Arthur speaks
  at(46.2, () => { play(tw, 'idle'); look(tw, head(zo)); });
  pivot(tw, -1.95, 46.35, 0.75);
  pivot(tw, 0.35, 54.9, 0.8);
  at(52.25, () => tw.rig.doGesture('shrug'));   // (OPEN-FILM: his answer to her dry line, as it ends and in the shot over his shoulder; at 53.0 it was half cut off by the cut to the wide)
  // (CRITIC-2412: turning it off, the handle moves at 69.4 and her hand came 0.2 s after it: she reaches that much sooner)
  const OFF_T = CRITIC ? 68.76 : 69.0;
  // her hand on the tap's handle: the palm on the cross, the fingers over it toward the wall, turning with it (R5:
  // CHAR-2's hand reaches 12 cm past the wrist, and the old offsets for `reach` left the fingers through the stem
  // or beside the cross; the arm is now solved for the palm, so the hand meets the handle whatever the rig does)
  bend(zo, 40.95, 44.75, { torso: [0.2] }); bend(zo, 58.05, 60.1, { torso: [0.2] }); bend(zo, OFF_T, 70.05, { torso: [0.2] });
  grip(zo, 'R', 40.95, 44.85, onTap(44.4), { ein: 0.45, eout: 0.45 });
  grip(zo, 'R', 58.2, 60.15, onTap(null), { ein: 0.35, eout: 0.4 });   // (from once the reach has the arm up: from the arm at her side the solve swung it wide)
  grip(zo, 'R', 59.75, WET_END, inStream, { ein: 0.45, eout: C188 ? 0.3 : 0.1 });
  grip(zo, 'R', OFF_T, 70.35, onTap(69.85), { ein: 0.4, eout: 0.55 });

  // ---------------------------------------------------------------- NO-AIR: hands on things
  // (the user, 10.11.2026: "the people at the harbour, Arthur and Twinsen — the actions they do in the air". Every hand
  //  that works in the film is on the thing it works at, by the grips above, and the thing answers: the lift's lever is
  //  thrown under the worker's palm; the crate comes down with both his hands on its top; Twinsen's screwdriver sits in a
  //  screw on the lamp's collar and the screw turns in with each stroke of his wrist, his other hand on the shade; Arthur
  //  holds his hull on its stand and seats the mast in its step with his own hand — the click — before he lets go; Zoé's
  //  palms press the soil of the tray's last two pots.)
  const UP = V(0, 1, 0), PALM = V(0.008, -0.062, 0.012);
  // the lift's control (island.js cargoLift): the palm on the lever's knob, the fingers over it toward the mast
  const onLever = () => {
    const k = L.knob.getWorldPosition(V(0, 0, 0)), d = V(column.x - worker.pos.x, 0, column.z - worker.pos.z).normalize();
    return { palm: k.add(V(0, 0.03, 0)), fingers: d.add(V(0, -0.55, 0)), normal: V(0, -1, 0) };
  };
  for (const [t0, t1] of [[13.7, 16.95], [20.0, 23.4]]) {
    bend(worker, t0, t1 - 0.1, { shL: [-1.05], elL: [-0.5], torso: [0.1] });   // (the arm up and forward, a little lean: then the palm onto the knob)
    grip(worker, 'L', t0 + 0.05, t1, onLever, { ein: 0.45, eout: 0.4 });
  }
  // the crate: both palms on its top's near edge, wherever it hangs; how far down it has come (0 at his chest, 1 on
  // the deck) bends him with it
  const crateTop = () => { const c = L.crate.getWorldPosition(V(0, 0, 0)); c.y += 0.4; return c; };
  const crateLow = () => Math.min(1, Math.max(0, (worker.pos.y + 1.3 - crateTop().y) / 0.48));
  const onCrate = (sd) => () => {
    const c = crateTop(), n = V(worker.pos.x - c.x, 0, worker.pos.z - c.z).normalize(), tn = V(n.z, 0, -n.x);   // (tn: his right)
    return { palm: c.addScaledVector(n, 0.33).addScaledVector(tn, sd * 0.19).add(V(0, 0.006, 0)), fingers: n.clone().negate().add(V(0, -0.25, 0)), normal: V(0, -1, 0) };
  };
  const onHook = () => {
    const h = L.hook.getWorldPosition(V(0, 0, 0)), n = V(worker.pos.x - h.x, 0, worker.pos.z - h.z).normalize();
    return { palm: h.add(V(0, -0.09, 0)).addScaledVector(n, 0.065), fingers: n.clone().multiplyScalar(-0.4).add(V(0, -1, 0)), normal: n.clone().negate() };
  };
  grip(worker, 'L', 25.6, 28.0, onCrate(-1), { ein: 0.5, eout: 0.35 });
  grip(worker, 'R', 25.6, 27.45, onCrate(1), { ein: 0.5, eout: 0.3 });
  grip(worker, 'R', 27.2, 28.0, onHook, { ein: 0.3, eout: 0.35 });
  // the lamp: the screwdriver's tip in the screw on the stem's collar (interiors.js: R.table.lamp), its shaft in line
  // with the screw; each stroke turns the screw in with his wrist (a radian), then the tip lifts a hair and the wrist
  // comes back for the next. The strokes run while he is at it (not while he looks over at Arthur). His left hand
  // stays on the lamp's shade the whole time.
  const LMP = TB.lamp, sdv = TB.screwdriver;
  const tipLocal = V(0, -0.28, 0), axisLocal = V(0, -1, 0);   // (the tool's tip and the way it points, in his hand: set in prepare, once he holds it)
  const SCREW = { T: 1.15, turn: 1.0, win: [[29.0, 31.5], [35.6, 36.4], [37.45, 46.0]] };
  const screwing = (tt) => {
    let act = 0; for (const [a, b] of SCREW.win) act += Math.max(0, Math.min(tt, b) - a);
    const n = Math.floor(act / SCREW.T), ph = act / SCREW.T - n, fwd = sm(ph / 0.5), back = sm((ph - 0.62) / 0.26);
    return { theta: (n + fwd) * SCREW.turn, roll: SCREW.turn * (fwd - back - 0.5), lift: 0.007 * sm((ph - 0.5) / 0.1) * (1 - sm((ph - 0.9) / 0.1)) };
  };
  const SCREW_END = screwing(99).theta;
  const setScrew = (th) => { LMP.screw.rotation.z = -th; LMP.screw.position.copy(LMP.at).addScaledVector(LMP.n, LMP.out * (1 - th / SCREW_END)); };
  track(28.9, 46.1, (k, tt) => setScrew(screwing(tt).theta));
  const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
  const onScrew = (tt) => {
    const st = screwing(tt), aw = LMP.n.clone().negate();
    const tip = LMP.screw.getWorldPosition(V(0, 0, 0)).addScaledVector(LMP.n, LMP.head + st.lift);
    _qa.setFromUnitVectors(axisLocal, aw);
    // (the hand turned round the shaft so the palm faces down and to his left, then by the stroke)
    const x0 = V(1, 0, 0).applyQuaternion(_qa), want = V(0.55, -0.83, 0);
    _qb.setFromAxisAngle(aw, Math.atan2(want.dot(aw.clone().cross(x0)), want.dot(x0)) + st.roll).multiply(_qa);
    return { palm: tip, fingers: V(0, -1, 0).applyQuaternion(_qb), normal: V(1, 0, 0).applyQuaternion(_qb) };
  };
  const onShade = () => ({ palm: V(R.center.x + LMP.shade.x, LMP.shade.y + 0.004, R.center.z + LMP.shade.z), fingers: LMP.shadeDir.clone().add(V(0, -0.2, 0)), normal: V(0, -1, 0) });
  grip(tw, 'R', 28.5, 31.6, onScrew, { ein: 0.35, eout: 0.4, palm: tipLocal });
  grip(tw, 'R', 35.2, 46.25, onScrew, { ein: 0.45, eout: 0.4, palm: tipLocal });
  grip(tw, 'L', 28.5, 31.7, onShade, { ein: 0.35, eout: 0.45 });   // (off the lamp while he looks up and answers Arthur: held on, the arm across him hid the screwdriver's point at the boat)
  grip(tw, 'L', 35.2, 46.3, onShade, { ein: 0.45, eout: 0.45 });
  // ...and laid down (66.65-67.15): his hand comes to where the screwdriver lies on the table when he lets go — the hand
  // that holds it at exactly its resting place — so it does not move as it leaves his hand (it jumped 11 cm)
  const toolDown = (() => {
    let T = null;
    return () => {
      if (T) return T;
      const hs = tw.rig.j.armR.hand.getWorldScale(V(0, 0, 0)).x || 1;
      const local = new THREE.Matrix4().compose(sdv.position.clone().multiplyScalar(hs), new THREE.Quaternion().setFromEuler(sdv.rotation), V(1, 1, 1));
      const lie = new THREE.Matrix4().compose(hv(sdRest.x, sdRest.y, sdRest.z), new THREE.Quaternion().setFromAxisAngle(UP, sdRest.ry), V(1, 1, 1));
      const hand = lie.multiply(local.invert()), p = V(0, 0, 0), q = new THREE.Quaternion(), sc = V(1, 1, 1);
      hand.decompose(p, q, sc);
      return (T = { palm: PALM.clone().applyQuaternion(q).add(p), fingers: V(0, -1, 0).applyQuaternion(q), normal: V(1, 0, 0).applyQuaternion(q) });
    };
  })();
  grip(tw, 'R', 66.7, 67.6, toolDown, { ein: 0.4, eout: 0.4 });
  // Arthur's boat on its stand (interiors.js: R.boat): his left palm on the deck by the stern, holding the hull; his right
  // hand round the mast's foot — the mast upright in his fist (fingers ahead, the palm against it from his right). It
  // rests on the deck by the step as he tries it, goes up as he shows it, comes down over the step and in (home at 36.2:
  // the click), he holds it there a moment and lets go; then that hand rubs the deck by the bow smooth.
  const aA = R.npcSpots.arthur.a, aF = V(Math.sin(aA), 0, Math.cos(aA)), aLeft = V(aF.z, 0, -aF.x);
  const hullAxis = V(Math.cos(BT.ry), 0, -Math.sin(BT.ry));
  const hullPt = (lx, lz, up = 0) => V(BT.x + Math.cos(BT.ry) * lx + Math.sin(BT.ry) * lz, BT.deck + up, BT.z - Math.sin(BT.ry) * lx + Math.cos(BT.ry) * lz);
  const mastFoot = hv(mastFitted.x, mastFitted.y, mastFitted.z);
  const palmSeat = mastFoot.clone().addScaledVector(UP, 0.045).addScaledVector(aLeft, -0.012);
  // the mast in his hand, such that with his palm at palmSeat it stands exactly where it is fitted (so letting go moves nothing)
  const mastInHand = (() => {
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(aLeft, aF.clone().negate(), UP));
    const hand = new THREE.Matrix4().compose(palmSeat.clone().sub(PALM.clone().applyQuaternion(q)), q, V(1, 1, 1));
    const fit = new THREE.Matrix4().compose(mastFoot, new THREE.Quaternion().setFromAxisAngle(UP, mastFitted.ry), V(1, 1, 1));
    const p = V(0, 0, 0), r = new THREE.Quaternion(), sc = V(1, 1, 1);
    hand.invert().multiply(fit).decompose(p, r, sc);
    return { p, r };
  })();
  const mastHand = (tt) => {
    const nat = ar.rig.j.armR.hand.localToWorld(PALM.clone());   // (where the action itself has his palm: held up to show)
    const show = sm((tt - 31.15) / 0.45) * (1 - sm((tt - 35.0) / 0.7));
    const lift = tt < 33 ? 0.008 : 0.075 * (1 - sm((tt - 35.75) / 0.45)), side = tt < 33 ? 0.032 : 0;
    return { palm: palmSeat.clone().addScaledVector(UP, lift).addScaledVector(hullAxis, side).lerp(nat, show), fingers: aF, normal: aLeft };
  };
  const onDeck = (lx, rub = 0) => (tt) => ({ palm: hullPt(lx + rub * Math.sin(tt * 5.2), 0, 0.004), fingers: aF.clone().add(V(0, -0.25, 0)), normal: V(0, -1, 0) });
  grip(ar, 'R', -PRE - 0.5, 36.95, mastHand, { ein: 0.35, eout: 0.4 });   // (LBA3-RUN: from the notebook on: he is at it all along)
  grip(ar, 'R', 36.85, 53.85, onDeck(0.105, 0.028), { ein: 0.5, eout: 0.35 });
  grip(ar, 'R', 58.2, OPENING_LENGTH, onDeck(0.105, 0.028), { ein: 0.45, eout: 0.01 });
  grip(ar, 'L', -PRE - 0.5, 31.3, onDeck(-0.115), { ein: 0.35, eout: 0.4 });
  grip(ar, 'L', 34.9, 53.85, onDeck(-0.115), { ein: 0.5, eout: 0.35 });
  grip(ar, 'L', 58.2, OPENING_LENGTH, onDeck(-0.115), { ein: 0.45, eout: 0.01 });
  // Zoé's tray: her palms on the soil of the two pots she is filling, pressing in turn
  const onPot = (i, ph) => (tt) => { const p = K.pots[i]; return { palm: V(p.x, p.y + 0.006 - 0.006 * Math.max(0, Math.sin(tt * 4.2 + ph)), p.z), fingers: V(0, -0.45, -1), normal: V(0, -1, 0) }; };
  grip(zo, 'L', -PRE - 0.5, 39.65, onPot(0, 0), { ein: 0.35, eout: 0.4 });
  grip(zo, 'R', -PRE - 0.5, 39.65, onPot(1, Math.PI), { ein: 0.35, eout: 0.4 });
  // the house hums: dust from the beams, everybody looks up; Arthur knows what it is
  at(53.6, () => { sfx('hum'); sfx('rattle'); for (const [x, z] of [[-0.5, 0.5], [1.5, -1.0], [-2.0, -2.0]]) { const p = hx(x, z); g.particles.burst(p.x, 2.85, p.z, '#d8c8a8', 5, 0.4); } });
  at(53.8, () => { look(tw, hv(-0.4, 3.0, 0.2)); look(zo, hv(-1.6, 3.0, -2.0)); play(ar, 'kneelLook'); look(ar, hv(2.0, 3.0, 1.6)); });
  at(54.8, () => { look(ar, head(tw)); look(tw, eyesOf(ar)); look(zo, eyesOf(ar)); });
  at(57.25, () => { look(zo, tapAt()); });   // (her eyes back to the tap first, then she turns)
  at(58.1, () => play(zo, 'reach'));
  at(58.0, () => { look(tw, head(zo)); play(ar, 'kneelWork'); look(ar, null); });
  at(58.6, () => sfx('tapSqueak'));
  at(59.0, () => sfx('gurgle'));
  at(59.2, () => loop('trickle'));
  // (her hand stays at the tap while she looks at the water, then goes straight from the tap to the stream: dropping
  // to the idle between swept it through the basin and the watering can; `from` skips touchWater's ease-in from
  // the arms-down pose, so the hand travels tap → stream instead of dipping to her side and back)
  at(59.2, () => look(zo, V(K.spout.x, STREAM_PALM_Y + 0.05, K.spout.z)));
  at(60.0, () => from(zo, 'touchWater'));
  at(60.45, () => zo.rig.doGesture('start'));   // (the warmth: a small start)
  // her palm under the stream (touchWater's lean; the arm and hand from the grip above)
  bend(zo, 60.0, 66.3, { torso: [0.12], head: [0.05] });
  // down the well (a dip, the cave, a dip back)
  // (the cave's crystal mites stand still while nothing runs them: out of the picture until the prologue)
  const hideMites = () => { for (const e of g.enemies || []) if (e.rig?.root && Math.abs(e.pos.x - WR.center.x) < 40) { unseen.push([e, e.rig.root.visible, e.shadow?.visible]); e.rig.root.visible = false; if (e.shadow) e.shadow.visible = false; } };
  if (C188) at(62.95, () => fade(true));   // (OPENING-188: the vein came before, in the cold open and at the drill: a dip to the decision)
  else at(62.05, () => fade(true));
  if (!C188) at(62.4, () => {
    g.enterRoom('well', null, true, true);
    g.hero.pos.set(twSpot.x, 0, twSpot.z);     // (the hero stays at home; the room change moved him)
    hideMites();
    sfx('hum');
  });
  at(63.9, () => sfx('hum'));
  at(66.1, () => fade(true));
  at(66.5, () => {
    reveal();
    WR.vein.power = 0;
    if (g.room !== R) g.enterRoom('house', twSpot, true, true);   // (OPENING-188: still there)
    put(tw, twSpot.x, twSpot.z, 0, 'idle');    // (turned to the table, to put the screwdriver down)
    play(zo, 'idle'); look(zo, head(tw));
  });
  // the decision
  at(66.65, () => play(tw, 'setDown'));
  bend(tw, 66.75, 67.45, { torso: [0.5], kneeL: [0.2], kneeR: [0.2], hipL: [-0.1], hipR: [-0.1], hips: -0.045, shR: [0.06], elR: [0.4] });   // (down to the table top; NO-AIR: lower, so his hand gets all the way down to where the tool lies)
  at(67.15, () => { rest(TB.screwdriver, R.group, { x: sdRest.x, y: sdRest.y, z: sdRest.z, ry: sdRest.ry }); sfx('put'); });
  at(OFF_T - 0.15, () => look(zo, tapAt()));
  at(OFF_T, () => play(zo, 'reach'));
  at(69.45, () => sfx('tapSqueak'));
  at(69.85, () => stopLoop('trickle'));
  at(69.8, () => look(zo, head(tw)));
  at(70.0, () => { zo.rig.blendT = 0.45; });   // (the arm comes down from the tap with the turn, not in a frame)
  at(72.4, () => look(zo, head(tw)));     // (over her shoulder, walking: "Take your magic ball.")
  at(74.3, () => { look(zo, null); look(tw, head(zo)); });
  // the front door: the game's door transition (a dip to black, the door, and she is outside)
  // (the notebook cut: the picture comes back on Twinsen as the door shuts behind her; the shot of her outside, under the
  //  title, is cut, and the title is over the island. The clock drops the events from 75.2 to 81.6 s)
  at(74.85, () => fade(true));
  at(75.2, () => {
    sfx('door');
    stopLoop('room');
    g.exitRoom({ ...homeOut, a: home.ry }, true, true);
    cine.focus = V(homeOut.x, 0, homeOut.z);
    // (the hero waits inside, out of sight; the exit moved him to the door)
    put(tw, twEnd.x, twEnd.z, twEndA + 0.6, 'idle'); look(tw, null);
    loop('lap', { quiet: true });
  });
  if (!C188 && newOf(76.4) != null) titleUp(newOf(76.4), newOf(81.0));   // (the classic film: after its last line, before the dip)
  at(81.25, () => fade(true));
  at(81.6, NBCUT ? () => {
    sfx('door');
    zoe.setPresent(false);            // (she is at the neighbours' door; finish() places her there)
    cine.focus = null;
    put(tw, twEnd.x, twEnd.z, twEndA + 0.6, 'idle'); look(tw, null);
  } : () => {
    stopLoop('lap');
    g.enterRoom('house', twEnd, true, true);
    zoe.setPresent(false);            // (she is at the neighbours' door; finish() places her there)
    cine.focus = null;
    put(tw, twEnd.x, twEnd.z, twEndA + 0.6, 'idle');
    loop('room');
  });
  at(82.0, () => look(tw, cupboard));

  // the dips' way back up, on the scene's clock (R5: they were wall-clock timers, outside the timeline: they ran on
  // under a pause, and never inside a test's stepped frames, where the picture then read as black from 28.6 s on and
  // the per-frame checks "while the picture is up" covered only the harbour)
  for (const tt of [29.04, 62.44, 66.54, 75.26, 81.64]) at(tt, () => fade(false));
  // footsteps while walking: on the boards (house), on the lane (outside)
  // (OPEN-FILM: each step is heard as the foot comes down — the ankle's lowest point after a lift of 5 cm or more — on the
  // floor the game gives that spot (wood in the house, the lane's stone, a path's dirt), as the player's own steps are. They
  // were a metronome, 2.6 a second whatever the feet did: 21 sounds for her 19 footfalls, 12 of those with no sound within 0.1 s.)
  const steps = (a, t0, t1) => {
    const F = { L: { h: null, hi: -1, down: false }, R: { h: null, hi: -1, down: false } };
    const _p = V(0, 0, 0);
    track(t0, t1, (k, tt, dt) => {
      if (!(dt > 0) || !a.rig.root.visible) return;
      const fl = g.physics.groundAt(a.pos.x, a.pos.z), walking = a.rig.anim === 'walk';
      for (const sd of ['L', 'R']) {
        const h = a.rig.j['leg' + sd].foot.getWorldPosition(_p).y - fl, f = F[sd];
        if (f.h != null && walking) {
          if (h < f.h) f.down = true;
          else if (f.down) { f.down = false; if (f.hi - f.h > 0.05) sfx('step-' + (g.surfaceAt?.(a.pos) || 'stone')); f.hi = f.h; }
          f.hi = Math.max(f.hi, h);
        } else { f.hi = h; f.down = false; }
        f.h = h;
      }
    });
  };
  steps(zo, 39.95, 41.0);
  steps(zo, 71.0, 75.0);
  steps(zo, 75.3, 81.2);

  function reveal() { for (const [e, v, sv] of unseen.splice(0)) { e.rig.root.visible = v; if (e.shadow && sv != null) e.shadow.visible = sv; } }
  function stopLoop(name) { for (const h of loops) if (h.name === name) h.stop(); }

  // ---------------------------------------------------------------- the notebook (LBA3-RUN), on the scene's clock
  // Twinsen at the table where he will mend the lamp, leaning over his old sketchbook: the camera over the book, his hands
  // out of its frame (P122); the pages turn by themselves. Two spreads of the history, a cut to
  // his face (twelve years on: where and when), the last page (the island, in pencil); the camera comes down onto it and
  // the drawing turns into the real island (a picture of the page laid over the screen, faded out over the aerial).
  // (OPENING-FRAME: the same book, its own timings; the cover on a hinge, the close at the end: below, after the notebook cut's own)
  const NBX = !(NBCUT || FR) ? null : (() => {
  const NBK = drawNotebook();
  const PW = 0.17, PH = 0.238, H0 = 0.0103, SEG = 18;
  const nbTex = [], nbMats = [], nbGeos = [];
  const ntex = (c) => { const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; nbTex.push(tx); return tx; };
  const nmat = (o) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o }); nbMats.push(m); return m; };
  const book = new THREE.Group(); book.name = 'openingNotebook'; book.userData.keep = true;   // (its leaves move: never batched)
  const left = [];   // (the left half: its board, its pages' edge, the first page, its dashes; OPENING-FRAME: the cover)
  {
    const cover = nmat({ map: ntex(NBK.cover), roughness: 0.75 }), edge = nmat({ color: '#e6d8b8' });
    const box = (w, h, d, m, x, y) => { const g2 = new THREE.BoxGeometry(w, h, d); nbGeos.push(g2); const me = new THREE.Mesh(g2, m); me.position.set(x, y, 0); book.add(me); return me; };
    for (const sd of [-1, 1]) { const a = box(PW + 0.008, 0.003, PH + 0.012, cover, sd * (PW + 0.008) / 2, 0.0015), b = box(PW, 0.007, PH, edge, sd * PW / 2, 0.0065); if (sd < 0) left.push(a, b); }
    box(0.014, 0.005, PH + 0.012, cover, 0, 0.0015);
  }
  const PAPER = '#e2d9ca';   // (the paper's own white under the room's lamp: the canvases are already light)
  const flatPage = (c, x0) => { const g2 = new THREE.PlaneGeometry(PW, PH); g2.rotateX(-Math.PI / 2); nbGeos.push(g2); const me = new THREE.Mesh(g2, nmat({ map: ntex(c), color: PAPER })); me.position.set(x0, H0, 0); book.add(me); return me; };
  left.push(flatPage(NBK.L1, -PW / 2)); flatPage(NBK.R3, PW / 2);
  // a leaf: front and back, bent across its width as it goes over (the free edge leads as it lifts, lags as it lands);
  // layR / layL: how far over the page under it it lies on the right / on the left
  // (P122, the user 24.11: "make the notebook film without the hands" — the pages turn by themselves, as if a breath of air
  //  or a touch out of the frame took them: the leaf's top outer corner (its free edge's far end, -z: the frame's top
  //  right, clear of the captions at the frame's foot) curls up first, the rest of the free edge follows it, the corner
  //  nearest him last, so the fold runs across the leaf at a slant; the whole leaf goes over and lands together (the second
  //  paper sound). It was one curve across the whole height: a hinge, which only looked like paper with a hand on its
  //  corner. ROWS strips across the height, each its own curve along the width)
  const ROWS = 8, LAG = 0.24;   // (the near end starts LAG of the turn after the far corner; all land together)
  const bendAt = (th, u, curl = 0) => th + 0.45 * Math.sin(2 * th) * u + curl * u * u;
  // a strip's own progress (0..1) and its corner curl, at the turn's progress u; lead 1 at the far end (z -PH/2) .. 0 at
  // the near end (z +PH/2)
  const stripU = (u, lead) => Math.min(1, Math.max(0, (u - LAG * (1 - lead)) / (1 - LAG * (1 - lead))));
  const curlAt = (ur, lead) => 0.55 * (0.35 + 0.65 * lead) * Math.sin(Math.PI * Math.min(1, ur / 0.55));
  const thetaOf = (u) => u <= 0 ? 0 : u >= 1 ? Math.PI : u < 0.3 ? 0.3 * sm(u / 0.3) : 0.3 + (Math.PI - 0.3) * sm((u - 0.3) / 0.7);
  const leaf = (front, back, layR, layL) => {
    const NV = ROWS + 1, pos = new THREE.BufferAttribute(new Float32Array((SEG + 1) * NV * 3), 3), uvF = [], uvB = [], idx = [];
    for (let i = 0; i <= SEG; i++) for (let r = 0; r < NV; r++) { const u = i / SEG, v = 1 - r / ROWS; uvF.push(u, v); uvB.push(1 - u, v); }
    for (let i = 0; i < SEG; i++) for (let r = 0; r < ROWS; r++) { const a = i * NV + r, b = a + NV; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const side = (uv, c, s) => { const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', pos); g2.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g2.setIndex(idx); nbGeos.push(g2); const tx = ntex(c); const me = new THREE.Mesh(g2, nmat({ map: tx, side: s, color: PAPER })); me.frustumCulled = false; book.add(me); return { me, tx }; };
    const F = side(uvF, front, THREE.FrontSide), B = side(uvB, back, THREE.BackSide);
    const L = { F, B, u: null, layR, layL };
    // u: the turn's progress, 0 (flat on the right) .. 1 (over on the left)
    L.set = (u) => {
      if (u === L.u) return; L.u = u;
      const ds = PW / SEG;
      for (let r = 0; r < NV; r++) {
        const zr = r / ROWS, ur = stripU(u, 1 - zr), th = thetaOf(ur), curl = ur > 0 && ur < 1 ? curlAt(ur, 1 - zr) : 0, z = -PH / 2 + zr * PH;
        const lay = H0 + (th < Math.PI / 2 ? layR : layL);
        let x = 0, y = 0;
        for (let i = 0; i <= SEG; i++) {
          pos.setXYZ(i * NV + r, x, lay + y, z);
          const ph = bendAt(th, (i + 0.5) / SEG, curl); x += Math.cos(ph) * ds; y += Math.sin(ph) * ds;
        }
      }
      pos.needsUpdate = true;
      F.me.geometry.computeVertexNormals();
      if (!B.me.geometry.getAttribute('normal')) B.me.geometry.setAttribute('normal', F.me.geometry.getAttribute('normal'));
      F.me.geometry.computeBoundingSphere();
    };
    return L;
  };
  const leafA = leaf(NBK.R1, NBK.L2, 0.0016, 0.0008), leafB = leaf(NBK.R2, NBK.L3, 0.0008, 0.0016);
  leafA.set(0); leafB.set(0);
  // the trail of dashes from the teleporter's stamp: on the left page, then on the first leaf
  const trail = (pts, x0, y0) => {
    const out = [], P = pts.map(([a, b]) => [x0 + (a / NB_PX) * PW, -PH / 2 + (b / NB_PY) * PH]);
    let carry = 0;
    for (let i = 1; i < P.length; i++) {
      const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L;
      for (let s = carry; s < L; s += 0.0052) {
        const cx = ax + dx * s, cz = az + dz * s, hl = 0.0014, hw = 0.00055;
        const q = [[cx - dx * hl - dz * hw, cz - dz * hl + dx * hw], [cx + dx * hl - dz * hw, cz + dz * hl + dx * hw], [cx + dx * hl + dz * hw, cz + dz * hl - dx * hw], [cx - dx * hl + dz * hw, cz - dz * hl - dx * hw]];
        for (const k of [0, 1, 2, 0, 2, 3]) out.push(q[k][0], y0, q[k][1]);
        carry = s + 0.0052 - L;
      }
    }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g2.computeVertexNormals(); nbGeos.push(g2);
    const me = new THREE.Mesh(g2, nmat({ color: '#2b2118', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    me.geometry.setDrawRange(0, 0); book.add(me);
    return { me, n: out.length / 18 };
  };
  const trailL = trail(NB_TRAIL.L, -PW, H0 + 0.0003), trailR = trail(NB_TRAIL.R, 0, H0 + 0.0016 + 0.0003);
  left.push(trailL.me);
  // (the dashes reach the clones with the first caption, Twinsen with the second; at the first turn the leaf's own dashes
  // are drawn into its page, which carries them over)
  const CLONES = 0.52;   // (the share of the left page's dashes up to the clones)
  // (when: to the clones, on to Twinsen, over the gutter. OPENING-FRAME: on its own lines, from the cover's landing)
  const [DA0, DA1, DA2, DA3, DB0, DB1] = FR ? [1.3, 3.3, 4.8, 6.3, 6.3, 7.1] : [1.0, 3.6, 4.1, 5.7, 5.7, 6.6];
  const showDashes = (n) => {
    const a = n < DA0 ? 0 : n < DA1 ? CLONES * sm((n - DA0) / (DA1 - DA0)) : n < DA2 ? CLONES : CLONES + (1 - CLONES) * Math.min(1, (n - DA2) / (DA3 - DA2));
    trailL.me.geometry.setDrawRange(0, Math.round(a * trailL.n) * 6);
    trailR.me.geometry.setDrawRange(0, Math.round(Math.max(0, Math.min(1, (n - DB0) / (DB1 - DB0))) * trailR.n) * 6);
  };
  const bakeTrail = () => {
    const x = NBK.r1, P = NB_TRAIL.R;
    x.save(); x.strokeStyle = '#2b2118'; x.lineWidth = 3.4; x.lineCap = 'butt'; x.setLineDash([9.8, 8.6]);
    x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (const [a, b] of P.slice(1)) x.lineTo(a, b); x.stroke(); x.restore();
    leafA.F.tx.needsUpdate = true; trailR.me.visible = false;
  };
  // where the book is: open on the table's free west end, square to him (he stands at the table's north side, west of where
  // he mends the lamp; the harbour's cut moves him there). Pages face up, so the camera can look straight down on them
  // (P122: 5 cm further back from the table, 2 cm to his left, than he stood with his hands on the book: bent over it, the
  //  medal on its cord hung into the foot of the frame over the book; his close-up looks along this line, so it only
  //  frames him a touch smaller)
  const nbSpot = hx(-0.93, -0.25), NB_A = -0.06;
  const placeBook = () => {
    const a = FR ? NB_A + Math.PI / 2 : NB_A, f = V(Math.sin(a), 0, Math.cos(a)), X = V(-Math.cos(a), 0, Math.sin(a)), Y = V(0, 1, 0), Z = f.clone().negate();
    // (OPENING-FRAME: a quarter turn, read from the west chair, at the table's west end: where the notebook cut has it, the
    //  screwdriver he lays down at old 67.15 lies across its left page at the close (its shaft reaches x -0.81, z 0.38); here
    //  it clears that by 4 cm, and the fruit bowl by 5)
    const c = FR ? hv(-1.05, TB.top + 0.0005, 0.35) : hv(-0.95, TB.top + 0.0005, 0.31);
    BM.makeBasis(X, Y, Z).setPosition(c);
    book.quaternion.setFromRotationMatrix(BM);
    book.position.set(c.x - R.center.x, c.y, c.z - R.center.z);   // (the room's group stands at its centre, unturned)
    R.group.add(book); temps.push(book);
  };
  // (the book's own world frame, kept here: the shots and grips ask for it on frames the scene graph's matrices haven't
  // been brought up to date yet — the test's unrendered steps)
  const BM = new THREE.Matrix4();
  const bw = (x, y, z) => V(x, y, z).applyMatrix4(BM);
  const bd = (v) => v.clone().transformDirection(BM);
  const pageUp = () => bd(V(0, 0, -1));   // (a shot's `up`: cinematic.js rolls the frame by it and puts the world's back)
  // (P122: the notebook's shots are framed for 16:9 with him outside them. On other screens cinematic.js fitFov keeps a 16:9
  //  frame's whole width, opening the height on a narrower one: at 4:3 that showed his body and hands below the table's
  //  edge over the book, and his hands at the foot of his close-up. fitShot(fov, keep, wideKeepsWidth) gives the fov
  //  that, after fitFov, keeps only `keep` of the 16:9 width on a narrower screen (the book: 0.62 of it, the book's own
  //  width and a margin; the close-up: his head and shoulders) and the 16:9 height; on a wider one either 16:9's width
  //  (over the book: his hands stay outside at the sides) or its height (the close-up, as cinematic.js does))
  const fitShot = (f, keep, wideKeepsWidth) => {
    const a = g.camera.aspect || 16 / 9, W = 16 / 9, t = Math.tan((f * Math.PI) / 360);
    if (a >= W) return wideKeepsWidth ? (2 * Math.atan((t * W) / a) * 180) / Math.PI : f;
    const want = t * Math.max(1, (keep * W) / a);   // (the frame's height that shows `keep` of the width)
    return (2 * Math.atan((want * a) / W) * 180) / Math.PI;   // (fitFov opens it back to that)
  };
  // (P122: from 0.60 m over the page, not 0.62, to the same 0.58: the first seconds' frame a touch tighter, clear of his
  //  hands on the table's edge)
  const overBook = (u) => ({ ...P(bw(0, 0.60 - 0.02 * u, 0.03), bw(0, 0, 0.004), fitShot(34 - 1.5 * u, 0.62, true)), up: pageUp() });
  const nearBook = () => ({ ...P(bw(0, 0.5, 0.015), bw(0, 0, 0.002), fitShot(33, 0.62, true)), up: pageUp() });
  const lerpP = (A, B2, k) => ({ ...P(A.pos.clone().lerp(B2.pos, k), A.look.clone().lerp(B2.look, k), A.fov + (B2.fov - A.fov) * k), up: A.up });
  if (NBCUT) {
    // the turns: [start, leaf]; each 0.85 s: the corner lifts (0.25 s), the leaf goes over, lands
    const TURNS = [[7.05, leafA], [15.3, leafB]], TT = 0.85;
    trackN(0, NB_END, (k, n) => {
      for (const [t0, L] of TURNS) L.set(Math.min(1, Math.max(0, (n - t0) / TT)));
      showDashes(n);
      if (n > TURNS[0][0] + TT) trailL.me.visible = false;   // (under the first leaf now)
    });
    // his hands (grips on the old clock: o = n - NB)
    const gripN = (side, n0, n1, target, o) => grip(tw, side, n0 - NB, n1 - NB, (tt) => target(tt + NB), o);
    // (P122, the user 24.11: "make the notebook film without the hands" — he leans over his book on both hands set wide on
    //  the table's edge in front of him, the heels at the edge, the fingers pointing away from him: outside every shot over
    //  the book (wider than its frame at the sides, nearer him than its foot), arms and sleeves too, and under the foot of
    //  his close-up. They rested by the book's boards at the frame's foot, and the right one turned the pages by their
    //  corner, under a camera 0.6 m over the page: a fist and a sleeve in the picture. The pages turn by themselves (the
    //  leaf above). On screens other than 16:9 the shots keep him out too (fitShot below))
    // (the table's near edge, book-local z at x along the book: the book lies turned NB_A to the table; the palm's middle 4.5 cm
    //  in from it, the heel on the edge)
    const edgeZ = (x) => { const o = bw(x, 0, 0), dz = bd(V(0, 0, 1)).z; return (TB.z - 0.45 - o.z) / dz; };
    const edgeHold = (sd) => () => { const x = sd * 0.44; return { palm: bw(x, 0.012, edgeZ(x) - 0.045), fingers: bd(V(sd * 0.2, -0.05, -0.98)).normalize(), normal: bd(V(0, -1, 0)) }; };
    // (P119: he stays over his book to the end of it — the last page turned, his hands on the table, his eyes on the
    //  drawing as it becomes the island. He straightened and let go at 15.95, in his close-up: his head came up out of the
    //  look at the book and he stared into the lens for the shot's last quarter second. The hands come off under the
    //  page's picture, which covers the screen from 17.1)
    const NB_LET = NB_END - 0.02;
    gripN('L', -0.5, NB_LET, edgeHold(-1), { ein: 0.3, eout: 0.3 });
    gripN('R', -0.5, NB_LET, edgeHold(1), { ein: 0.3, eout: 0.3 });
    const bookMid = () => bw(0, 0.01, 0.01);
    // (bent over the book a little more than the tinkering pose, so his hands reach the table top beside it and its pages'
    //  corners: from the tinkering pose they stopped 5-8 cm short)
    // (P119: on the still 'lean' pose, rig.js, whose chest is bent 0.06 more than the tinkering one's was)
    // (P122: 2 cm lower, so his hands reach the table's edge wide of the book)
    bend(tw, -NB - 0.5, NB_LET - NB, { torso: [0.14], hips: -0.04, kneeL: [0.12], kneeR: [0.12] });
    atN(0, () => look(tw, bookMid()));
    for (const [t0] of TURNS) { atN(t0, () => sfx('paper')); atN(t0 + TT - 0.08, () => sfx('paper')); }
    atN(TURNS[0][0], bakeTrail);
    // the cut to his face: a smile at the children; a look over at his own son at his boat; back to the book
    atN(13.55, () => tw.rig.setFace('pleased', 0.6, 2.4));
    atN(14.15, () => look(tw, eyesOf(ar)));
    atN(14.9, () => look(tw, bookMid()));
    // (HANDS-2, the user's pick 24.11: the lamp under repair stood between this shot's camera and his face, its green shade a
    //  shape in the frame's corner for the whole 2.8 s: a film cheat, it is off the table for this shot only, back for the
    //  next one and the mending; finish() puts it back if the film is skipped here)
    atN(13.4, () => { TB.lamp.body.visible = TB.lamp.screw.visible = false; });
    atN(16.2, () => { TB.lamp.body.visible = TB.lamp.screw.visible = true; });
    // the camera: over his right shoulder (book-local), easing in a little over the two spreads; his face from across the
    // table; back over the book and down onto the last page until its drawing fills the frame
    // (from above his right shoulder, not in his way: the book's pages face him, so this is the one side they read from)
    // (straight down on the pages, turned so their top is the frame's top — the camera's `up` is the page's; his hands outside
    //  it (P122). Over his shoulder his head hid the book: he stands over it; from his side the pages lay across the frame)
    shots.unshift(
      { t0: 0, t1: 13.4, from: () => overBook(sm(cine.t / 13.4)), to: null },
      // (his face from the front and to his left: Arthur's side, so his look over at his son turns his face to us)
      { t0: 13.4, t1: 16.2, from: () => P(hv(-0.42, 1.46, 1.62), hv(-0.97, 1.5, -0.2), fitShot(36, 0.72, false)), to: () => P(hv(-0.45, 1.47, 1.54), hv(-0.97, 1.52, -0.2), fitShot(35, 0.72, false)) },
      { t0: 16.2, t1: NB_END, from: () => lerpP(overBook(1), nearBook(), sm((cine.t - 16.2) / 0.7)), to: null },
    );
    // the drawing turns into the island: a picture of the last spread laid over the screen exactly where the page is (a
    // projective transform of its four corners), faded in over the lit page; it opens out to fill the screen; the scene
    // changes under it (the aerial, old 8 s); it fades away over the island
    let overlay = null;
    const dropOverlay = () => { overlay?.remove(); overlay = null; };
    const quadCss = (w, h, q) => {   // (the CSS matrix3d taking a w × h box onto the quad q: TL, TR, BR, BL, in px)
      const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
      const det = dx1 * dy2 - dx2 * dy1, G = det ? (dx3 * dy2 - dx2 * dy3) / det : 0, Hh = det ? (dx1 * dy3 - dx3 * dy1) / det : 0;
      const a = x1 - x0 + G * x1, b = x3 - x0 + Hh * x3, d = y1 - y0 + G * y1, e = y3 - y0 + Hh * y3;
      return `matrix3d(${a / w},${d / w},0,${G / w},${b / h},${e / h},0,${Hh / h},0,0,1,0,${x0},${y0},0,1)`;
    };
    const OV0 = 16.9, OV1 = 17.0, OV2 = 17.55;
    trackN(OV0, NB_END + 1.45, (k, n) => {
      if (k >= 1) { dropOverlay(); return; }
      const c = NBK.S3, W0 = innerWidth, H1 = innerHeight;
      if (!overlay) {
        overlay = document.createElement('div'); overlay.id = 'opening-page';
        overlay.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;opacity:0';
        c.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0;filter:sepia(0.3) saturate(1.15) brightness(0.93)';   // (about the lit page's tone)
        overlay.appendChild(c); document.querySelector('#cine').prepend(overlay);
      }
      const cam = g.camera; cam.updateMatrixWorld();
      const scr = (v) => { v.project(cam); return [(v.x + 1) / 2 * W0, (1 - v.y) / 2 * H1]; };
      const q0 = [scr(bw(-PW, H0, -PH / 2)), scr(bw(PW, H0, -PH / 2)), scr(bw(PW, H0, PH / 2)), scr(bw(-PW, H0, PH / 2))];
      const sc = Math.max(W0 / 1120, H1 / 630), cx = W0 / 2, cy = H1 / 2;   // (the drawing's 16:9 frame over the screen)
      const q1 = [[cx - 600 * sc, cy - 420 * sc], [cx + 600 * sc, cy - 420 * sc], [cx + 600 * sc, cy + 420 * sc], [cx - 600 * sc, cy + 420 * sc]];
      const e = sm((n - OV1) / (OV2 - OV1)), q = q0.map((p, i) => [p[0] + (q1[i][0] - p[0]) * e, p[1] + (q1[i][1] - p[1]) * e]);
      c.style.transform = quadCss(c.width, c.height, q);
      overlay.style.opacity = String(n < NB_END ? Math.min(1, (n - OV0) / 0.2) : Math.max(0, 1 - sm((n - NB_END) / 1.3)));
    });
    // the title over the island
    titleUp(18.2, 21.2);   // (its fade out ends at 22.6, the first line at 24.2)
    // ...and at the island (old 8 s): the house hidden, the book put away; Twinsen to the lamp, the screwdriver in his hand
    at(8.0, () => {
      stopLoop('room');
      g.exitRoom({ ...HP(-80, -4), a: 0 }, true, true);
      cine.focus = harbourFocus;
      book.visible = false;
      // (the user, 25.11, a picture of the title over the pier: "here is Twinsen, that's what I meant": exitRoom stands the
      //  hero at the harbour, in the shot. He is at home while the camera is at the harbour, as in the film's own cut)
      put(tw, twSpot.x, twSpot.z, 0, 'tinker');
      play(tw, 'tinker'); look(tw, null);   // (he goes to the lamp under the dip at old 29 s, where the film puts him)
      hold(TB.screwdriver, tw, [0, -0.05, 0.02], [-0.3, 0, Math.PI / 2]);
      tipLocal.set(-0.23, 0.016, 0).applyEuler(sdv.rotation).add(sdv.position); axisLocal.set(-1, 0, 0).applyEuler(sdv.rotation).normalize();
    });
    return {
      start: () => { put(tw, nbSpot.x, nbSpot.z, NB_A, 'lean'); placeBook(); leafA.set(0); leafB.set(0); showDashes(0); },
      dispose: () => { dropOverlay(); for (const x of [...nbGeos, ...nbMats, ...nbTex]) x.dispose(); },
      test: { book, leaves: [leafA.F.me, leafB.F.me], leafGrid: [SEG, ROWS], turns: TURNS.map(([t0]) => t0), turnLen: TT, end: NB_END, closeUp: [13.4, 16.2] },
    };
  }
  // ---- OPENING-FRAME (the user 29.11): the notebook frames the rebuilt film. Arthur's notebook (his dad's: Twinsen's sketchbook)
  // lies shut on the table; it opens by itself (P122: no hands in its film; the pages and the cover go over by themselves),
  // two spreads of the past in his voice, a slow dip to black: the rebuilt film, F0 s on. After its title, inside again, the
  // last page turns to the island as it is now and the book shuts under his last line; then the ball and the handoff.
  const F0 = CK.F0, CL0 = CK.CLOSE_AT, CLE = newOf(81.65);   // (the close: from the room's dip coming up to the cut to the ball)
  // the cover: the left half (its board, its pages' edge, the first page and its dashes) on a hinge along the spine, 11.8 mm
  // over the table; shut, it lies turned over onto the right half, the leather up, its first page just clear of the pages
  // under it (they reach 11.9 mm)
  const HINGE_Y = 0.0118, hinge = new THREE.Group(); hinge.name = 'openingNotebookCover'; hinge.position.set(0, HINGE_Y, 0); book.add(hinge);
  for (const m of left) { hinge.add(m); m.position.y -= HINGE_Y; }
  const coverU = (u) => thetaOf(u) / Math.PI;   // (as a leaf goes over: a slow lift, then down)
  const setCover = (open) => { hinge.rotation.z = -Math.PI * (1 - open); };
  const COVER_OPEN = [0.3, 1.3], COVER_SHUT = [CL0 + 1.75, CL0 + 2.7];
  const TURNS = [[NBPACE ? 9.75 : 8.25, leafA], [CL0 + 0.35, leafB]], TT = 0.85;   // (NBPACE-1612: after "set Twinsun free")
  trackN(0, F0, (k, n) => {
    setCover(coverU((n - COVER_OPEN[0]) / (COVER_OPEN[1] - COVER_OPEN[0])));
    leafA.set(Math.min(1, Math.max(0, (n - TURNS[0][0]) / TT)));
    showDashes(n);
    if (n > TURNS[0][0] + TT) trailL.me.visible = false;   // (under the first leaf now)
  });
  atN(COVER_OPEN[0], () => sfx('paper')); atN(COVER_OPEN[1] - 0.06, () => sfx('put'));
  for (const [t0] of TURNS) { atN(t0, () => sfx('paper')); atN(t0 + TT - 0.08, () => sfx('paper')); }
  atN(TURNS[0][0], bakeTrail);
  // (the open ends on a slow dip to black as his third line's voice ends; the book is put away under it: the rebuilt film's
  //  cold open comes up out of this black, at F0 — X188's first event)
  atN(F0 - 0.65, () => fade(true, false));   // (NBPACE-1612: F0 - 0.65; it was 11.35)
  atN(F0 - 0.05, () => { book.visible = false; });
  // the close: the book as the open left it (open at the second spread), back under the title's dip; the last leaf turns to
  // the island, the cover shuts over it (the leaves go with it: they lie on the left now), the cut to the ball
  atN(CL0, () => { book.visible = true; setCover(1); leafA.set(1); leafB.set(0); });
  trackN(TURNS[1][0], TURNS[1][0] + TT, (k) => leafB.set(k));
  atN(COVER_SHUT[0], () => { for (const L of [leafA, leafB]) for (const me of [L.F.me, L.B.me]) { hinge.add(me); me.position.y = -HINGE_Y; } sfx('paper'); });
  trackN(COVER_SHUT[0], COVER_SHUT[1], (k) => setCover(1 - coverU(k)));
  atN(COVER_SHUT[1] - 0.06, () => sfx('put'));
  atN(CLE, () => { book.visible = false; });   // (the cut to the ball: the book is the film's, gone with it)
  // the camera: straight down on the book, as the notebook cut's (its top the frame's top, nobody in it). Shut, the book is its
  // right half: the frame starts over it and eases to the whole spread as the cover opens, then closes in a little over the
  // two spreads; at the close, over the spread, and back over the right half as it shuts
  const fOpen = () => {
    const n = cine.t, pan = (1 - sm((n - 0.3) / 1.2)) * PW * 0.5, u = sm((n - 1.0) / 10.5);
    return { ...P(bw(pan, 0.60 - 0.035 * u, 0.03 - 0.012 * u), bw(pan, 0, 0.004 - 0.002 * u), fitShot(34 - 1.5 * u, 0.62, true)), up: pageUp() };
  };
  const fClose = () => {
    const c = cine.t - CL0, u = sm(c / 3.0), pan = sm((c - 1.85) / 1.1) * PW * 0.5;
    return { ...P(bw(pan, 0.575 - 0.02 * u, 0.02), bw(pan, 0, 0.003), fitShot(33.5 - u, 0.62, true)), up: pageUp() };
  };
  shots.unshift({ t0: 0, t1: F0, from: fOpen, to: null }, { t0: CL0, t1: CLE, from: fClose, to: null });
  return {
    start: () => { placeBook(); setCover(0); leafA.set(0); leafB.set(0); showDashes(0); },
    dispose: () => { for (const x of [...nbGeos, ...nbMats, ...nbTex]) x.dispose(); },
    test: { book, hinge, leaves: [leafA.F.me, leafB.F.me], leafGrid: [SEG, ROWS], turns: TURNS.map(([t0]) => t0), turnLen: TT, end: F0, closeUp: [-1, -1], close: [CL0, CLE], cover: { open: COVER_OPEN, shut: COVER_SHUT } },
  };
  })();

  // ---------------------------------------------------------------- OPENING-188: the rebuilt film's own shots (the scene's clock)
  // The approved script (docs/lba-maturity/OPENING-188.md): 1 the cold open under the island (0-14 s, no words); 2 dawn over
  // Twinsun (14-26); 3 the Sunbridge Project at the harbour: its ship docks, its banner, its heat posts, an Esmer and a
  // Twinsunian unloading together (26-29.5), then the classic film's exchange at the lift (29.5-40.9); 4 the drill, the hum
  // going down, a match cut to the vein (40.9-48); 5 the family (48-91, the classic film's, without its cut to the well);
  // 6 Zoé goes out, the camera rises over the house to the island, the ground shivers, the title (91-100.6); then inside,
  // the ball and the handoff (101-106.4). The kept beats are on the old clock (OP188_SEG); these are on the new one.
  const atN0 = atN, trackN0 = trackN;
  const X188 = !C188 ? null : (() => {
  // (OPENING-FRAME: the whole film plays F0 s later, after the notebook: its own times below are the rebuilt film's, and these
  //  put them on the scene's clock — atN, trackN, SL, ct() the film's own time, oldN its old clock; ON / newEnd / OS are the
  //  cut's clock already. F0 is 0 in the rebuilt film's own cut)
  const F0 = CK.F0 || 0, ct = () => cine.t - F0, oldN = (n) => oldOf(n + F0);
  const atN = (n, fn) => atN0(n + F0, fn), trackN = (t0, t1, fn) => trackN0(t0 + F0, t1 + F0, F0 ? (k, n, dt) => fn(k, n - F0, dt) : fn);
  const sh = [], temps8 = [], quay = new THREE.Group(); quay.name = 'op188quay';
  const S = (t0, t1, from, to = null, ex = {}) => sh.push({ t0, t1, from, to, ...ex });
  const SL = (t0, t1, from, to = null, ex = {}) => S(t0 + F0, t1 + F0, from, to, ex);
  const ON = (o) => newOf(o);
  const ease3 = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  const lerpV = (a, b, k) => a.clone().lerp(b, k);
  // a Catmull-Rom curve through points (uniform), at u 0..1
  const cr = (Q, u) => {
    const n = Q.length - 1, x = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(x), s = x - i;
    const P0 = Q[Math.max(0, i - 1)], P1 = Q[i], P2 = Q[i + 1], P3 = Q[Math.min(n, i + 2)];
    const s2 = s * s, s3 = s2 * s, o = V(0, 0, 0);
    return o.addScaledVector(P0, -s + 2 * s2 - s3).addScaledVector(P1, 2 - 5 * s2 + 3 * s3).addScaledVector(P2, s + 4 * s2 - 3 * s3).addScaledVector(P3, -s2 + s3).multiplyScalar(0.5);
  };
  const black = (on, slow = false) => { const f = document.querySelector('#fade'); f.classList.toggle('instant', on && !slow); f.classList.remove('quick'); f.classList.toggle('on', on); };
  const tint = (r, g2, b) => g.renderer.setCineTint?.(r, g2, b);

  // (OPENING-FRAME: out of the notebook's black into the cold open: the well's chamber, as the rebuilt film's prepare enters it;
  //  the house's tone out; the scene compiled again for the cave's lights and drawn once from the first shot, still under the
  //  black; the picture comes up a moment later, as it does at the rebuilt film's start)
  if (F0) {
    atN(0, () => {
      stopLoop('room');
      g.enterRoom('well', null, true, true); cine.focus = null;
      put(tw, twSpot.x, twSpot.z, 0, 'tinker');   // (the hero stays at home; the room change moved him)
      try { g.renderer.renderer.compile(g.scene, g.camera); } catch { /* (they compile on their first frame instead) */ }
      const cam = g.camera; cam.position.copy(wv(7.15, 0.62, 0.9)); cam.up.set(0, 1, 0); cam.lookAt(wv(7.6, 1.35, -6.2)); cam.updateMatrixWorld();
      try { g.renderer.render(); } catch { /* */ }
    });
    atN(0.1, () => fade(false, false));
  }
  // ----- 1. the cold open: the well's deep chamber, dark; the vein beats; the three dark crystals flicker; crystal mites
  // scatter into the cracks; one crystal cracks with an orange glow; a deep boom; black
  const cave = { dark: 0, crack: 0 };
  const nodes = WR.nodes || [], CRACKED = 0, ORANGE = new THREE.Color('#ff4a00'), EMBER = new THREE.Color('#2a1008'), HOT = new THREE.Color('#ff7a20'), haloWas = nodes.map((n) => n.halo.material.color.clone()), lightWas = nodes.map((n) => n.light.color.clone());
  // (after the room's own updaters: the chamber's fill lights down, the cracked crystal's colours over its own)
  const caveFx = () => {
    if (g.room !== WR) return;
    if (cave.dark > 0) { const k = 1 - 0.55 * cave.dark; g.env.hemi.intensity *= k; g.env.sun.intensity *= k; }   // (the user, v179: "too dark": 0.86 → 0.55 with the lighting's cool fill and rim, lightspec.js STORY: the pedestals, the floor and the walls read)
    const n = nodes[CRACKED], c = cave.crack;
    if (n && c > 0) {
      // (the shell goes dark as the glow inside it turns orange: a lit ember, not a pale crystal tinted)
      n.mat.color.lerp(EMBER, c); n.mat.emissive.lerp(ORANGE, c); n.mat.emissiveIntensity = n.mat.emissiveIntensity * (1 - c) + (0.9 + 0.5 * Math.sin(ct() * 9) ** 2) * c;
      n.core.color.lerp(HOT, c);
      n.halo.material.color.copy(haloWas[CRACKED]).lerp(ORANGE, c); n.halo.material.opacity = Math.max(n.halo.material.opacity, 0.55 * c);
      n.light.color.copy(lightWas[CRACKED]).lerp(ORANGE, c); n.light.intensity = Math.max(n.light.intensity, 7 * c);
    }
  };
  // the vein's heartbeat: a double beat (lub-dub) every 1.5 s, its power between beats a dim breath
  const BEATS = [2.0, 3.5, 5.0, 6.5, 8.0, 9.5, 11.0];   // (on the cue's timpani: every two quarters from bar 1's third)
  const beat = (n) => { let p = 0; for (const b of BEATS) { const a = n - b; if (a > -0.05 && a < 1.2) p = Math.max(p, Math.exp(-((a / 0.09) ** 2)) * 0.9 + Math.exp(-(((a - 0.28) / 0.11) ** 2)) * 0.6); } return p; };
  trackN(0, 13.0, (k, n) => {
    WR.vein.power = -0.62 + 1.35 * beat(n) + 0.25 * sm((n - 9.6) / 1.6);   // (dim under the room's own breathing: 0.75 ± 0.25)
    // the three crystals flicker, the cracked one last and longest; quiet: no ring, no flash
    const FL = [[[5.3, 5.42], [6.05, 6.12], [9.4, 9.55], [10.2, 10.6], [11.05, 11.15]], [[5.6, 5.7], [6.3, 6.38], [9.8, 9.9]], [[5.85, 5.95], [6.6, 6.72], [10.0, 10.1]]];
    nodes.forEach((N, i) => { N.quiet = true; N.lit = k < 1 && FL[i].some(([a, b]) => n >= a && n < b) || (i === CRACKED && n >= 11.55 && k < 1); });
    cave.crack = sm((n - 11.55) / 0.25) * (1 - 0.35 * sm((n - 12.2) / 0.6));
  });
  // the mites: three of the game's crystal mites at the pedestals' feet, still; at the flicker they bolt for the cracks
  const mites = [
    { at: [5.0, -2.95], to: [[4.5, -4.2], [4.1, -5.25]], go: 6.15, sp: 2.4 },
    { at: [8.25, -3.05], to: [[9.4, -4.8], [10.0, -5.55]], go: 6.35, sp: 2.2 },
    { at: [6.35, -5.15], to: [[5.0, -5.6], [4.15, -5.45]], go: 6.5, sp: 2.0 },
  ].map((m) => { const rig = createMiteRig(); rig.root.scale.setScalar(0.62); g.scene.add(rig.root); temps8.push(rig.root); return { ...m, rig }; });
  const placeMites = (n, dt) => {
    for (const m of mites) {
      const pts = [m.at, ...m.to].map(([x, z]) => wv(x, 0, z)), seg = [];
      let len = 0; for (let i = 1; i < pts.length; i++) { seg.push(pts[i].distanceTo(pts[i - 1])); len += seg[i - 1]; }
      const T = len / m.sp, u = n < m.go ? 0 : Math.min(len, m.sp * (n - m.go) * Math.min(1, (n - m.go) / 0.25));
      let d = u, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const p = pts[i].clone().lerp(pts[i + 1], Math.min(1, d / seg[i])), dir = pts[i + 1].clone().sub(pts[i]);
      p.y = g.physics.groundAt(p.x, p.z);
      m.rig.root.position.copy(p);
      m.rig.root.rotation.y = n < m.go ? Math.atan2(wv(7.6, 0, -6.3).x - p.x, wv(7.6, 0, -6.3).z - p.z) : Math.atan2(dir.x, dir.z);
      m.rig.root.visible = g.room === WR && u < len - 0.05 && n < 13.0;
      m.rig.play(n >= m.go - 0.35 && n < m.go ? 'windup' : 'idle');   // (a start: up on their legs, then off)
      if (dt > 0) m.rig.update(dt, n >= m.go && u < len ? m.sp : 0);
      void T;
    }
  };
  trackN(0, 13.05, (k, n, dt) => placeMites(n, dt));
  // the chamber, low and dark, slowly toward the vein; the three crystals; the one that cracks
  SL(0, 5.0, () => P(lerpV(wv(7.15, 0.62, 0.9), wv(7.3, 0.66, 0.1), sm(ct() / 5.0)), lerpV(wv(7.6, 1.35, -6.2), wv(7.6, 1.3, -6.2), sm(ct() / 5.0)), 54 - 2 * sm(ct() / 5)), null);
  SL(5.0, 9.25, () => { const k = sm((ct() - 5.0) / 4.25); return P(lerpV(wv(8.9, 1.05, -0.55), wv(8.6, 0.98, -0.95), k), lerpV(wv(6.6, 0.95, -4.55), wv(6.6, 0.98, -4.6), k), 52); }, null);
  SL(9.25, 14.0, () => { const k = sm((ct() - 9.25) / 3.6); const sh2 = 0.03 * Math.max(0, 1 - Math.abs(ct() - 12.55) / 0.5) * Math.sin(ct() * 61); return P(lerpV(wv(7.55, 1.5, -0.95), wv(7.2, 1.48, -1.45), k).add(V(sh2, sh2 * 0.6, 0)), wv(5.6, 1.3, -3.7), 34 - 4 * k); }, null);
  [0.7, 2.35, 3.1, 4.75, 7.15, 8.6, 10.45, 12.0].forEach((n, i) => atN(n, () => sfx(i % 3 === 2 ? 'tick' : 'drip')));
  for (const b of BEATS) atN(b, () => sfx('hum'));
  for (const n of [5.3, 6.05, 9.4, 10.2]) atN(n, () => sfx('hitCrystal'));
  atN(6.2, () => { sfx('tick'); sfx('gearClack'); });   // (the skitter: not a step sound — those are Zoé's footfalls)
  atN(11.55, () => { sfx('break'); sfx('hitCrystal'); const p = wv(5.6, 1.6, -3.7); g.particles.burst(p.x, p.y, p.z, '#ff9a3c', 14, 1.3); });
  atN(12.5, () => { sfx('slam'); sfx('rumble'); const p = wv(5.6, 1.4, -3.7); g.particles.burst(p.x, p.y, p.z, '#ffb060', 8, 0.8); });
  atN(13.0, () => black(true));

  // ----- 2. dawn over Twinsun: from far out at sea, low, the two suns coming up out of the haze on either side of the island;
  // the camera skims the waves toward the harbour, faster and faster; where and when (the caption)
  const suns = sunDiscs(); suns.group.visible = false; g.scene.add(suns.group); temps8.push(suns.group);
  const DAWN = [V(-286, 6.5, 70), V(-232, 4.2, 60), V(-180, 2.7, 52.5), V(-147, 3.1, 47.5)];
  const DAWN_L = [V(-128, 12, 44), V(-127, 8.5, 45), V(-126, 5.5, 46), V(-127, 4.0, 47.5)];
  const dawnU = (n) => Math.pow(Math.min(1, Math.max(0, (n - 14.0) / 12.0)), 1.55);   // (already drifting as the picture comes up: 1.75 had it at 1.4 m/s at 14.6 s)
  SL(14.0, 26.0, () => { const u = dawnU(ct()); return P(cr(DAWN, u), cr(DAWN_L, u), 48 - 4 * sm((ct() - 18) / 8)); }, null);
  trackN(14.0, 26.0, (k, n) => {
    suns.group.visible = k < 1;
    const c = g.camera.position, r = sm((n - 14.0) / 9.0);
    // (out of the horizon's haze: above the sea's line from the first frame, fading in as they clear it — the sea is drawn
    //  without depth, so a sun under the line would show through it)
    suns.place(0, c, 1.68 - 0.36, 0.014 + 0.1 * r, 780, 0.3 + 0.7 * sm((n - 14.3) / 2.5));
    suns.place(1, c, 1.68 + 0.34, 0.01 + 0.085 * sm((n - 15.2) / 9.0), 780, 0.25 + 0.75 * sm((n - 15.4) / 2.5));
    // (the light: first light, low and warm, toward the day's own by the harbour; one multiplier on the frame, renderer.js)
    const w = sm((n - 14.0) / 3.0), d = sm((n - 19.0) / 8.0), mix = (a, b) => (a + (b - a) * w) * (1 - d) + d;
    tint(mix(0.78, 1.04), mix(0.7, 0.96), mix(0.72, 0.9));
  });
  // (the dawn's sky and haze: after the environment's own update each frame, its colours toward first light — a warm horizon
  //  and haze, a deeper zenith, a low warm sun on the land — easing to the day's by the harbour; nothing is kept: the next
  //  frame's update sets them again, and the updater leaves at the dawn's end or with finish)
  const HAZE = new THREE.Color('#f0a070'), ZEN = new THREE.Color('#5a6f9c'), SUNC = new THREE.Color('#ffb27a');
  const dawnSky = () => {
    const n = (cine ? ct() : 0); if (g.room || n < 13.9 || n > 26.2) return;
    const e = g.env, k = 1 - sm((n - 18.5) / 7.5);
    e.fog.color.lerp(HAZE, 0.62 * k); e.skyU.uHorizon.value.copy(e.fog.color); e.skyU.uZenith.value.lerp(ZEN, 0.55 * k);
    e.skyU.uCloud.value.lerp(HAZE, 0.35 * k); e.waterU.uSky.value.lerp(HAZE, 0.5 * k);
    e.sun.color.lerp(SUNC, 0.7 * k); e.hemi.intensity *= 1 - 0.3 * k;
  };
  trackN(26.0, 26.1, () => tint(1, 1, 1));
  atN(14.0, () => {
    WR.vein.power = 0; cave.dark = 0; cave.crack = 0; for (const N of nodes) { N.lit = false; N.quiet = false; }
    g.exitRoom({ ...HP(-80, -4), a: 0 }, true, true);
    put(tw, twSpot.x, twSpot.z, 0, 'tinker');   // (the hero is at home, out of sight: the exit stood him at the harbour)
    reveal();
    cine.focus = harbourFocus;
    // (still under the black: the film's own props compiled again for the outdoor lights — prepare's pass saw the cave's,
    //  and the Project's posts and crates first came into view at 19.4 s with a new program)
    quay.visible = stack.visible = fg.visible = suns.group.visible = true;
    try { g.renderer.renderer.compile(g.scene, g.camera); } catch { /* (they compile on their first frame instead) */ }
    // (...and drawn, unseen, from three points of the dawn's way in: the world's draw batches are made as they come into
    //  range, and one first made at 18.8 s compiled its program on screen — found with a per-frame program log)
    const cam = g.camera, keepP = cam.position.clone(), keepQ = cam.quaternion.clone();
    for (const u of [0.45, 0.75, 1]) { cam.position.copy(cr(DAWN, u)); cam.lookAt(cr(DAWN_L, u)); cam.updateMatrixWorld(); try { g.renderer.render(); } catch { /* */ } }
    cam.position.copy(keepP); cam.quaternion.copy(keepQ); cam.updateMatrixWorld();
    loop('lap');
  });
  atN(26.0, () => loop('winch', { quiet: true }));
  atN(14.55, () => black(false, true));
  atN(18.2, () => sfx('ropeCreak'));

  // ----- 3. the Project arrives: its ship comes in round the pier's leg and stops at the berth; on the quay its banner and
  // two of its heat posts, glowing; an Esmer and a harbour man lift a crate off the stack together
  const F = W.ferry, fg = F.group, fBase = fg.position.clone(), fYaw = fg.rotation.y;
  const FPTS = [[-112, -22], [-34, -24], [-14, 0.15], [0, 0]].map(([dx, dz]) => ({ x: fBase.x + dx, z: fBase.z + dz }));
  const fbez = (u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u, Q = FPTS; return { x: a * Q[0].x + b * Q[1].x + c * Q[2].x + d * Q[3].x, z: a * Q[0].z + b * Q[1].z + c * Q[2].z + d * Q[3].z }; };
  const FLUT = [0]; { let q = fbez(0); for (let i = 1; i <= 200; i++) { const r2 = fbez(i / 200); FLUT.push(FLUT[i - 1] + Math.hypot(r2.x - q.x, r2.z - q.z)); q = r2; } }
  const FLEN = FLUT[200], SHIP0 = 14.0, SHIP1 = 28.6, DEC = 16, FV = (FLEN + DEC) / (SHIP1 - SHIP0), TC = (FLEN - DEC) / FV;
  const fs = (n) => { const t2 = Math.min(SHIP1 - SHIP0, Math.max(0, n - SHIP0)); return t2 < TC ? FV * t2 : FLEN - DEC * (1 - (t2 - TC) / (SHIP1 - SHIP0 - TC)) ** 2; };
  const fu = (s) => { let i = 1; while (i < 200 && FLUT[i] < s) i++; const s0 = FLUT[i - 1], s1 = FLUT[i]; return (i - 1 + (s1 > s0 ? Math.min(1, (s - s0) / (s1 - s0)) : 0)) / 200; };
  const shipAt = (n) => {
    const u = fu(fs(n)), p = fbez(u), q = fbez(Math.min(1, u + 0.004)), r2 = fbez(Math.max(0, u - 0.004));
    fg.position.x = p.x; fg.position.z = p.z; fg.rotation.y = n >= SHIP1 ? fYaw : Math.atan2(-(q.z - r2.z), q.x - r2.x);
  };
  // (NOSHIP-1612, the user 16.12: the ship "arrives before he himself arrived": the Project's ferry is Vesk's and
  //  brings him in chapter 2 (chapter1.js startArrival), so the film no longer shows her coming in: the berth stays
  //  empty under the Project's banner and posts. ?opship=old: she comes in as before)
  trackN(13.9, 48.0, (k, n) => { fg.visible = !NOSHIP && k < 1 && !g.room; shipAt(n); });   // (seen from the dawn to the drill; at her berth from 28.6)
  atN(24.6, () => sfx('horn'));
  atN(28.35, () => { sfx('horn'); sfx('steam'); });
  // the quay: the banner (its words from the strings table), two heat posts glowing by its poles, the crates and the pair
  const qy = (x, z) => g.physics.groundAt(x, z);
  const BAN = CRITIC ? { x: -118.68, z: 41.02, ry: 2.0 } : { x: -118.35, z: 41.75, ry: 2.0 };   // (on the quay where the pier's arm leaves it, turned to the town: clear of the bell's post and the flagpoles in its shot)
  const ban = banner(t('op_banner'), t('op_banner_sub')); ban.group.position.set(BAN.x, qy(BAN.x, BAN.z), BAN.z); ban.group.rotation.y = BAN.ry; quay.add(ban.group);
  const glow = postCrystal();
  for (const s of [-1, 1]) {
    const x = BAN.x + Math.cos(BAN.ry) * s * 3.0, z = BAN.z - Math.sin(BAN.ry) * s * 3.0, p = heatPost(glow);
    p.position.set(x, qy(x, z) - 0.04, z); p.rotation.y = s; quay.add(p);
  }
  // (the pair and their crates beyond the banner, on the arm; seen until the exchange's first shot, whose camera stands there)
  const stack = new THREE.Group(); quay.add(stack);
  const C0 = { x: -122.9, z: 43.25 }, cr0 = crate(0.62), cr1 = crate(0.62), cr2 = crate(0.56);
  cr0.position.set(C0.x, qy(C0.x, C0.z), C0.z); stack.add(cr0);
  cr2.position.set(C0.x + 0.1, qy(C0.x + 0.1, C0.z + 0.8), C0.z + 0.8); cr2.rotation.y = -0.3; stack.add(cr2);
  const LIFT0 = cr0.position.y + 0.62 * 0.8;   // (the top crate sits on the bottom one)
  cr1.position.set(C0.x, LIFT0, C0.z); stack.add(cr1);
  g.scene.add(quay); temps8.push(quay);
  const esmer = extra('oku'), porter = extra('worker_b');
  const crN = V(1, 0, 0);   // (the crate's local +x: the pair stand at its two ends)
  const atCrate = (s, d = 0.62) => ({ x: C0.x + crN.x * s * d, z: C0.z + crN.z * s * d });
  const lifted = (n) => 0.32 * sm((n - 26.9) / 1.1);
  trackN(13.95, 48.0, (k, n) => {
    const out = !g.room && k < 1; quay.visible = out; stack.visible = esmer.rig.root.visible = porter.rig.root.visible = out && n < 29.5;
    cr1.position.y = LIFT0 + lifted(n);
    glow.emissiveIntensity = 1.3 + Math.sin(n * 2.2) * 0.25;
  });
  const sideOf = (sd) => () => {
    const c = cr1.position.clone().add(V(0, 0.62 * 0.4, 0)), nrm = crN.clone().multiplyScalar(sd);
    return { palm: c.addScaledVector(nrm, 0.31 + 0.012).addScaledVector(V(-nrm.z, 0, nrm.x), 0.0), fingers: V(0, -1, 0).addScaledVector(nrm, -0.25), normal: nrm.clone().negate() };
  };
  const pair = [[esmer, -1], [porter, 1]];
  // (bent to it, both hands on its ends, and up together: the knees and the back straighten as it comes off the stack)
  for (const [a, sd] of pair) {
    const side = sideOf(sd);
    const two = (hand) => () => { const T = side(); const along = V(-crN.z, 0, crN.x).multiplyScalar(hand * 0.17); T.palm.add(along); return T; };
    grip(a, 'L', oldN(25.4), oldN(29.6), two(sd), { ein: 0.4, eout: 0.4 });
    grip(a, 'R', oldN(25.4), oldN(29.6), two(-sd), { ein: 0.4, eout: 0.4 });
    bend(a, oldN(25.2), oldN(29.8), (tt) => { const kk = 1 - sm((tt - oldN(26.9)) / 1.1); return { torso: [0.28 + 0.12 * kk], kneeL: [0.16 * kk], kneeR: [0.16 * kk], hipL: [-0.1 * kk], hipR: [-0.1 * kk], hips: -0.05 * kk, shL: [-0.5], shR: [-0.5] }; });
  }
  const OS = (o0, o1, from, to = null, ex) => S(ON(o0), newEnd(o1), from, to, ex);
  // (then the classic film's two shots of the exchange at the lift, the ship at her berth behind them now)
  OS(13.0, 19.6, P(PV(-79.7, 3.3, -1.75), PV(-85.1, 2.25, -3.05), 44), P(PV(-79.9, 3.2, -1.85), PV(-85.1, 2.4, -3.1), 44));
  OS(23.8, 28.62, P(PV(-80.9, 3.85, 0.3), PV(-83.8, 2.8, -3.9), 44), P(PV(-81.1, 3.8, 0.1), PV(-83.8, 2.75, -4.0), 44));
  // (the shot: from the quay's end over the banner to the pier, the ship coming in to her berth; NOSHIP-1612: the empty berth)
  // (CRITIC-2412 O3: the quay's flagpole stood across the banner's words. From south of the pole, the banner a step along its own line)
  SL(26.0, 29.5, () => { const k = sm((ct() - 26.0) / 3.5); if (CRITIC) return P(lerpV(V(-114.95, 3.85, 38.2), V(-115.2, 3.8, 38.6), k), lerpV(V(-124.5, 3.3, 46.6), V(-124.5, 3.2, 46.7), k), 52 - 2 * k); return P(lerpV(V(-114.0, 3.9, 40.6), V(-114.45, 3.85, 40.95), k), lerpV(V(-127.5, 3.2, 47.5), V(-127.5, 3.1, 47.6), k), 50 - 2 * k); }, null);

  // ----- 4. the drill: the derrick in FunFrock's old fortress, the station working; the camera goes up and over it and looks
  // down the bore as the hum goes down; a match cut to the vein under the island, glowing in time with it
  const BV = (x, y, z) => V(bore.x + x, boreY + y, bore.z + z);
  SL(40.92, 44.6, () => { const k = ease3((ct() - 40.92) / 3.68); return P(lerpV(BV(16.5, 8.2, 9.2), BV(6.8, 10.2, 3.8), k), lerpV(BV(0, 5.2, 0), BV(0, 0.4, 0), k), 46 - 6 * k); }, null);
  SL(44.6, 48.0, () => { const k = sm((ct() - 44.6) / 3.02); return P(lerpV(wv(8.0, 2.55, -0.4), wv(8.0, 2.45, -0.9), k), wv(8.0, 1.5, -6.3), 46 - 2 * k); }, null);
  atN(40.92, () => { cine.focus = V(bore.x, boreY, bore.z); W.station.setActive(true); sfx('hum'); });
  atN(42.6, () => { sfx('hum'); sfx('rumble'); });
  atN(44.6, () => {
    stopLoop('lap');
    g.enterRoom('well', null, true, true);
    g.hero.pos.set(twSpot.x, 0, twSpot.z);     // (the hero stays at home; the room change moved him)
    hideMites(); cave.dark = 0.55;
    W.station.setActive(stationWas);
    sfx('hum');
  });
  trackN(44.6, 47.7, (k, n) => { WR.vein.power = k >= 1 ? 0 : 0.35 + 0.9 * Math.max(0, Math.sin((n - 44.6) * Math.PI / 1.5)) ** 2; });
  atN(46.1, () => sfx('hum'));
  atN(47.25, () => fade(true));
  atN(48.0, () => { reveal(); cave.dark = 0; });   // (the old clock's 29.0 takes the house: enterRoom, the room's tone)

  // ----- 5. (the family: the classic film's shots on the old clock, laid on the new one)
  OS(29.0, 31.2, P(hv(4.35, 2.75, 4.35), hv(0.2, 0.6, -0.55), 44), P(hv(4.2, 2.68, 4.2), hv(0.15, 0.6, -0.58), 44));
  OS(31.2, 33.1, P(hv(0.4, 1.5, 2.35), hv(2.0, 1.1, 2.05), 42), P(hv(0.45, 1.48, 2.33), hv(2.0, 1.1, 2.05), 42));
  OS(33.1, 35.0, P(hv(3.4, 2.05, 3.0), hv(0.0, 0.8, -0.5), 42), P(hv(3.3, 2.03, 2.9), hv(0.0, 0.8, -0.5), 42));
  OS(35.0, 45.3, () => tapCam(ot()));
  OS(45.3, 48.0, P(hv(-0.9, 1.75, -1.0), hv(-2.4, 1.45, -2.5), 42), P(hv(-0.95, 1.74, -1.05), hv(-2.4, 1.46, -2.52), 41));
  OS(48.0, 50.8, P(hv(-2.45, 1.8, -0.95), hv(-0.5, 1.45, -0.3), 46), P(hv(-2.4, 1.79, -0.92), hv(-0.5, 1.45, -0.3), 45));
  OS(50.8, 53.4, () => overShoulder());
  OS(53.4, 54.8, P(hv(-3.0, 2.3, 3.0), hv(0.3, 1.0, -0.6), 54), P(hv(-2.9, 2.27, 2.9), hv(0.3, 1.0, -0.6), 54));
  OS(54.8, 58.0, P(hv(0.4, 1.5, 2.35), hv(2.0, 1.1, 2.05), 42), P(hv(0.47, 1.48, 2.32), hv(2.0, 1.1, 2.05), 42));
  OS(58.0, 60.1, P(hv(-3.5, 1.62, -3.2), hv(-2.2, 1.44, -2.7), 50), P(hv(-3.47, 1.62, -3.2), hv(-2.22, 1.43, -2.72), 49));
  // ("That's warm.": the stove's side at her hand's height, held to the end of her line; a slow push in on her face)
  OS(60.1, 63.3, P(hv(-1.3, 1.42, -3.0), hv(-2.33, 1.46, -2.83), 56), P(hv(-1.4, 1.43, -2.98), hv(-2.33, 1.47, -2.83), 53));   // (her face whole: at 1.3 the new Zoé's head was over the frame)
  OS(66.5, 72.2, P(hv(-1.9, 2.05, 2.6), hv(-0.7, 1.05, -1.4), 46), P(hv(-1.8, 2.05, 2.7), hv(-0.45, 1.02, -1.15), 47));
  OS(72.2, 75.2, () => goingOut());

  // ----- 6. outside: she comes out of the door and turns along the lane; the camera rises over the house to the island; the
  // ground shivers; the title. Then inside, the ball, the handoff (the old clock's 81.6 on)
  const RISE0 = 93.5, RISE1 = 100.6, SHIV = [94.9, 96.6];
  const R1 = V(-46.5, 24, 95), R2 = V(-57, 54, 126), RL = V(-44, 1.5, 46);
  S(ON(75.2), ON(81.6), () => {
    const st = street(), n = ct(), k = ease3((n - RISE0) / (RISE1 - 0.6 - RISE0));
    const a = st.pos, v = 1 - k, pos = a.clone().multiplyScalar(v * v).addScaledVector(R1, 2 * v * k).addScaledVector(R2, k * k);
    const lk = st.look.clone().lerp(RL, sm((n - RISE0 - 0.4) / (RISE1 - 1.2 - RISE0)));
    const sv = Math.max(0, Math.min(1, (n - SHIV[0]) / 0.3, (SHIV[1] - n) / 0.9));   // (the shiver: a fine tremble, not a shake)
    if (sv > 0) pos.add(V(Math.sin(n * 47) * 0.05, Math.sin(n * 59 + 1) * 0.04, Math.sin(n * 43 + 2) * 0.05).multiplyScalar(sv));
    return P(pos, lk, 46 + 8 * k);
  }, null);
  atN(SHIV[0], () => { sfx('rumble'); sfx('rattle'); for (const [x, z] of [[-46.2, 75.8], [-31.0, 74.0], [-40.5, 70.0]]) g.particles.burst(x, qy(x, z) + 2.6, z, '#d8c8a8', 6, 0.5); });
  atN(SHIV[0] + 0.5, () => sfx('hum'));
  const TITLE_IN = 96.2, TITLE_OUT = 99.7;   // (on the cue's hit, bar 44)
  trackN(TITLE_IN, TITLE_OUT + 0.6, (k, n) => {
    const el = document.querySelector('#cine-title'); if (!el) return;
    el.style.transition = 'none'; el.classList.add('op188');
    if (k >= 1) { el.classList.remove('show'); el.style.opacity = '0'; return; }
    el.style.opacity = String(n < TITLE_OUT ? sm((n - TITLE_IN) / 0.45) : 1 - sm((n - TITLE_OUT) / 0.6));
  });
  atN(100.25, () => fade(true));
  OS(F0 ? 81.65 : 81.6, 83.6, P(hv(3.3, 2.3, 0.3), V(twEnd.x - 1.6, 1.1, twEnd.z + 0.1), 46), P(hv(3.5, 2.6, 0.6), V(twEnd.x - 2.0, 1.05, twEnd.z + 0.1), 46));
  S(ON(83.6), OPENING_LENGTH, null, 'game');

  return {
    shots: sh, extras: { esmer, porter },
    // (everything made for the film is in the scene, visible, for prepare's compile; then hidden as the film starts)
    prepare() {
      W.updaters.push(dawnSky);
      suns.group.visible = true; quay.visible = true; fg.visible = true; shipAt(14.0); for (const m of mites) m.rig.root.visible = true; WR.updaters.push(caveFx);
      for (const [a, sd] of pair) { const q = atCrate(sd); put(a, q.x, q.z, Math.atan2(C0.x - q.x, C0.z - q.z), 'idle'); }
    },
    start() { suns.group.visible = false; fg.visible = false; cave.dark = 1; placeMites(0, 0); hideMites(); },
    finish() {
      const i = WR.updaters.indexOf(caveFx); if (i >= 0) WR.updaters.splice(i, 1);
      const j = W.updaters.indexOf(dawnSky); if (j >= 0) W.updaters.splice(j, 1);
      nodes.forEach((N, j) => { N.lit = false; N.quiet = false; N.t0 = null; N.halo.material.color.copy(haloWas[j]); N.light.color.copy(lightWas[j]); });
      fg.position.copy(fBase); fg.rotation.y = fYaw; F.setVisible(false);
      for (const o of temps8) o.parent?.remove(o);
      disposeProps(quay); disposeProps(suns.group);   // (the film's own; the mites' shapes and looks are the game's: kept)
      tint(1, 1, 1);
      document.querySelector('#cine-title')?.classList.remove('op188');
    },
  };
  })();
  if (X188) shots.push(...X188.shots);

  // ---------------------------------------------------------------- lines (each speaker babbles in their own voice)
  const C = { zoe: '#ffb0d0', hero: '#8fc2ff', arthur: '#ffe070', worker: '#9fe0d8', resident: '#e8d8a0' };
  const subs = [];
  // say(at, speaker, text key, seconds, the actor who talks; beat: the line's one gesture, or none)
  // (OPEN-FILM: the rig's `talk` swung the arms on a 1.3 s sine for as long as a line lasted, and nodded the head at 1.1 Hz:
  // hands talking on a loop, the same for every line. A line now has at most one gesture of its own — beat(actor, at,
  // seconds, joint offsets): a small wind-up the other way, the move, a hold while the words that carry it are said, and a
  // settle — and the head moves with the voice itself (speech, in the rig track below); the body stays in its idle.)
  const say = (tt, id, key, d, a = null, beat = null) => {
    subs.push({ t: newOf(tt), d, who: t('n_' + id), color: C[id], text: t(key), voice: 'n_' + id });
    if (a && beat) gest(a, tt + (beat.at ?? 0.15), beat.d ?? Math.min(d - 0.5, voiceSeconds(t(key), d, 'n_' + id)), beat.o);
  };
  // P127 (the user 24.11: "maybe add a narrator who tells what happened? in Arthur's voice?"): the notebook's four lines of
  // history are Arthur reading his dad's notebook: his name and his own voice, on the scene's clock (the notebook's). The
  // pages' times are as they were; the first line starts 0.15 s sooner and runs 0.15 s longer for "Dad's notebook."
  // (19 characters a second, as his line at the boat), the second 0.1 s later so the two read as two (the same speaker,
  // the same place on the screen). The film's length is unchanged.
  const nb = (tt, key, d) => subs.push({ t: tt, d, who: t('n_arthur'), color: C.arthur, text: t(key), voice: 'n_arthur' });
  if (NBCUT) {
    nb(0.35, 'op_nb_1', 3.5); nb(4.0, 'op_nb_2', 3.8); nb(7.95, 'op_nb_3', 2.6); nb(10.75, 'op_nb_4', 2.65);
  }
  // OPENING-FRAME: three of the notebook's four dubbed lines over its two spreads (the Dino-Fly's is left out: the frame is
  // short), each starting as the last one's voice ends; his last line as he shuts it, at the close (CK.CLOSE_AT + 0.55:
  // written out, as tools/voices/dub.mjs reads the films' lines from the source). (The three reused lines go through nbF,
  // which dub.mjs does not read: their files are the notebook cut's, and read twice the scan gave them its own times' room)
  if (FR) {
    const nbF = nb;
    // (NBTIME-1612, the user: "Arthur's reading in the opening is cut at the end of the sentence": the v4 dub's lines are
    //  longer than the room they were timed for (op_nb_1's words to 5.3 s, op_nb_2's to 4.4 s), and a line's start cuts
    //  the one before it. Each now starts as the last one's words end, at 1.1x so the three end before the cold open
    //  (12.0 s), and its subtitle stays up while it's said. ?nbtime=old: the old times)
    if (NBPACE) {   // (NBPACE-1612: at 1.0x, op_nb_1/2 rendered again at the voice's own speed; words end 5.40, 9.80, 13.35; all off by 13.5, F0)
      nbF(0.25, 'op_nb_1', 5.3); nbF(5.5, 'op_nb_2', 4.45); nbF(10.6, 'op_nb_4', 2.85);
    } else if (NBTIME) {
      const nbR = (tt, key, d) => { nbF(tt, key, d); subs[subs.length - 1].rate = 1.1; };
      nbR(0.25, 'op_nb_1', 4.9); nbR(5.25, 'op_nb_2', 4.0); nbR(9.4, 'op_nb_4', 2.45);   // (words end 5.09, 9.24, 11.94; all off by 12.0: the cold open is wordless)
    } else { nbF(0.4, 'op_nb_1', 4.25); nbF(4.7, 'op_nb_2', 3.85); nbF(8.75, 'op_nb_4', 2.75); }
    nb(NBPACE ? 115.05 : 113.55, 'op_nb_end', 2.15);   // (its voice must end by the cut to the ball, 116.05 s (NBPACE-1612: 117.55): about 2.4 s at most)
    if (Math.abs((NBPACE ? 115.05 : 113.55) - (CK.CLOSE_AT + 0.55)) > 1e-6) console.warn('opening: the close line is off its close', CK.CLOSE_AT);
  }
  say(14.6, 'resident', 'op_res_1', 2.3, resident, { at: 0.35, d: 1.2, o: { shR: [-0.55, 0, -0.3], elR: [-2.0], head: [0.03, 0, 0.07] } });   // (NO-AIR: a thumb back over his shoulder at the harbour row; it was both forearms held up in front of him, as if he carried something)
  say(C188 ? 16.75 : 16.95, 'worker', 'op_wk_1', OPV1612 ? 4.4 : 2.6, worker);   // (OPV-1612: re-recorded on v4, 4.3 s: the subtitle stays while it is said)   // (OPENING-188: 0.2 s sooner, so "Vesk promised." ends before the next question)   // (his hand stays on the lift's control; ends with the cut to the drill at 19.6)
  say(C188 ? 24.15 : 24.0, 'resident', 'op_res_2', 1.7, resident, { at: 0.1, d: 1.1, o: { shL: [-0.62, 0, 0.22], elL: [-0.45], head: [-0.08, 0, 0.06] } });   // (an open hand up, toward the hum)
  say(25.8, 'worker', 'op_wk_2', NBTIME ? 3.2 : 2.4, worker);   // (NBTIME-1612: the subtitle stays while it's said)
  say(31.3, 'arthur', 'op_ar_1', NBTIME ? 2.05 : 1.8, ar);
  say(NBTIME ? 33.45 : 33.2, 'hero', 'op_tw_0', 1.9, tw,   // (NBTIME-1612: after "The mast fits!" ends, not over it)
    { at: 0.55, d: 0.95, o: { shR: [-0.62, 0, -0.08], elR: [0.12] } });   // ("Now the sail.": the screwdriver at the boat)
  say(45.4, 'zoe', 'op_zoe_1', 2.5, zo, { at: 0.75, d: 0.95, o: { shL: [0.32, 0, 0.22], elL: [-0.75], head: [0, 0, -0.06] } });   // ("The tap's stopped": a hand back at it, and a glance)
  at(46.1, () => look(zo, tapAt()));
  at(46.8, () => look(zo, head(tw)));
  say(48.3, 'hero', 'op_tw_1', 2.4, tw, { at: 0.2, d: 1.6, o: { shR: [-0.5, 0, -0.1], elR: [-0.55] } });   // (the screwdriver's hand, toward the tap)
  say(51.0, 'zoe', 'op_zoe_2', 1.8, zo, { at: 0.15, d: 0.85, o: { shL: [-0.4, 0, 0.16], elL: [-0.75], head: [0.04, 0, 0.08] } });   // (one open hand, dry)
  say(54.8, 'arthur', 'op_ar_2', 3.8, ar);   // (70 characters: 18 a second, readable; it runs on over the cut to the tap)
  say(60.4, 'zoe', 'op_zoe_3', NBTIME ? 2.55 : 2.0, zo);   // (as her hand feels it; it was 60.6 for 1.8 s and its voice ran on 0.2 s after the text)
  say(67.9, 'hero', 'op_tw_2', 1.7, tw);   // (decided: a nod, no hands)
  at(68.0, () => tw.rig.doGesture('nod'));
  say(69.6, 'zoe', 'op_zoe_4', 1.7, zo);
  say(72.3, 'zoe', 'op_zoe_5', 2.55, zo);
  // FACE-ACT (the user's facial-acting brief: "Zoé during the water problem: while Twinsen speaks, she watches the tap. When she
  // realizes the problem is elsewhere, her eyes move to the door before her head turns. She has reached her own conclusion"):
  // - "The tap's stopped again": tired of it (skeptical, half); he answers "I fixed that yesterday" (a little sheepish) and she
  //   watches the tap, not him, while he says it; "It worked yesterday" back to him, dry (her skeptical);
  // - "That's warm. It's never warm.": surprised as her palm feels it, then it settles into concern and stays;
  // - "I'll check the square's well" (him: decided): her eyes go to the hall and the front door first (68.85), her head after
  //   them (69.3); "I'll ask next door" decided, her own idea (determined). Faces hold across her lines; no bounce to neutral.
  if (ACT) {
    const hall = () => { const h = hx(1.2, 6.5); return V(h.x, zo.pos.y + 1.45, h.z); };
    at(45.5, () => zo.rig.setFace('skeptical', 0.5, 4));
    at(48.35, () => { tw.rig.setFace('uncertain', 0.6, 3); look(zo, tapAt()); zo.rig.gazeAt = tapAt(); zo.rig.gazeT = 2.4; });
    at(50.85, () => { look(zo, head(tw)); zo.rig.gazeAt = null; zo.rig.setFace('skeptical', 1, 3.5); });
    at(60.45, () => { zo.rig.setFace('surprised', 0.9, Infinity); zo.rig.blinkT = 0.1; });
    at(61.7, () => zo.rig.setFace('concerned', 0.9, Infinity));
    at(67.95, () => tw.rig.setFace('determined', 0.7, 3));
    at(68.85, () => { zo.rig.gazeAt = hall(); zo.rig.gazeT = 2.5; });
    at(69.3, () => look(zo, hall()));
    at(69.65, () => zo.rig.setFace('determined', 0.8, 3.5));
  }

  // where and when: two captions over the island
  // (P83 / S-7: then who, for a newcomer: Sendell, FunFrock and his clones. The first caption was up 7.0 s for 70
  //  characters; 5.0 leaves the second about 17 characters a second, ending 0.8 s before the resident's first line)
  // (LBA3-RUN: the history over the notebook's pages, a line at a time (about 15 characters a second, a short gap between
  //  them so each one reads as new); then where and when over his face, twelve years on)
  // (P127: the four lines are Arthur's narration now, subtitles with his name (above); "FunFrock is dead…", the user's
  //  pick 23.11 under the second line, stays a caption in the notebook's look, just over his line while he reads it)
  const caps = C188 ? [{ t: 15.7 + (CK.F0 || 0), d: CRITIC ? 6.4 : 5.4, text: t('op_cap_place'), sub: t('op_cap_time'), cls: CRITIC ? 'place' : '' }] : NBCUT ? [
    { t: 4.0, d: 3.8, text: t('op_cap_lore_sub'), cls: 'recap recap-over' },
    { t: 13.65, d: 3.2, text: t('op_cap_place'), sub: t('op_cap_time') },
  ] : [{ t: 1.6, d: 5.0, text: t('op_cap_place'), sub: t('op_cap_time') }, { t: 7.0, d: 6.8, text: t('op_cap_lore'), sub: t('op_cap_lore_sub') }];

  // ---------------------------------------------------------------- prepare / finish
  let stationWas = false;
  const cine = new Cinematic(g, {
    length: OPENING_LENGTH,
    events: ev, tracks, shots, subs, caps,
    music: { name: CK.MUSIC, at: MUSIC_AT },
    async prepare(c) {
      g.audio.setMood(null);                   // the title music fades out under the black
      stationWas = !!W.station.active;
      for (const a of [zoe, arthur]) a.controlled = true;
      if (NBCUT) {
        // (the notebook cut: the notebook first, at home; the harbour from the aerial on, old 8 s. The hero at the table
        //  with his notebook; the screwdriver lies there until the cut to the island)
        g.enterRoom('house', twSpot, true, true);
        c.focus = null;
        NBX.start();
        loop('room');
      } else {
        // (OPENING-188: the cold open first, under the island: the well's deep chamber)
        // (OPENING-FRAME: the notebook first, at home: the book shut on the table, the room's tone; the hero at the lamp, as in
        //  the rebuilt film, out of its shots)
        if (FR) { g.enterRoom('house', twSpot, true, true); c.focus = null; NBX.start(); loop('room'); }
        else if (C188) { g.enterRoom('well', null, true, true); c.focus = null; } else { g.exitRoom({ ...HP(-80, -4), a: 0 }, true, true); c.focus = harbourFocus; }
        // the hero is at home (out of sight while the camera is at the harbour)
        put(tw, twSpot.x, twSpot.z, 0, 'tinker');
        hold(TB.screwdriver, tw, [0, -0.05, 0.02], [-0.3, 0, Math.PI / 2]);
        // (OPENING-FRAME: by the cupboard while the notebook is read, out of its shots: at the lamp, beside the book, his shoulder
        //  and the screwdriver filled a third of the frame; at the lamp again under the black, F0: X188's first event)
        if (FR) put(tw, twEnd.x, twEnd.z, twEndA, 'idle');
        tipLocal.set(-0.23, 0.016, 0).applyEuler(sdv.rotation).add(sdv.position); axisLocal.set(-1, 0, 0).applyEuler(sdv.rotation).normalize();
      }
      setScrew(0);
      put(zo, zoTray.x, zoTray.z, Math.PI, 'potting');
      put(ar, R.npcSpots.arthur.x, R.npcSpots.arthur.z, R.npcSpots.arthur.a, 'kneelWork');
      { const hand = ar.rig.j.armR.hand; ar.rig.root.updateMatrixWorld(true);   // (in his fist, upright: mastInHand)
        const hs = hand.getWorldScale(V(0, 0, 0)).x || 1;
        hand.add(BT.mast); BT.mast.position.copy(mastInHand.p).divideScalar(hs); BT.mast.quaternion.copy(mastInHand.r); BT.mast.scale.setScalar(1 / hs); }
      zoe.setPresent(true);
      R.group.add(flats); temps.push(flats); setFade(1);
      WR.group.add(caveFlat); temps.push(caveFlat);
      put(worker, wkSpot.x, wkSpot.z, angleTo({ pos: wkSpot }, column), 'idle');
      put(resident, resSpot.x, resSpot.z, Math.atan2(wkSpot.x - resSpot.x, wkSpot.z - resSpot.z), 'idle');
      L.pose(0); L.shake(0); W.boatSurge = 0; WR.vein.power = 0;
      handle.rotation.y = 0; water(0);
      X188?.prepare();   // (OPENING-188: its suns, the ship, the quay's props, the mites: in the scene and visible for the compile)
      // compile every material the scene will show while the screen is still black
      const r = g.renderer.renderer;
      R.group.visible = true; WR.group.visible = true; W.root.visible = true;
      try { await (r.compileAsync ? r.compileAsync(g.scene, g.camera) : r.compile(g.scene, g.camera)); } catch { /* the first frames compile instead */ }
      if (C188) { (FR ? WR : R).group.visible = false; W.root.visible = false; X188.start(); }   // (in the well, as the game's room leaves it; OPENING-FRAME: in the house)
      else {
        WR.group.visible = false;
        if (NBCUT) W.root.visible = false; else R.group.visible = false;   // (as the game's room leaves them: in the house, or outside)
      }
      // the cue decoded before the picture starts, so it can enter on time
      if (g.audio.ctx) await Promise.race([Promise.resolve(g.audio.music.ready).then(() => g.audio.music.load(CK.MUSIC)), new Promise((res) => setTimeout(res, 5000))]);
    },
    finish(skipped) {
      // (the scene's pose layers off every joint: the gameplay rig never turns a hand bone, so a grip's hand turn would stay)
      for (const a of cast) { restore(a); applyBend(a, -1); a._bend = null; a._feet = null; a.rig.turn = 0; a._spF = a._spS = 0; }
      for (const h of loops) h.stop(skipped ? 0.2 : 0.8);
      for (const o of temps) o.parent?.remove(o);
      for (const g2 of [flats, caveFlat]) g2.traverse((o) => o.geometry?.dispose()); for (const m of setMats) m.dispose();
      NBX?.dispose();   // (the notebook)
      X188?.finish();   // (OPENING-188: its props, the ship back out of sight, the cave's crystals and lights as they were, the frame's tint)
      for (const a of cast) { a.rig.lookAt = null; a._speed = 0; a.rig.noFidget = false; if (a._plantLite != null) a.rig.plantLite = a._plantLite; if (a._contact) a.rig.contact = a._contact; }
      if (skipped) { g.audio.endCue(); }
      document.querySelector('#fade').classList.remove('quick', 'instant');   // (OPENING-188: its cut to black is instant)
      { const ti = document.querySelector('#cine-title'); ti.classList.remove('show'); ti.style.transition = ti.style.opacity = ''; }   // (skipped mid-title)
      // the house as the player finds it
      if (g.room !== R) g.enterRoom('house', twEnd, true, true);
      cine.focus = null;
      rest(TB.screwdriver, R.group, sdRest);
      rest(BT.mast, R.group, mastFitted); setScrew(SCREW_END); TB.lamp.body.visible = TB.lamp.screw.visible = true;
      handle.rotation.y = 0; water(0); steam.forEach((s) => (s.visible = false));
      L.pose(1); L.shake(0); W.boatSurge = 0; WR.vein.power = 0;
      W.station.setActive(stationWas);
      reveal();
      for (const a of [zoe, arthur]) a.controlled = false;
      if (xil) { xil.listenTo = null; xil.rig.lookAt = null; }
      put(tw, twEnd.x, twEnd.z, twEndA, 'idle');
      story.cur.afterOpening();   // flags, the family's places, control, objective (with the ball step), save
    },
  });
  cine.extras = { worker, resident, ...(X188?.extras || {}) };   // (the scene-only cast, for the tests' per-frame checks)
  cine.speakers = { n_worker: worker, n_resident: resident };   // (OPEN-FILM: their mouths move with their voices: voice.js driveMouth)
  cine.notebook = NBX?.test ?? null;   // (LBA3-RUN: for the tests)
  cine.clock = { cut: CK.cut, nb: NB, d2: CK.D2, seg: CK.SEG || null, f0: CK.F0 || 0, close: CK.CLOSE || 0, closeAt: CK.CLOSE_AT ?? null, musicAt: MUSIC_AT };
  return cine;
}

// ---------------------------------------------------------------- the notebook's pages (LBA3-RUN)
// Twinsen's own sketchbook, drawn here on canvases (ink, pencil, a little wash on cream paper): no picture or sound from
// LBA1/LBA2, only what their stories say. A page is NB_PX × NB_PY; `S3` is the last spread, both pages in one picture (the
// island seen from the sea, as the film's aerial sees it when the drawing turns into the real view). No words on the
// pages: the captions carry the words, in every language.
export const NB_PX = 600, NB_PY = 840;
// the trail's dashes (page pixels): from the teleporter's stamp past the clones (first caption), on over the gutter to
// Twinsen (the second)
export const NB_TRAIL = {
  L: [[176, 300], [128, 372], [110, 446], [150, 520], [220, 566], [262, 612], [236, 690], [262, 770], [380, 806], [520, 800], [600, 786]],
  R: [[0, 786], [96, 770], [178, 734], [250, 690], [318, 660], [356, 652]],
};
export function drawNotebook() {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const INK = '#2b2118', PEN = '#4a4650';
  const paper = (x, W, H, gutter) => {
    x.fillStyle = '#f0e4c6'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 260; i++) { x.fillStyle = rnd() < 0.5 ? 'rgba(120,90,40,0.045)' : 'rgba(255,255,255,0.06)'; x.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 2); }
    for (let i = 0; i < 5; i++) { const gx = rnd() * W, gy = rnd() * H, g = x.createRadialGradient(gx, gy, 4, gx, gy, 60 + rnd() * 120); g.addColorStop(0, 'rgba(170,130,70,0.05)'); g.addColorStop(1, 'rgba(170,130,70,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    const e = x.createLinearGradient(0, 0, 0, H); e.addColorStop(0, 'rgba(120,80,30,0.10)'); e.addColorStop(0.06, 'rgba(120,80,30,0)'); e.addColorStop(0.94, 'rgba(120,80,30,0)'); e.addColorStop(1, 'rgba(120,80,30,0.12)'); x.fillStyle = e; x.fillRect(0, 0, W, H);
    for (const gx of gutter) {   // (the fold: shade toward the spine)
      const g = x.createLinearGradient(gx, 0, gx + (gx === 0 ? 70 : -70), 0); g.addColorStop(0, 'rgba(80,55,25,0.30)'); g.addColorStop(1, 'rgba(80,55,25,0)'); x.fillStyle = g; x.fillRect(gx === 0 ? 0 : gx - 70, 0, 70, H);
    }
  };
  // a hand-drawn line through points: two light passes, a little off each other
  const line = (x, pts, { w = 2.2, col = INK, jit = 1.4, passes = 2, close = false, alpha = 0.9, sharp = false } = {}) => {
    x.save(); x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.globalAlpha = alpha;
    for (let p = 0; p < passes; p++) {
      const J = () => (rnd() - 0.5) * jit * 2, q = pts.map(([a, b]) => [a + J(), b + J()]);
      if (close) q.push(q[0]);
      x.lineWidth = w * 1.5 * (p ? 0.6 : 1);   // (read on a page a third of the screen wide)
      x.beginPath(); x.moveTo(q[0][0], q[0][1]);
      for (let i = 1; i < q.length - 1; i++) if (sharp) x.lineTo(q[i][0], q[i][1]); else x.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
      x.lineTo(q[q.length - 1][0], q[q.length - 1][1]); x.stroke();
    }
    x.restore();
  };
  const wash = (x, pts, col, alpha = 0.32) => {
    x.save(); x.globalAlpha = Math.min(1, alpha * 1.25); x.fillStyle = col; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0] + (rnd() - 0.5) * 2, pts[i][1] + (rnd() - 0.5) * 2);
    x.closePath(); x.fill(); x.restore();
  };
  const ell = (cx, cy, rx, ry, n = 22, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const blob = (x, cx, cy, rx, ry, col, alpha = 0.32) => wash(x, ell(cx, cy, rx, ry), col, alpha);
  const hatch = (x, x0, y0, x1, y1, gap, col = PEN, w = 1.1, alpha = 0.45, slope = 0.8) => {
    x.save(); x.beginPath(); x.rect(x0, y0, x1 - x0, y1 - y0); x.clip();
    for (let k = x0 - (y1 - y0); k < x1; k += gap) line(x, [[k, y1], [k + (y1 - y0) * slope, y0]], { w, col, jit: 1.2, passes: 1, alpha });
    x.restore();
  };
  // little people: a clone soldier (round tin helmet, greatcoat, rifle), Twinsen (tunic, a tail of hair), a child
  const clone = (x, cx, by, s) => {
    blob(x, cx, by - 46 * s, 13 * s, 9 * s, '#7a8a6a', 0.5);
    line(x, ell(cx, by - 44 * s, 14 * s, 11 * s, 10, Math.PI, Math.PI * 2), { w: 1.8 * s });
    line(x, [[cx - 15 * s, by - 44 * s], [cx + 15 * s, by - 44 * s]], { w: 1.6 * s });
    line(x, ell(cx, by - 38 * s, 7 * s, 7 * s, 12), { w: 1.3 * s });
    const coat = [[cx - 9 * s, by - 31 * s], [cx + 9 * s, by - 31 * s], [cx + 13 * s, by - 6 * s], [cx - 13 * s, by - 6 * s]];
    wash(x, coat, '#5f6a7a', 0.42); line(x, coat, { w: 1.6 * s, close: true });
    line(x, [[cx - 5 * s, by - 6 * s], [cx - 5 * s, by]], { w: 1.6 * s }); line(x, [[cx + 5 * s, by - 6 * s], [cx + 5 * s, by]], { w: 1.6 * s });
    line(x, [[cx + 10 * s, by - 8 * s], [cx + 17 * s, by - 50 * s]], { w: 1.8 * s });
  };
  const hero = (x, cx, by, s, { arm = 'up', face = -1, ball = true } = {}) => {
    const f = face;   // (-1: looks left)
    line(x, ell(cx, by - 92 * s, 11 * s, 13 * s, 14), { w: 2 * s }); blob(x, cx, by - 92 * s, 11 * s, 13 * s, '#f0c49b', 0.45);
    line(x, [[cx - 8 * f * s, by - 102 * s], [cx - 20 * f * s, by - 100 * s], [cx - 26 * f * s, by - 86 * s]], { w: 3 * s, col: '#3b2414' });   // (the tail of hair)
    const t = [[cx - 12 * s, by - 78 * s], [cx + 12 * s, by - 78 * s], [cx + 15 * s, by - 34 * s], [cx - 15 * s, by - 34 * s]];
    wash(x, t, '#3a6fc4', 0.45); line(x, t, { w: 2 * s, close: true });
    line(x, [[cx - 6 * s, by - 34 * s], [cx - 9 * s, by]], { w: 2.2 * s }); line(x, [[cx + 6 * s, by - 34 * s], [cx + 9 * s, by]], { w: 2.2 * s });
    if (arm === 'up') {
      line(x, [[cx + 10 * f * s, by - 74 * s], [cx + 24 * f * s, by - 96 * s], [cx + 30 * f * s, by - 118 * s]], { w: 2.2 * s });
      if (ball) {
        blob(x, cx + 32 * f * s, by - 126 * s, 8 * s, 8 * s, '#e8b830', 0.6); line(x, ell(cx + 32 * f * s, by - 126 * s, 8 * s, 8 * s, 12), { w: 1.6 * s });
        for (const r of [14, 20]) line(x, ell(cx + 32 * f * s, by - 126 * s, r * s, r * s, 8, -2.2, -1.0), { w: 1 * s, alpha: 0.6 });
      }
      line(x, [[cx - 10 * f * s, by - 74 * s], [cx - 18 * f * s, by - 52 * s]], { w: 2.2 * s });
    } else {   // (arms open: welcoming)
      line(x, [[cx - 11 * s, by - 72 * s], [cx - 34 * s, by - 60 * s]], { w: 2.2 * s }); line(x, [[cx + 11 * s, by - 72 * s], [cx + 34 * s, by - 60 * s]], { w: 2.2 * s });
    }
  };
  const child = (x, cx, by, s, col) => {
    line(x, ell(cx, by - 40 * s, 7 * s, 8 * s, 12), { w: 1.6 * s }); blob(x, cx, by - 40 * s, 7 * s, 8 * s, '#f0c49b', 0.4);
    const t = [[cx - 7 * s, by - 32 * s], [cx + 7 * s, by - 32 * s], [cx + 9 * s, by - 12 * s], [cx - 9 * s, by - 12 * s]];
    wash(x, t, col, 0.5); line(x, t, { w: 1.5 * s, close: true });
    line(x, [[cx - 4 * s, by - 12 * s], [cx - 6 * s, by]], { w: 1.6 * s }); line(x, [[cx + 4 * s, by - 12 * s], [cx + 6 * s, by]], { w: 1.6 * s });
    line(x, [[cx + 7 * s, by - 28 * s], [cx + 15 * s, by - 22 * s]], { w: 1.5 * s });
  };

  // L1 — FunFrock's Twinsun: the teleporter's stamp; the dashes (3D, on the page: NB_TRAIL) run from it to his clones
  const [L1, l1] = mk(NB_PX, NB_PY); paper(l1, NB_PX, NB_PY, [NB_PX]);
  {
    const x = l1, cx = 176, cy = 196;
    // (the stamp on its own canvas, worn like a rubber stamp's print, then laid on the page)
    const [st, sx] = mk(240, 240), c0 = 120;
    sx.globalAlpha = 0.85;
    line(sx, ell(c0, c0, 96, 96, 40), { w: 9, col: '#a8322a', jit: 0.8, passes: 1 }); line(sx, ell(c0, c0, 78, 78, 36), { w: 3, col: '#a8322a', jit: 0.6, passes: 1 });
    // the teleporter: a booth with a domed top and a door, a beam on each side
    const b = [[c0 - 26, c0 + 52], [c0 - 26, c0 - 22], [c0 + 26, c0 - 22], [c0 + 26, c0 + 52]];
    wash(sx, b, '#a8322a', 0.22); line(sx, b, { w: 4, col: '#a8322a', jit: 0.6, passes: 1, sharp: true });
    line(sx, ell(c0, c0 - 22, 26, 22, 14, Math.PI, Math.PI * 2), { w: 4, col: '#a8322a', jit: 0.5, passes: 1 });
    line(sx, [[c0, c0 - 8], [c0, c0 + 52]], { w: 2.4, col: '#a8322a', passes: 1 });
    for (const s of [-1, 1]) for (const r of [38, 50]) line(sx, ell(c0, c0 + 14, r, r * 0.9, 6, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6), { w: 2.2, col: '#a8322a', passes: 1, alpha: 0.8 });
    sx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 130; i++) { const a = rnd() * 7, r = rnd() * 100; sx.globalAlpha = 0.25 + rnd() * 0.4; sx.beginPath(); sx.arc(c0 + Math.cos(a) * r, c0 + Math.sin(a) * r, 1 + rnd() * 3.5, 0, 7); sx.fill(); }
    x.save(); x.translate(cx, cy); x.rotate(-0.12); x.drawImage(st, -c0, -c0); x.restore();
    // FunFrock's fortress, a blocky keep and a tower with his flag, low on the page; the clones in rows before it
    const f = [[300, 600], [300, 500], [330, 500], [330, 486], [356, 486], [356, 500], [404, 500], [404, 430], [428, 412], [452, 430], [452, 500], [500, 500], [500, 486], [526, 486], [526, 500], [560, 500], [560, 600]];
    wash(x, f, '#6a6a78', 0.3); line(x, f, { w: 2.4 });
    hatch(x, 304, 504, 556, 598, 9, PEN, 1, 0.35);
    line(x, [[428, 412], [428, 352]], { w: 2 }); wash(x, [[428, 352], [474, 362], [428, 376]], '#a8322a', 0.55); line(x, [[428, 352], [474, 362], [428, 376]], { w: 1.6 });
    for (const [wx, wy] of [[420, 448], [436, 448], [340, 540], [380, 540], [480, 540], [520, 540]]) line(x, [[wx, wy], [wx, wy + 14]], { w: 3 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) clone(x, 312 + i * 54 + (r % 2) * 20 - r * 4, 650 + r * 62, 0.85 + r * 0.17);
  }
  // R1 — Twinsun with its two suns; Twinsen stands up to them, the magic ball raised
  const [R1, r1] = mk(NB_PX, NB_PY); paper(r1, NB_PX, NB_PY, [0]);
  {
    const x = r1, px = 320, py = 230;
    blob(x, px, py, 112, 112, '#7ab4d8', 0.3); line(x, ell(px, py, 112, 112, 40), { w: 2.6 });
    const belt = []; for (let i = 0; i <= 16; i++) belt.push([px - 108 + i * 13.5, py + (i % 2 ? -14 : 8) + (rnd() - 0.5) * 6]);
    wash(x, [[px - 110, py + 12], ...belt, [px + 110, py + 12]], '#8a7a6a', 0.45); line(x, belt, { w: 2 });
    blob(x, px - 20, py - 60, 44, 22, '#6aa860', 0.35); blob(x, px + 30, py + 64, 50, 24, '#6aa860', 0.35);
    for (const sy of [py - 152, py + 152]) {
      blob(x, px, sy, 24, 24, '#f0c030', 0.65); line(x, ell(px, sy, 24, 24, 16), { w: 2 });
      for (let i = 0; i < 10; i++) { const a = i * 0.628; line(x, [[px + Math.cos(a) * 32, sy + Math.sin(a) * 32], [px + Math.cos(a) * 44, sy + Math.sin(a) * 44]], { w: 1.8, passes: 1 }); }
    }
    const rock = [[300, 720], [330, 662], [372, 646], [430, 650], [470, 676], [500, 720]];
    wash(x, rock, '#9a8a70', 0.35); line(x, rock, { w: 2.2 }); hatch(x, 320, 680, 490, 720, 10, PEN, 1, 0.3);
    hero(x, 392, 648, 1.25, { arm: 'up', face: -1 });
  }
  // L2 — the storm; lightning strikes the Dino-Fly
  const [L2, l2] = mk(NB_PX, NB_PY); paper(l2, NB_PX, NB_PY, [NB_PX]);
  {
    const x = l2;
    for (let i = 0; i < 14; i++) { const cx = 40 + rnd() * 520, cy = 70 + rnd() * 190, r = 50 + rnd() * 60; blob(x, cx, cy, r, r * 0.6, '#4a4a5a', 0.16); line(x, ell(cx, cy, r, r * 0.6, 18, Math.PI * 0.95, Math.PI * 2.05), { w: 2, alpha: 0.7 }); }
    hatch(x, 0, 120, NB_PX, 280, 7, PEN, 1.1, 0.4, 0.5);
    const bolt = [[330, 250], [292, 360], [330, 362], [268, 500], [306, 498], [246, 600], [358, 452], [318, 454], [372, 352], [338, 350], [370, 250]];
    wash(x, bolt, '#f2d040', 0.7); line(x, bolt, { w: 2.4, close: true });
    for (let i = 0; i < 70; i++) { const rx = rnd() * NB_PX, ry = 280 + rnd() * 470; line(x, [[rx, ry], [rx - 10, ry + 26]], { w: 1, alpha: 0.35, passes: 1, col: PEN }); }
    // the Dino-Fly, wings out, knocked sideways (hurt, not lost: the eye open)
    x.save(); x.translate(300, 660); x.rotate(0.32);
    const wingL = [[-20, -10], [-150, -110], [-170, -40], [-110, -6], [-40, 8]], wingR = [[20, -10], [130, -120], [168, -60], [110, -8], [40, 8]];
    for (const w of [wingL, wingR]) { wash(x, w, '#d8c060', 0.5); line(x, w, { w: 2.2, close: true }); }
    blob(x, 0, 0, 74, 28, '#4f9a50', 0.55); line(x, ell(0, 0, 74, 28, 24), { w: 2.4 });
    blob(x, 0, 12, 50, 10, '#e8d070', 0.5);
    blob(x, 88, -18, 28, 20, '#4f9a50', 0.55); line(x, ell(88, -18, 28, 20, 16), { w: 2.2 });
    line(x, ell(98, -24, 6, 6, 10), { w: 1.6 }); blob(x, 99, -24, 2.5, 2.5, INK, 0.9);
    line(x, [[-70, 6], [-120, 30], [-150, 14]], { w: 4 });
    for (const [a, b] of [[-30, -60], [40, -58], [-60, 40]]) line(x, [[a, b], [a + 10, b - 14], [a + 4, b - 16], [a + 14, b - 30]], { w: 1.6, col: '#c89020', passes: 1 });
    x.restore();
    for (let i = 0; i < 8; i++) line(x, [[i * 80, 800], [i * 80 + 30, 790], [i * 80 + 60, 800]], { w: 1.6, alpha: 0.6 });
  }
  // R2 — Zeelich; an Esmer shuttle; the children come home to Twinsen's open arms
  const [R2, r2] = mk(NB_PX, NB_PY); paper(r2, NB_PX, NB_PY, [0]);
  {
    const x = r2;
    blob(x, 330, -260, 560, 520, '#b48ac8', 0.22); line(x, ell(330, -260, 560, 520, 50, 0.15, Math.PI - 0.15), { w: 2.6 });
    for (let i = 0; i < 5; i++) line(x, ell(330, -260, 560 - 40 - i * 46, 520 - 40 - i * 46, 40, 0.5, Math.PI - 0.5), { w: 1.2, alpha: 0.45, passes: 1 });
    // the shuttle: red base ring, a gold hull, a blue canopy; three legs
    const sx = 400, sy = 360;
    blob(x, sx, sy - 34, 40, 30, '#6ab0e8', 0.5); line(x, ell(sx, sy - 34, 40, 30, 18, Math.PI, Math.PI * 2), { w: 2.2 });
    blob(x, sx, sy, 92, 30, '#d8a838', 0.55); line(x, ell(sx, sy, 92, 30, 28), { w: 2.4 });
    blob(x, sx, sy + 22, 70, 13, '#c8402e', 0.6); line(x, ell(sx, sy + 22, 70, 13, 20, 0, Math.PI), { w: 2 });
    for (const lx of [-50, 0, 50]) line(x, [[sx + lx, sy + 30], [sx + lx * 1.3, sy + 70]], { w: 2 });
    for (let i = 0; i < 3; i++) line(x, [[sx - 120 - i * 30, sy - 20 + i * 14], [sx - 170 - i * 30, sy - 10 + i * 14]], { w: 1.2, alpha: 0.5, passes: 1 });
    line(x, [[0, 724], [140, 716], [300, 728], [600, 718]], { w: 2 }); hatch(x, 0, 728, NB_PX, 790, 12, PEN, 1, 0.25);
    const cols = ['#e05a3a', '#e8b830', '#5fa858', '#4a7ad8', '#d06aa8'];
    for (let i = 0; i < 5; i++) child(x, 70 + i * 62, 720 + (i % 2) * 4, 1.05 + (i % 3) * 0.12, cols[i]);
    hero(x, 470, 722, 1.15, { arm: 'open' });
  }
  // S3 — the island now, in pencil: the sea, the town, the plateau with the old fort, as the aerial first sees it
  const [S3, s3] = mk(NB_PX * 2, NB_PY); paper(s3, NB_PX * 2, NB_PY, []);
  {
    const x = s3, X0 = 40, Y0 = 105, RW = 1120, RH = 630, P = (u, v) => [X0 + u * RW, Y0 + v * RH];
    const g = x.createLinearGradient(NB_PX - 70, 0, NB_PX + 70, 0); g.addColorStop(0, 'rgba(80,55,25,0)'); g.addColorStop(0.5, 'rgba(80,55,25,0.26)'); g.addColorStop(1, 'rgba(80,55,25,0)'); x.fillStyle = g; x.fillRect(NB_PX - 70, 0, 140, NB_PY);
    const W2 = (pts, c, a) => wash(x, pts.map(([u, v]) => P(u, v)), c, a), L2_ = (pts, o) => line(x, pts.map(([u, v]) => P(u, v)), { col: PEN, ...o });
    for (let i = 0; i < 5; i++) { const u = 0.08 + i * 0.2 + rnd() * 0.06, v = 0.08 + rnd() * 0.12; L2_(ell(u, v, 0.08, 0.035, 14, Math.PI, Math.PI * 2), { w: 1.6, alpha: 0.5 }); }
    W2([[0, 0.44], [1, 0.44], [1, 1], [0, 1]], '#7ab8d8', 0.22);
    // the plateau: its cliff, the old fort's towers on top
    const cliff = [[0.16, 0.5], [0.165, 0.37], [0.19, 0.345], [0.45, 0.335], [0.63, 0.34], [0.68, 0.37], [0.7, 0.5]];
    W2(cliff, '#9a9aa8', 0.35); L2_(cliff, { w: 2 });
    { const cr = []; for (let i = 0; i <= 22; i++) { const u = 0.47 + i * 0.0095; cr.push([u, 0.336 - (i % 2 ? 0.012 : 0)], [u + 0.0095, 0.336 - (i % 2 ? 0.012 : 0)]); } L2_(cr, { w: 1.4, sharp: true, passes: 1 }); }   // (the fort's battlements)
    for (let i = 0; i < 18; i++) { const u = 0.18 + i * 0.028; L2_([[u, 0.36 + (i % 3) * 0.01], [u - 0.01, 0.48]], { w: 1, alpha: 0.35, passes: 1 }); }
    for (const [u, v] of [[0.545, 0.215], [0.645, 0.225]]) { const t = [[u - 0.018, v + 0.09], [u - 0.018, v + 0.03], [u, v], [u + 0.018, v + 0.03], [u + 0.018, v + 0.09]]; W2(t, '#8a8a98', 0.35); L2_(t, { w: 1.8 }); }
    L2_([[0.5, 0.31], [0.5, 0.27], [0.6, 0.27], [0.6, 0.3]], { w: 1.6 });
    L2_([[0.395, 0.3], [0.41, 0.2], [0.425, 0.3]], { w: 1.4 }); L2_([[0.4, 0.26], [0.42, 0.26]], { w: 1.2 });   // (the drill's derrick)
    // the town: its ground, roofs and walls
    W2([[0.16, 0.5], [0.7, 0.5], [0.86, 0.48], [1, 0.47], [1, 0.58], [0.72, 0.62], [0.56, 0.66], [0.5, 0.72], [0.46, 0.73], [0.2, 0.75], [0.16, 0.62]], '#d8c8a0', 0.45);
    const house = (u0, v0, u1, v1, roof) => {
      W2([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], '#e8dcc0', 0.6); L2_([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], { w: 1.6, close: true, sharp: true });
      const r = [[u0 - 0.008, v0], [(u0 + u1) / 2, v0 - (v1 - v0) * 0.55], [u1 + 0.008, v0]]; W2(r, roof, 0.5); L2_(r, { w: 1.8, sharp: true });
      for (let k = 1; k < 3; k++) L2_([[u0 + (u1 - u0) * k / 3, v0 + (v1 - v0) * 0.35], [u0 + (u1 - u0) * k / 3, v0 + (v1 - v0) * 0.6]], { w: 2.2, passes: 1 });   // (windows)
    };
    house(0.2, 0.57, 0.28, 0.63, '#9a6a4a'); house(0.335, 0.54, 0.48, 0.61, '#5a5a66'); house(0.52, 0.58, 0.64, 0.66, '#c8503a');
    house(0.63, 0.51, 0.71, 0.56, '#c8503a'); house(0.77, 0.51, 0.84, 0.56, '#c8503a'); house(0.67, 0.46, 0.72, 0.5, '#9a6a4a');
    W2(ell(0.44, 0.62, 0.032, 0.04, 14, Math.PI, Math.PI * 2), '#5aa8a0', 0.5); L2_([[0.405, 0.62], [0.405, 0.71], [0.475, 0.71], [0.475, 0.62]], { w: 1.6, sharp: true }); L2_(ell(0.44, 0.62, 0.035, 0.04, 14, Math.PI, Math.PI * 2), { w: 1.6 });
    // the shore, the grass and its trees, the quay below
    const grass = [[0.5, 0.72], [0.56, 0.66], [0.72, 0.62], [1, 0.58], [1, 1], [0.6, 1], [0.55, 0.85]];
    W2(grass, '#6aa858', 0.32); L2_([[0.5, 0.72], [0.53, 0.8], [0.55, 0.88], [0.6, 1]], { w: 2 });
    for (const [u, v, r] of [[0.6, 0.72, 0.025], [0.77, 0.85, 0.03], [0.88, 0.66, 0.02], [0.95, 0.62, 0.02], [0.8, 0.6, 0.018]]) { W2(ell(u, v, r, r * 1.4, 12), '#3f8a3a', 0.45); L2_(ell(u, v, r, r * 1.4, 12), { w: 1.4 }); L2_([[u, v + r * 1.4], [u, v + r * 2.6]], { w: 1.4 }); }
    L2_([[0, 0.76], [0.2, 0.75], [0.36, 0.74], [0.46, 0.73]], { w: 2 }); L2_([[0, 0.83], [0.1, 0.86], [0.14, 0.95]], { w: 1.6 });
    for (let i = 0; i < 26; i++) { const u = rnd() * 0.5, v = 0.78 + rnd() * 0.2; L2_([[u, v], [u + 0.025, v]], { w: 1, alpha: 0.4, passes: 1 }); }
    for (let i = 0; i < 10; i++) { const u = rnd() * 0.16, v = 0.5 + rnd() * 0.1; L2_([[u, v], [u + 0.02, v]], { w: 1, alpha: 0.35, passes: 1 }); }
  }
  const half = (side) => { const [c, x] = mk(NB_PX, NB_PY); x.drawImage(S3, side === 'L' ? 0 : -NB_PX, 0); return c; };
  // the cover: worn brown leather, a pressed ring
  const [CV, cv] = mk(256, 256);
  {
    cv.fillStyle = '#5a3d28'; cv.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { cv.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,220,170,0.06)'; cv.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 3, 2 + rnd() * 3); }
    cv.strokeStyle = 'rgba(30,18,10,0.5)'; cv.lineWidth = 3; cv.beginPath(); cv.arc(128, 128, 54, 0, 7); cv.stroke();
  }
  return { L1, R1, L2, R2, L3: half('L'), R3: half('R'), S3, cover: CV, r1 };
}
