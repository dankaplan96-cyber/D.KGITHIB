// Chapter 2 — "Zeelich".
//
// Doran flies Twinsen to Zeelich in the project's ship (Twinsun and Zeelich are two planets: the crossing is by
// spaceship, PLANET-1); they set down on Zeelich Spaceport, the deck off the terminal island's south shore, and a
// project guard meets the ship there. On the Esmer street he finds
// Baldino's workshop. Baldino explains the shell around the planet and Vesk's drill: stopping the drill
// halfway would crack the shell, it has to be turned around from below. To get past the drill platform's
// shield they need his override key — still missing a cog from the top of the old mill (a climb) and the
// code cylinder in the project depot's locker (past two patrol drones) — and the shield's power cut by
// braking the three wind-mills with the magic ball. When Baldino assembles the key, the story cuts to Zoe
// at the Citadel lighthouse (playable): she tunes the old transmitter (sun, wave, star) and warns the
// whole island. Back on Zeelich the key opens the shield; Vesk refuses to listen.
//
// SHAFT-CITADEL (the user's decision, 2.11.2026: the planets are joined by spaceship only). The platform is the project's
// command post on Zeelich: its console steers and hears the bore at Citadel's station, where the only shaft through
// Twinsun's shell starts. Vesk takes the platform's lift down to his ship's berth under the deck and flies home; hours
// later the console shows the shaft at Citadel's station sealed from below, Arthur (on the project's channel) heard the
// ship land in the old fort, and Zoé saw it from the lighthouse. Baldino sends Twinsen to Desert Island — chapter 4.
import * as THREE from 'three';
import { ChapterBase } from './base.js';
import { TEMPLE613 } from './temple613.js';   // (CELEB-165: Baldino names the Dark Monk's prophecy once; ?temple613=old: not)
import '../text/temple613.js';
import { esmerShuttle } from '../shuttle.js';
import { crossByShip } from '../travelfilm.js';
import '../text/ch2.js';
import '../text/stuck190.js';
import { P207 } from '../puzzles207.js';   // (PUZZLES-207, ?puzzles207=1: Baldino's call breaks up; Zoé reads the old keeper's marks)
import '../text/puzzles207.js';
import '../text/dials613.js';   // (DIALS-613, CLOSEUP-613)
import { revealBeat, twoShot, solidAt } from './revealcam.js';
import { CRITIC } from '../critic2412.js';
import { LiftThread } from './zeelift.js';
import { SWEEP35 } from '../sweep35.js';   // (SWEEP-35: Zoé's segment resumes after a Continue; ?sweep35=old)
import { PLACES164 } from '../places164.js';   // (PLACES-164 §6: the mills' work line, story/millwork.js; §5: each dial set right steadies part of the signal)
import { f58, DRONE_EARLY, ZGUARD_PAUSE } from '../fight58.js';
import { outdoorWannie } from '../characters.js';   // (CHARS-175 P177: a Wannie in Zeelich's sun wears the dark hood)
import { PX612 } from '../px612.js';   // (PX-612 #4: Baldino on the radio unless he is really there)
import { FLOW613E, DIAL_WORDS } from '../hint613.js';
import { DIALS613, dialFaceCanvas, windowCanvas, logRowCanvas, drawLogPage } from '../dials613.js';   // (DIALS-613: the lamp room readable; ?dials613=old)
import { openCloseup, CLOSEUP_W1 } from '../closeup613.js';   // (CLOSEUP-613: the dials enlarged)
import { t } from '../i18n.js';   // (FLOW-613 wave 6: the lamp room's own Hint)
import { GOALLESS } from '../goalless2412.js';
const CAMSCENE = typeof location === 'undefined' || !/[?&]camscene613=old\b/.test(location.search);   // (CAMSCENE-613: Baldino walks up to talk after the descent)
const VESKWATCH = typeof location === 'undefined' || !/[?&]veskwatch613=old\b/.test(location.search);   // (VESKWATCH-613: Twinsen watches Vesk go down)
// CONSOLE-1212 (the owner's play 12.12, the end of chapter 3): the console scene was said by people who were not there —
// Doran by his ship at the spaceport 57 m off, Baldino 8.7 m from the console on the platform — and nothing but the
// objective's words sent Twinsen to the console. Now, once Baldino has said why they wait ("the platform's console still
// listens to the bore"), he walks to the console and waits beside it; Doran, who saw Vesk's ship go, comes up the
// boulevard from the spaceport to stand with him; the console's screen blinks until Twinsen uses it. The scene is said
// by the two of them in person beside him (Arthur and Zoé stay on the radio: they are on Twinsun). Whoever is still on
// the way when Twinsen uses it is put there (a cut to black and back where the camera sees it, under "Hours later"). A
// load after the launch has them by the console. ?console1212=old: as before
// CON-1812 (the owner, 18.12): Baldino and Doran wait beside the console, not before it, and Baldino says plainly why
// Twinsen goes there (c2_bal_toconsole). `?con1812=old`: as before
const CON1812 = typeof location === 'undefined' || !/[?&]con1812=old\b/.test(location.search);
const CONSOLE1212 = typeof location === 'undefined' || !/[?&]console1212=old\b/.test(location.search);
//
// MILLS (REVIEW-TASKS-19-11 task 5): the brakes have a cost. The plaza fountain and the pumps up to the east terraces run
// off the same mills (zeelich.js R.fountain: it runs while all three turn). The first brake stops it: a cut-away to the
// fountain going still with Oku beside it, who says what it costs and when the brakes may come off (once the shield is
// open). From the shield on, the ball knocks a braked mill's brake loose (flags c2_free_<mill>, saved; the key holds the
// shield open). Released, all three: the fountain runs again (a second cut-away) and Oku remembers — in chapter 9 he
// stamps the petition without his errand (council.js), and his lines in between change (zeelife.js). Left braked (or a
// save from before this, which has no c2_free_ flags): chapter 9 is as it was, "a week without water", and his errand
// frees only the mills still braked (no mill is released twice). Past the council every mill turns.

const DIAL = ['sun', 'wave', 'star'];
const MILL_IDS = ['north', 'east', 'south'];   // (zeelich.js MILLS: the flags c2_mill_<id>, c2_free_<id>, c9_free_<id>)
// Zeelich's street folk and where they stand
const ZFOLK = [['zbee1', 'bee1'], ['zbee2', 'bee2'], ['zmole1', 'mole1'], ['zmole2', 'mole2'], ['ztri1', 'tri1'], ['ztri2', 'tri2']];
const SOLUTION = [0, 1, 2];
// LOGBOOK-613 (the owner, 11.12): with DIALS-613 the keeper's order is in his open log on the desk (interiors.js
// R.keeperLog), not on the windows; reading it counts as all three marks (p207_marks 7). ?dials613=old: the windows.
const LOG613 = P207 && DIALS613;
// P93 DEPOT (the user's brief, 21.11): the red container in the depot has a loose door leaf (zeelich.js depot.door). Now
// and then a gust swings it open and it bangs shut; the depot's guard, if he is on his round near it, turns to it, waits
// and goes back to work — the clue, seen with the sound off. The ball against those doors swings it the same way, and the
// guard walks over and looks it over (guards.js investigate), well away from the way to the locker: an opening, in
// Discreet, for whoever thought of it. After a couple of checks he only glances, until a minute passes without a knock.
// Nothing is shown or said; nothing is saved; the drones and the dog are not part of it.
const DEPOT_GUST = { first: 6, every: [17, 23, 19], near: 36, w: 2.4 };   // s of game time; m from the depot's middle; the swing (rad/s)
const DEPOT_EAR = { glance: 14, look: 1.6, check: 4.0, cool: 6, bored: 2, forget: 60, glanceBored: 1.2 };   // m; s; checks

// TESTER-FIXES item 9 (the user's pick, 24.11; the desktop's real-key fights, WORLD_ART_REQUESTS 68.3: all five won, but with
// 1-3 deaths each, the Grobo guard most of the damage, 1-8 m): this depot's Grobo guard fights softer — less damage from a
// distance (the rifle only from 3-6.5 m, half a life a bolt, a slower bolt and a longer rest between shots), a shorter
// reach (the baton from 1.5 m, 1.3 m and a short step in the strike) and a clear wind-up (0.9 s, with a bark). The fight
// stays: armour 2, 5 lives, the baton's 2. guards.js GUARD_TUNE: every other guard as it was
const ZGUARD_TUNE = { close: 1.5, windup: 0.9, windCue: true, lunge: 1.2, strikeR: 1.3, shotMin: 3.0, shotRange: 6.5, tell: 1.0, boltV: 6.5, boltDmg: 0.5, shotCool: 2.8 };
// (#58 ?fight58=c: a longer pause after his baton strike, so a charged throw back fits; ?fight58=a: the drones of the
//  first two fights fire slower — fight58.js)
const zguardTune = () => (f58('c') ? { ...ZGUARD_TUNE, ...ZGUARD_PAUSE } : ZGUARD_TUNE);
const zdroneTune = () => (f58('a') ? DRONE_EARLY : null);

export class Chapter2 extends ChapterBase {
  get Z() { return this.game.rooms.zeelich; }
  get lift() { return (this._lift ||= new LiftThread(this)); }   // CAMPAIGN-3: the cistern lift and Irsa's bench (zeelift.js)
  // where the project's ship sets him down: Zeelich Spaceport's deck (travel.js), the dock in a build without it
  arrival() { const Z = this.Z; return Z.spaceport?.landing || Z.dock; }
  inZ() { return this.game.room?.id === 'zeelich'; }
  // (MILLS: counted from the flags, so the journal and the later chapters can ask without Zeelich built: LAZY-REGIONS)
  millsBraked() { return MILL_IDS.filter((id) => this.f['c2_mill_' + id]).length; }
  // MILLS: braked mills knocked loose again in this chapter, once the shield was open
  millsFreed() { return MILL_IDS.filter((id) => this.f['c2_mill_' + id] && this.f['c2_free_' + id]).length; }
  // all three let go in this chapter (read by council.js and zeelife.js: Oku remembers)
  millsBack(f = this.f) { return MILL_IDS.every((id) => f['c2_free_' + id]); }
  // a mill held by its chapter-3 brake now: not freed here, nor by Oku's errand (chapter 9), nor past the council
  heldNow(m) {
    const f = this.f, ci = this.story.chapters.findIndex((c) => c.key === 'council');
    return !!f['c2_mill_' + m.id] && !f['c2_free_' + m.id] && !f['c9_free_' + m.id] && !(ci >= 0 && this.story.index > ci);
  }

