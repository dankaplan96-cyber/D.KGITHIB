// Chapter 5 — "Steam and Sand" (Desert Island).
//
// The vent under the island is the project's capped test bore; opened carelessly it would boil the oasis.
// Ilka's plan: send the steam through FunFrock's old condensers, buried under the dunes. The setback: Dallan
// requisitions the ferry for an evacuation that leaves Kesh off the list. Twinsen trades water for Brosk's
// shovel, digs out the hall's door, routes the steam on the valve manifold (past FunFrock's security drones)
// and opens the hangar's roof hatch. Dallan, at the post's gate, lets him through; the relief valve opens in
// a burst of geysers, and the plumes rise from the condensers instead of the oasis. Zoé, by Ilka's radio,
// has found the second vent: in the Hamalayi ice. The ferry has gone, recalled without Dallan; Hesk launches
// FunFrock's cargo glider from the hangar roof. → chapter 6 (The Pass).
import { SOLID2612 } from '../solid2612.js';   // (SOLID-2612: the heap at the hall's door is solid: reached from round it)
import * as THREE from 'three';
import { ChapterBase } from './base.js';
import { CRITIC } from '../critic2412.js';
import { t as t5 } from '../i18n.js';
import '../text/ch5.js';
import '../text/stuck190.js';
import { storyJourney } from '../travelfilm.js';
import { TestThread } from './digtest.js';
import { FETCH2612 } from '../fetch2612.js';
import { alongPoint } from './edgereach.js';
import { FLOW1612 } from '../hint613.js';
import { P205 } from '../puzzles205.js';   // (PUZZLES-205, ?puzzles205=1: Brosk wants cool water; the pond is warm from underneath)
import '../text/puzzles205.js';
import { openCloseup, CLOSEUP_W1 } from '../closeup613.js';   // (CLOSEUP-613 wave 1: the four valves enlarged; ?closeup613w1=old: one valve a prompt)
import { paintWheel, CTRL_W1 } from '../closeup613w1.js';

// SHOVEL-613 (the user, 10.12: "why doesn't the shovel stay, one for the whole game?"): Brosk's shovel, once traded for
// the water ("Bring the shovel back. Or don't, it's an old shovel."), stays in his pocket for good and digs every drift.
// `?shovel613=old`: as before (gone once the condenser hall is dug; lent again for the drift on the flat).
export const SHOVEL613 = typeof location === 'undefined' || !/[?&]shovel613=old\b/.test(location.search);
const POUR_R = 3.0;   // (PUZZLES-205: from the pipe's end over the pond, how near the jar is filled from its pour: either side of the pipe, ~5 m of rim)

const GOOD = { 1: true, 2: false, 3: true, 4: true };
// (WC-1) the glider's spot for its departure film, from the buried hall's centre (desert.js R.ruins), and the spot it is
// watched from beside it
const ROOF = { x: 2, z: 7, a: -Math.PI / 2, lx: 2, lz: 12 };   // (nose west: its run is the flat sand toward the sea)

export class Steam extends ChapterBase {
  get D() { return this.game.rooms.desert; }
  // CAMPAIGN-4: the heat line to Kesh's pump and the log sent with one trace (digtest.js, shared with dig.js)
  get test() { return (this.story._dt ||= new TestThread(this.story)); }
  get A() { return this.game.rooms.condA; }
  get Bh() { return this.game.rooms.condB; }
  room() { return this.game.room?.id; }

  enemyDefs() {
    const A = this.A;
    if (!A?.patrol) return [];
    const P = A.patrol, n = P.length;
    return [
      { id: 'ffdrone1', kind: 'drone', group: 'condA', x: P[0][0], z: P[0][1], patrol: P, wp: 1, when: (f) => this.isCur(f) && !f.c5_routed },
      { id: 'ffdrone2', kind: 'drone', group: 'condA', x: P[2][0], z: P[2][1], patrol: P, wp: 3 % n, when: (f) => this.isCur(f) && !f.c5_routed },
      { id: 'ffguard1', kind: 'guard', group: 'condA', x: P[1][0], z: P[1][1], patrol: [...P].reverse(), wp: 0, when: (f) => this.isCur(f) && !f.c5_routed },
      // one of FunFrock's old troopers (LBA1), found in his buried hall and put back to work by the project
      { id: 'ffclone1', kind: 'fclone', group: 'condA', x: P[3 % n][0], z: P[3 % n][1], patrol: [P[3 % n]], when: (f) => this.isCur(f) && !f.c5_routed },
    ];
  }
  place(id) {
    const f = this.f;
    if (!this.reached() || !['ilka', 'tarra', 'hesk', 'dallan', 'doran', 'weaver', 'guard'].includes(id)) return undefined;
    if (id === 'guard') return null;
    // (LAZY-REGIONS: the area is read only for this chapter's own cast: an NPC whose spot is in an area not built
    //  yet waits for it, Story.refreshCast)
    const D = this.D;
    if (!D) return undefined;
    if (id === 'dallan') { const tp = this.test.place(id); if (tp !== undefined) return tp; }   // (CAMPAIGN-4: at the test stand's wire)
    const pz = D.plaza, S = D.npcSpots;
    const around = (k, n = 6, r = 3.2) => { const a = (k / n) * Math.PI * 2; return { x: pz.x + Math.cos(a) * r, z: pz.z + Math.sin(a) * r, a: a + Math.PI / 2 + Math.PI }; };
    switch (id) {
      case 'ilka': return f.c5_planned ? { x: pz.x + 2.2, z: pz.z + 1.0, a: -1.2 } : around(0);
      case 'tarra': return f.c5_planned ? S.tarra : around(1);
      case 'hesk':
        // (into the buried hall by its dug-out door, seen going: he vanished from Kesh in front of Twinsen: index.js walkOn)
        // (off its west wing tip, on the door's side, clear of the wing and the tarp, facing the fuselage 6.6 m east:
        //  at g.x − 1.2 he stood under the tailplane, his body through it, condenser.js; g is the tail's spot)
        if (f.c5_glider && this.Bh) { const g = this.Bh.glider; return { x: g.x - 6.2, z: g.z - 4.97, a: 1.12, via: D.ruins?.stand }; }
        return f.c5_planned ? S.hesk : around(2);
      case 'dallan':
        if (f.c5_vent) return { x: pz.x - 2.4, z: pz.z + 1.6, a: 1.4 };
        if (f.c5_planned) { const g = D.post.gate; return { x: g.x - 1.0, z: g.z + 2.2, a: -Math.PI / 2 }; }
        return around(3);
      case 'doran': return f.c5_planned ? { x: pz.x - 1.6, z: pz.z - 2.6, a: 0.4 } : around(4);
      case 'weaver': return f.c5_planned ? S.weaver : around(5);
      case 'guard': return null;
    }
    return undefined;
  }

