// Chapter 4 — "The Dig" (Desert Island).
//
// Baldino sent Twinsen south to learn what the shell is. Kesh, the island's village, distrusts anyone off
// the project's ferry: restarting the wind-pump earns Mother Tarra's trust and the name of Professor Ilka, who
// found the first crystals and was sacked for it. The pump (ADV-2) is found out, not told: Brosk blames the test
// bore's tremors; Sani hears it from the roof (at each gust two gears clack and one grinds). At the tower each gust
// shows it: the sound gears rock, the jammed one shudders and spits sand (Listen there brings the next gust at once).
// The ball knocks the jammed one loose; a sound gear only rings (a line, then a toast; Sani's hint grows). Then the
// pump lifts water and it sprays from a pipe joint the tremors shook apart (Brosk was half right): push it home and
// the oasis fills. Any order: the pump can be fixed before Tarra asks. Hesk's sand-yacht needs rope from the pier
// before it can fly. Ilka's notebook — the dig's gate code — sits on the foreman's desk at the research post: go
// in during one of the sandstorms that blind the drones and send the gate guard indoors. At the dig the player
// enters the code on the keypad (three worn keys, three orders: the notebook says which; a wrong one buzzes).
// The project dug Temple-Park down to the Temple of Bù's gate (three terraces, crystal mites);
// five stone discs stand round its door, like the five vents carved over it; only the three with heat behind them
// open it (crystals crust those: they grow where heat leaks, as Ilka said and a crack on the way down shows); a
// cold disc shuts the others again. Ilka waits at the rim with hints that grow with his mistakes. Inside the
// temple (src/game/temple.js) a great carving shows the shell and its vents, which the project is closing (that
// is why two discs were cold). Dallan throws them out — but he knows.
// → chapter 5 (Steam and Sand): open the vent under this island without boiling Kesh.
import { ChapterBase } from './base.js';
import { YACHT_ROUTES } from '../keshlife.js';
import { IH } from '../ihomes.js';
import '../text/ch4.js';
import '../text/stuck190.js';
import { alongPoint } from './edgereach.js';
import { openCloseup, CLOSEUP_W1 } from '../closeup613.js';   // (CLOSEUP-613 wave 1: the keypad enlarged; ?closeup613w1=old: the menu of three orders)
import { paintKey, CTRL_W1 } from '../closeup613w1.js';
import { TestThread } from './digtest.js';
import { P205 } from '../puzzles205.js';   // (PUZZLES-205, ?puzzles205=1: Doran asleep against Hesk's rope)
import '../text/puzzles205.js';
import * as THREE from 'three';
import { revealBeat, solidAt } from './revealcam.js';
import { LISTEN613C } from '../px613c.js';
import { FLOW613B, FLOW1612 } from '../hint613.js';   // (FLOW-613 wave 2)   // (PX-613C #10: the Listen's camera beat on the gears, and its repeat lines)
import { SWEEP35 } from '../sweep35.js';   // (SWEEP-35: Ilka at the rim while the lightning is the step; ?sweep35=old)
import '../text/sweep35.js';
import { TEMPLE163 } from '../temple161plan.js';
import { CLEAR4 } from '../clear4.js';   // (CLEAR-4, ?clear4=old: every step says where and what; Doran's way on the first talk)
import '../text/clear4.js';
import { DISCAIM, isDigDisc } from '../discaim2012.js';   // (DISCAIM-2012: a throw at a disc is answered by that disc; ?discaim2012=old)
import { GEARAIM, isPumpGear } from '../gearaim2212.js';   // (GEARAIM-2212: a throw at a gear is answered by that gear; ?gearaim2212=old)
import { regionOf } from '../travel.js';   // (TEMPLE-163, ?temple163=old: the temple's part of the chapter in story/temple163.js)
import { GuardWalk, GUARDWALK } from './guardwalk1912.js';   // (GUARD-WALK-1912: the gate guard walks to the bunk cabin in a storm and back; ?guardwalk=old)
import { ROPE_STOP } from '../desertfix2312.js';   // (DESERTFIX-2312 part 11: sent back at the dig's shut gate under a fade)
import { SPELLSUNIQUE } from '../spellsunique.js';   // (SPELLS-UNIQUE-2112: the floor's whole width counts as the bottom, for the fan of discs)
const T163_IN = ['butemple', 'bu_cata', 'bu_old'];
// (DIGGATE-2112: the rim rope now closes round to the gate, desert.js; ?diggate2112=old: as before)
const DIGGATE2112 = typeof location === 'undefined' || !/[?&]diggate2112=old\b/.test(location.search);

const STORM_PERIOD = 50, STORM_LEN = 28; // (CH4-STORM: the calm between storms 45 → 22 s) // seconds (game time) between storms, and how long one blows
const CODES = ['c4_code_147', 'c4_code_417', 'c4_code_741'];   // the keypad: three orders of its worn keys (the notebook: 4-1-7)
const OFFICE = 'ih_post_cabin0';   // (the post's office inside: ihomes.js, the door of the post's first cabin)