  // ---------------------------------------------------------------- cast
  npcDefs() {
    const S = this.Z?.npcSpots || {};
    const at = (k) => S[k] || { x: 0, z: 0, a: 0, pending: true }, pend = (k) => (S[k] ? {} : { pending: true });
    const LS = this.Z?.lift?.spots || {}, la = (k) => (LS[k] ? { x: LS[k].x, z: LS[k].z, angle: LS[k].a } : { x: 0, z: 0, angle: 0, pending: true });
    return [
      // CAMPAIGN-3: Mill Lane's people (zeelift.js): Kell at the cistern lift's brake, Brel the docker, Irsa at her pump works
      { id: 'zl_kell', name: 'n_zl_kell', char: 'oku_b', color: '#bfe8d8', ...la('kell') },
      { id: 'zl_brel', name: 'n_zl_brel', char: 'worker_b', color: '#e8c890', ...la('brelA') },
      { id: 'zl_irsa', name: 'n_zl_irsa', char: 'nara_b', color: '#f0c8a8', ...la('irsa') },
      { id: 'baldino', name: 'n_baldino', char: 'baldino', color: '#ffd890', x: at('baldinoOut').x, z: at('baldinoOut').z, angle: at('baldinoOut').a, ...pend('baldinoOut') },
      { id: 'nara', name: 'n_nara', char: 'nara', color: '#ffc0a0', x: at('esmer1').x, z: at('esmer1').z, angle: at('esmer1').a, ...pend('esmer1') },
      { id: 'oku', name: 'n_oku', char: 'oku', color: '#bfe8d8', x: at('esmer2').x, z: at('esmer2').z, angle: at('esmer2').a, ...pend('esmer2') },
      // street life: Mosquibees, moles and the triangle-headed townsfolk (they only chat: baseTalk's idle_<id> lines)
      ...ZFOLK.map(([id, spot]) => ({ id, name: 'n_' + id, char: outdoorWannie(id), color: '#e8e0c0', x: at(spot).x, z: at(spot).z, angle: at(spot).a, ...pend(spot) })),
    ];
  }

  enemyDefs() {
    const D = this.Z?.depot;
    if (!D) return [];
    const when = (f) => this.reached(f) && !f.c2_shield;
    const n = D.patrol.length, h = Math.floor(n / 2);
    // (COMBAT-2: the two drones take two hits, not three. With the magic ball still at level 1 here (1 a hit, 1 magic a
    //  throw) three each meant 6 of his 6–8 magic on them alone while they, the guard's rifle and the dog worked on him: the
    //  playthrough's bot lost 9–10 of its 11 health in 4 of 5 runs, the fights 43–87 s, a drone 30–84 s to beat)
    // (P93 DEPOT: each its own beat, zeelich.js depot.beats: the drones the east half, the dog at its post by the shed, the
    //  guard the middle from the gate to the locker. A build without beats keeps the one shared loop)
    const B = D.beats;
    if (B) {
      const dr = B.drones, k = Math.floor(dr.length / 2), G0 = B.guard, P0 = B.dogPost;
      return [
        { id: 'zdrone1', kind: 'drone', group: 'zdepot', hp: 2, tune: zdroneTune(), x: dr[0][0], z: dr[0][1], patrol: dr, wp: 1, when },
        { id: 'zdrone2', kind: 'drone', group: 'zdepot', hp: 2, tune: zdroneTune(), x: dr[k][0], z: dr[k][1], patrol: dr, wp: (k + 1) % dr.length, when },
        { id: 'zguard1', kind: 'guardG', group: 'zdepot', x: G0[0][0], z: G0[0][1], angle: Math.atan2(G0[1][0] - G0[0][0], G0[1][1] - G0[0][1]), patrol: G0, wp: 1, when, tune: zguardTune() },
        { id: 'zgdog1', kind: 'gdog', coat: 'brown', group: 'zdepot', x: P0.x, z: P0.z, angle: P0.a, patrol: [[P0.x, P0.z]], wp: 0, when },
      ];
    }
    return [
      { id: 'zdrone1', kind: 'drone', group: 'zdepot', hp: 2, tune: zdroneTune(), x: D.patrol[0][0], z: D.patrol[0][1], patrol: D.patrol, wp: 1, when },
      { id: 'zdrone2', kind: 'drone', group: 'zdepot', hp: 2, tune: zdroneTune(), x: D.patrol[h][0], z: D.patrol[h][1], patrol: D.patrol, wp: (h + 1) % n, when },
      { id: 'zguard1', kind: 'guardG', group: 'zdepot', x: D.patrol[n - 1][0], z: D.patrol[n - 1][1], patrol: [...D.patrol].reverse(), wp: 1, when, tune: zguardTune() },
      { id: 'zgdog1', kind: 'gdog', coat: 'brown', group: 'zdepot', x: D.patrol[h][0], z: D.patrol[h][1], patrol: [...D.patrol].reverse(), wp: (n - h) % n, when },
    ];
  }

  // where everyone is during chapter 2 (null: not here, undefined: another chapter decides)
  place(id) {
    const f = this.f, R = this.game.rooms;
    const folk = ZFOLK.find((z) => z[0] === id);
    const mill = id.startsWith('zl_');
    if (!this.reached()) return ['baldino', 'nara', 'oku'].includes(id) || folk || mill ? null : undefined;
    if (mill) return this.lift.place(id);
    if (!folk && !['baldino', 'nara', 'oku', 'doran', 'vesk', 'guard', 'zoe', 'worker'].includes(id)) return undefined;
    // (LAZY-REGIONS: Zoé and the worker are placed without Zeelich; the rest stand on it)
    if (id === 'zoe') return f.c2_zoeStart && !f.c2_broadcast ? null : undefined;
    if (id === 'worker') return null;
    const Z = this.Z;
    if (folk) return this.story.zlife?.spot(id) || this.Z.npcSpots[folk[1]];   // (Tavo at Snuff's counter once her oven is hot: zeelife.js)
    const S = Z.npcSpots;
    const plat = Z.platform;
    switch (id) {
      case 'baldino':
        // (from his workshop's door: with the shield down he comes out to the platform; he used to appear beside
        //  Twinsen at the gate: story/index.js walkOn)
        // (CAMSCENE-613: once Vesk is down he walks up from the gate to where Twinsen faced Vesk, so his lines after the
        //  launch are said in the shot, not from 10.7 m off it; ?camscene613=old: he stays by the gate)
        if (CONSOLE1212 && f.c2_veskDown && !f.c2_done && this.isCur() && !this._balHold && !this._balSeq) return this.conSpot('baldino');   // (CONSOLE-1212: beside the console, once his lines after the launch are said)
        if (CAMSCENE && f.c2_veskDown && !this._balHold) return { x: plat.pad.x - 6.4, z: plat.pad.z - 2.2, a: 2.56 };
        if (f.c2_shield) return { x: plat.gate.x - 1.6, z: plat.gate.z + 1.4, a: Math.PI / 2, from: Z.workshopDoor };
        return R.workshop?.npcSpots?.baldino ?? S.baldinoOut;
      case 'nara': return S.esmer1;
      case 'oku': return S.esmer2;
      case 'doran': {
        if (CONSOLE1212 && f.c2_veskDown && !f.c2_done && this.isCur() && !this._balSeq && !this._doranWait) return this.conSpot('doran');   // (CONSOLE-1212: up from the spaceport, beside the console)
        const L = this.arrival(), F = Z.spaceport?.flank?.doran; return F ? { x: L.x + F.dx, z: L.z + F.dz, a: Math.atan2(-F.dx, -F.dz) } : { x: L.x - 1.8, z: L.z + 0.8, a: Math.PI / 2 }; }   // (by the ship he flew; PORT-312: travel.js flank)
      case 'vesk': return f.c2_veskDown ? null : S.vesk;
      case 'guard':
        // (meets the ship: there from the landing on, while he has the plan to take. It was put there only once Doran's
        //  first lines were done, so he appeared out of nowhere beside Twinsen on the open deck)
        // (P83: beside him, facing him: 1.8 m before him is the spaceport terminal's gate now)
        if (!f.c2_planTaken && f.c1_plan) { const L = this.arrival(), F = Z.spaceport?.flank?.guard; return F ? { x: L.x + F.dx, z: L.z + F.dz, a: Math.atan2(-F.dx, -F.dz) } : { x: L.x + 1.6, z: L.z + 0.3, a: -Math.PI / 2 }; }
        // (CON-1812, the owner's photo 18.12: his spot after the shield went down was 0.8 m from the gate's north pylon's
        //  axis, inside its 0.72 m drum: he stood in the pillar. 1.2 m further out on the island side, clear of the pylon
        //  and the wall. ?con1812=old: as it was)
        return f.c2_shield ? { x: plat.gate.x + (CON1812 ? -0.7 : 0.5), z: plat.gate.z + (CON1812 ? 3.6 : 3.2), a: -Math.PI / 2 } : S.guard;
      case 'zoe': return f.c2_zoeStart && !f.c2_broadcast ? null : undefined;
      case 'worker': return null;
    }
    return undefined;
  }