  begin() {
    const g = this.game, D = this.D;
    g.enterRoom('desert', { x: D.plaza.x + 1.5, z: D.plaza.z - 0.5, a: Math.PI }, true);
    this.story.refreshCast({ walk: true });
    this.chain([['narrator', 'c5_narr'], ['ilka', 'c5_ilka_1'], ['ilka', 'c5_ilka_2'], ['hesk', 'c5_hesk_1'], ['tarra', 'c5_tarra_1'],
      ['dallan', 'c5_dallan_1'], ['doran', 'c5_doran_1'], ['dallan', 'c5_dallan_2'], ['weaver', 'c5_weaver_1'], ['dallan', 'c5_dallan_3'], ['hero', 'c5_tw_1']], () => {
      this.f.c5_planned = true; this.f.c5_ferryTaken = true;
      D.ferry?.setVisible?.(false);
      this.story.refreshCast({ walk: true });
      g.updateObjective(); g.save(false);
    });
  }

  doors() {
    const D = this.game.regions.built('desert');   // (a door on Desert Island: once it is built)
    if (this.f.c5_dug && D) return [{ region: 'desert', x: D.ruins.door.x, z: D.ruins.door.z, r: 1.0, room: 'condA' }];
    return [];
  }
  exitTo(to) {
    if (to === 'cond-out') { const D = this.D; return { room: 'desert', x: D.ruins.stand.x, z: D.ruins.stand.z, a: 0 }; }
    if (to === 'cond-b') return { room: 'condB' };
    if (to === 'cond-a') { const A = this.A; return { room: 'condA', x: A.hangarDoor.x, z: A.hangarDoor.z + 0.9, a: 0 }; }
    return null;
  }