export class Dig extends ChapterBase {
  get D() { return this.game.rooms.desert; }
  // CAMPAIGN-4: the bore test at the post's stand, and its cost in chapter 5 (digtest.js; one thread for both chapters)
  get test() { return (this.story._dt ||= new TestThread(this.story)); }
  get T() { return this.game.rooms.butemple; }
  get gw() { return (this._gw ||= new GuardWalk(this)); }
  inD() { return this.game.room?.id === 'desert'; }
  seals() { return [0, 1, 2].filter((i) => this.f['c4_seal' + i]).length; }
  // where Hesk waits by his parked yacht ('camp', 'dig'): off its port side, clear of the hull and the outrigger wheel,
  // facing it — where he steps off at the end of a ride while Twinsen steps off to starboard (desert.js ride). (He stood
  // 1.4 m east, 1.6 m south of its middle whichever way it was parked: at the camp in its port wheel, at the dig in its
  // bowsprit; and after a ride he stayed in the hull where he had sat, as he stops to face Twinsen while he is near.)
  // The yacht is parked on the heading of its route's last stretch (desert.js placeAt).
  heskByYacht(key) {
    const p = this.D.yacht.spot(key), P = YACHT_ROUTES[{ camp: 'toCamp', dig: 'toDig' }[key]];
    if (!p || !P) return p ? { x: p.x + 1.4, z: p.z + 1.6, a: Math.PI } : null;
    const a = P[P.length - 2], b = P[P.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const fx = (b[0] - a[0]) / l, fz = (b[1] - a[1]) / l;   // its bow's way; its port side (local +z) is (−fz, fx)
    const x = p.x - fz * 2.7 - fx * 0.3, z = p.z + fx * 2.7 - fz * 0.3;
    return { x, z, a: Math.atan2(p.x - x, p.z - z) };
  }
  // the foreman's desk in the post's office (its room, once built): where he stands before it
  deskSpot() { return this.game.regions?.built(OFFICE) ? IH[OFFICE]?.front?.desk || null : null; }
  // (DESK-1812: the desk while its notebook waits, so the office's own looks give way to it: ihomes.js)
  deskLive() { const f = this.game.flags, d = this.deskSpot(); return this.isCur() && d && f.c4_ilka && !f.c4_notebook && this.game.room?.id === OFFICE ? d : null; }
  // where Ilka waits once she has her notebook back: outside the dig's gate, out of the keypad's way
  ilkaRim() {
    const dg = this.D.dig, g = dg.gate, dx = g.x - dg.x, dz = g.z - dg.z, a = Math.atan2(dz, dx) + 0.12, r = Math.hypot(dx, dz) + 2.4;
    const x = dg.x + Math.cos(a) * r, z = dg.z + Math.sin(a) * r;
    return { x, z, a: Math.atan2(dg.x - x, dg.z - z) };
  }

  // ---------------------------------------------------------------- cast
  npcDefs() {
    const S = this.D?.npcSpots || {};
    const at = (k) => S[k] || { x: 0, z: 0, a: 0, pending: true };
    const def = (id, char, spot, color) => ({ id, name: 'n_' + id, char, color, x: at(spot).x, z: at(spot).z, angle: at(spot).a, ...(S[spot] ? {} : { pending: true }) });
    return [
      def('hesk', 'hesk', 'hesk', '#ffc890'), def('tarra', 'tarra', 'tarra', '#f0c0e0'), def('ilka', 'ilka', 'ilka', '#e8e0b0'),
      def('dallan', 'dallan', 'dallan', '#a8e0e8'), def('dkid', 'desertkid', 'kid', '#ffe0a0'), def('dtrader', 'desertTrader', 'trader', '#a8d8f0'),
      def('weaver', 'weaver', 'weaver', '#ffb0c0'),
    ];
  }
  enemyDefs() {
    const D = this.D;
    if (!D) return [];
    const P = D.post.patrol, n = P.length, h = Math.floor(n / 2);
    const calm = () => this.test.calm();   // (CAMPAIGN-4: Dallan's "he's with me" while Twinsen is his hand at the test)
    const out = [
      { id: 'pdrone1', kind: 'drone', group: 'dpost', x: P[0][0], z: P[0][1], patrol: P, wp: 1, calm, when: (f) => this.isCur(f) && !f.c4_done },
      { id: 'pdrone2', kind: 'drone', group: 'dpost', x: P[h][0], z: P[h][1], patrol: P, wp: (h + 1) % n, calm, when: (f) => this.isCur(f) && !f.c4_done },
      { id: 'pguard1', kind: 'guard', group: 'dpost', x: P[n - 1][0], z: P[n - 1][1], patrol: [...P].reverse(), wp: 1, calm, when: (f) => this.isCur(f) && !f.c4_done },
      { id: 'pgdog1', kind: 'gdog', coat: 'greybrown', group: 'dpost', x: P[h][0], z: P[h][1], patrol: [...P].reverse(), wp: (n - h) % n, calm, when: (f) => this.isCur(f) && !f.c4_done },
    ];
    // crystal mites on the lower terraces
    const dg = D.dig;
    // (SPELLS-UNIQUE-2112: crystal-shelled, on the terrace before their nest at the head of the last ramp, holding it:
    //  only the lightning breaks them, desert.js R.dig.nest, story/spells613.js; ?spellsunique=old: where they wandered)
    if (dg.nest) dg.nest.homes.forEach((p, i) => out.push({ id: 'dmite' + i, kind: 'mite', x: p.x, z: p.z, shell: true, guard: { r: 3.4 }, when: (f) => this.isCur(f) && !!f.c4_digOpen }));
    else [[10, 1.3], [10, 3.6], [6, 5.2]].forEach(([r, a], i) => out.push({ id: 'dmite' + i, kind: 'mite', x: dg.x + Math.cos(a) * r, z: dg.z + Math.sin(a) * r, when: (f) => this.isCur(f) && !!f.c4_digOpen }));
    // and two more got into the temple through the project's cut
    // (TEMPLE-163: the hall's two by the carving move to the catacombs — the station hall stays a quiet place to learn the cart)
    if (!TEMPLE163) (this.T?.mites || []).forEach((p, i) => out.push({ id: 'tmite' + i, kind: 'mite', group: 'butemple', shell: true, x: p.x, z: p.z, when: (f) => this.isCur(f) && !!f.c4_seals3 && !f.c4_carving }));
    out.push(...(this.story.t163?.enemyDefs((f) => this.isCur(f)) || []));   // (TEMPLE-163: the catacombs' two)
    return out;
  }
  place(id) {
    const f = this.f;
    const mine = ['hesk', 'tarra', 'ilka', 'dallan', 'dkid', 'dtrader', 'weaver'];
    if (!this.reached()) return mine.includes(id) ? null : undefined;
    if (!mine.includes(id) && id !== 'guard' && id !== 'doran') return undefined;
    const D = this.D, S = D.npcSpots;
    switch (id) {
      case 'hesk': {
        const y = f.c4_yacht || 'village';
        if (y === 'village') return S.hesk;
        return this.heskByYacht(y);
      }
      case 'tarra': return S.tarra;
      case 'ilka':
        if (f.c4_seals3 && this.T) return this.T.npcSpots.ilka;   // (she follows him into the temple)
        if (f.c4_notebook && D.dig) return this.ilkaRim();          // (and waits at the dig before that)
        return S.ilka;
      case 'dallan': {
        if (f.c4_carving && this.T) return this.T.npcSpots.dallan;
        const tp = this.test.place(id); if (tp !== undefined) return tp;   // (CAMPAIGN-4: at the test stand's wire)
        return S.dallan;
      }
      case 'guard': return GUARDWALK ? this.gw.place(S.guard) : this.stormy ? null : S.guard;
      // (in the cool room's doorway once it draws: kesh.js; P81: once the pump runs, down at the oasis's rim, hands in the
      //  water — what Tarra hears, and the village's first change a returning player sees)
      case 'dkid': return this.story.kesh?.saniSpot() || (f.c4_pump && D.oasis ? this.saniAtOasis(D.oasis) : S.kid);
      case 'dtrader': return S.trader;
      case 'weaver': return S.weaver;
      // (0.85 m in from the pier's rope rail at dock.z + 1.75: at + 1.4 his body stood through the rail)
      // (PUZZLES-205: once Hesk has asked for the rope, Doran has dozed off with his back against it, until it is taken;
      //  eased out from under him in Discreet he sleeps on there)
      case 'doran': return this.doranDozing() ? this.doranAtRope() : { x: D.dock.x + 1.2, z: D.dock.z + 0.9, a: Math.PI / 2 };
      // everyone else stays where the earlier chapters left them
    }
    return undefined;
  }

  // Sani at the full oasis: on its north rim, facing the water, the full pond (r + 0.8) under his hands (touchWater reaches
  // 0.6 m out). North, between the rounds' oasis stops (walkrounds.js: Safi's 3.4 m west, Tamu's 3.5 m east): toward his
  // own spot he took Safi's place and the two were pushed apart, 0.7 m short of it (tests/p81-revisits.mjs)
  saniAtOasis(O) {
    if (O.sani) return { x: O.sani.x, z: O.sani.z, a: O.sani.a, anim: 'touchWater' };   // (DESERT-1812 D1: his place on the pool's north end, the room's: desert.js)
    return { x: O.x, z: O.z + O.r + 1.1, a: Math.PI, anim: 'touchWater' };
  }

  // ---------------------------------------------------------------- arrival
  begin() {
    const g = this.game, D = this.D;
    g.world.station?.setSealed?.(true, true);   // (SHAFT-CITADEL: Vesk sealed the shaft at Citadel's station at the end of chapter 3)
    g.enterRoom('desert', D.dock, true);
    g.hero.hasBall = true;
    this.test.begin4();   // (CAMPAIGN-4: a game that reaches chapter 4 now has the bore test ahead)
    D.ferry?.setVisible?.(true);
    this.story.refreshCast({ walk: true });
    this.chain([['narrator', 'c4_arrive'], ['doran', 'c4_doran_1'], ['hero', 'c4_tw_arrive']], () => {
      this.f.c4_started = true;
      g.updateObjective(); g.save(false);
    });
  }

  // ---------------------------------------------------------------- interaction
  interactables(consider, dist) {
    const g = this.game, f = this.f, D = g.regions?.built('desert'), h = g.hero;   // (LAZY-REGIONS: read each frame: never builds)
    // (TEMPLE-163: the relief answers through story/temple163.js — a hint before the model, then this same readCarving)
    if (!TEMPLE163 && this.isCur() && g.room?.id === 'butemple' && f.c4_seals3 && !f.c4_carving && this.T) {
      consider(dist(this.T.carving.x, this.T.carving.z), 2.2, { kind: 'c4carve', label: 'p_carving' });
      // (STUCK-190: the relief is 6.8 m wide on its dais: it answers in front of any part of it, not only its middle)
      const p = alongPoint(g.hero.pos.x, g.hero.pos.z, this.T.carving.x, this.T.carving.z, 2.8);
      consider(dist(p.x, p.z), 1.9, { kind: 'c4carve', label: 'p_carving' });
    }
    // (DESERT-BAR: the notebook is on the foreman's desk inside the post's office, the cabin's own room (ihomes.js). It was
    //  taken from a spot 0.8 m before the office door, inside the door's own way in: walking up to it took him indoors to
    //  an office with no notebook)
    const desk = this.deskSpot();
    if (this.isCur() && desk && f.c4_ilka && !f.c4_notebook && g.room?.id === OFFICE) consider(dist(desk.x, desk.z), 1.5, { kind: 'c4desk', label: 'p_desk' });
    if (this.isCur()) this.test.interactables(consider, dist);
    if (!this.isCur() || !this.inD()) return;
    // the wind-pump: listen at the tower while it is jammed; push the shaken joint home while it sprays
    const pu = D.pump;
    if (f.c4_started && pu.state === 'jammed') consider(dist(pu.x, pu.z), 3.7, { kind: 'c4listen', label: 'p_listen' });
    if (pu.state === 'leak') consider(dist(pu.joint.x, pu.joint.z), 1.5, { kind: 'c4joint', label: 'p_push' });
    if (f.c4_heskAsk && !f.c4_rope) consider(dist(D.rope.x, D.rope.z), 1.4, { kind: 'c4rope', label: this.doranOnRope() && h.behaviour === 'discreet' ? 'p205_p_ease' : 'p_rope' });
    if (f.c4_ilka && !f.c4_notebook && !this.deskSpot()) consider(dist(D.post.desk.x, D.post.desk.z), 1.5, { kind: 'c4desk', label: 'p_desk' });   // (only if the office has no room)
    if (!f.c4_digOpen) consider(dist(D.dig.gate.x, D.dig.gate.z), 1.8, { kind: 'c4gate', label: 'p_code' });
    // the carving over the temple's door (five vents breathing), from the bottom of the dig
    if (f.c4_digOpen && !f.c4_seals3 && h.pos.y < D.dig.bottomY + 1) consider(dist(D.dig.carvings.x, D.dig.carvings.z), 1.6, { kind: 'c4lintel', label: 'p_carving' });
  }
  // the temple: its gate at the bottom of the dig, once the seals are open
  doors() {
    const D = this.game.regions.built('desert');   // (a door on Desert Island: once it is built)
    if (this.f.c4_seals3 && D?.dig?.door && this.game.regions.has('butemple')) return [{ region: 'desert', x: D.dig.door.x, z: D.dig.door.z, r: 1.3, room: 'butemple' }];
    return [];
  }
  exitTo(to) {
    const D = to === 'bu-out' ? this.D : null;
    if (to === 'bu-out' && D) { const c = D.dig.carvings; return { room: 'desert', x: D.dig.x, z: D.dig.z, a: Math.atan2(D.dig.x - c.x, D.dig.z - c.z) }; }   // (out at the middle of the dig floor, clear of the gate)
    return null;
  }
  interact(it) {
    const g = this.game, f = this.f, D = g.regions?.built('desert');   // (LAZY-REGIONS: its things exist only once built)
    if (this.test.interact(it)) return true;
    switch (it.kind) {
      case 'c4rope':
        if (this.doranOnRope()) return this.ropeUnderDoran();
        this.takeRope();
        return true;
      case 'c4desk':
        f.c4_notebook = true; g.found('notebook', 'c4_toast_notebook');
        this.story.refreshCast({ walk: true });   // (Ilka goes to wait at the dig)
        this.chain([['hero', 'c4_desk_1'], ['hero', 'c4_dallan_note']], () => { g.updateObjective(); g.save(false); });
        return true;
      case 'c4gate':
        // without the code he only sees the worn keys; with the notebook he enters it himself
        if (!f.c4_notebook) { this.chain([['hero', 'c4_gate_locked']], () => { if (!f.c4_worn) { f.c4_worn = true; g.save(false); } }); return true; }
        // (CAMPAIGN-4: the barrier runs off the post's line, cut while the bore test is on)
        if (this.test.gateDark()) { this.chain([['hero', 'dt_keypad_dark']], () => { if (!f.dt_dark) { f.dt_dark = true; g.updateObjective(); g.save(false); } }); return true; }
        if (CLOSEUP_W1) { this.keypadCloseup(); return true; }
        g.openMenu('c4_keypad', CODES.map((key) => ({ key })), (it) => this.enterCode(it.key));
        return true;
      case 'c4listen': {
        let key = f.c4_gearMiss ? 'c4_listen_miss' : f.c4_sani ? 'c4_listen_sani' : 'c4_listen_1';
        // (PX-613C #10, PX-AUDIT-612: the same line at every listen. A listen that would say the line just said says one
        //  of two others instead, in turn; nothing saved. ?listen613c=old)
        if (LISTEN613C) {
          if (key === this._listenKey) key = (this._listenN = ((this._listenN || 0) % 2) + 1) === 1 ? 'c4_listen_r1' : 'c4_listen_r2';
          else this._listenKey = key;
        }
        const beat = LISTEN613C ? this.listenBeat(D.pump) : null;
        this.chain([['hero', key]], () => { beat?.release(1.4); D.pump.gustNow(); if (!f.c4_listened) { f.c4_listened = true; g.updateObjective(); g.save(false); } });
        return true;
      }
      case 'c4joint':
        g.hero.act('use', 0.8, () => { if (!f.c4_joint) this.fixJoint(); }, 0.4);
        return true;
      case 'c4lintel': this.chain([['hero', 'c4_lintel']], () => { f.c4_lintel = true; g.save(false); }); return true;
      case 'c4carve': this.readCarving(); return true;
    }
    return false;
  }
  // PX-613C #10 (PX-AUDIT-612, chapter 4: at Listen the play camera kept the gearbox out of frame, behind the water tank
  // and a palm's fronds): a short camera beat looks at the three gears from the open ground west of the tower, where the
  // gearbox faces (the palm there is already left out, desert.js ADV-2), off to the south of the row (north when he
  // stands in that line), and a gust comes while it holds. Only a camera beat (revealcam.js): the line, input,
  // pause and the hand-back are as for every beat; off under ?nocine and the tests' fixed stepping. Returns it, or null.
  listenBeat(pump) {
    const g = this.game, G = pump?.gears;
    if (!G || G.length < 3) return null;
    // (out west of the row and off to one side, so the gears stand clear)
    // (the other side if that spot is inside something solid)
    const mid = G[1], at = (sd) => { const x = mid.x - 3.9, z = mid.z + sd * 3.0; return { x, z, y: Math.max(mid.y + 0.8, (g.physics?.groundAt(x, z) ?? -Infinity) + 1.1) }; };
    // (the south side first: open sand, no palm in the frame; the north side when he stands in that line or it is solid)
    const h = g.hero.pos, inLine = (c) => {
      const dx = mid.x - c.x, dz = mid.z - c.z, L2 = dx * dx + dz * dz, t = ((h.x - c.x) * dx + (h.z - c.z) * dz) / L2;
      return t > 0 && t < 1 && Math.hypot(h.x - c.x - dx * t, h.z - c.z - dz * t) < 0.8;
    };
    let c = at(-1);
    if (inLine(c) || solidAt(g, c.x, c.y, c.z)) c = at(1);
    const { x, y, z } = c;
    const beat = revealBeat(g, { in: 0.7 });
    if (!beat) return null;
    const pos = new THREE.Vector3(x, y, z), look = new THREE.Vector3(mid.x, mid.y - 0.1, mid.z);
    beat.show(() => ({ pos, look, fov: 42 }), 0.7);
    pump.gustNow?.();
    return beat;
  }
  talk(npc) {
    const g = this.game, f = this.f, id = npc.def.id;
    if (!this.isCur()) return false;
    if (this.test.talk(npc)) return true;   // (CAMPAIGN-4: Dallan at the test stand)
    const c = (lines, done) => { this.chain(lines, done); return true; };
    switch (id) {
      case 'doran':
        // (PUZZLES-205: asleep against the rope he only snores; after the rope he dreams, or grumbles if he was woken)
        if (this.doranOnRope() && CLEAR4) {
          // (CLEAR-4: the first talk says the way, in Twinsen's thought; the key toasts at every talk until he is Discreet)
          const first = !this._cl4Asleep; this._cl4Asleep = true;   // (a tug first, then a talk: the way is still said once)
          return c([['doran', 'p205_doran_snore'], ...(first ? [['hero', 'cl4_tw_asleep']] : [])], () => this.doranKey());
        }
        if (this.doranOnRope()) return c([['doran', 'p205_doran_snore'], ...(f.p205_tug ? [] : [['hero', 'p205_tw_asleep']])]);
        if (this.doranDozing()) return c([['doran', 'p205_doran_dream']]);
        if (P205 && f.p205_woke) return c([['doran', 'p205_doran_after']]);
        return c([['doran', 'c4_doran_1']]);
      case 'dkid': case 'dtrader': { const l = this.keshLines(id); return l.length ? c(l, () => g.updateObjective()) : false; }
      case 'weaver': return c([['weaver', f.c4_pump ? 'c4_weaver_2' : 'c4_weaver_1']]);
      case 'tarra':
        // (the pump started before she asked: straight to her trust)
        if (!f.c4_pumpTask && f.c4_pump) return c([['tarra', 'c4_tarra_early'], ['hero', 'c4_tw_tarra1'], ['tarra', 'c4_tarra_4'], ['tarra', 'c4_tarra_5']], () => { f.c4_pumpTask = true; f.c4_trust = true; g.updateObjective(); g.save(false); });
        if (!f.c4_pumpTask) return c([['tarra', 'c4_tarra_1'], ['hero', 'c4_tw_tarra1'], ['tarra', 'c4_tarra_2'], ['tarra', f.c4_gear1 ? 'c4_tarra_leak' : 'c4_tarra_2b']], () => { f.c4_pumpTask = true; g.updateObjective(); g.save(false); });
        if (!f.c4_pump) return c([['tarra', f.c4_gear1 ? 'c4_tarra_leak' : 'c4_tarra_wait']]);
        if (!f.c4_trust) return c([['tarra', 'c4_tarra_3'], ['tarra', 'c4_tarra_4'], ['tarra', 'c4_tarra_5']], () => { f.c4_trust = true; g.updateObjective(); g.save(false); });
        return c([['tarra', 'c4_tarra_idle']]);
      case 'hesk': return this.talkHesk(c);
      case 'ilka':
        if (f.c4_seals3) return c([['ilka', 'c4_ilka_c3']]);
        if (!f.c4_ilka) {
          return c([['ilka', 'c4_ilka_1'], ['hero', 'c4_tw_ilka1'], ['ilka', 'c4_ilka_2'], ['ilka', 'c4_ilka_3'], ['ilka', 'c4_ilka_4'], ['hero', 'c4_tw_ilka2'], ['ilka', 'c4_ilka_5']], () => {
            f.c4_ilka = true; this.stormT = STORM_PERIOD - 8; g.updateObjective(); g.save(false);
          });
        }
        if (!f.c4_notebook) return c([['ilka', 'c4_ilka_wait']]);
        // at the dig: a hint that grows with his mistakes, never more than the next step
        // (SWEEP-35: while Bersimon's lightning is the step she points to it, not down; after her fork, no second "My notebook!")
        if (!f.c4_digOpen && SWEEP35 && this.story.sp613?.c4Need?.()) return c([['ilka', f.a_pearl ? 'sw35_ilka_pearl' : 'sp_c4_ilka2']]);
        if (!f.c4_digOpen) return c([['ilka', SWEEP35 && g.hero.arms?.fork ? 'sw35_ilka_dig' : 'c4_ilka_dig']]);
        if (!f.c4_bottom) return c([['ilka', 'c4_ilka_down']]);
        return c([['ilka', f.c4_coldHits ? 'c4_ilka_h2' : 'c4_ilka_h1']]);
      case 'guard': return c([['guard', 'c4_guard_1']]);
      case 'dallan': return c([['dallan', f.c4_carving ? 'c4_dallan_3' : 'c4_guard_1']]);
    }
    return false;
  }
  // Hesk drives wherever the story needs (and back to the village)
  talkHesk(c) {
    const f = this.f, at = f.c4_yacht || 'village';
    if (!f.c4_trust) return c([['hesk', 'c4_hesk_idle']]);
    if (!f.c4_rope) return c([['hesk', f.c4_heskAsk ? 'c4_hesk_wait' : 'c4_hesk_1'], ...(f.c4_heskAsk ? [] : [['hesk', 'c4_hesk_rope']])], () => { f.c4_heskAsk = true; if (P205) this.story.refreshCast({ walk: true }); this.game.updateObjective(); });   // (PUZZLES-205: Doran to his nap on the coil)
    let to = null, key = null, line = null;
    if (at === 'village' && !f.c4_ilka) { to = 'camp'; key = 'toCamp'; line = f.c4_rode ? 'c4_hesk_camp' : 'c4_hesk_2'; }
    else if (at === 'village' && f.c4_ilka) { to = 'dig'; key = 'toDig'; line = 'c4_hesk_dig'; }
    else if (at === 'camp') { to = 'village'; key = 'campToVillage'; line = 'c4_hesk_village'; }
    else if (at === 'dig') { to = 'village'; key = 'toVillage'; line = 'c4_hesk_village'; }
    if (!to) return c([['hesk', 'c4_hesk_idle']]);
    return c([['hesk', line]], () => this.ride(key, to));
  }
  // ---------------------------------------------------------------- PUZZLES-205: the rope under a sleeping Doran
  // Hesk sends him to the coil on the pier; Doran, who waits there for him, has dozed off with his back against it. A tug
  // (Normal or Athletic) only makes him grip it in his sleep; the second tug says to go gently and shows the Discreet key;
  // in Discreet it eases out from under him and he sleeps on; Aggressive, or a third tug, wakes him and he lets it go.
  // Flags: p205_tug (tugs so far), p205_woke / p205_sneak (how it ended); c4_rope is the rope taken, in both modes.
  doranOnRope() { const f = this.f; return P205 && this.isCur() && !!f.c4_heskAsk && !f.c4_rope && !f.p205_woke; }
  doranDozing() { return this.doranOnRope() || (P205 && this.isCur() && !!this.f.p205_sneak); }
  // sat on the planks with his back to the coil, facing along the pier toward the land (the doze pose leans back)
  doranAtRope() { const R = this.D?.rope; return R ? { x: R.x - 0.55, z: R.z, a: -Math.PI / 2, anim: 'doze' } : null; }
  ropeUnderDoran() {
    const g = this.game, f = this.f, h = g.hero, beh = h.behaviour;
    if (beh === 'discreet') {
      h.act('use', 1.2, () => { f.p205_sneak = true; this.takeRope([['hero', 'p205_tw_sneak']]); }, 0.6);
      return true;
    }
    const n = beh === 'aggressive' ? 3 : (f.p205_tug = (f.p205_tug || 0) + 1);
    h.act('use', 0.6, null, 0.3);
    if (n >= 3) {
      f.p205_woke = true;
      const d = this.npc('doran'); if (d) d.forceAnim = null;
      this.chain([['doran', 'p205_doran_woke']], () => this.takeRope());
      return true;
    }
    // (CLEAR-4: the Discreet key from the first tug, not only after the second)
    if (n === 1) this.chain([['doran', 'p205_doran_grip'], ['hero', 'p205_tw_tug1']], () => { if (CLEAR4) this.doranKey(); g.save(false); });
    else this.chain([['doran', 'p205_doran_grip2'], ['hero', 'p205_tw_tug2']], () => { if (CLEAR4) this.doranKey(); else g.hud.toast('tut_discreet', { k: g.hud.key('b4') }, 4200); g.save(false); });
    return true;
  }
  // CLEAR-4: the way under a sleeping Doran, with its keys (Discreet, then the use key at the rope), unless he is Discreet
  doranKey() {
    const g = this.game;
    if (g.hero.behaviour !== 'discreet') g.hud.toast('cl4_toast_doran', { k: g.hud.kref('b4'), e: g.hud.kref('interact') }, 4600);
  }
  // CLEAR-4: is he on Desert Island. Outdoors, the area he is in (Citadel's is no room); indoors, the last area he was out
  // in (update() keeps it: a room's own region is not known for every room), or, right after a load indoors, travel.js's
  // regionOf (the School's entrance hall and practice room, which it counts as Citadel's, are the island's)
  onDesert() {
    const g = this.game, R = g.room;
    if (!R) return false;
    if (R.outdoor) return R.id === 'desert';
    if (this._out) return this._out === 'desert';
    return /^school/.test(R.id) || regionOf(g) === 'desert';
  }
  takeRope(lines = []) {
    const g = this.game, f = this.f, D = g.regions?.built('desert');
    f.c4_rope = true; D?.rope.setVisible(false); g.found('ropecoil', 'c4_toast_rope');
    this.chain([...lines, ['hero', 'c4_rope_got']], () => { if (P205) this.story.refreshCast({ walk: true }); g.updateObjective(); g.save(false); });
  }

  ride(key, to) {
    const g = this.game, f = this.f, D = this.D;
    const hesk = this.npc('hesk');
    g.setState('cutscene');
    // (held by the ride: his round let go of him once Twinsen was 40 m from its mark and put him back on it, so half way
    //  he vanished from the yacht and stood again in the village, then popped up at the camp: roomlife.js castBlock)
    if (hesk) hesk.controlled = true;
    g.cutscene = () => { if (hesk) { hesk.pos.set(g.hero.pos.x - 0.9, g.hero.pos.y, g.hero.pos.z - 0.4); hesk.sync(); } };
    D.yacht.ride(key, g.hero, () => {
      g.cutscene = null;
      if (hesk) hesk.controlled = false;
      f.c4_yacht = to; f.c4_rode = true;
      if (hesk && to !== 'village') hesk.placeAt(this.heskByYacht(to));   // (he steps off to port as Twinsen does to starboard)
      g.setState('play');   // (first: in the ride's state the cast is placed at once, and Hesk stepped 3 m off the yacht)
      this.story.refreshCast({ walk: true });
      g.updateObjective(); g.save(false);
    });
  }

  // ---------------------------------------------------------------- the ball: the pump's gears and the dig's discs
  ballHit(p) {
    const g = this.game, f = this.f;
    if (!this.isCur() || !this.inD()) return false;
    // the pump (from his arrival on: he may fix it before Tarra asks): the jammed gear frees, a sound one rings. The
    // gears sit close together, so the nearest one the ball reaches is the one struck
    if (f.c4_started && !f.c4_gear1) {
      // (GEARAIM-2212: their reaches overlap, so a throw aimed at one of them is answered by that one alone: gearaim2212.js)
      const at = GEARAIM && g.ball?.state === 'fly' && isPumpGear(g.ball.aimT) ? g.ball.aimT : null;
      let tg = null, bd = 1e9;
      for (const t of g.room.ballTargets) {
        if ((t.gear == null && t.gearOk == null) || (at && t !== at)) continue;
        const d = Math.hypot(p.x - t.x, p.y - t.y, p.z - t.z);
        if (d <= (t.r || 0.8) + 0.15 && d < bd) { bd = d; tg = t; }
      }
      if (tg?.gear != null) { tg.done = true; this.freeGear(); return true; }
      if (tg) { this.soundGear(tg); return true; }
    }
    // (DISCAIM-2012: what the flying ball was thrown at. A throw at a disc is answered by that disc alone, one at a mite
    //  by none, so a ball passing a cold disc on its way, or bent onto it, no longer shuts the open ones. A throw with
    //  no target is as before: src/game/discaim2012.js)
    const B = g.ball, aimed = DISCAIM && B?.state === 'fly' ? B.aimT : null;
    const answers = (tg) => {
      if (!aimed || (tg.seal == null && tg.cold == null)) return true;
      if (isDigDisc(aimed)) return tg === aimed;
      return !aimed.pos;   // (an enemy has a pos: no disc answers a throw at one)
    };
    for (const tg of g.room.ballTargets) {
      if (tg.done || tg.gear != null || tg.gearOk != null || Math.hypot(p.x - tg.x, p.y - tg.y, p.z - tg.z) > (tg.r || 0.8) + 0.15) continue;
      if (!answers(tg)) continue;
      // (the discs answer once he is down there and has seen them: a ball thrown at a mite on the terraces above
      // mustn't count a cold disc he hasn't met yet)
      // (a disc is struck on its carved face, from the floor's side, not by a ball grazing past it from behind)
      //  (SPELLS-UNIQUE-2112: its face turned toward the last ramp's foot, desert.js `face`; else toward the middle, as before)
      if ((tg.seal != null || tg.cold != null) && this.D && (tg.face ? (p.x - tg.x) * tg.face.x + (p.z - tg.z) * tg.face.z + 0.15 : (p.x - tg.x) * (this.D.dig.x - tg.x) + (p.z - tg.z) * (this.D.dig.z - tg.z)) < 0) continue;   // (on the turned face: a frame's step may land the ball a hair inside the disc)
      if (tg.seal != null && f.c4_digOpen && f.c4_bottom) { tg.done = true; this.openSeal(tg.seal); return true; }
      if (tg.cold != null && f.c4_bottom && !f.c4_seals3) { this.coldHit(tg); return true; }
    }
    return false;
  }
  // the jammed gear knocked loose (its flag is c4_gear1, as in older saves): the train turns, and the water sprays
  // out at the joint the tremors shook apart
  freeGear() {
    const g = this.game, f = this.f, D = this.D, J = D.pump.gears[D.pump.jam];
    f.c4_gear1 = true;
    D.pump.setState(f.c4_joint ? 'running' : 'leak');
    g.audio.play('clang'); g.audio.play('chest'); g.particles.burst(J.x + J.nx * 0.25, J.y, J.z + J.nz * 0.25, '#e8c890', 24, 2.8);
    this.chain([['narrator', 'c4_gear_free'], ['hero', 'c4_leak']], () => { g.updateObjective(); g.save(false); });
  }
  // a sound gear struck while the train is held: it rings and swings back, nothing more (a line, then a toast)
  soundGear(tg) {
    const g = this.game, f = this.f, G = this.D.pump.gears[tg.gearOk];
    G.kick(); g.audio.play('clang'); g.particles.burst(G.x + G.nx * 0.2, G.y, G.z + G.nz * 0.2, '#fff0c0', 6, 1.4);
    f.c4_gearMiss = (f.c4_gearMiss || 0) + 1;
    const done = () => { g.updateObjective(); g.save(false); };
    if (f.c4_gearMiss === 1) this.chain([['hero', 'c4_gear_ok']], done);
    else { g.hud.toast('c4_toast_gearok'); done(); }
  }
  fixJoint() {
    const g = this.game, f = this.f, D = this.D;
    f.c4_joint = true; f.c4_pump = true; D.pump.setState('running');
    g.audio.play('clunk'); g.audio.play('waterRun'); g.audio.play('rumble');
    this.story.refreshCast({ walk: true });   // (P81: Sani goes down to the water: dkid's place)
    this.chain([['narrator', 'c4_pump_runs']], () => { g.updateObjective(); g.save(false); });
  }
  // a gust at the jammed pump: sand and a few sparks from the held gear; the clacks and the grind within earshot
  gust() {
    const g = this.game, D = this.D, P = D.pump, h = g.hero;
    if (!this.isCur() || !this.inD() || P.state !== 'jammed') return;
    const d = Math.hypot(h.pos.x - P.x, h.pos.z - P.z);
    if (d > 45) return;
    const J = P.gears[P.jam];
    const ox = J.x + J.nx * 0.2, oz = J.z + J.nz * 0.2;
    g.particles.burst(ox, J.y - 0.4, oz, '#d8b878', 12, 1.4);   // (sand from its lower teeth)
    g.particles.burst(ox, J.y + 0.45, oz, '#ffd060', 4, 2.4);   // (and sparks off the top)
    if (d < 18 && g.state === 'play') { g.audio.play('gearClack'); g.audio.play('grind'); }   // (not positional: only near, or it would beat over all Kesh)
  }
  // the gate's keypad: three orders of the worn keys; the notebook says which
  // CLOSEUP-613 wave 1: the keypad enlarged, its three worn keys (1, 4, 7) pressed in any order; three presses are a try.
  // Right: the close-up closes and the gate opens as the menu's 4-1-7 did. Wrong: the gate's red light, the buzz and the
  // word (the first, then STUCK-190's), the entry cleared, the screen kept. Nothing new is saved (c4_codeTries as before)
  keypadCloseup() {
    const g = this.game, KEYS = [1, 4, 7];
    let entry = '';
    openCloseup(g, {
      title: 'cuw1_c4_title', note: 'c4_keypad', ctrl: CTRL_W1, paint: paintKey, angle: () => 0,
      parts: () => KEYS.map((n) => ({ value: 0, digit: n, worn: true, num: '' })),
      display: () => ['cuw1_entry', { e: [0, 1, 2].map((i) => entry[i] ?? '–').join('  ') }],
      turn: (i) => {
        entry += KEYS[i]; g.audio.play('tick');
        if (entry.length < 3) return null;
        const key = 'c4_code_' + entry; entry = '';
        if (key === 'c4_code_417') return { close: true, then: () => this.enterCode(key) };
        return this.codeWrong();
      },
    });
  }
  // a wrong code (the menu's and the keypad's): its caption ([speaker, key])
  codeWrong() {
    const g = this.game, f = this.f;
    f.c4_codeTries = (f.c4_codeTries || 0) + 1;
    this.D.dig.gate.flash(false); g.audio.play('deny');
    g.updateObjective(); g.save(false);
    return f.c4_codeTries === 1 ? ['hero', 'c4_code_wrong'] : [null, f.c4_notebook ? 'p190_c4_code2' : 'p190_c4_code2n'];
  }
  enterCode(key) {
    const g = this.game, f = this.f, D = this.D;
    if (key === 'c4_code_417') {
      f.c4_digOpen = true; D.dig.gate.open(); g.audio.play('select'); g.audio.play('door');
      this.story.refreshCast({ walk: true });
      this.chain([['hero', 'c4_gate_open']], () => { g.updateObjective(); g.save(false); });
      return;
    }
    f.c4_codeTries = (f.c4_codeTries || 0) + 1;
    D.dig.gate.flash(false); g.audio.play('deny');
    const done = () => { g.updateObjective(); g.save(false); };
    if (f.c4_codeTries === 1) this.chain([['hero', 'c4_code_wrong']], done);
    else { g.hud.toast(f.c4_notebook ? 'p190_c4_code2' : 'p190_c4_code2n'); done(); }   // (STUCK-190: the second wrong code says where the code is)
  }
  // what Brosk and Sani add about the pump (Kesh's own talk asks first: story/kesh.js)
  keshLines(id) {
    const f = this.f;
    if (!this.isCur() || !f.c4_started) return [];
    if (id === 'dtrader') {
      if (!f.c4_gear1) { const first = !f.c4_brosk; f.c4_brosk = true; this.game.updateObjective(); return first ? [['dtrader', 'c4_trader_1'], ['dtrader', 'c4_trader_1b']] : [['dtrader', 'c4_trader_1b']]; }
      if (!f.c4_pump) return [['dtrader', 'c4_trader_leak']];
      if (!f.c4_broskSaid) { f.c4_broskSaid = true; return [['dtrader', 'c4_trader_2']]; }
      return [];
    }
    if (id === 'dkid') {
      if (!f.c4_gear1) { const first = !f.c4_sani; f.c4_sani = true; this.game.updateObjective(); return [...(first ? [['dkid', 'c4_kid_1']] : []), ['dkid', f.c4_gearMiss ? 'c4_kid_pump2' : 'c4_kid_pump']]; }
      if (!f.c4_pump) return [['dkid', 'c4_kid_leak']];
      return [['dkid', 'c4_kid_2']];
    }
    return [];
  }
  openSeal(i, silent = false) {
    const g = this.game, f = this.f, D = this.D;
    f['c4_seal' + i] = true;
    D.dig.seals[i].setOn(true);
    if (silent) return;
    const n = this.seals();
    g.audio.play('shard'); g.hud.toast('c4_toast_seal', { n });
    if (n >= 3) {
      f.c4_seals3 = true; D.dig.reveal();
      g.audio.play('rumble'); g.camRig.shake(0.3);
      this.story.refreshCast({ walk: true });
      // MAGIC-LEVELS (story/magic.js): the heat that opened the door stays in the ball: level 2, the green ball
      this.chain([['narrator', 'c4_seals_all']], () => this.story.magic.grant(2, { lines: [['hero', 'ml_c4']], same: [['hero', 'ml_c4_same']], done: () => { g.updateObjective(); g.save(false); } }));
    } else { g.updateObjective(); g.save(false); }   // (the count on the HUD follows each disc)
  }
  // a cold disc: a dull thud, and any warm disc already open grinds shut again (the door wants live heat only)
  coldHit(tg) {
    const g = this.game, f = this.f, D = this.D;
    const open = [0, 1, 2].filter((i) => f['c4_seal' + i]);
    for (const i of open) { f['c4_seal' + i] = false; D.dig.seals[i].setOn(false); }
    for (const t of g.room.ballTargets) if (t.seal != null) t.done = false;
    f.c4_coldHits = (f.c4_coldHits || 0) + 1;
    g.audio.play('hitStone'); g.particles.burst(tg.x, tg.y, tg.z, '#bfb2a0', 14, 1.6);
    if (open.length) { g.audio.play('rumble'); g.camRig.shake(0.12); }
    const key = open.length ? 'c4_cold_shut' : 'c4_cold';
    const done = () => { g.updateObjective(); g.save(false); };
    if (f.c4_coldHits === 1) this.chain([['hero', key]], done);
    else if (f.c4_coldHits >= 3) { g.hud.toast(open.length ? 'c4_toast_shut' : 'c4_toast_cold'); g.hud.toast('p190_c4_cold3'); done(); }   // (STUCK-190: the third cold one nearly says it, as Ilka's second word does)
    else { g.hud.toast(open.length ? 'c4_toast_shut' : 'c4_toast_cold'); done(); }
  }
  readCarving() {
    const g = this.game, f = this.f;
    this.chain([['hero', 'c4_carving_1'], ['ilka', 'c4_ilka_c1'], ['ilka', 'c4_ilka_c2'], ['hero', 'c4_tw_cold'], ['hero', 'c4_tw_c1'], ['ilka', 'c4_ilka_c3']], () => {
      f.c4_carving = true;
      this.story.refreshCast({ walk: true });
      this.endTalk();
    });
  }
  // Dallan comes, and the chapter ends (readCarving's second half, as it was; TEMPLE-163: also the way on for a save made
  // between c4_carving and c4_done, from the relief)
  endTalk() {
    const g = this.game, f = this.f;
    this.chain([['dallan', 'c4_dallan_1'], ...(f.dt_strip ? [['dallan', 'dt_dallan_dig']] : []), ['ilka', 'c4_ilka_d1'], ['dallan', 'c4_dallan_2'], ['hero', 'c4_tw_d1'], ['dallan', 'c4_dallan_3'], ['ilka', 'c4_ilka_end']], () => {
      f.c4_done = true;
      g.save(false);
      g.startTransition(() => this.story.nextChapter(), this.story.nextAreas());
    });
  }

  onEnterRoom(id) {
    if (id === 'butemple' && this.isCur() && !this.f.c4_templeSeen) { this.f.c4_templeSeen = true; this.chain([['hero', 'c4_temple_in']], () => this.game.updateObjective()); }
  }

  // ---------------------------------------------------------------- per frame
  // (END-RESUME, base.js: the end saved, the next chapter not begun: on to it after a load)
  endSaved() { return !!this.f.c4_done; }
  update(dt) {
    const g = this.game, f = this.f, D = g.regions?.built('desert');   // (LAZY-REGIONS: a per-frame read never builds the area)
    if (CLEAR4) { const R = g.room; if (!R) this._out = 'citadel'; else if (R.outdoor) this._out = R.id; }   // (CLEAR-4: onDesert)
    if (this.isCur()) this.test.update(dt);
    if (!this.isCur() || !D) return;
    D.pump.onGust ??= () => this.gust();
    // the oasis fills after the pump starts
    if (f.c4_pump && D.oasis.level < 1) D.oasis.setLevel(Math.min(1, D.oasis.level + dt * 0.08));
    // sandstorms, once Ilka has explained them, until the notebook is out
    const storming = f.c4_ilka && !f.c4_notebook;
    if (storming && g.state === 'play') {
      // (GUARD-WALK-1912: the storm's clock waits while the guard is on his way to open the gate)
      if (!(GUARDWALK && this.stormOn && this.gw.holding())) this.stormT = (this.stormT ?? 0) + dt;
      if (this.stormT > STORM_PERIOD) { this.stormT = 0; }
      const on = this.stormT > STORM_PERIOD - STORM_LEN;
      if (on && !this.stormOn && this.inD()) g.hud.toast('c4_toast_storm');
      this.stormOn = on;
    } else if (!storming) this.stormOn = false;
    D.storm.setLevel(this.stormOn ? 1 : 0);
    D.storm.focus = g.hero.pos;
    // the gate guard shelters, and the gate is left open, while the storm blows
    const stormy = D.storm.level > 0.5 && this.stormOn;
    // (GUARD-WALK-1912: he walks to the bunk cabin and back, opening and shutting the gate as he passes it: `stormy` is
    //  "he is inside" from the moment he passes the cabin's door)
    if (GUARDWALK) {
      if (this.gw.update(dt, stormy, D)) { this.stormy = this.gw.inside; this.story.refreshCast({ walk: false }); }
    } else if (stormy !== !!this.stormy) {
      this.stormy = stormy;
      if (stormy) D.post.gate.open(); else if (!f.c4_notebook) D.post.gate.close();
      this.story.refreshCast({ walk: true });
    }
    if (f.c4_notebook && !D.post.gate.isOpen) D.post.gate.open(); // (never trap him inside afterwards)
    // (DIGGATE-2112: a save from before, when he could walk round the shut gate, may stand inside the rim: out at the
    //  gate, never shut in; the code is still his to find)
    if (DIGGATE2112 && !f.c4_digOpen && g.state === 'play' && this.inD() && D.dig?.gate && Math.hypot(g.hero.pos.x - D.dig.x, g.hero.pos.z - D.dig.z) < 16.6) {
      const gs = D.dig.gate, back = () => { g.hero.pos.set(gs.x, g.physics.groundAt(gs.x, gs.z), gs.z); g.hero.vy = 0; };
      // (DESERTFIX-2312 part 11: under a short fade, facing the gate, with his own line at the shut gate while it holds: he
      //  has not got the notebook. It was a jump cut of up to 36 m, in mid-air. ?desertfix2312=old-ropestop)
      if (!ROPE_STOP) back();
      else if (!g.trans) g.startTransition(() => { back(); g.hero.angle = Math.PI / 2; g.hero.onGround = true; g.hero.resetMotion(); g.camRig.snap(); this._sentBack = !f.c4_notebook; });
    }
    if (this._sentBack && !g.trans && g.state === 'play') { this._sentBack = false; this.chain([['hero', 'c4_gate_locked']]); }
    // first steps down into the dig
    const h = g.hero;
    if (f.c4_digOpen && !f.c4_digSeen && g.state === 'play' && this.inD() && h.pos.y < D.dig.bottomY + 3.6 && Math.hypot(h.pos.x - D.dig.x, h.pos.z - D.dig.z) < 13) {
      f.c4_digSeen = true; this.chain([['hero', 'c4_dig_in']]);
    }
    // at the bottom: the warm crack beside the last ramp (the rule, shown safely), then the five discs
    if (f.c4_digOpen && !f.c4_seals3 && g.state === 'play' && this.inD() && h.pos.y < D.dig.bottomY + 0.9) {
      const cr = D.dig.crack;
      // (the last ramp's foot is ~3.6 m from the crack)
      if (!f.c4_crack && cr && Math.hypot(h.pos.x - cr.x, h.pos.z - cr.z) < 6.5) { f.c4_crack = true; this.chain([['hero', 'c4_crack']], () => g.save(false)); }
      // (SPELLS-UNIQUE-2112: anywhere on the floor: the discs face the last ramp's foot, 6.6 m out, and are struck from
      //  there; within 5.6 m of the middle a throw from the foot went unanswered until he had walked in. Else as before)
      else if (!f.c4_bottom && Math.hypot(h.pos.x - D.dig.x, h.pos.z - D.dig.z) < (SPELLSUNIQUE ? 7.6 : 5.6)) { f.c4_bottom = true; this.chain([['hero', 'c4_bottom']], () => { g.updateObjective(); g.save(false); }); }
    }
  }

  applyFlags() {
    if (!this.reached()) return;
    // (LAZY-REGIONS: the flags are set now; what they change in an area goes on it when it is built — at once if it
    //  is: regions.whenBuilt. A load builds the save's area and its chapter's first.)
    this.game.regions.whenBuilt('desert', () => this.applyDesert());
    this.test.applyFlags();   // (CAMPAIGN-4: the stand, the drill, the heat line and the pump's drive as the flags have them)
  }
  applyDesert() {
    const f = this.f, D = this.D;
    // the pump (older saves: c4_gear1 is the jammed gear's flag, c4_gear0/2 no longer matter; c4_pump means it runs)
    D.pump.setState(f.c4_pump ? 'running' : f.c4_gear1 ? 'leak' : 'jammed');
    for (const tg of D.ballTargets) if (tg.gear != null) tg.done = !!(f.c4_gear1 || f.c4_pump);
    if (f.c4_pump) D.oasis.setLevel(1);
    if (GUARDWALK && this.isCur()) { this.gw.snap(!!(this.stormOn && D.storm.level > 0.5), D); this.stormy = this.gw.inside; }   // (GUARD-WALK-1912: a load: where the storm puts him)
    if (f.c4_rope) D.rope.setVisible(false);
    if (f.c4_yacht) D.yacht.placeAt(f.c4_yacht);
    if (f.c4_digOpen) D.dig.gate.open();
    if (f.c4_notebook) D.post.gate.open();
    for (const i of [0, 1, 2]) if (f['c4_seal' + i]) { this.openSeal(i, true); for (const tg of D.ballTargets) if (tg.seal === i) tg.done = true; }
    if (f.c4_seals3) D.dig.reveal();
    D.ferry?.setVisible?.(true);
  }

  // ---------------------------------------------------------------- HUD
  // GUIDE: Kesh's people, the pump, the rope, the post, the dig on Desert Island's map (base.js star)
  markers() {
    const f = this.f, D = this.game.regions?.built('desert');
    if (!this.isCur() || !f.c4_started || !D) return [];
    if (f.c4_seals3 && TEMPLE163 && !f.c4_carving && T163_IN.includes(this.game.room?.id)) return this.story.t163.markers();   // (TEMPLE-163: the next step, or the way to it)
    if (f.c4_seals3) return this.stars(this.game.room?.id === 'butemple' && this.T ? this.T.carving : D.dig.door);   // (STUCK-190: inside the temple, the carving to read)
    if (f.c4_digOpen && f.c4_bottom) return this.stars(D.dig.carvings);
    if (f.c4_digOpen) return this.stars(D.dig);
    const tm = this.test.marker(); if (tm) return this.stars(tm);   // (CAMPAIGN-4: the test stand)
    if (f.c4_notebook) return this.stars(D.dig.gate);
    if (f.c4_ilka) return this.stars(this.game.room?.id === OFFICE && this.deskSpot() ? this.deskSpot().at : D.post.desk);   // (the office's door; inside, the desk)
    if (CLEAR4 && f.c4_trust && f.c4_rope && f.c4_yacht === 'camp') return this.stars(this.starNpc('ilka'));   // (CLEAR-4: at the camp, Ilka; the star stayed on Hesk)
    if (f.c4_trust) return f.c4_heskAsk && !f.c4_rope ? this.stars(D.rope) : this.stars(this.starNpc('hesk'));
    if (f.c4_pump) return this.stars(this.starNpc('tarra'));
    // (FLOW-613 wave 2: the star on the pump, the place; the spraying joint is seen, and keeps a quiet star for E's pick)
    if (f.c4_pumpTask && FLOW613B) return D.pump.state === 'leak' ? [...this.stars(D.pump), { ...this.star(D.pump.joint), quiet: true }] : this.stars(D.pump);
    if (f.c4_pumpTask) return this.stars(D.pump.state === 'leak' ? D.pump.joint : D.pump);
    return this.stars(this.starNpc('tarra'));
  }
  // FLOW-613 (wave 2): the wind-pump's Hint (the gear by watching it, then the joint); the rest: the generic one
  hint() {
    const f = this.f, g = this.game, D = this.game.regions?.built('desert');
    const c4 = CLEAR4 && this.isCur() ? this.hintClear4() : null; if (c4) return c4;   // (CLEAR-4: the rope under Doran, the way back)
    if (TEMPLE163 && this.isCur() && f.c4_seals3 && !f.c4_carving && f.c4_templeSeen) return this.story.t163.hint();   // (TEMPLE-163)
    if (FLOW1612 && FLOW613B && D && this.isCur() && f.c4_pump) return this.hint1612(D);
    if (!FLOW613B || !D || !f.c4_started || f.c4_pump) return null;
    const K = (a) => g.hud?.key?.(a) ?? a;
    if (!f.c4_gear1) { const J = D.pump.gears?.[D.pump.jam]; return f.c4_pumpTask || f.c4_listened || f.c4_sani ? { id: 'c4:grind', dir: 'h613_c4_grind_dir', place: 'h613_c4_grind_pl', sol: ['h613_c4_grind_sol', { ball: K('ball') }], mark: J ? { x: J.x, z: J.z } : null } : null; }
    return { id: 'c4:leak', dir: 'h613_c4_leak_dir', place: 'h613_c4_leak_pl', sol: ['h613_c4_leak_sol', { k: K('interact') }], mark: { x: D.pump.joint.x, z: D.pump.joint.z } };
  }
  // CLEAR-4: the Hint's rows the generic one had no solution for: the rope under a sleeping Doran; the ferry back
  hintClear4() {
    const f = this.f, g = this.game, D = g.regions?.built('desert'), K = (a, d) => g.hud?.key?.(a) ?? d;
    if (!f.c4_started || f.c4_digOpen) return null;
    if (!this.onDesert()) return { id: 'c4:back', dir: 'cl4_h_back_dir', place: 'cl4_h_back_pl', sol: ['cl4_h_back_sol', { k: K('interact', 'E') }], mark: null };
    // (the post in a storm, the desk; the bore test's three steps: the generic Hint had no solution for them)
    if (f.c4_ilka && !f.c4_notebook) return { id: 'c4:post', dir: 'cl4_h_post_dir', place: 'cl4_h_post_pl', sol: ['cl4_h_post_sol', { k: K('interact', 'E') }], mark: null };
    const T = this.test, S = T.S;
    if (f.c4_notebook && T.objective4() && S && f.dt_hail && !f.dt_strip) {
      const k = { k: K('interact', 'E') };
      if (f.dt_again) return { id: 'c4:strip', dir: 'cl4_h_strip_dir', place: 'cl4_h_strip_pl', sol: ['cl4_h_strip_sol', k], mark: { x: S.strip.x, z: S.strip.z } };
      const c = S.cut.touch();
      return { id: f.dt_second ? 'c4:test2' : 'c4:test', dir: 'cl4_h_test_dir', place: 'cl4_h_test_pl', sol: ['cl4_h_test_sol', k], mark: { x: c.x, z: c.z } };
    }
    if (this.doranOnRope() && D?.rope) return { id: 'c4:rope', dir: 'cl4_h_rope_dir', place: 'cl4_h_rope_pl', sol: ['cl4_h_rope_sol', { b: K('b4', 'b4'), k: K('interact', 'E') }], mark: { x: D.rope.x, z: D.rope.z } };
    return null;
  }
  // FLOW-613 wave 8 (FLOW-1612): after the pump (its two above), the gate's keypad, the way down and the five discs each
  // their own three tiers (the generic hint had no solution for them: the seals' was only in Ilka's second word and the
  // third cold toast). The seals' id keeps no count, so a seal opened or shut again keeps the level. ?flow1612=old: generic
  hint1612(D) {
    const f = this.f, g = this.game, K = { k: g.hud?.key?.('interact') ?? 'E', ball: g.hud?.key?.('ball') ?? 'F' };
    const at = (p) => (p && Number.isFinite(p.x) ? { x: p.x, z: p.z } : null);
    const row = (id, mark) => ({ id: 'c4:' + id, dir: `f1612_c4_${id}_dir`, place: `f1612_c4_${id}_pl`, sol: [`f1612_c4_${id}_sol`, K], mark });
    if (f.c4_seals3) return null;
    if (f.c4_digOpen && f.c4_bottom) { const i = [0, 1, 2].find((k) => !f['c4_seal' + k]); return row('seals', i == null ? null : at(D.dig.seals?.[i])); }
    if (f.c4_digOpen) return row('bottom', at(D.dig.door));
    if (f.c4_notebook && !this.test.gateDark() && !this.test.objective4()) return row('gate', at(D.dig.gate?.keypad || D.dig.gate));   // (the bore test's dark keypad: not yet)
    return null;
  }
  objective() {
    const f = this.f;
    if (!f.c4_started) return '';
    // (CLEAR-4: off the island, the way back first: the lightning got on Citadel, or a ride taken there meanwhile)
    if (CLEAR4 && !f.c4_digOpen && !this.onDesert()) return this.goal('cl4_obj_back') + this.sub(false, f.c4_notebook ? 'cl4_sub_back' : 'cl4_sub_harbour');
    if (f.c4_seals3 && TEMPLE163 && !f.c4_carving && (T163_IN.includes(this.game.room?.id) || f.c4_templeSeen)) return this.story.t163.objective();   // (TEMPLE-163: the temple's steps)
    if (f.c4_seals3) return this.goal(this.game.room?.id === 'butemple' || f.c4_templeSeen ? 'c4_obj_carving' : 'c4_obj_temple');
    if (f.c4_digOpen && f.c4_bottom) return this.goal(CLEAR4 ? 'cl4_obj_seals' : 'c4_obj_seals', { n: this.seals() }) + (f.c4_coldHits ? this.sub(false, 'c4_sub_warm') : '');
    if (f.c4_digOpen) return this.goal(CLEAR4 ? 'cl4_obj_bottom' : 'c4_obj_bottom');
    const to = this.test.objective4(); if (to) return to;   // (CAMPAIGN-4: the bore test)
    if (f.c4_notebook) return this.goal('c4_obj_dig');
    if (f.c4_ilka && this.oh) return this.goal(this.game.room?.id === OFFICE && this.deskSpot() ? 'oh_c4_desk' : 'oh_c4_storm');   // (OBJ-HEAD-613 O11: the storm in the headline, not a step under it; inside, the desk)
    if (f.c4_ilka) return this.goal('c4_obj_notebook') + this.sub(false, 'c4_sub_storm');
    // (CLEAR-4: who Hesk is and where; while Doran sleeps on the rope, the way to ease it out, with the key)
    //  (the HUD shows the first open sub-line: while he sleeps on it, that one says the way, in place of the rope's)
    if (f.c4_trust && CLEAR4) return this.goal('c4_obj_ilka') + (this.doranOnRope() ? this.sub(false, 'cl4_sub_doran', { k: this.game.hud?.key?.('b4') ?? 'b4' }) : this.sub(!!f.c4_rope, f.c4_heskAsk ? 'c4_sub_rope' : 'cl4_sub_hesk'));
    if (f.c4_trust) return this.goal('c4_obj_ilka') + this.sub(!!f.c4_rope, f.c4_heskAsk ? 'c4_sub_rope' : 'c4_sub_hesk');
    if (f.c4_pump) return this.goal(CLEAR4 ? 'cl4_obj_tarra' : 'c4_obj_tarra');
    // (CLEAR-4: the pump's place, and its first step before a clue: listen at the tower)
    if (f.c4_pumpTask && CLEAR4) return this.goal('cl4_obj_pump') + this.sub(false, f.c4_gear1 ? 'cl4_sub_leak' : f.c4_sani || f.c4_listened ? 'c4_sub_grind' : 'cl4_sub_listen');
    if (f.c4_pumpTask) return this.goal('c4_obj_pump') + (f.c4_gear1 ? this.sub(false, 'c4_sub_leak') : f.c4_sani || f.c4_listened ? this.sub(false, 'c4_sub_grind') : '');
    return this.goal(this.oh ? 'oh_c4_tarra' : 'c4_obj_find');   // (OBJ-HEAD-613 O4: the star's person, by name and place)
  }
  items() {
    const f = this.f, out = [];
    if (f.c4_rope && !f.c4_rode) out.push({ id: 'ropecoil', icon: 'rope' });   // (not 'rope': that id is the prologue's rope ladder, it_rope)
    if (f.c4_notebook && !f.c4_done) out.push({ id: 'notebook', icon: 'leaflet' });
    out.push(...this.test.items());   // (CAMPAIGN-4: the carbon of test 14, kept)
    return out;
  }
  // The chapter's steps, each shown once the one before is done; after a shown step, the facts he has heard or seen
  // that belong to it (recalled, never the answer): they never hold back or reveal a step themselves
  journal() {
    const f = this.f, fact = (on, key) => (on ? [{ key, done: true }] : []);
    const steps = [
      { key: 'c4_j_arrive', done: !!f.c4_started, facts: [...fact(f.c4_brosk, 'c4_j_brosk'), ...fact(f.c4_sani, 'c4_j_sani'), ...fact(f.c4_gearMiss, 'c4_j_gearok'), ...fact(f.c4_gear1 && !f.c4_pump, 'c4_j_leak'), ...fact(f.c4_worn && !f.c4_notebook, 'c4_j_worn')] },
      { key: 'c4_j_pump', done: !!f.c4_trust },
      { key: 'c4_j_ilka', done: !!f.c4_ilka },
      { key: 'c4_j_notebook', done: !!f.c4_notebook, facts: [...fact(f.dt_strip, 'dt_j_test'), ...fact(f.c4_codeTries, 'c4_j_code'), ...fact(f.c4_crack, 'c4_j_crack'), ...fact(f.c4_bottom, 'c4_j_discs'), ...fact(f.c4_coldHits, 'c4_j_cold')] },
      { key: 'c4_j_carving', done: !!f.c4_carving },
      { key: 'c4_j_dallan', done: !!f.c4_done },
    ];
    const out = [];
    // (G1-NARR: a step is listed once it has happened, in the past tense; the facts of the step in progress show as they are found)
    steps.forEach((l, i) => { if (i === 0 || steps[i - 1].done) out.push(...(l.done ? [{ key: l.key, done: true }] : []), ...(l.facts || [])); });
    return out;
  }
}