  // ---------------------------------------------------------------- arrival
  begin() {
    const g = this.game, Z = this.Z;
    g.enterRoom('zeelich', this.arrival(), true);
    g.hero.hasBall = true;
    this.lift.begin(); this.lift.push();
    // (the sky-ferry at the dock is not how he came — no ferry crosses to Twinsun —, but from here on the old line's ferry
    //  lies laid up there, U-1 The Last Ferry: its own rule, story/ferry.js, says whether it is seen)
    Z.ferry?.setVisible?.(!!this.story.ferry?.open);
    this.story.refreshCast({ walk: true });
    // (CRITIC-2412 Z1: the words tell of a pink sky and islands on a sea of clouds, and the picture was the gate's wall: it
    //  is taken from the gate's side, over him to the ship and the clouds, and comes round with Doran's first word)
    const look = CRITIC ? revealBeat(g, { room: g.room?.id ?? null, in: 0.05 }) : null;
    if (look) {
      const h = g.hero, sx = Math.sin(h.angle), cz = Math.cos(h.angle), y = h.pos.y;
      let d = 4.2; while (d > 2 && solidAt(g, h.pos.x + sx * d + cz, y + 2, h.pos.z + cz * d - sx, 0.4)) d -= 0.3;
      look.show(({ t }) => ({ pos: new THREE.Vector3(h.pos.x + sx * d + cz, y + 2.1 + Math.min(t, 8) * 0.06, h.pos.z + cz * d - sx), look: new THREE.Vector3(h.pos.x - sx * 6 - cz * 0.6, y + 1.5, h.pos.z - cz * 6 + sx * 0.6), fov: 52 }), 0.05);
    }
    this.chain([['narrator', 'c2_arrive'], ['doran', 'c2_doran_1'], ['hero', this.lift.on ? 'zt_tw_arrive' : 'c2_tw_arrive']], () => {
      look?.release(1.2);
      this.f.c2_started = true;
      this.story.refreshCast({ walk: true });
      this.confiscate();
    }, (i) => { if (i === 1) look?.release(1.2); });
  }
  // the setback: the project's guard meets the ship and takes the evacuation plan (it ends up in the depot)
  confiscate() {
    const g = this.game, f = this.f;
    if (f.c2_planTaken || !f.c1_plan) { g.updateObjective(); g.save(false); return; }
    this.chain([['guard', 'c2_guard_dock1'], ['hero', 'c2_tw_dock1'], ['guard', 'c2_guard_dock2']], () => {
      f.c2_planTaken = true;
      g.audio.play('deny');
      this.story.refreshCast({ walk: true });
      this.chain([['hero', 'c2_tw_dock2']], () => { g.updateObjective(); g.save(false); });
    });
  }

  doors() {
    const Z = this.game.regions.built('zeelich'), out = [];   // (a door on Zeelich: none to find before Zeelich is built)
    if (this.reached() && Z && this.game.regions.has('workshop')) out.push({ region: 'zeelich', x: Z.workshopDoor.x, z: Z.workshopDoor.z, r: 0.9, room: 'workshop' });
    return out;
  }
  exitTo(to) {
    if (to === 'zeelich-workshop') {
      const Z = this.Z;   // (LAZY-REGIONS: read only for this exit)
      // step out of the door toward the street
      const d = Z.workshopDoor, s = Z.street, a = Math.atan2(s.x - d.x, s.z - d.z), l = Math.hypot(s.x - d.x, s.z - d.z) || 1;
      return { room: 'zeelich', x: d.x + ((s.x - d.x) / l) * 1.7, z: d.z + ((s.z - d.z) / l) * 1.7, a };
    }
    if (to === 'outdoor-lighthouse') return { room: 'workshop' }; // Zoe's segment ends by itself; never wander out
    return null;
  }
  canExit(room) {
    if (room.id === 'lighttop' && !this.f.c2_broadcast) { this.chain([['zoe', 'c2_zoe_notyet']]); return false; }
    return true;
  }

  // ---------------------------------------------------------------- interaction
  // CONSOLE-1212: where Baldino and Doran wait at the platform console (on the boulevard's end, west and south-west of it,
  // clear of the way in from the gate), turned to it; Doran's way up from the spaceport is the boulevard (`from`: he comes
  // up it in view, rather than walk a straight line through the houses from his ship)
  conSpot(id) {
    const C = this.Z.platform.console, face = (x, z) => Math.atan2(C.x - x, C.z - z);
    // CON-1812 (the owner, 18.12, a photo: "they block my way to the console"): Baldino stood 2 m straight before its
    // knobs and Doran beside him, both on the side Twinsen works it from. Now both off its right end (the console's own
    // frame, zeelich.js: rotation -π/2 + 0.35; its operator's side +z), the way to its front left clear.
    // `?con1812=old`: where they stood
    if (CON1812) {
      const r = -Math.PI / 2 + 0.35, c0 = Math.cos(r), s0 = Math.sin(r), W = (lx, lz) => ({ x: C.x + lx * c0 + lz * s0, z: C.z - lx * s0 + lz * c0 });
      const p = id === 'baldino' ? W(1.45, 0.55) : W(1.8, 1.7), face2 = Math.atan2(W(0, 1).x - p.x, W(0, 1).z - p.z);
      return id === 'baldino' ? { ...p, a: face2 } : { ...p, a: face2, from: this._doranFrom ?? { x: C.x - 18, z: C.z + 4.6 } };
    }
    if (id === 'baldino') { const x = C.x - 1.7, z = C.z + 1.3; return { x, z, a: face(x, z) }; }
    const x = C.x - 2.4, z = C.z + 2.9;
    return { x, z, a: face(x, z), from: this._doranFrom ?? { x: C.x - 18, z: C.z + 4.6 } };
  }
  interactables(consider, dist) {
    const g = this.game, f = this.f, Z = g.regions?.built('zeelich'), h = g.hero;   // (LAZY-REGIONS: read each frame: never builds)
    if (!this.reached()) return;
    this.lift.interactables(consider, dist);
    if (this.inZ()) {
      const mt = Z.millTop;
      if (f.c2_plan && !f.c2_cog && Math.abs(h.pos.y - mt.y) < 1.3) consider(dist(mt.x, mt.z), 1.6, { kind: 'c2cog', label: 'p_climb' });
      if (f.c2_plan && !f.c2_cyl) consider(dist(Z.depot.locker.x, Z.depot.locker.z), 1.6, { kind: 'c2locker', label: 'p_search' });
      if (f.c2_plan && !f.c2_shield) consider(dist(Z.platform.console.x, Z.platform.console.z), 1.7, { kind: 'c2console', label: 'p_console' });
      // (after Vesk has flown: the console hears the bore's channel and ends the chapter; the lift pad only goes down to
      //  his empty berth)
      // (CONSOLE-1212: once Baldino has said why they wait at it — his lines after the launch, at most ~8 s —; they were dropped
      //  when the console was used first)
      if (f.c2_veskDown && !(CONSOLE1212 && (this._balTalk || this._balHold))) consider(dist(Z.platform.console.x, Z.platform.console.z), 1.7, { kind: 'c2shaft', label: 'p_console' });
      if (f.c2_veskDown && !this.ship) consider(dist(Z.platform.pad.x, Z.platform.pad.z), 2.0, { kind: 'c2berth', label: 'p_look' });
    } else if (g.room?.id === 'workshop') {
      for (const s of g.room.searches || []) {
        if (s.id === 'bench' && f.c2_cog && f.c2_cyl && !f.c2_key) consider(dist(s.x, s.z), s.r, { kind: 'c2bench', label: 'p_bench' });
      }
    } else if (g.room?.id === 'lighttop' && f.c2_zoeStart && !f.c2_broadcast) {
      for (const s of g.room.searches || []) {
        const m = /^dial(\d)$/.exec(s.id);
        if (m) consider(dist(s.x, s.z), s.r + 0.2, { kind: 'c2dial', i: +m[1] - 1, label: 'p_dial' });   // (STUCK-190: the same reach as chapter 14's dials, network.js c10dial: P181f was played here, in chapter 3)
        if (s.id === 'mic') consider(dist(s.x, s.z), s.r, { kind: 'c2mic', label: 'p_mic' });
      }
      // (PUZZLES-207: the old keeper's three marks on the windows; a separate list, not room.searches. Ranked 0.35 m nearer
      //  than measured: at the glass the mark wins over the dial bank's end, at a dial's or the mic's own place they still win)
      if (P207) for (const m of g.room.keeperMarks || []) consider(dist(m.x, m.z) - 0.35, m.r, { kind: 'p207mark', i: m.i, label: 'p_look' });
      const L = LOG613 && g.room.keeperLog;   // (LOGBOOK-613: the keeper's log on his desk, always readable again)
      if (L) consider(dist(L.x, L.z), L.r, { kind: 'p207log', label: 'lg613_read' });
    }
  }

  interact(it) {
    const g = this.game, f = this.f, h = g.hero, Z = g.regions?.built('zeelich');   // (LAZY-REGIONS: its things exist only once built)
    if (this.lift.interact(it)) return true;
    switch (it.kind) {
      case 'c2cog':
        if (f.c2_planTaken && !f.c2_okuOK) { this.chain([['hero', 'c2_cog_ask']]); return true; }
        h.act('pickup', 0.9, () => {
          f.c2_cog = true; g.audio.play('shard');
          this.chain([['hero', 'c2_got_cog']], () => { g.updateObjective(); g.save(false); g.found('cog', 'c2_toast_cog'); });
        }, 0.45);
        return true;
      case 'c2locker':
        h.act('use', 1.0, () => {
          f.c2_cyl = true; g.audio.play('chest');
          const back = f.c2_planTaken && !f.c2_planBack;
          if (back) f.c2_planBack = true;
          this.chain([['hero', 'c2_got_cyl'], ...(back ? [['hero', 'c2_got_plan']] : [])], () => {
            g.found('cyl', 'c2_toast_cyl');
            g.updateObjective(); g.save(false);
          });
        }, 0.5);
        return true;
      case 'c2console':
        if (!f.c2_key) { this.chain([['hero', 'c2_console_nokey']]); return true; }
        if (this.millsBraked() < 3) { g.audio.play('deny'); this.chain([['hero', 'c2_console_nobrakes']]); return true; }
        h.act('use', 1.2, () => this.shieldDown(), 0.6);
        return true;
      case 'c2shaft': this.toShell(); return true;
      case 'c2berth': this.chain([['hero', 'c2_berth']]); return true;
      case 'c2bench': this.buildKey(); return true;
      case 'c2dial': {
        if (DIALS613) { this.dialsCloseup(it.i); return true; }   // (CLOSEUP-613: the dials enlarged; ?dials613=old: as below)
        const d = this.turnDial(it.i);
        this.chain([['zoe', 'c2_dial_' + DIAL[d[it.i]]]], P207 ? () => this.p207Turned() : undefined);
        return true;
      }
      case 'p207mark': this.p207Read(it.i); return true;
      case 'p207log': this.p207ReadLog(); return true;
      case 'c2mic': {
        const d = this.dials || [1, 2, 0];
        if (d.every((v, i) => v === SOLUTION[i])) this.broadcast();
        else if (DIALS613 && CLOSEUP_W1) this.dialsCloseup(0, true);   // (CLOSEUP-613 wave 1, rule E: the three dials from the microphone too; Broadcast offered, a wrong try as below)
        else this.micWrong();
        return true;
      }
    }
    return false;
  }
  // the microphone with the dials wrong (the prompt's, and the close-up's Broadcast before they are right)
  micWrong() {
    const g = this.game;
    if (P207) { this.p207Wrong(); return; }
    // (STUCK-190: from the second wrong try, a plainer word: which dial is which word)
    g.audio.play('deny'); this._micWrong = (this._micWrong || 0) + 1;
    this.chain([['zoe', 'c2_mic_wrong'], ['balradio', 'c2_radio_wrong']], () => { if (this._micWrong >= 2) g.hud.toast('p190_c2_mic2'); });
  }