  // ---------------------------------------------------------------- interaction
  interactables(consider, dist) {
    const g = this.game, f = this.f, D = g.regions?.built('desert'), r = this.room();   // (LAZY-REGIONS: read each frame: never builds)
    if (!this.isCur()) return;
    this.test.interactables(consider, dist);
    if (r === 'desert') {
      if (f.c5_planned && !f.c5_dug) consider(dist(D.ruins.door.x, D.ruins.door.z), SOLID2612 ? 3.0 : 2.4, { kind: 'c5drift', label: f.c5_shovel ? 'p_dig' : 'p_look' });
      if (f.c5_jar && !f.c5_water) {
        // (a pilot tester could not fill the jar, 28.11: it answered only within 2.2 m of one spot on the pond's east rim;
        //  now anywhere along the water's edge: the rim point nearest Twinsen, plus the old spot)
        consider(dist(D.oasisEdge.x, D.oasisEdge.z), 2.2, { kind: 'c5fill', label: 'p_fill' });
        const O = D.oasis, hp = g.hero?.pos;
        if (O && hp) {
          const dx = hp.x - O.x, dz = hp.z - O.z, d = Math.hypot(dx, dz) || 1, rr = O.r * (0.25 + 0.75 * (O.level || 0)) + 0.9;
          // (DESERT-1812 D1: the pool is the original's outline, its edge toward him the room's: desert.js R.oasis.rimPt)
          const rp = O.rimPt ? O.rimPt(dx, dz, 0.3) : { x: O.x + (dx / d) * rr, z: O.z + (dz / d) * rr };
          consider(dist(rp.x, rp.z), 2.0, { kind: 'c5fill', label: 'p_fill' });
        }
      }
      if (f.c5_dallanOK && !f.c5_relief) consider(dist(D.bore.valve.x, D.bore.valve.z), 1.6, { kind: 'c5relief', label: 'p_relief' });
    } else if (r === 'condA' && !f.c5_routed) {
      const A = this.A;
      consider(dist(A.diagram.x, A.diagram.z), 1.6, { kind: 'c5diagram', label: 'p_read' });
      for (const v of A.valves) consider(dist(v.x, v.z), 1.0, { kind: 'c5valve', valve: v, label: 'p_valve' });
    } else if (r === 'condB') {
      const Bh = this.Bh, G = Bh.glider, hp = g.hero.pos;
      // (P196, a pilot tester: the cover came off only from a tiny spot behind the tail. FIX-195: the old spot, plus the
      //  points of the wing's line and the fuselage's line nearest him (edgereach.js): the wing's box is 1.6 m deep each
      //  side and the nose and tail boxes 0.75–1.35 m wide (condenser.js), so 2.9 m and 2.3 m reach them from all round, with 0.3 m to spare where his body stops him)
      const near = (kind, label) => {
        consider(dist(G.x, G.z), 2.4, { kind, label });
        if (G.cx == null) return;
        const w = alongPoint(hp.x, hp.z, G.cx, G.cz, G.hw, G.ry), b = alongPoint(hp.x, hp.z, G.cx, G.cz, G.hl, G.ry - Math.PI / 2);
        consider(dist(w.x, w.z), 2.9, { kind, label });
        consider(dist(b.x, b.z), 2.3, { kind, label });
      };
      if (!f.c5_gliderSeen) near('c5glider', 'p_look');
      if (f.c5_glider && f.c5_hatch) near('c5board', 'p_board');
    }
    void g;
  }
  interact(it) {
    const g = this.game, f = this.f, D = g.regions?.built('desert'), h = g.hero;   // (LAZY-REGIONS: its things exist only once built)
    if (this.test.interact(it)) return true;
    switch (it.kind) {
      case 'c5drift':
        if (!f.c5_shovel) { this.chain([['hero', 'c5_drift']], () => { f.c5_needShovel = true; g.updateObjective(); }); return true; }
        h.act('use', 1.0, () => {
          f.c5_dug = true; D.ruins.setDrift(false); g.audio.play('door');
          g.particles.burst(D.ruins.door.x, h.pos.y + 0.6, D.ruins.door.z, '#f0d8a8', 24, 3);
          this.chain([['hero', 'c5_dug']], () => { g.updateObjective(); g.save(false); });
        }, 0.6);
        return true;
      case 'c5fill':
        if (this.coolAsked() && !this.atPour()) { this.warmFill(); return true; }
        f.c5_water = true; g.audio.play('heal'); g.hud.toast('c5_toast_water');
        this.chain([['hero', this.coolAsked() ? 'p205_fill_cool' : 'c5_fill']], () => { g.updateObjective(); g.save(false); });
        return true;
      case 'c5relief': this.openRelief(); return true;
      case 'c5diagram': f.c5_diagram = true; this.chain([['hero', 'c5_diagram']], () => g.updateObjective()); return true;
      case 'c5valve': {
        const v = it.valve;
        if (CLOSEUP_W1) { this.valvesCloseup(v); return true; }
        h.act('use', 0.8, () => {
          const said = this.turnValve(v);
          g.hud.toast('c5_toast_valve', { v: v.id, state: t5(v.open ? 'c5_open' : 'c5_shut') });
          if (said) this.chain([['hero', said]]);
          if (said !== 'c5_valve_aquifer') this.checkRouting();
        }, 0.45);
        return true;
      }
      case 'c5glider':
        f.c5_gliderSeen = true;
        this.chain([['hero', 'c5_glider_1']], () => g.updateObjective());
        return true;
      case 'c5board': this.board(); return true;
    }
    return false;
  }
  // PUZZLES P-A: each gauge over its own branch (2: the aquifer, 3 and 4: the condensers). With steam in at 1, a shut
  // condenser branch has nowhere to send it: its needle in the red, fluttering, its wheel shuddering and puffing; an open
  // one settles in the green. The aquifer's needle stays low unless 2 is open (then it is boiling: red).
  updateGauges() {
    const st = this.f.c5_valves || {}, A = this.A;
    if (!A) return;
    const flow = st[1] ? 1 : 0, routed = !!this.f.c5_routed;
    const aq = flow * (st[2] ? 1.0 : 0.1), c3 = flow * (st[3] ? 0.35 : 0.95), c4 = flow * (st[4] ? 0.35 : 0.95);
    A.gauges.set([aq, c3, c4], [aq > 0.5, c3 > 0.5, c4 > 0.5]);
    for (const v of A.valves) v.setShaking?.(!routed && !!flow && (v.id === 2 ? !!st[2] : (v.id === 3 || v.id === 4) && !st[v.id]));
  }
  // a valve turned (the prompt's and the close-up's): its state, the gauges; the line it is news for, if any
  turnValve(v) {
    const g = this.game, f = this.f;
    v.setOpen(!v.open); (f.c5_valves ||= {})[v.id] = v.open;
    g.audio.play(v.open ? 'valve' : 'valveShut');
    this.updateGauges();
    this.turnedAt = g.time;   // (PUZZLES P-A: a player trying things is never nudged)
    // (PUZZLES P-A: what the needles show, said where it is news. The aquifer only reacts with steam in the manifold:
    //  2 opened with 1 shut does nothing yet; 1 opened onto an open 2 boils it)
    const st = f.c5_valves, flow = !!st[1];
    if (flow && st[2] && (v.id === 2 || v.id === 1) && v.open) { g.audio.play('deny'); return 'c5_valve_aquifer'; }
    if (v.id === 1 && v.open && (!st[3] || !st[4]) && !f.c5_press) { f.c5_press = true; return 'c5_press'; }
    return null;
  }
  // CLOSEUP-613 wave 1: the four valves enlarged (closeup613.js), numbered as on the hall's diagram; under each its state and
  // its branch's gauge as a lamp (green steady, red in the red, grey no steam). A turn is the prompt's turn at once (no
  // walk); the routing right closes the screen and the hall answers as before (checkRouting)
  valvesCloseup(v0) {
    const g = this.game, f = this.f, A = this.A, vs = [...A.valves].sort((a, b) => a.id - b.id);
    const good = () => Object.entries(GOOD).every(([k, want]) => !!(f.c5_valves || {})[k] === want);
    const lamp = (v) => { if (v.id === 1) return null; const st = f.c5_valves || {}; if (!st[1]) return '#8a8a8a'; const hot = v.id === 2 ? !!st[2] : !st[v.id]; return hot ? '#e8402a' : '#5ad05a'; };
    openCloseup(g, {
      title: 'c5_obj_valves', note: f.c5_diagram ? 'cuw1_c5_note' : 'cuw1_c5_note0', ctrl: CTRL_W1, paint: paintWheel, steps: 2,
      angle: (val) => (val ? Math.PI / 2 : 0),
      parts: () => vs.map((v) => ({ value: v.open ? 1 : 0, num: v.id, label: v.open ? 'c5_open' : 'c5_shut', lamp: lamp(v) })),
      turn: (i) => {
        const v = vs[i], said = this.turnValve(v);
        if (said !== 'c5_valve_aquifer' && good()) return { close: true, then: () => this.checkRouting() };
        return said ? ['hero', said] : [null, 'c5_toast_valve', { v: v.id, state: t5(v.open ? 'c5_open' : 'c5_shut') }];
      },
    }, Math.max(0, vs.indexOf(v0)));
  }
  checkRouting() {
    const g = this.game, f = this.f, st = f.c5_valves || {};
    if (f.c5_routed || !Object.entries(GOOD).every(([k, want]) => !!st[k] === want)) return;
    f.c5_routed = true; this.updateGauges();   // (every needle still in the green, nothing shaking)
    this.A.hangarDoor.open();
    for (const c of this.Bh.condensers) c.setSteam(0.4);
    g.audio.play('rumble'); g.camRig.shake(0.2);
    this.story.refreshCast({ walk: true });
    this.chain([['hero', 'c5_routed']], () => { g.updateObjective(); g.save(false); });
  }
  ballHit(p) {
    const g = this.game, f = this.f;
    if (!this.isCur() || this.room() !== 'condB') return false;
    const S = this.Bh.ballSwitch, V = this.Bh.ventSwitch;
    if (f.c5_hatch) {
      // (P192, a pilot tester: with the glider's hatch already open he kept throwing at the other switch, thinking it was
      //  needed too: say once that the way is open)
      const near = (q) => q && Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 0.9;
      if ((near(S) || near(V)) && !this._hatchSaid) { this._hatchSaid = true; this.chain([['hero', 'p191_c5_hatch_done']]); return true; }
      return false;
    }
    if (Math.hypot(p.x - S.x, p.y - S.y, p.z - S.z) < 0.9) { this.openHatch(); return true; }
    // (PUZZLES phase 2: the far switch opens the condensers' vent hatch: daylight on them, their steam goes up; harmless)
    if (V && !f.c5_hatchVent && Math.hypot(p.x - V.x, p.y - V.y, p.z - V.z) < 0.9) { this.openVentHatch(); return true; }
    return false;
  }
  openVentHatch(silent = false) {
    const g = this.game, f = this.f, Bh = this.Bh;
    f.c5_hatchVent = true; Bh.ventSwitch.setOn(true); Bh.ventHatch.open();
    for (const tg of Bh.ballTargets) if (tg.ventHatch) tg.done = true;
    if (silent) return;
    g.audio.play('door'); g.audio.play('steam');
    this.chain([['hero', 'c5_hatch_vent']], () => g.save(false));
  }
  openHatch(silent = false) {
    const g = this.game, f = this.f, Bh = this.Bh;
    f.c5_hatch = true; Bh.ballSwitch.setOn(true); Bh.hatch.open();
    for (const tg of Bh.ballTargets) if (tg.hatch) tg.done = true;
    if (silent) return;
    g.audio.play('door');   // (his line says it opens: no toast on top)
    this.chain([['hero', 'c5_hatch']], () => { g.updateObjective(); g.save(false); });
  }
  get geys() { return (this._geys ??= []); }   // (FX-SOFT: the spots chosen ahead, with their warning rings)
  openRelief() {
    const g = this.game, f = this.f, h = g.hero, D = this.D;
    // (the wheel takes 0.8 s: the first three spots' rings grow meanwhile, so even the first burst is announced)
    this.geys.length = 0;
    if (D?.post) for (let k = 0; k < 3; k++) this.geys.push(this.geySpot(D, 0.8 + 0.35 * k));
    h.act('use', 1.2, () => {
      f.c5_relief = true; this.ventT = 0;
      g.audio.play('rumble'); g.camRig.shake(0.5);
      this.chain([['hero', 'c5_relief_1']], () => { g.updateObjective(); });   // (the panel: "Get out of the post!")
    }, 0.8);
  }
  board() {
    const g = this.game, f = this.f;
    this.Bh.glider.uncover();
    this.chain([['narrator', 'c5_board_1'], ['hesk', 'c5_hesk_board']], () => {
      f.c5_done = true; g.save(false);
      // WC-1: the glider's film (TRAVEL-1): out of the hangar's roof hatch onto the dunes over FunFrock's buried hall, off
      // into the hot wind, and down in the Hamalayi foothills where chapter 6 starts (Hesk steps off with him)
      const hesk = this.npc('hesk');
      storyJourney(g, { from: this.roofSpot(), to: 'hamalayi_glider', mode: 'glider', aboard: [hesk], landWith: [hesk] },
        (then) => g.startTransition(() => this.story.nextChapter(), this.story.nextAreas(), then));
    });
  }
  // where the glider is seen leaving from: the open sand in front of the buried hall on Desert Island (the hangar's roof
  // hatch opens onto the dunes there), its nose west along the flat run to the sea; watched from the shore south of it,
  // the hall and its plumes behind
  roofSpot() {
    const D = this.game.regions?.built('desert'), r = D?.ruins;
    if (!r) return null;
    return { id: 'c5_hangar', region: 'desert', mode: 'glider', craft: 'glider', x: r.x + ROOF.x, z: r.z + ROOF.z, a: ROOF.a, landing: { x: r.x + ROOF.lx, z: r.z + ROOF.lz, a: Math.PI } };
  }