  talk(npc) {
    const g = this.game, f = this.f, id = npc.def.id;
    if (!this.reached()) return false;
    const c = (lines, done) => { this.chain(lines, done); return true; };
    if (this.lift.talk(npc)) return true;
    switch (id) {
      case 'doran': return c([['doran', 'c2_doran_idle']]);
      case 'nara':
        if (f.c2_planBack && !f.c2_naraSaw) return c([['hero', 'c2_tw_show_nara'], ['nara', 'c2_nara_plan']], () => { f.c2_naraSaw = true; g.save(false); });
        if (f.c2_shield) return c([['nara', 'c2_nara_after']]);
        if (!f.c2_metNara) return c([['nara', 'c2_nara_1'], ['nara', 'c2_nara_2'], ['hero', 'c2_tw_nara'], ['nara', 'c2_nara_3']], () => { f.c2_metNara = true; });
        return c(f.c2_plan ? [['nara', 'c2_nara_2']] : [['hero', 'c2_tw_nara'], ['nara', 'c2_nara_3']]);
      case 'oku':
        if (f.c2_planBack && !f.c2_okuOK) return c([['hero', 'c2_tw_show_oku'], ['oku', 'c2_oku_plan']], () => { f.c2_okuOK = true; g.updateObjective(); g.save(false); });
        if (f.c2_plan && f.c2_planTaken && !f.c2_okuOK && !f.c2_cog) return c([['oku', 'c2_oku_1'], ['oku', 'c2_oku_ask']]);
        // (MILLS: the cost while a mill is braked; once the shield is open, let them go; all three back)
        if (this.millsBraked() && this.millsBack()) return c([['oku', 'c2_oku_back']]);
        if (this.millsBraked() && f.c2_shield) return c([['oku', 'c2_oku_free']]);
        if (this.millsBraked()) return c([['oku', 'c2_oku_dry1'], ['oku', 'c2_oku_dry2']]);
        if (f.c2_plan && !f.c2_cog) return c([['oku', 'c2_oku_mill']]);
        return c([['oku', 'c2_oku_1'], ['oku', 'c2_oku_2']]);
      case 'baldino':
        if (!f.c2_plan) {
          // (DIALOGUE-EDIT: his entrance gag first, then Twinsen tells him what the bench showed, then the revelation)
          return c([['baldino', 'c2_bal_1'], ...(this.lift.on ? [['hero', 'zt_tw_bench'], ['baldino', 'zt_bal_bench']] : []), ['hero', 'c2_tw_bal1'], ['baldino', 'c2_bal_2'], ...(TEMPLE613 ? [['baldino', 't6_bal_hint']] : []), ['baldino', 'c2_bal_3'], ['hero', 'c2_tw_bal2'], ['baldino', 'c2_bal_4'], ['baldino', 'c2_bal_5'], ['baldino', 'c2_bal_6'], ['baldino', 'c2_bal_7']], () => {
            f.c2_plan = true; g.updateObjective(); g.save(false);
          });
        }
        if (f.c2_cog && f.c2_cyl && !f.c2_key) { this.buildKey(); return true; }
        if (f.c2_key && !f.c2_broadcast) { this.startZoe(); return true; }
        return c([['baldino', f.c2_key ? 'c2_bal_after' : 'c2_bal_wait']]);
      case 'guard': return c([['guard', f.c2_shield ? 'c2_guard_after' : 'c2_guard_block']]);
      case 'vesk':
        if (f.c2_shield && !f.c2_veskDown) {
          // (P81 / VESK: the people left off the plan, his answer, the readings; the drill's argument from Baldino when he
          //  is on the platform, else from Twinsen in his words, and Vesk answers whichever was said)
          const bal = !!this.npc('baldino')?.present;
          const lines = [['vesk', 'c2_vesk_1'], ['hero', 'c2_tw_vesk1'], ['vesk', 'c2_vesk_2'], ['vesk', 'c2_vesk_2b'],
            bal ? ['baldino', 'c2_bal_vesk'] : ['hero', 'c2_tw_vesk_drill'], ['vesk', bal ? 'c2_vesk_3' : 'c2_vesk_3b'], ['hero', 'c2_tw_vesk2'], ['vesk', 'c2_vesk_4']];
          const beat = this.veskBeat();   // (REVEAL-CAMS: a close two-shot while he speaks, then the low view of the descent; null with ?nocine and in the tests)
          return c(lines, () => this.veskDescends(beat));
        }
        return false;
    }
    return false;
  }

  // ---------------------------------------------------------------- P93 DEPOT: the loose door and the guard's ear
  depotDoor() { return this.inZ() ? this.Z?.depot?.door : null; }
  depotGuard() { return this.game.enemies.find((e) => e.def?.id === 'zguard1' && e.present && e.alive && !e.gone) || null; }
  depotTick(dt) {
    const g = this.game, S = this.depotDoor(), h = g.hero;
    if (!S) return;
    const E = (this.depotEar ||= { gustT: DEPOT_GUST.first, gi: 0, checks: 0, lastHit: -1e9, coolUntil: -1e9, wasCheck: false });
    S.onClack ||= () => g.audio.play('clunk', { x: S.x, z: S.z });
    if (g.state !== 'play' || g.trans) return;
    // (a check that has ended starts the cool-down; a minute without a knock and he has forgotten the last ones)
    const G = this.depotGuard();
    if (E.wasCheck && !G?.inv?.walk) { E.wasCheck = false; E.coolUntil = g.time + DEPOT_EAR.cool; }
    if (E.checks && g.time - E.lastHit > DEPOT_EAR.forget) E.checks = 0;
    // the gusts, while Twinsen is about the depot
    if (Math.hypot(h.pos.x - this.Z.depot.x, h.pos.z - this.Z.depot.z) > DEPOT_GUST.near) return;
    E.gustT -= dt;
    if (E.gustT > 0) return;
    E.gustT = DEPOT_GUST.every[E.gi++ % DEPOT_GUST.every.length];
    S.knock(DEPOT_GUST.w);
    if (G && Math.hypot(G.pos.x - S.x, G.pos.z - S.z) < DEPOT_EAR.glance) G.investigate?.(S, { look: DEPOT_EAR.look });
  }
  // the ball against the container's doors (from ballHit, every step of its flight; it bounces on by itself)
  depotBall(p) {
    const g = this.game, S = this.depotDoor(), B = g.ball;
    if (!S || this._depotThrow === B.contacts || !S.hitBy(p)) return;
    this._depotThrow = B.contacts;   // (once a throw)
    S.knock(DEPOT_GUST.w);
    const G = this.depotGuard(), E = this.depotEar;
    if (!G || !E || G.state !== 'patrol' || G.inv?.walk) return;
    const bored = E.checks >= DEPOT_EAR.bored || g.time < E.coolUntil;
    E.lastHit = g.time;
    if (bored) { G.investigate?.(S, { look: DEPOT_EAR.glanceBored }); return; }
    if (G.investigate?.(S, { walk: true, stand: S.stand, look: DEPOT_EAR.check, force: true })) { E.checks++; E.wasCheck = true; }
  }

  // ---------------------------------------------------------------- mills (magic ball on the brake)
  // (MILLS: before the shield the ball brakes a turning mill; from the shield on it knocks a braked one loose)
  ballHit(p) {
    const f = this.f;
    this.depotBall(p);
    if (!this.inZ() || !f.c2_plan) return false;
    for (const m of this.Z.mills) {
      const near = Math.hypot(p.x - m.brake.x, p.y - m.brake.y, p.z - m.brake.z) < 0.9;
      if (!near) continue;
      if (!f['c2_mill_' + m.id] && !f.c2_shield) { this.brakeMill(m); return true; }
      if (f['c2_mill_' + m.id] && f.c2_shield && !f['c2_free_' + m.id]) { this.freeMill(m); return true; }
    }
    return false;
  }
  ballTargets() {
    const f = this.f;
    if (!this.inZ() || !f.c2_plan) return [];
    const at = (m) => ({ x: m.brake.x, y: m.brake.y, z: m.brake.z });
    if (f.c2_shield) return this.Z.mills.filter((m) => f['c2_mill_' + m.id] && !f['c2_free_' + m.id]).map(at);
    return this.Z.mills.filter((m) => !f['c2_mill_' + m.id]).map(at);
  }
  brakeMill(m, silent = false) {
    const g = this.game, f = this.f;
    f['c2_mill_' + m.id] = true;
    m.setSpinning(false);
    if (PLACES164) this.story.zlife?.mw?.braked(m, silent);   // (PLACES-164 §6: the old mill's belt stops; Dusa sits)
    if (silent) return;
    g.audio.play('chest');
    g.particles.burst(m.brake.x, m.brake.y, m.brake.z, '#ffe8a0', 16, 3);
    g.hud.toast('c2_toast_mill', { n: this.millsBraked() });
    const first = this.millsBraked() === 1;   // (MILLS: the first brake stops the fountain: seen, and what it costs)
    this.chain([['hero', 'c2_mill_brake']], () => {
      if (!first) { g.updateObjective(); g.save(false); return; }
      this.fountainBeat([['oku', 'c2_oku_dry1'], ['oku', 'c2_oku_dry2']], () => { g.updateObjective(); g.save(false); });
    });
  }
  // MILLS: the ball knocks a braked mill's brake loose (from the shield on); the third brings the fountain back
  freeMill(m) {
    const g = this.game, f = this.f;
    const first = !MILL_IDS.some((id) => f['c2_free_' + id]);   // (PLACES-164 §6: no mill let go before this one)
    f['c2_free_' + m.id] = true;
    m.setSpinning(true);
    g.audio.play('chest');
    g.particles.burst(m.brake.x, m.brake.y, m.brake.z, '#ffe8a0', 16, 3);
    g.hud.toast('c2_toast_free', { n: this.millsFreed() });
    const all = this.millsBack();
    const then = () => {
      if (!all) { g.updateObjective(); g.save(false); return; }
      this.fountainBeat([['oku', 'c2_oku_back']], () => { g.updateObjective(); g.save(false); });
    };
    // (PLACES-164 §6: no box after each hit: what the mill does is the answer — Dusa's sack, the others' dust —, then the
    //  story's own next step; ?places164=old: the hero's line in a box, as before)
    if (PLACES164 && this.story.zlife?.mw?.released(m, first, then)) return;
    this.chain([['hero', 'c9_mill_free']], then);
  }
  // a cut-away to the plaza fountain (Oku stands by it) while his lines are said; none with ?nocine and in the tests
  fountainBeat(lines, done) {
    const g = this.game, F = this.Z?.fountain;
    const beat = F ? revealBeat(g, { in: 0.6 }) : null;
    beat?.show(() => ({ pos: new THREE.Vector3(F.x + 8.0, F.y + 3.0, F.z + 3.6), look: new THREE.Vector3(F.x, F.y + 1.2, F.z + 3.0), fov: 44 }), 0.6);
    this.chain(lines, () => { beat?.release(1.0); done(); });
  }

  // ---------------------------------------------------------------- the key
  buildKey() {
    const g = this.game, f = this.f;
    g.audio.play('mode');
    this.chain([['baldino', 'c2_bal_build']], () => {
      f.c2_key = true;
      g.audio.play('shard');
      g.camRig.shake(0.2);
      const p = g.hero.pos;
      g.particles.burst(p.x, p.y + 1.2, p.z, '#ffe8a0', 24, 3);
      g.found('okey', 'c2_toast_key');   // (shown once his line is said)
      this.chain([['baldino', 'c2_bal_built']], () => { g.save(false); this.startZoe(); });
    });
  }

  // ---------------------------------------------------------------- Zoe at the lighthouse (Citadel)
  startZoe() {
    const g = this.game, f = this.f, h = g.hero;
    if (!g.regions.has('lighttop')) { f.c2_zoeStart = true; f.c2_broadcast = true; g.updateObjective(); return; } // room not in this build
    f.c2_zoeStart = true;
    this.saved = { behaviour: h.behaviour, hasBall: h.hasBall };
    this.story.refreshCast({ walk: true });
    this.dials = [1, 2, 0];
    this._p207t = 0; this._p207turns = 0; this._p207gt = 0;
    g.rooms.lighttop.dials?.forEach((d, i) => d.set?.(this.dials[i]));
    g.rooms.lighttop.transmitter?.setOn?.(false);
    if (PLACES164) g.rooms.lighttop.transmitter?.setPartial?.(this.dials.filter((v, i) => v === SOLUTION[i]).length);
    g.startTransition(() => {
      h.swapBody('zoe');
      h.hasBall = false; h.noBehaviours = true; h.behaviour = 'normal';
      g.hud.behaviour('normal');
      g.enterRoom('lighttop', null, true);
      g.updateObjective();
    });
  }
  broadcast() {
    const g = this.game, f = this.f;
    g.room?.transmitter?.setOn?.(true);
    g.audio.play('horn');
    this.chain([['zoe', 'c2_zoe_broadcast'], ['zoe', 'c2_zoe_after']], () => this.endZoe());
  }
  endZoe() {
    const g = this.game, f = this.f, h = g.hero;
    f.c2_broadcast = true;
    g.rooms?.lighttop?.transmitter?.setPartial?.(0);
    g.startTransition(() => {
      h.swapBody('twinsen');
      h.hasBall = true; h.noBehaviours = false;
      h.behaviour = this.saved?.behaviour || 'normal';
      g.hud.behaviour(h.behaviour);
      this.story.refreshCast({ walk: true });
      if (g.regions.has('workshop')) g.enterRoom('workshop', null, true); else g.enterRoom('zeelich', this.Z.workshopDoor, true);
      g.updateObjective();
      g.save(false);
    });
  }

  // a dial one step on (the prompt's turn and the close-up's)
  turnDial(i) {
    const g = this.game, d = (this.dials ||= [1, 2, 0]);
    d[i] = (d[i] + 1) % 3;
    g.room?.dials?.[i]?.set?.(d[i]);
    g.audio.play('select');
    if (PLACES164) g.room?.transmitter?.setPartial?.(d.filter((v, k) => v === SOLUTION[k]).length);
    if (DIALS613) g.updateObjective?.();
    return d;
  }
  // CLOSEUP-613 (the owner, 11.12, stuck aiming at the small dials): E at any dial opens the three enlarged (closeup613.js):
  // left / right picks, the action turns (Zoé's word under them), the marks read so far beside them; all three right:
  // Broadcast, the microphone's own way. Esc / B closes: the microphone still works as before
  dialsCloseup(sel, fromMic = false) {
    const g = this.game, f = this.f, R = g.room, rings = ['#3f8a5a', '#d8a13b', '#c8452f'];
    openCloseup(g, {
      title: P207 ? 'cu613_title_c2' : 'cu613_title_c2b', note: LOG613 ? (this.p207Marks() >= 3 ? 'lg613_map' : 'lg613_unread') : P207 ? 'cu613_map' : null,
      parts: () => (this.dials ||= [1, 2, 0]).map((v, i) => ({ value: v, ring: rings[i], num: i + 1 })),
      face: (ring) => dialFaceCanvas(ring),
      turn: (i) => { const d = this.turnDial(i), gl = P207 ? this.p207Turned(true) : null; return ['zoe', gl || 'c2_dial_' + DIAL[d[i]]]; },   // (CLOSEUP-613 wave 1: Zoé's glint line as the caption: a talk started under the open screen left it up over play)
      clues: () => (GOALLESS ? [] : LOG613 ? (this.p207Marks() >= 3 ? SOLUTION.map((v, i) => ({ canvas: (this._lg613rows ||= SOLUTION.map((s, j) => logRowCanvas(s, j + 1)))[i], text: ['lg613_clue', { n: i + 1, sym: t(DIAL_WORDS[v]) }] })) : []) : P207 ? (R?.keeperMarks || []).filter((m) => (f.p207_marks || 0) & (1 << m.i)).sort((a, b) => a.i - b.i).map((m) => ({ canvas: windowCanvas(SOLUTION[m.i], 128, 160), text: ['cu613_clue', { n: m.i + 1, sym: t(DIAL_WORDS[SOLUTION[m.i]]) }] })) : []),
      ready: () => (this.dials || [1, 2, 0]).every((v, i) => v === SOLUTION[i]),
      action: { label: 'cu613_broadcast', run: () => ((this.dials || [1, 2, 0]).every((v, i) => v === SOLUTION[i]) ? this.broadcast() : this.micWrong()) },
      offer: fromMic,   // (CLOSEUP-613 wave 1: opened at the microphone, Broadcast is there from the start)
    }, sel);
  }
  // ---------------------------------------------------------------- PUZZLES-207: the old keeper's marks (?puzzles207=1)
  // Baldino's call breaks up after "first... the old keeper". On three of the windows the keeper painted one, two and
  // three strokes (interiors.js R.keeperMarks): the order; Zoé, reading one, says what that window looks out on (the
  // sunrise, the sea, the sky where the stars come out): the dial. The ladder, so nobody is stuck: (1) her own line on
  // the way in, "he must have marked it"; (2) the unread marks glint, and she points one out: after three dial turns
  // with no mark read, after 40 s in the room with none, or after the first wrong broadcast; (3) the second wrong
  // broadcast: Baldino comes back through, "sun, wave, star" (the old c2_radio_wrong); (4) the third: STUCK-190's plain
  // toast. The flags p207_marks (a bit per mark read), p207_wrong, p207_glint are saved; the outcome is c2_broadcast.
  p207Marks() { const b = this.f.p207_marks || 0; return (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1); }
  p207Read(i) {
    const g = this.game, f = this.f, h = g.hero, m = g.room?.keeperMarks?.find((x) => x.i === i);
    if (!m) return;
    h.angle = Math.atan2(m.mx - h.pos.x, m.mz - h.pos.z);
    f.p207_marks = (f.p207_marks || 0) | (1 << i);
    g.audio.play('select');
    this.chain([['zoe', 'p207_mark_' + (i + 1)]], () => g.updateObjective());   // (LOGBOOK-613: the marks exist only under ?dials613=old; DIALS-613's plain p207_mark_*d lines went with the window panels)
  }
  // LOGBOOK-613: the keeper's log read (a page to read, closeup613.js page): all three marks at once, set when it opens
  // (leaving mid-read keeps it); Zoé says the order once it is closed, the first time only
  p207ReadLog() {
    const g = this.game, f = this.f, h = g.hero, L = g.room?.keeperLog;
    if (!L) return;
    h.angle = Math.atan2(L.mx - h.pos.x, L.mz - h.pos.z);
    const first = this.p207Marks() < 3;
    f.p207_marks = (f.p207_marks || 0) | 7;
    g.audio.play('select');
    g.updateObjective();
    openCloseup(g, {
      title: 'lg613_title',
      page: (x, x0, y0, w, h2) => drawLogPage(x, x0, y0, w, h2, { title: t('lg613_page_title'), rows: SOLUTION.map((v) => t(DIAL_WORDS[v])), foot: t('lg613_page_foot') }),
      onClose: () => { if (first) this.chain([['zoe', 'lg613_zoe_log']], () => g.updateObjective()); },
    });
  }
  p207Turned(cu = false) { if (!this.f.p207_marks && (this._p207turns = (this._p207turns || 0) + 1) >= 3) return this.p207Glint(cu); return null; }
  // (cu: in the close-up: her line is returned for its caption, not spoken as a talk)
  p207Glint(cu = false) {
    const f = this.f;
    if (this.p207Marks() >= 3) return;
    const first = !f.p207_glint;
    f.p207_glint = true; this._p207gt = 0;
    const k = LOG613 ? 'lg613_zoe_glint' : 'p207_zoe_glint';   // (LOGBOOK-613: the log, not a window)
    if (first && cu) return k;
    if (first) this.chain([['zoe', k]]);
    return null;
  }
  p207Wrong() {
    const g = this.game, f = this.f, n = (f.p207_wrong = (f.p207_wrong || 0) + 1);
    g.audio.play('deny');
    this.chain([['zoe', 'c2_mic_wrong'], ...(n >= 2 ? [['balradio', 'c2_radio_wrong']] : [])], () => {
      if (n === 1) this.p207Glint();
      if (n >= 3) g.hud.toast('p190_c2_mic2');
    });
  }
  // per frame in Zoé's segment: the timer of rung 2, and the glint on the marks not read yet (particles only)
  p207Tick(dt) {
    const g = this.game, f = this.f, R = g.room;
    if (!P207 || R?.id !== 'lighttop' || !f.c2_zoeStart || f.c2_broadcast || g.state !== 'play' || g.trans) return;
    if (!f.p207_glint && this.story.h613?.lit('c2:lamp')) this.p207Glint();   // (FLOW-613 wave 6: the Hint's place asked for)
    this._p207t = (this._p207t || 0) + dt;
    if (!f.p207_marks && !f.p207_glint && this._p207t > 40) this.p207Glint();
    if (!f.p207_glint || this.p207Marks() >= 3) return;
    this._p207gt = (this._p207gt || 0) - dt;
    if (this._p207gt > 0) return;
    this._p207gt = 2.2;
    const y0 = R.group?.position?.y || 0;
    for (const m of R.keeperMarks || []) if (!((f.p207_marks || 0) & (1 << m.i))) g.particles?.burst(m.mx, y0 + m.my, m.mz, '#fff4c8', 8, 0.6);
    const L = LOG613 && R.keeperLog; if (L) g.particles?.burst(L.mx, y0 + L.my, L.mz, '#fff4c8', 8, 0.6);   // (LOGBOOK-613: the log, until read)
  }