  // (TALK-ORDER, base.js: Ilka's radio call once the vent is open, before her notebook's fork)
  pendingTalk(id) { const f = this.f; return this.isCur() && id === 'ilka' && !!f.c5_vent && !f.c5_radio; }
  talk(npc) {
    const g = this.game, f = this.f, id = npc.def.id, h = g.hero;
    if (!this.isCur()) return false;
    if (this.test.talk(npc)) return true;   // (CAMPAIGN-4: Dallan at the stand: the wire, the heat line, the log, the gate)
    const c = (lines, done) => { this.chain(lines, done); return true; };
    switch (id) {
      case 'dtrader':
        if (!f.c5_jar && (f.c5_needShovel || f.c5_planned)) return c([['dtrader', P205 ? 'p205_trader_1' : 'c5_trader_1']], () => { f.c5_jar = true; g.found('jar', 'c5_toast_jar', () => g.hud.toast(this.coolAsked() ? 'p205_how_jar' : 'p190_how_jar', null, 4200));   /* (STUCK-190: how, where it is found) */ g.updateObjective(); g.save(false); });
        if (f.c5_water && !f.c5_shovel) return c([['dtrader', 'c5_trader_2']], () => { f.c5_shovel = true; g.found('shovel', 'c5_toast_shovel', () => g.hud.toast('p190_how_shovel', null, 4200)); g.updateObjective(); g.save(false); });
        if (!f.c5_shovel) return c([['dtrader', this.coolAsked() && f.p205_warm ? 'p205_trader_warm' : 'c5_trader_wait']]);
        return c([['dtrader', 'c4_trader_2']]);
      case 'dallan':
        if (f.c5_vent && !f.c5_radio) return c([['dallan', 'c5_dallan_k1'], ['ilka', 'c5_ilka_k1']]);
        if (f.c5_routed && !f.c5_dallanOK) {
          return c([['dallan', 'c5_dallan_gate1'], ['hero', 'c5_tw_gate1'], ['dallan', 'c5_dallan_gate2'], ['hero', 'c5_tw_gate2'], ['dallan', 'c5_dallan_gate3']], () => {
            f.c5_dallanOK = true; this.D.post.gate.open(); g.updateObjective(); g.save(false);
          });
        }
        return c([['dallan', f.c5_dallanOK ? 'c5_dallan_gate3' : 'c5_dallan_3']]);
      case 'tarra':
        if (f.c5_vent && !f.c5_clover) return c([...(f.dt_divert ? [['tarra', 'dt_tarra_steam']] : []), ['tarra', 'c5_tarra_2']], () => { f.c5_clover = true; this.giveClover('c5_toast_clover'); this.radio(); });
        if (f.c5_vent && !f.c5_radio) { this.radio(); return true; }
        return c([['tarra', f.c5_vent ? 'c4_tarra_idle' : 'c5_tarra_1']]);
      case 'ilka':
        if (f.c5_vent && !f.c5_radio) { this.radio(); return true; }
        // (P81: asked again, the step in hand — the condensers' plan until the steam is routed, then the relief valve; her
        //  danger line, c5_ilka_1, came after the routing before and is said in the chapter's opening)
        return c([['ilka', f.c5_vent ? 'c5_ilka_after' : f.c5_routed ? 'c5_ilka_relief' : 'c5_ilka_2']]);
      case 'hesk':
        if (f.c5_radio && !f.c5_glider) return c([['hesk', 'c5_hesk_k1'], ['hesk', 'c5_hesk_k2']], () => { f.c5_glider = true; this.story.refreshCast({ walk: true }); g.updateObjective(); g.save(false); });
        // (the pilot tester, 29.11: asked again IN the hangar, Hesk still said "Meet me in the hangar" and gave no help with
        //  the hatch or the glider's cover; now he answers the step in hand)
        if (f.c5_glider) return c([['hesk', f.c5_hatch ? 'p207_hesk_board' : 'p207_hesk_hatch']]);
        return c([['hesk', 'c5_hesk_1']]);
      case 'doran': return c([['doran', 'c5_doran_1']]);
    }
    return false;
  }
  radio() {
    const g = this.game, f = this.f;
    this.chain([['ilka', 'c5_ilka_radio'], ['zoeradio', 'c5_zoe_radio1'], ['zoeradio', 'c5_zoe_radio2'], ['hero', 'c5_tw_radio'], ['zoeradio', 'c5_zoe_radio3'], ['dallan', 'c5_dallan_k1'], ['ilka', 'c5_ilka_k1']], () => {
      f.c5_radio = true; g.updateObjective(); g.save(false);
    });
  }