  // ---------------------------------------------------------------- platform
  shieldDown(silent = false) {
    const g = this.game, f = this.f;
    f.c2_shield = true;
    this.Z.platform.shield.setOn(false);
    this.story.refreshCast({ walk: true });
    if (silent) return;
    g.audio.play('rumble');
    g.camRig.shake(0.4);
    // (CON-1812, the owner 18.12: "I open the platform and he doesn't react, says nothing, just stands": the guard who
    //  would not move answers the shield going down, when he is there to see it)
    const gd = this.npc('guard'), gHere = CON1812 && gd?.present && g.speakerHere?.(gd);
    this.chain([['hero', 'c2_shield_down'], ...(gHere ? [['guard', 'c2_guard_open']] : []), ['hero', 'c2_tw_free']], () => { g.updateObjective(); g.save(false); });
  }
  // REVEAL-CAMS: Vesk's last words in a medium two-shot with Twinsen, then (veskDescends) the low view of him on the lift
  veskBeat() {
    const g = this.game, h = g.hero, vesk = this.npc('vesk');
    const beat = revealBeat(g);
    if (!beat || !vesk) return null;
    const ok = (x, y, z) => !solidAt(g, x, y, z, 0.45);
    const memo = {};
    beat.show(({ t }) => twoShot({ x: h.pos.x, y: h.pos.y + 1.2, z: h.pos.z }, { x: vesk.pos.x, y: vesk.pos.y + 1.3, z: vesk.pos.z }, { ok, memo, prefer: { x: -1, z: -1 }, height: 1.25, drop: 0.5, fov: 40, dist: 5.4, t }), 2.2);
    return beat;
  }
  // the camera for the descent: down at the lift's lip, a few metres ahead of him and to one side as he walks onto
  // the pad, looking up at him and following him down as the pad sinks
  veskDescentFrame(pad, vesk) {
    const g = this.game, ok = (x, y, z) => !solidAt(g, x, y, z, 0.45);
    const y0 = pad.y ?? g.physics.groundAt(pad.x, pad.z), base = Math.atan2(pad.x - vesk.pos.x, pad.z - vesk.pos.z);
    let at = null;
    for (const r of [4.4, 3.8, 3.2]) for (const da of [0.55, -0.55, 0.9, -0.9, 0.2, -0.2, 1.3, -1.3]) {
      if (at) break;
      const a = base + da, x = pad.x + Math.sin(a) * r, z = pad.z + Math.cos(a) * r;
      let good = true;
      for (let k = 0.2; k <= 1.0001; k += 0.2) if (!ok(pad.x + (x - pad.x) * k, y0 + 0.4, pad.z + (z - pad.z) * k)) { good = false; break; }
      if (good) at = { x, z };
    }
    at ??= { x: pad.x - Math.sin(base) * 3.2, z: pad.z - Math.cos(base) * 3.2 };
    const pos = new THREE.Vector3(at.x, y0 + 0.4, at.z), look = new THREE.Vector3();
    return () => {
      // (as the pad sinks the aim follows him down only to the deck: then it rests on the open shaft, not the floor)
      look.set(vesk.pos.x * 0.7 + pad.x * 0.3, Math.max(y0 + 0.35, vesk.pos.y + 1.25), vesk.pos.z * 0.7 + pad.z * 0.3);
      return { pos, look, fov: 44 };
    };
  }
  veskDescends(beat = null) {
    const g = this.game, f = this.f, Z = this.Z, vesk = this.npc('vesk'), pad = Z.platform.pad;
    g.setState('cutscene');
    g.audio.cue('revelation');
    beat ??= this.veskBeat();
    beat?.show(this.veskDescentFrame({ x: pad.x, z: pad.z, y: Z.platform.y }, vesk), 2.4);
    let tt = 0, lowering = false, shipT = null;
    g.cutscene = (dt) => {
      tt += dt;
      // (VESKWATCH-613: the owner saw Twinsen keep his back to Vesk as he walks to the lift and sinks; he turns to follow him)
      if (VESKWATCH && shipT == null) { const h = g.hero, want = Math.atan2(vesk.pos.x - h.pos.x, vesk.pos.z - h.pos.z); const e = Math.atan2(Math.sin(want - h.angle), Math.cos(want - h.angle)); h.angle += e * Math.min(1, dt * 6); h.sync?.(); }
      const d = Math.hypot(pad.x - vesk.pos.x, pad.z - vesk.pos.z);
      if (!lowering && d > 0.3 && tt < 6) {
        vesk.angle = Math.atan2(pad.x - vesk.pos.x, pad.z - vesk.pos.z);
        g.physics.move(vesk, Math.sin(vesk.angle) * 1.4 * dt, Math.cos(vesk.angle) * 1.4 * dt);
        vesk.controlled = true; vesk.rig.play('walk'); vesk.rig.update(dt, 1.4); vesk.sync();
      } else if (!lowering) {
        lowering = true;
        vesk.placeAt({ x: pad.x, z: pad.z, a: vesk.angle });
        vesk.controlled = true;
        g.audio.play('rumble');
        Z.platform.lift.lower(() => {
          vesk.controlled = false;
          f.c2_veskDown = true;
          if (CAMSCENE) this._balHold = true;   // (BALWALK-613, the owner 11.12: he jumped to Twinsen's side under the ship's scene; he walks up once it is over)
          if (CONSOLE1212) this._balSeq = true;   // (CONSOLE-1212: until his lines after the launch are said; then he and Doran go to the console)
          beat?.release(2.6);   // (a long hand-back: the low view and the isometric one are far apart)
          this.story.refreshCast({ walk: true });
          // SHAFT-CITADEL: his ship drops out of the berth under the deck and climbs away east, toward Twinsun
          this.launchShip();
          shipT = 0;
        }, [vesk]);
      }
      if (lowering) { vesk.rig.play('idle'); vesk.rig.update(dt, 0); }
      if (shipT != null && (shipT += dt) >= 3.2) {
        shipT = null;
        g.cutscene = null;
        const s = this.ship, h = g.hero;   // (he turns to watch it go)
        if (s) { const p = s.getWorldPosition(new THREE.Vector3()); h.angle = Math.atan2(p.x - h.pos.x, p.z - h.pos.z); }
        g.setState('play');
        // (P81: the camera has shown the pad and the ship: nobody narrates it. Baldino says why they wait, then the plans)
        const talk = () => {
          const here = !!this.npc('baldino')?.present, bal = here ? 'baldino' : 'balradio';
          this.chain([[bal, 'c2_ship_bal2'], [bal, here ? 'c2_after_bal' : 'c2_after_bal_r'], ...(CON1812 ? [[bal, here ? 'c2_bal_toconsole' : 'c2_bal_toconsole_r']] : [])], () => { g.updateObjective(); if (CONSOLE1212) this.toConsole(); g.save(false); });
        };
        // (BALWALK-613: he walks up first, and speaks once he is beside Twinsen, or after 8 s at most)
        if (this._balHold) { this._balHold = false; this.story.refreshCast({ walk: true }); this._balTalk = { t: 0, talk }; }
        else talk();
      }
    };
  }
  // CONSOLE-1212: the console scene begins "hours later": whoever is still on the way there is there now
  atConsole() {
    const S = this.story;
    this._balSeq = false; this._balHold = false; this._balTalk = null; this._doranWait = false;
    for (const id of ['baldino', 'doran']) {
      const n = this.npc(id), p = this.conSpot(id);
      if (!n) continue;
      if (!n.present) { S.refreshCast(); continue; }
      if (Math.hypot(n.pos.x - p.x, n.pos.z - p.z) > 0.8) { S.moving?.delete(n); n.track = null; n.placeAt(p); n.placed = p; }
    }
  }
  // (a cut: black at once, then the screen's own fade back in, 0.6 s: css/style.css #fade, as dinofly206.js's)
  hoursCut() {
    const el = typeof document !== 'undefined' && document.querySelector('#fade');
    if (!el) return;
    el.classList.remove('quick'); el.classList.add('on', 'instant');
    const off = () => el.classList.remove('instant', 'on');
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(off));
    setTimeout(off, 250);
  }
  // (would atConsole move or put someone where the camera sees it?)
  conPop() {
    const S = this.story;
    for (const id of ['baldino', 'doran']) {
      const n = this.npc(id), p = this.conSpot(id);
      if (!n) continue;
      if (!n.present) { if (id === 'doran' && S.seen(p)) return true; continue; }
      if (Math.hypot(n.pos.x - p.x, n.pos.z - p.z) > 0.8 && (S.seen(n.pos) || S.seen(p))) return true;
    }
    return false;
  }
  // CONSOLE-1212: Baldino's lines after the launch said: he walks to the console, and Doran comes up the boulevard to it
  // (out of view at his ship, he is taken off it first, so he arrives by the boulevard's `from`, not through the houses)
  // Doran sets off once the boulevard or the console is in view (conTick: _doranWait), so the player sees him come up it
  // (out of view at both ends, VISIBLE-MOVES would put him there at once)
  toConsole() {
    this._balSeq = false; this._doranWait = true;
    this.story.refreshCast({ walk: true });
  }
  doranUp() {
    this._doranWait = false;
    // (he is seen walking up the boulevard: with his spot in view, from the nearest point of it 18 to 34 m off that the
    //  camera does not see (he walks into view); else from the farthest one it sees (he fades in far off, VISIBLE-MOVES
    //  needs one end in view))
    const C = this.Z.platform.console, S = this.story, pts = [18, 26, 34].map((k) => ({ x: C.x - k, z: C.z + 4.6 }));
    this._doranFrom = S.seen(this.conSpot('doran')) ? (pts.find((q) => !S.seen(q)) ?? pts[2]) : ([...pts].reverse().find((q) => S.seen(q)) ?? pts[0]);
    const d = this.npc('doran');
    if (d?.present && !this.story.seen(d.pos)) d.setPresent(false);   // (off his ship's flank, out of view: he comes by the boulevard's `from`)
    this.story.refreshCast({ walk: true });
  }
  // Vesk's ship leaving (a story-side scene: no travel between the planets is shown here, TRAVEL-1 owns that). An Esmer
  // craft with its legs tucked comes out from under the platform's north rim and climbs away over the clouds; gone after ~8 s.
  launchShip() {
    const Z = this.Z;
    if (!Z?.group || !Z.updaters || this.ship) return;
    const ship = esmerShuttle({ landed: false, scale: 1 });
    const o = Z.group.position, pad = Z.platform.pad, y0 = Z.platform.y;
    // (world points: under the deck, out past the north-east corner, low over the clouds away from the platform (the
    //  play camera looks down on the deck: that is where it shows), then climbing out of sight)
    const P = [[pad.x, y0 - 12, pad.z], [pad.x + 7, y0 - 4, pad.z - 13], [pad.x + 22, y0 - 2, pad.z - 28], [pad.x + 75, y0 + 16, pad.z - 75]];
    const T = [0, 2.2, 4.4, 9.0];
    const at = (t) => {
      let i = 0; while (i < T.length - 2 && t > T[i + 1]) i++;
      const k = Math.min(1, Math.max(0, (t - T[i]) / (T[i + 1] - T[i]))), e = k * k * (3 - 2 * k);
      return P[i].map((v, j) => v + (P[i + 1][j] - v) * e);
    };
    ship.position.set(P[0][0] - o.x, P[0][1] - o.y, P[0][2] - o.z);
    Z.group.add(ship);
    this.game.audio.play('rumble');
    let t = 0;
    const u = (dt) => {
      t += dt;
      const [x, y, z] = at(t), [x2, , z2] = at(t + 0.2);
      ship.position.set(x - o.x, y - o.y, z - o.z);
      ship.rotation.y = Math.atan2(x2 - x, z2 - z);
      ship.rotation.z = Math.sin(t * 1.3) * 0.05;
      if (t >= T[T.length - 1]) { Z.updaters.splice(Z.updaters.indexOf(u), 1); Z.group.remove(ship); this.ship = null; }
    };
    Z.updaters.push(u);
    this.ship = ship;
  }
  // the end of the chapter, at the platform console (the name is older than the story: tests and saves call it): hours
  // after Vesk flew, the console reads the shaft at Citadel's station sealed from below; Arthur and Zoé saw his ship come
  // down in the old fort. Baldino sends Twinsen south to learn what the shell is (chapter 4, Desert Island): Doran flies
  // him home to Citadel Spaceport and takes the ferry south from there.
  toShell() {
    const g = this.game, f = this.f;
    // (WC-4: resumed from a save made after the scene (c2_done): the same crossing, its films and all; it was a plain fade)
    if (f.c2_done) { this.crossHome(); return; }
    g.audio.play('select');
    // (CONSOLE-1212: "hours later" — whoever is still on the way is put beside the console; where the camera sees it, the
    //  screen cuts to black and fades back in on them there, under the narrator's "Hours later")
    const con = CONSOLE1212 && f.c2_veskDown && this.isCur() && g.room?.id === 'zeelich';   // (the scene as the story reaches it: Vesk gone, on Zeelich)
    if (con && this.conPop()) this.hoursCut();
    // (PX-612 #4: his own voice only when he is in the scene with Twinsen (game.speakerHere), not merely placed somewhere
    //  in Zeelich; else his radio (balradio: his name and his dubbed voice, filtered). ?px612=old: 'baldino' whenever he
    //  is placed, else the unnamed 'radio')
    if (con) this.atConsole();
    const bn = this.npc('baldino'), bal = PX612 ? (bn && g.speakerHere(bn) ? 'baldino' : 'balradio') : (bn?.present ? 'baldino' : 'radio');
    const lines = [['narrator', 'c2_sealed_0'], ['narrator', 'c2_sealed_1'], ['arthurradio', 'c2_ar_sealed'], ['zoeradio', 'c2_zoe_sealed'], ['hero', 'c2_tw_sealed0'],
      [bal, 'c2_bal_sealed1'], ['hero', 'c2_tw_sealed'], [bal, 'c2_bal_sealed2'], ['doran', 'c2_doran_sealed']];
    this.chain(lines, () => {
      f.c2_done = true;
      this.game.world.station?.setSealed?.(true, true);
      g.save(false);
      this.crossHome();
    }, (i, id, key) => { if (key === 'c2_sealed_1') g.audio.play('deny'); });
  }
  // WC-1: the crossing seen (TRAVEL-1): Doran's ship takes off from Zeelich Spaceport with them (the take-off, the
  // cabin, space: travelfilm.js crossByShip), then the project's ferry is seen coming in to Kesh's pier, where chapter 4
  // starts (its card waits for the film). The chapter changes under the black as before.
  crossHome() {
    const g = this.game, go = (then) => g.startTransition(() => this.story.nextChapter(), this.story.nextAreas(), then);
    if (g.room?.id !== 'zeelich') { go(); return; }
    const doran = this.npc('doran');
    crossByShip(g, go, { aboard: [doran], onward: { to: 'desert_ferry', mode: 'ferry', landWith: [doran] } });
  }


  // ---------------------------------------------------------------- per frame / rooms / saves
  update(dt) {
    const g = this.game, f = this.f;
    if (!this.reached()) return;
    this.lift.update(dt);
    this.depotTick(dt);
    this.p207Tick(dt);
    this.conTick(dt);
    if (this._balTalk) {   // (BALWALK-613: Baldino's line after the launch waits for him to arrive)
      const w = this._balTalk, n = this.npc('baldino'), h = g.hero.pos;
      w.t += dt;
      if (!n?.present || Math.hypot(n.pos.x - h.x, n.pos.z - h.z) < 3.6 || w.t > 8) { this._balTalk = null; if (g.state === 'play') w.talk(); else this._balTalk = w; }
    }
    // a save made during Zoe's segment resumes before it (in the workshop, as Twinsen)
    if (g.room?.id === 'lighttop' && !f.c2_zoeStart && g.state === 'play' && !g.trans) g.enterRoom(g.regions.has('workshop') ? 'workshop' : 'zeelich', null, true);
    // (SWEEP-35: ...and her segment starts again by itself. Before, nothing sent him back to Baldino: the objective and the
    //  star were the platform console, which opened the shield without her broadcast. ?sweep35=old: as before)
    else if (this._zoeAgain != null && g.state === 'play' && !g.trans) {
      if (!(f.c2_key && !f.c2_broadcast && !f.c2_zoeStart && !f.c2_shield && this.isCur() && (g.hero.body ?? 'twinsen') === 'twinsen')) this._zoeAgain = null;
      else if ((this._zoeAgain += dt) > 0.6) { this._zoeAgain = null; this.startZoe(); }
    }
  }
  // CONSOLE-1212: the console's screen blinks (a soft burst over it every 1.6 s) from the launch until Twinsen uses it
  conTick(dt) {
    const g = this.game, f = this.f;
    if (!CONSOLE1212 || !f.c2_veskDown || f.c2_done || g.room?.id !== 'zeelich' || g.state !== 'play' || g.trans) return;
    if (this._doranWait) {   // (Doran up the boulevard once its end or the console is in view)
      const C = this.Z?.platform?.console, p = C && this.conSpot('doran');
      if (p && (this.story.seen(p) || this.story.seen({ x: C.x - 18, z: C.z + 4.6 }))) this.doranUp();
    }
    this._cont = (this._cont || 0) - dt;
    if (this._cont > 0) return;
    this._cont = 1.6;
    const C = this.Z?.platform?.console;
    if (C) g.particles?.burst(C.x, g.physics.groundAt(C.x, C.z, 50) + 1.25, C.z, '#9fe8ff', 10, 0.5);
  }
  onEnterRoom(id) {
    const f = this.f;
    if (id === 'lighttop' && f.c2_zoeStart && !f.c2_broadcast) this.chain(P207 ? [['zoe', 'c2_zoe_in'], ['balradio', 'p207_radio_cut'], ['zoe', 'p207_zoe_cut']] : [['zoe', 'c2_zoe_in'], ['balradio', 'c2_radio_freq']]);
  }
  applyFlags() {
    const f = this.f, RG = this.game.regions;
    this.lift.applyFlags();
    // SHAFT-CITADEL: the blast doors over the shaft at Citadel's station are shut from the end of this chapter until the
    // network's code opens them (chapter 10)
    this.game.world.station?.setSealed?.((f.c2_done || this.story.index > this.pos) && !f.c10_done && this.story.index <= this.story.chapters.findIndex((c) => c.key === 'network'), true);
    // (LAZY-REGIONS: the flags are set now; what they change in an area goes on it when it is built — at once if it
    //  is: regions.whenBuilt. A load builds the save's area and its chapter's first.)
    // (the dock's sky-ferry: Twinsun and Zeelich are joined by spaceship only; the old line's ferry laid up at the dock from
    //  chapter 3 on is U-1's, story/ferry.js, and its rule says whether it is seen)
    RG.whenBuilt('zeelich', (Z) => Z.ferry?.setVisible?.(!!this.story.ferry?.open));
    if (!this.reached()) return;
    RG.whenBuilt('zeelich', (Z) => {
      // (MILLS: a mill braked here stays still until it is let go: here, by Oku's errand, or past the council)
      for (const m of Z.mills) if (f['c2_mill_' + m.id]) m.setSpinning(!this.heldNow(m));
      if (f.c2_shield) this.shieldDown(true);   // (keeps the flag set; the shield goes down)
    });
    if (f.c2_zoeStart && !f.c2_broadcast) f.c2_zoeStart = false;
    this._zoeAgain = SWEEP35 && f.c2_key && !f.c2_broadcast && !f.c2_shield ? 0 : null;   // (SWEEP-35: a load in or just before her segment: it starts again, update)
  }

  // ---------------------------------------------------------------- HUD
  objective() {
    const f = this.f;
    if (!f.c2_started) return '';
    if (!f.c2_plan) { const lo = this.lift.objective(); if (lo) return lo; if (this.lift.on) return this.goal('zt_obj_baldino'); }
    const n = this.millsBraked();
    // (MILLS: from the shield on, letting the mills go is offered, never required)
    const back = n && f.c2_shield ? this.sub(this.millsFreed() >= 3, 'c2_sub_free', { n: this.millsFreed() }) : '';
    if (f.c2_veskDown) return this.goal('c2_obj_shaft') + back;
    if (f.c2_shield) return this.goal('c2_obj_vesk') + back;
    // (DIALS-613, the owner's rule F: once the three dials are right, the step left says so at once: the microphone)
    if (f.c2_zoeStart && !f.c2_broadcast) return this.goal('c2_obj_zoe') + (LOG613 ? this.sub(this.p207Marks() >= 3, 'lg613_sub_log') : P207 ? this.sub(this.p207Marks() >= 3, 'p207_sub_marks', { n: this.p207Marks() }) : '') + (DIALS613 ? this.sub((this.dials || [1, 2, 0]).every((v, i) => v === SOLUTION[i]), 'cu613_sub_dials') + ((this.dials || [1, 2, 0]).every((v, i) => v === SOLUTION[i]) ? this.sub(false, 'cu613_sub_mic') : '') : '');
    if (f.c2_key) return n < 3 ? this.goal('c2_obj_mills', { n }) : this.goal('c2_obj_gate');
    if (f.c2_cog && f.c2_cyl) return this.goal('c2_obj_build') + this.sub(n >= 3, 'c2_sub_mills', { n });
    // (OBJ-HEAD-613 O7: the order the parts can be had in: the locker gives the cylinder and the plan the guard took; Oku
    //  lets him up the old mill only once he has read that plan (c2_cog_ask). A game whose plan was never taken: either part)
    if (f.c2_plan && this.oh) {
      const ask = f.c2_planTaken && !f.c2_okuOK;
      const head = !f.c2_cyl ? (ask && !f.c2_cog ? 'oh_c2_cyl_plan' : 'oh_c2_cyl') : ask ? 'oh_c2_oku' : 'oh_c2_cog';
      return this.goal(head) + this.sub(f.c2_cyl, 'c2_sub_cyl') + this.sub(f.c2_cog, 'c2_sub_cog') + this.sub(n >= 3, 'c2_sub_mills', { n });
    }
    if (f.c2_plan) return this.goal('c2_obj_parts') + this.sub(f.c2_cog, 'c2_sub_cog') + this.sub(f.c2_cyl, 'c2_sub_cyl') + this.sub(n >= 3, 'c2_sub_mills', { n });
    return this.goal('c2_obj_find');
  }
  // FLOW-613 (wave 2): while the lift and the bench are the step (before the plan), their Hint (story/zeelift.js)
  hint() { return this.lampHint() || (!this.f.c2_plan && this.lift.open ? this.lift.hint() : null); }
  // FLOW-613 wave 6 (the owner, stuck here in his own play, 11.12): Zoé in the lamp room has her own Hint: the call broke
  // off at the keeper (or, without PUZZLES-207, Baldino's order), then the marks on the windows, the dials and the
  // microphone, then the exact setting. The dials as Zoé faces the cabinet: dial 1 left (green rim), 2 middle (gold),
  // 3 right (red) (interiors.js tc.dx, props.js transmitterCabinet); SOLUTION by DIAL's words. Asking for the place (the
  // second press) starts PUZZLES-207's glint on the marks not read yet, its rung 2, so the two agree. ?flow613e=old: none
  lampHint() {
    const f = this.f, g = this.game;
    if (!FLOW613E || g.room?.id !== 'lighttop' || !f.c2_zoeStart || f.c2_broadcast) return null;
    const k = g.hud?.key?.('interact') ?? 'E', w = SOLUTION.map((v) => t(DIAL_WORDS[v]));   // (DIAL: 0 sun, 1 wave, 2 star, the same words as h613_c10_sym*)
    // (LOGBOOK-613: the direction "he wrote the warning down", the place his log on the desk, the solution as before)
    if (LOG613) return { id: 'c2:lamp', dir: 'lg613_lamp_dir', place: ['lg613_lamp_pl', { k }], sol: ['lg613_lamp_sol', { a: w[0], b: w[1], c: w[2], k }], mark: null, lit: true };
    return { id: 'c2:lamp', dir: P207 ? 'h613_c2_lamp_dir' : 'h613_c2_lamp_dir0', place: [P207 ? 'h613_c2_lamp_pl' : 'h613_c2_lamp_pl0', { k }], sol: ['h613_c2_lamp_sol', { a: w[0], b: w[1], c: w[2], k }], mark: null, lit: P207 };
  }
  // GUIDE: the parts, the mills, the console on Zeelich's map (base.js star)
  markers() {
    const f = this.f, Z = this.game.regions?.built('zeelich');
    if (!this.isCur() || !f.c2_started || !Z || (f.c2_zoeStart && !f.c2_broadcast)) return [];
    if (this.lift.open) return this.oh ? this.stars(this.lift.brelStar(), this.lift.irsaStar(), this.lift.liftStar()) : [];   // (CAMPAIGN-3: the works are found by Brel's directions and the brass wheel: no marker on them. OBJ-HEAD-613 O2: one on Brel, the person to ask, until he is asked)
    const mills = () => Z.mills.filter((m) => !f['c2_mill_' + m.id]).map((m) => m.brake);
    if (f.c2_shield || (f.c2_key && this.millsBraked() >= 3)) return this.stars(Z.platform.console);
    if (f.c2_key) return this.stars(mills());
    if (f.c2_cog && f.c2_cyl) return this.stars(Z.workshopDoor);
    // (the cog is Oku's to give while the plan is taken: the old mill's top answers "I should ask him first" until he
    //  has agreed, and he wants the plan shown first. So no star sends him up the stair-stones before that: the star is on
    //  Oku once the plan is back from the depot, on the mill's top once Oku has agreed)
    const cog = f.c2_cog ? null : !f.c2_planTaken || f.c2_okuOK ? Z.millTop : f.c2_planBack ? this.starNpc('oku') : null;
    if (f.c2_plan) return this.stars(cog, !f.c2_cyl && Z.depot.locker, mills());
    return this.stars(Z.workshopDoor);
  }
  items() {
    const f = this.f, out = [];
    if (f.c2_cog && !f.c2_key) out.push({ id: 'cog', icon: 'part' });
    if (f.c2_cyl && !f.c2_key) out.push({ id: 'cyl', icon: 'part' });
    if (f.c2_key && !f.c2_shield) out.push({ id: 'okey', icon: 'key' });
    return out;
  }
  // (G1-NARR: only what has happened is listed, in the past tense; the step ahead is the objective at the top of the same screen)
  journal() {
    const f = this.f;
    return [
      { key: 'c2_j_arrive', done: !!f.c2_started },
      { key: 'c2_j_taken', done: !!f.c2_planTaken },
      ...this.lift.journal(),
      { key: 'c2_j_bal', done: !!f.c2_plan },
      { key: 'c2_j_back', done: !!f.c2_okuOK },
      { key: 'c2_j_parts', done: !!(f.c2_cog && f.c2_cyl) },
      { key: 'c2_j_key', done: !!f.c2_key },
      { key: 'c2_j_zoe', done: !!f.c2_broadcast },
      { key: 'c2_j_dry', done: this.millsBraked() > 0 },
      { key: 'c2_j_shield', done: !!f.c2_shield },
      { key: 'c2_j_free', done: this.millsBack() },
      { key: 'c2_j_vesk', done: !!f.c2_veskDown },
      { key: 'c2_j_sealed', done: !!f.c2_done || this.story.index > this.pos },
    ].filter((l) => l.done);
  }
}