  // ---------------------------------------------------------------- per frame
  update(dt) {
    const g = this.game, f = this.f, D = g.regions?.built('desert'), h = g.hero;   // (LAZY-REGIONS: a per-frame read never builds the area)
    if (this.isCur()) this.test.update(dt);
    // (PUZZLES P-A: stuck in the hall with nothing turned for a while: first the needles, later the route; HINTS-LESS)
    if (this.isCur()) {
      const stuck = this.room() === 'condA' && !f.c5_routed && g.time - (this.turnedAt ?? -1e9) > 20;
      this.nudge(dt, 'c5_gauges', stuck, 45, 'c5_nudge_gauges');
      this.nudge(dt, 'c5_route', stuck && !!f.c5_diagram, 100, 'c5_nudge_route');
      // (STUCK-190: the hangar's roof hatch had no hint: the ball, then which switch)
      const hatch = this.room() === 'condB' && !!f.c5_glider && !f.c5_hatch;
      this.nudge(dt, 'c5_hatch1', hatch, 50, 'p190_c5_hatch1');
      this.nudge(dt, 'c5_hatch2', hatch, 120, 'p190_c5_hatch2');
    }
    if (!this.isCur() || !D) return;
    // the geysers after the relief valve opens: get clear of the post
    if (f.c5_relief && !f.c5_vent && g.state === 'play') {
      this.ventT = (this.ventT || 0) + dt;
      this.burstT = (this.burstT || 0) - dt;
      if (this.burstT <= 0 && this.room() === 'desert') {
        this.burstT = 0.35;
        // (the same 0.35 s schedule and the same random spot inside the post; FX-SOFT: a spot is chosen three bursts
        //  ahead, so its ring on the ground has ~1 s to grow before the column comes up. The spots come from the same
        //  Math.random() stream, only drawn earlier)
        const sp = this.geys.shift() || this.geySpot(D, 0);
        while (this.geys.length < 3) this.geys.push(this.geySpot(D, 0.35 * (this.geys.length + 1)));
        const x = sp.x, z = sp.z;
        this.geyser(x, D.bore.y + 0.3, z);
        g.camRig.shake(0.08);
        if (Math.hypot(h.pos.x - x, h.pos.z - z) < 2.2 && !h.dead) h.damage(1, { x, y: h.pos.y, z });
      }
      if (this.ventT > 14) this.vent();
    }
    if (f.c5_vent) D.ruins.setPlume(1);
    // the warnings of the spots still waiting: bubbling at the spot that quickens as its burst comes
    if (this.geys.length && g.state === 'play' && this.room() === 'desert') {
      for (const sp of this.geys) {
        sp.age += dt;
        const k = Math.min(1, sp.age / sp.lead);
        sp.acc += dt * (4 + 26 * k * k);
        while (sp.acc >= 1) {
          sp.acc -= 1;
          const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (0.5 + 1.5 * k);
          g.particles.spawn({ x: sp.x + Math.cos(a) * r, y: D.bore.y + 0.12, z: sp.z + Math.sin(a) * r, vx: (Math.random() - 0.5) * 0.3, vy: 0.9 + Math.random() * (0.8 + 1.6 * k), vz: (Math.random() - 0.5) * 0.3,
            color: '#fff4e4', a: 0.3 + 0.3 * k, s0: 0.12, s1: 0.4 + 0.3 * k, life: 0.5 + Math.random() * 0.3, grav: -0.5, drag: 1, add: 0.1, cell: 1, fi: 0.2, fo: 0.4 });
        }
      }
    }
  }
  // a spot where a geyser will break through in `lead` seconds: its ring (the 2.2 m the burst hurts in) and dust disc grow
  // on the pad meanwhile. lead 0: no warning (the first burst of a save loaded mid-eruption)
  geySpot(D, lead) {
    const P = D.post, x = P.x0 + Math.random() * (P.x1 - P.x0), z = P.z0 + Math.random() * (P.z1 - P.z0);
    if (lead > 0 && this.room() === 'desert') {
      const y = D.bore.y + 0.06, fx = this.game.particles;
      fx.spawn({ x, y, z, color: '#ff8a3c', a: 0.85, s0: 0.5, s1: 4.6, life: lead, add: 0, cell: 2, fi: 0.85, fo: 0.97 });
      fx.spawn({ x, y: y + 0.01, z, color: '#ffe2b0', a: 0.4, s0: 0.4, s1: 4.2, life: lead, add: 0, cell: 3, fi: 0.9, fo: 0.97 });
    }
    return { x, z, lead: Math.max(0.01, lead), age: 0, acc: 0 };
  }
  // the burst: a column of steam shooting up from the pad (soft puffs rising, swelling and thinning), a flash and a ring of dust
  geyser(x, y, z) {
    const fx = this.game.particles, R = Math.random;
    for (let k = 0; k < 26; k++) {
      const vy = 5 + R() * 7.5, up = R() * 0.45;
      fx.spawn({ x: x + (R() - 0.5) * 0.7, y: y + up * vy * 0.5, z: z + (R() - 0.5) * 0.7, vx: (R() - 0.5) * 1.3, vy, vz: (R() - 0.5) * 1.3,
        color: '#f8fbff', a: 0.66, s0: 0.7 + R() * 0.4, s1: 2.4 + R() * 1.4, life: 0.9 + R() * 0.7, grav: 5.5, drag: 0.55, drift: 1.6, add: 0.08, cell: 1, fi: 0.08, fo: 0.35 });
    }
    fx.spawn({ x, y: y + 0.4, z, color: '#ffffff', a: 0.7, s0: 1.2, s1: 2.6, life: 0.28, add: 0.7, cell: 0, fi: 0.1, fo: 0.2, spin: 0 });
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047 + R(), s = 1.6 + R() * 1.2;
      fx.spawn({ x, y: y + 0.15, z, vx: Math.cos(a) * s, vy: 0.3, vz: Math.sin(a) * s, color: '#fff0dc', a: 0.5, s0: 0.5, s1: 1.5, life: 0.8 + R() * 0.4, drag: 2.2, add: 0.05, cell: 1, fi: 0.1, fo: 0.3 });
    }
  }
  vent(silent = false) {
    const g = this.game, f = this.f, D = this.D;
    f.c5_vent = true; this._geys = [];
    D.ruins.setPlume(1);
    for (const c of this.Bh?.condensers || []) c.setSteam(1);
    this.story.refreshCast({ walk: true });
    if (silent) return;
    g.audio.play('horn');
    const done = () => { g.updateObjective(); g.save(false); };
    if (CRITIC) { this.chain([['narrator', 'c5_vent_1']], () => { const say = () => this.chain([['hero', 'c5_tw_vent']], done); if (!this.plumeShot(say)) say(); }); return; }
    this.chain([['narrator', 'c5_vent_1'], ['hero', 'c5_tw_vent']], done);
  }
  // (CRITIC-2412 S2: the chapter's reward was told and not seen: he stood by a bush at the post while two plumes rose "far to
  //  the south". One still picture of them over the buried hall, 4 s, E after 0.9 s; then his line)
  plumeShot(after) {
    const g = this.game, h = g.hero, q = this.D?.ruins?.door;
    if (!q || g.room?.id !== 'desert' || g.state !== 'play') return false;
    const y = g.physics.groundAt(q.x, q.z), shot = { pos: new THREE.Vector3(q.x + 15, y + 6.5, q.z + 23), look: new THREE.Vector3(q.x, y + 6, q.z - 3) };
    let tt = 0;
    g.setState('cutscene'); g.camRig.override = shot; g.camRig.snap();
    g.cutscene = (dt) => {
      tt += dt; h.rig.play('idle'); h.rig.update(dt, 0); h.sync();
      const I = g.input;
      if (tt >= 4.0 || (tt >= 0.9 && (I.pressed('interact') || I.pressed('action') || I.pressed('click')))) {
        g.cutscene = null; g.cutLive = null;
        if (g.camRig.override === shot) { g.camRig.override = null; g.camRig.snap(); }
        g.setState('play'); after();
      }
    };
    g.cutLive = g.cutscene;
    return true;
  }
  onEnterRoom(id) {
    const f = this.f;
    if (!this.isCur()) return;
    if (id === 'condA' && !f.c5_hallSeen) { f.c5_hallSeen = true; this.chain([['hero', 'c5_hall_in']]); }
    if (id === 'condB' && !f.c5_hangarSeen) { f.c5_hangarSeen = true; this.chain([['hero', 'c5_hangar_in']]); }
  }
  applyFlags() {
    const f = this.f, RG = this.game.regions;
    if (!this.reached()) return;
    // (LAZY-REGIONS: the flags are set now; what they change in an area goes on it when it is built — at once if it
    //  is: regions.whenBuilt. A load builds the save's area and its chapter's first.)
    if (f.c5_relief) f.c5_vent = true;   // (a save mid-eruption: the steam is through)
    RG.whenBuilt('desert', (D) => {
      if (f.c5_ferryTaken && this.isCur()) D.ferry?.setVisible?.(false);   // (back from chapter 6 on: story/kesh.js push)
      if (f.c5_dug) D.ruins.setDrift(false);
      if (f.c5_dallanOK) D.post.gate.open();
      if (f.c5_vent) D.ruins.setPlume(1);
    });
    RG.whenBuilt('condA', (A) => {   // (the condenser's two halls are built together)
      for (const v of A.valves) { const o = !!f.c5_valves?.[v.id]; v.setOpen(o); }
      this.updateGauges();   // (and the shaking of a shut branch, PUZZLES P-A)
      if (f.c5_routed) { A.hangarDoor.open(); for (const c of this.Bh.condensers) c.setSteam(0.4); }
      if (f.c5_hatch) this.openHatch(true);
      if (f.c5_hatchVent) this.openVentHatch(true);
      if (f.c5_vent) for (const c of this.Bh?.condensers || []) c.setSteam(1);
      if (!this.isCur() && this.Bh) { this.Bh.glider.uncover(); this.Bh.glider.gone?.(); }   // (DESERT-BAR: flown north at the chapter's end; the hall stays open: desertlife.js)
    });
  }

  // ---------------------------------------------------------------- HUD
  // GUIDE: Brosk, the oasis, the buried hall, the relief valve, Kesh, Hesk on Desert Island's map (base.js star)
  markers() {
    const f = this.f, D = this.game.regions?.built('desert');
    if (!this.isCur() || !f.c5_planned || !D) return [];
    if (f.c5_glider) return this.stars(D.ruins.door);
    if (f.c5_radio) return this.stars(this.starNpc('hesk'));
    if (f.c5_vent) return this.stars(this.starNpc('tarra'));
    if (f.c5_relief) return [];
    const tm = this.test.marker(); if (tm) return this.stars(tm);   // (CAMPAIGN-4: the test stand)
    if (f.c5_routed) return this.stars(D.bore.valve);
    if (f.c5_dug || f.c5_shovel) return this.stars(D.ruins.door);
    if (f.c5_jar && !f.c5_water) return this.stars(this.coolAsked() && f.p205_warm >= 2 ? this.pourSpot() : D.oasisEdge);   // (PUZZLES-205: the pipe once he has said so)
    if (f.c5_needShovel || f.c5_jar) return this.stars(this.starNpc('dtrader'));
    return this.stars(D.ruins.door);
  }
  // FLOW-613 wave 8 (FLOW-1612): the hall's four valves and the hangar's roof hatch had the generic hint, its solution only
  // the timed nudge's line while it was live (none at all before 45 s, or once a valve was turned). Each now its own
  // three tiers; the nudges stay for the generic hint of no other step (hintNudges). ?flow1612=old: the generic hint
  hint() {
    const f = this.f, g = this.game;
    if (!FLOW1612 || !this.isCur() || !f.c5_planned) return null;
    const K = { k: g.hud?.key?.('interact') ?? 'E', ball: g.hud?.key?.('ball') ?? 'F' }, room = this.room();
    const at = (p) => (p && Number.isFinite(p.x) ? { x: p.x, z: p.z } : null);
    const row = (id, mark) => ({ id: 'c5:' + id, dir: `f1612_c5_${id}_dir`, place: `f1612_c5_${id}_pl`, sol: [`f1612_c5_${id}_sol`, K], mark });
    if (f.c5_glider && !f.c5_hatch) return row('hatch', room === 'condB' ? at(this.Bh?.ballSwitch) : null);
    if (f.c5_dug && !f.c5_routed) {
      if (room !== 'condA') return row('valves', null);
      const A = this.A, st = f.c5_valves || {};
      const v = !f.c5_diagram ? A?.diagram : [...(A?.valves || [])].sort((a, b) => a.id - b.id).find((w) => !!st[w.id] !== GOOD[w.id]);
      return row('valves', at(v));
    }
    return null;
  }
  get hintNudges() { return FLOW1612 ? ['c5_gauges', 'c5_route', 'c5_hatch1', 'c5_hatch2'] : []; }
  objective() {
    const f = this.f;
    if (!f.c5_planned) return '';
    if (f.c5_glider) return f.c5_hatch ? this.goal('p191_c5_obj_board') : this.goal('c5_obj_hatch');   // (P192: after the hatch, "meet Hesk" read as a further task; the glider is the next step)
    if (f.c5_radio) return this.goal('c5_obj_hesk');
    if (f.c5_vent) return this.goal('c5_obj_kesh');
    if (f.c5_relief) return this.goal('c5_obj_out');
    if (f.c5_routed) return this.test.objective5() || this.goal('c5_obj_relief');   // (CAMPAIGN-4: the heat line, the log)
    if (f.c5_dug) return this.goal('c5_obj_valves') + this.sub(!!f.c5_diagram, 'c5_sub_diagram');
    // (FETCH-2612: Brosk first, then his water, then back to him: the jar is his, and nobody has it before he gave it)
    if (FETCH2612 && f.c5_shovel) return this.goal('c5_obj_hall') + this.sub(false, 'fe_c5_dig');
    if (FETCH2612 && (f.c5_needShovel || f.c5_jar)) return this.goal('c5_obj_hall') + (!f.c5_jar ? this.sub(false, 'fe_c5_ask') : this.sub(!!f.c5_water, this.coolAsked() ? 'fe_c5_cool' : 'fe_c5_water') + this.sub(false, 'fe_c5_swap'));
    if (f.c5_needShovel || f.c5_jar) return this.goal('c5_obj_hall') + this.sub(!!f.c5_water, P205 ? 'p205_sub_water' : 'c5_sub_water') + this.sub(!!f.c5_shovel, 'c5_sub_shovel');
    return this.goal('c5_obj_hall');
  }
  // ---------------------------------------------------------------- PUZZLES-205: cool water for Brosk's shovel
  // Brosk asks for cool water. The pond is warm from underneath (desertlife.js's drink line says so in this chapter): a
  // jar filled anywhere on its rim is warm, he says so and pours it back (no walk to Brosk to find out). The water the
  // pump's pipe pours in has not touched the warm bed yet: filled within POUR_R of the pipe's end, it is cool. The hints
  // grow with the warm fills: (1) warm, underneath; (2) the bed is hot, the water coming in is not; (3) the pipe, and the
  // star moves to it. Brosk, asked meanwhile, says to catch it before it gets in. Flag: p205_warm (warm fills so far);
  // c5_water is the jar filled, in both modes. With the pump never fixed (c4_pump unset: no pour) any fill counts, as before.
  coolAsked() { const D = this.game.regions?.built('desert'); return P205 && !!this.f.c4_pump && !!D?.oasisPipe; }   // (the pump fixed in chapter 4: it pours)
  atPour() { const P = this.D.oasisPipe, h = this.game.hero.pos; return Math.hypot(h.x - P.x, h.z - P.z) < POUR_R; }
  // the rim's point by the pipe's end, where he stands to catch its pour (the star's place after the second warm fill):
  // 8 degrees round from the pipe toward the village side, clear of the pipe's rail and of the pump tower, whose legs
  // stand between the play camera and the rim straight under the pipe (2.3 m from the pipe's end: inside POUR_R)
  pourSpot() { const D = this.D, O = D.oasis, P = D.oasisPipe, a = Math.atan2(P.z - O.z, P.x - O.x) - 0.14, r = O.r + 0.9; if (O.pour) return { x: O.pour.x, z: O.pour.z };   // (DESERT-1812 D1: beside the pipe's end on the bank, desert.js)
    return { x: O.x + Math.cos(a) * r, z: O.z + Math.sin(a) * r }; }
  warmFill() {
    const g = this.game, f = this.f, n = (f.p205_warm = (f.p205_warm || 0) + 1);
    g.audio.play('trickle');
    const lines = n === 1 ? [['hero', 'dl_oasis_steam'], ['hero', 'p205_fill_warm1']] : n === 2 ? [['hero', 'p205_fill_warm2']] : [['hero', 'p205_fill_warm3']];
    this.chain(lines, () => { g.updateObjective(); g.save(false); });
  }

  items() {
    const f = this.f, out = [];
    if (f.c5_jar && !f.c5_shovel) out.push({ id: 'jar', icon: 'part' });
    if (f.c5_shovel && (SHOVEL613 || !f.c5_dug)) out.push({ id: 'shovel', icon: 'part' });
    return out;
  }
  journal() {
    const f = this.f;
    return [
      { key: 'c5_j_plan', done: !!f.c5_planned },
      { key: 'c5_j_ferry', done: !!f.c5_planned },
      { key: 'c5_j_routed', done: !!f.c5_routed },
      { key: 'dt_j_log', done: !!f.dt_log },
      { key: 'c5_j_vent', done: !!f.c5_vent },
      { key: 'c5_j_north', done: !!f.c5_glider },
    ].filter((l) => l.done);   // (G1-NARR: what has happened, in the past tense; the step ahead is the objective)
  }
}

