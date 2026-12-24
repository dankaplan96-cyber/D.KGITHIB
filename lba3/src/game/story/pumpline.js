// CAMPAIGN-2 (the user's treatment of 11.11.2026, section 2 "Citadel — the wrong pipe"): chapter 2's investigation,
// between the water's return to the square and Vesk's tour of the station. Not a chapter: story/chapter1.js owns it and
// asks it first (as it asks depotwatch.js).
//
// The three valves opened, the project's worker opens the line: the square's well fills, steaming (the scene that was
// there). New: the houses stay dry. Twinsen tries his own tap (dry, knocking); Zoé stays at it and will knock on the
// pipe when it runs (twice for water, once for nothing); Arthur has seen the fitters take a copper pipe down the pump
// room on the lane. The worker at its door has opened "two pipes, as on the diagram". Below (src/game/pumproom.js):
// the wall diagram shows two pipes, the room has three; the copper one shivers three beats and rests (felt with a hand,
// seen and heard along its run behind the pier); at the bypass a cock on each old pipe: the upper one only sends more
// water to the square (it springs back; Zoé knocks once), the lower one fills the houses' line (two knocks). Shut off,
// the copper pipe's gauge still kicks: the push comes up the project's pipe, from the fortress end. He tears off the
// gauge's strip and reads the booster pump's plate: IRSA'S PUMP WORKS · MILL LANE · ZEELICH. Up in the street the
// garden tap runs, the shopkeeper washes her counter, and at home the tap Arthur left open runs into the sink (cold
// under Twinsen's hand; Arthur shuts it). Then the station: Vesk calls the kicks "a new pump settling", and the radio's Baldino knows Irsa.
//
// Flags (new, saved): ct_v (a game that came to the water's return with the thread), ct_dry, ct_worker, ct_diagram,
// ct_felt, ct_seen, ct_wrong, ct_bypass, ct_strip, ct_plate, ct_home, ct_tapShut, ct_wback. A save from before has no
// ct_v: the thread counts as done (the bypass set right, the strip gone) and the chapter plays as it did.
import { handTo, touch } from './reach.js';
import { pumpWaits } from '../pumproom.js';
import '../text/thread.js';
import { openCloseup, CLOSEUP_W1 } from '../closeup613.js';   // (CLOSEUP-613 wave 1: the two cocks enlarged; ?closeup613w1=old: a prompt each)
import { paintWheel, CTRL_W1 } from '../closeup613w1.js';
import { GOALLESS } from '../goalless2412.js';
// PUMPSTAR-2212 (a tester, 22.12: "got stuck with the pump for a while, it was not obvious what to check"): down in the
// pump room the step's star stayed on the door up in the lane, so nothing in the room was marked. Now it stands on the
// step's own thing, one at a time. `?pumpstar=old`: the door only.
export const PUMPSTAR = typeof location === 'undefined' || !/[?&]pumpstar=old\b/.test(location.search);
const FEEL = { upper: 'p_feel_up', lower: 'p_feel_lo', copper: 'p_feel_cu' };   // (UI-P92: the three pipes' prompts)


export class PumpLine {
  constructor(ch) { this.ch = ch; this.game = ch.game; this.story = ch.story; }
  get f() { return this.game.flags; }
  get on() { return !!this.f.ct_v; }
  // the repair made, the strip taken, the plate read (or a save from before the thread)
  get done() { const f = this.f; return !f.ct_v || !!(f.ct_bypass && f.ct_strip && f.ct_plate); }
  // the thread's stretch of the chapter: the square has water, the lane has none yet (or the proof is still below)
  get open() { return this.on && !!this.f.c1_water && !this.done; }
  get R() { return this.game.regions?.built?.('pumproom'); }
  get home() { return this.story.chapters[0].home; }
  get kiosk() { return this.game.world?.pumpKiosk; }

  // ---------------------------------------------------------------- state
  begin() { this.f.ct_v = 1; }
  applyFlags(cur) {
    const f = this.f, g = this.game;
    // (a save from before the thread, in this chapter and not yet at the water's return, has the step ahead of it)
    if (!f.ct_v && cur && f.c1_started && !f.c1_water) f.ct_v = 1;
    this.later = []; this.pending = null;
    g.regions.whenBuilt('pumproom', (R) => R.pump.setState({ bypass: this.done || !!f.ct_bypass, strip: this.on && !f.ct_strip }));
    this.push();
  }
  // the street's state: the garden tap and the kitchen tap run once the houses' line is open
  push() {
    const f = this.f, H = this.home?.parts, runs = !this.on || !!f.ct_bypass;
    if (H?.yard?.stream) H.yard.stream.visible = this.ch.isCur() && !!f.c1_water && runs;   // (through chapter 2: the street's change; afterwards a tap again, shut)
    const K = H?.house?.K;
    if (K?.stream && this.ch.isCur()) { const on = this.on && !!f.ct_bypass && !f.ct_tapShut; K.stream.visible = on; K.stream.scale.set(1, 1, 1); if (H.house.puddle) H.house.puddle.visible = on || (this.on && !!f.ct_bypass && !f.c1_veskGone); }
  }
  place(id) {
    const f = this.f, g = this.game, W = g.world, K = this.kiosk;
    if (!this.on || !f.c1_water) return undefined;
    // the worker at the pump room's door until Twinsen has been and gone; then up at the station, as he was
    // Zoé beside the sink (the tap is his to try), until the station's tour takes the story on
    const HZ = this.home?.parts?.house?.zoe;
    if (id === 'zoe' && HZ && !f.c1_tour) return { x: HZ.x, z: HZ.z, a: HZ.a, anim: null };
    // (PUMPROOM-277: he comes down to open it once Zoé has sent Twinsen; till then at the station, as before the water)
    if (id === 'worker' && K && !f.ct_wback && !pumpWaits(f)) return { x: K.out.x - 0.2, z: K.out.z + 1.3, a: Math.PI / 2 + 0.9, anim: null };
    // the shopkeeper washes her counter down with the first hot water
    if (id === 'pippa' && f.ct_bypass && !f.c1_veskGone && W.stall) return { x: W.stall.x, z: W.stall.z, a: W.stall.a, anim: 'wipe' };
    return undefined;
  }
  objective() {
    const f = this.f, ch = this.ch;
    if (!this.on || !f.c1_water || f.c1_tour) return null;
    if (!f.ct_dry) return ch.goal('ct_obj_home');
    if (this.game.room?.id === 'pumproom' || f.ct_seen || f.ct_bypass) {
      if (this.done) return f.ct_home ? null : ch.goal('ct_obj_street');
      if (GOALLESS && !f.ct_bypass) return ch.goal('gl_ct_room') + ch.sub(!!f.ct_diagram, 'ct_sub_diagram');
      return ch.goal('ct_obj_room') + (f.ct_bypass ? '' : ch.sub(!!f.ct_diagram, 'ct_sub_diagram') + ch.sub(!!f.ct_felt, 'ct_sub_feel')) + ch.sub(!!f.ct_bypass, 'ct_sub_cock') + (f.ct_bypass ? ch.sub(!!f.ct_strip, 'ct_sub_strip') + ch.sub(!!f.ct_plate, 'ct_sub_plate') : '');
    }
    return ch.goal('ct_obj_lane');
  }
  markers() {
    const f = this.f, g = this.game, W = g.world, K = this.kiosk, gold = '#ffcf4a';
    if (!this.on || !f.c1_water || f.c1_tour) return null;
    const star = (p) => [{ x: p.x, z: p.z, kind: 'star', color: gold, r: 7, edge: true }];
    if (!f.ct_dry || (this.done && !f.ct_home)) return star(W.houses[0]);
    if (PUMPSTAR && !this.done && g.room?.id === 'pumproom') { const p = this.step(); if (p) return star(p).map((m) => ({ ...m, glint: { x: m.x, z: m.z, y: p.up - 0.5, what: p.what } })); }
    if (!this.done) return K ? star(K) : [];
    return null;
  }
  // the room's thing for the step in hand (PUMPSTAR-2212). The answers stay his: of the three pipes the middle one until he
  // has had his hand on an old one, then the new one; of the two cocks the place between them
  step() {
    const f = this.f, U = this.R?.pump, at = (p, up, what) => ({ x: p.x, z: p.z, up, what }); if (!U) return null;   // (up: the thing's middle over the floor (at 0), for the glint)
    if (!f.ct_bypass) {
      if (!f.ct_diagram) return at(U.diagram, 2.0, 'ct_diagram');
      if (!f.ct_felt) return this.feltOld ? at(U.feel.copper, 1.05, 'ct_feel') : at(U.feel.lower, 1.4, 'ct_feel');
      const a = U.cocks.upper.wheel || U.cocks.upper, b = U.cocks.lower.wheel || U.cocks.lower;
      return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, up: 1.2, what: 'ct_cock' };
    }
    return !f.ct_strip ? at(U.gauge, 1.2, 'ct_strip') : !f.ct_plate ? at(U.plate, 0.6, 'ct_plate') : null;
  }
  // GOALLESS-2412: the Hint for the room's one question, step by step (chapter1.js hint() asks)
  hint() {
    const f = this.f, g = this.game;
    if (!GOALLESS || !this.on || !f.ct_dry || f.ct_bypass || f.c1_tour || g.room?.id !== 'pumproom') return null;
    const at = this.step(), n = !f.ct_diagram ? 1 : !f.ct_felt ? 2 : 3;
    return { id: 'gl:ct' + n, dir: 'gl_ct_dir', place: 'gl_ct_pl' + n, sol: n === 3 ? ['gl_ct_sol', { k: g.hud?.key?.('interact') ?? 'E' }] : null, mark: at ? { x: at.x, z: at.z } : null };
  }
  journal() { const f = this.f; return [{ key: 'ct_j_dry', done: !!f.ct_dry }, { key: 'ct_j_bypass', done: !!f.ct_bypass }, { key: 'ct_j_strip', done: !!(f.ct_strip && f.ct_plate) }].filter((l) => l.done && this.on); }
  items() { const f = this.f; return f.ct_strip && !f.zt_bench ? [{ id: 'pstrip', icon: 'strip' }] : []; }
  canExit(room) {
    const f = this.f;
    if (room.id === 'pumproom' && this.on && f.ct_bypass && !this.done) { this.ch.chain([['hero', 'ct_need_strip']]); return false; }
    return true;
  }

  // ---------------------------------------------------------------- interaction
  interactables(consider, dist) {
    const g = this.game, f = this.f, K = this.kiosk, H = this.home?.parts?.house;
    if (!g.room && K && (!f.c1_water || pumpWaits(f))) consider(dist(K.door.x, K.door.z), 1.5, { kind: 'ct_kiosk', label: 'p_door' });   // (PUMPROOM-277: and shut till Zoé has sent him)
    if (!this.on || !f.c1_water) return;
    if (g.room?.id === 'house' && H && !f.c1_veskGone) {
      // (CHAIN-V95, the desktop 16.11: Zoé stands at the sink beside the tap, and "a person ahead wins" gave her the prompt:
      //  E at the tap talked to her, the dry tap was never tried and segment 05 stopped. Faced squarely, the tap wins now;
      //  turned to her, she still does)
      const h = g.hero, dx = H.tap.x - h.pos.x, dz = H.tap.z - h.pos.z, d = Math.hypot(dx, dz);
      const aim = d > 0.3 ? (dx * Math.sin(h.angle) + dz * Math.cos(h.angle)) / d : 1;
      consider(dist(H.tap.x, H.tap.z) - (aim > 0.85 ? 0.5 : 0), 1.45, { kind: 'ct_tap', label: 'p_tap' });
    }
    const Y = this.home?.parts?.yard;
    if (!g.room && Y && f.ct_bypass) consider(dist(Y.x, Y.z), 1.3, { kind: 'ct_yard', label: 'p_look' });
    const R = this.R, U = R?.pump;
    if (!U || g.room !== R) return;
    consider(dist(U.diagram.x, U.diagram.z), 1.5, { kind: 'ct_diagram', label: 'p_read' });
    for (const k of ['upper', 'lower', 'copper']) consider(dist(U.feel[k].x, U.feel[k].z), 1.05, { kind: 'ct_feel', which: k, label: FEEL[k] });   // (UI-P92: each pipe named)
    // (STUCK-190: the copper pipe runs east along the wall at hand height, 2 m of it before the pier: it is felt anywhere
    //  along that run, not only at its elbow; the hand goes to the nearest point of it)
    { const c = U.feel.copper, hx = g.hero.pos.x, x = Math.max(c.x, Math.min(c.x + 2.15, hx));
      if (x > c.x + 0.3) consider(dist(x, c.z), 1.05, { kind: 'ct_feel', which: 'copper', label: FEEL.copper, at: touch(x, c.z, c.a, c.clip) }); }
    // (P39: each cock its own prompt, naming its line as its tag does; ranked by its wheel, not by where the hand goes on
    //  it — the hand is at the wheel's right, so from the lower's place the upper's hand point was as near as its own)
    if (!f.ct_bypass) for (const k of ['upper', 'lower']) { const c = U.cocks[k], w = c.wheel || c; consider(dist(w.x, w.z), 1.0, { kind: 'ct_cock', which: k, label: GOALLESS ? (k === 'upper' ? 'gl_p_up' : 'gl_p_lo') : k === 'upper' ? 'p_cock_sq' : 'p_cock_ho' }); }
    consider(dist(U.plate.x, U.plate.z), 1.0, { kind: 'ct_plate', label: 'p_plate' });
    if (!f.ct_strip) consider(dist(U.gauge.x, U.gauge.z), 1.0, { kind: 'ct_strip', label: f.ct_bypass ? 'p_strip' : 'p_look' });
  }
  interact(it) {
    const g = this.game, f = this.f, h = g.hero, ch = this.ch, U = this.R?.pump, H = this.home?.parts?.house;
    const at = (p, fn, dur = null) => handTo(h, p, fn, dur);   // (his hand on the thing: story/reach.js)
    switch (it.kind) {
      case 'ct_kiosk': g.audio.play('doorLocked'); ch.chain([['hero', 'ct_kiosk_locked']]); return true;
      case 'ct_yard': ch.chain([['hero', 'ct_yard_runs']]); return true;
      case 'ct_tap':
        // his hand under the kitchen tap again: dry and knocking; or, the line open, in the cold water Arthur left running
        handTo(h, H.tap, () => {
          if (!f.ct_bypass) { this.home.knock(true); ch.chain([['hero', 'ct_tap_dry']]); return; }
          const first = !f.ct_tapShut;
          ch.chain([['hero', 'ct_tap_runs'], ...(first ? [['arthur', 'ct_ar_shut']] : [])], () => { if (first) { f.ct_tapShut = true; g.save(false); } });   // (it is shut by the time he comes back in)
        });
        return true;
      case 'ct_diagram': g.audio.play('paper'); ch.chain([['hero', 'ct_diagram']], () => { if (!f.ct_diagram) { f.ct_diagram = true; g.updateObjective(); g.save(false); } }); return true;
      case 'ct_feel': {
        const p = it.at || U.feel[it.which];
        if (it.which !== 'copper') this.feltOld = true;
        at(p, () => {
          if (it.which === 'copper') { U.shake('copper', 0.5); g.audio.play('rattle', p); }
          ch.chain([['hero', 'ct_feel_' + it.which], ...(it.which === 'copper' && !f.ct_felt ? [['hero', 'ct_follow']] : [])], () => { if (it.which === 'copper' && !f.ct_felt) { f.ct_felt = true; g.updateObjective(); g.save(false); } });
        });
        return true;
      }
      case 'ct_cock': {
        // (CLOSEUP-613 wave 1: either cock's prompt opens both, the upper one on the left; the one picked is turned by his
        //  own hand as its prompt did: the close-up shuts, he reaches it, the room answers)
        if (CLOSEUP_W1 && !it.picked && !f.ct_bypass) {
          const ks = ['upper', 'lower'];
          openCloseup(g, {
            title: GOALLESS ? 'gl_ct_room' : 'cuw1_ct_title', note: f.ct_diagram ? 'ct_diagram' : 'cuw1_ct_note0', ctrl: CTRL_W1, paint: paintWheel, steps: 2, angle: (v) => (v ? Math.PI / 2 : 0),
            parts: () => ks.map((k, i) => ({ value: U.cocks[k].open ? 1 : 0, num: i + 1, rim: '#c8302a', label: GOALLESS ? (k === 'upper' ? 'gl_ct_up' : 'gl_ct_lo') : k === 'upper' ? 'p_cock_sq' : 'p_cock_ho' })),
            turn: (i) => ({ close: true, then: () => this.interact({ kind: 'ct_cock', which: ks[i], picked: true }) }),
          }, ks.indexOf(it.which));
          return true;
        }
        const c = U.cocks[it.which];
        at(c, () => {
          g.audio.play('valve', c);
          if (it.which === 'upper') {
            // the wrong line: the square's pipe roars and shakes, the wheel kicks back shut with a clang, Zoé knocks once
            // (nothing at the tap). P39 (the user: "I turned it several times and it did nothing"): the thought comes at once
            // and the rest runs on the room's own timers under it (they ran only in play, after a 1.9 s wait)
            c.set(true); U.shake('upper', 1.0); g.audio.play('waterRun', U.upperAt); g.audio.play('rattle', U.upperAt);
            g.particles.burst(U.upperAt.x + 1.5, U.upperY ?? 2.35, U.upperAt.z + 0.15, '#b8a890', 6, 0.9);
            f.ct_wrong = (f.ct_wrong || 0) + 1;
            f.ct_seen = true;   // (AUDIT-FIX: turned from short of the alcove line, the bypass has still been seen: the objective moves on)
            const later = U.after ? (t, fn) => U.after(t, fn) : (t, fn) => this.after(t, fn);
            later(0.8, () => { c.set(false, true); g.audio.play('valveShut', c); g.audio.play('clunk', c); g.camRig.shake?.(0.06); });
            later(1.15, () => this.knocks(1, later));
            ch.chain([['hero', 'ct_cock_wrong'], ['hero', 'ct_zoe_knock1']]);
            return;
          }
          f.ct_bypass = true; f.ct_seen = true;
          this.story.refreshCast();   // (the street above: the shopkeeper at her counter)
          U.setState({ bypass: true, strip: !f.ct_strip });
          g.audio.play('waterRun', U.lowerAt); g.audio.play('gurgle', U.lowerAt); U.shake('lower', 0.8);
          this.push();
          this.after(1.2, () => this.knocks(2));
          this.pending = { t: 2.1, fn: () => ch.chain([['hero', 'ct_cock_right'], ['hero', 'ct_zoe_knock2'], ['hero', 'ct_pulse']], () => { g.updateObjective(); g.save(false); }) };
          g.updateObjective(); g.save(false);
        }, 1.5);
        return true;
      }
      case 'ct_plate': ch.chain([['hero', f.ct_plate ? 'ct_plate_again' : 'ct_plate']], () => { if (!f.ct_plate) { f.ct_plate = true; g.updateObjective(); g.save(false); } }); return true;
      case 'ct_strip':
        if (!f.ct_bypass) { ch.chain([['hero', 'ct_gauge_early']]); return true; }
        at(U.gauge, () => {
          f.ct_strip = true; U.setState({ bypass: true, strip: false }); g.audio.play('paper');
          ch.chain([['hero', 'ct_strip']], () => { g.updateObjective(); g.save(false); g.found('pstrip', 'ct_toast_strip'); });
        });
        return true;
    }
    return false;
  }
  talk(npc) {
    const g = this.game, f = this.f, ch = this.ch, id = npc.def.id;
    if (!this.on || !f.c1_water || f.c1_tour) return false;
    const c = (lines, done) => { ch.chain(lines, done); return true; };
    switch (id) {
      case 'zoe':
        if (g.room?.id !== 'house') return false;
        if (!f.ct_dry) return c([['zoe', 'ct_zoe_dry1'], ['hero', 'ct_tw_dry'], ['zoe', 'ct_zoe_dry2'], ['arthur', 'ct_ar_dry']], () => { f.ct_dry = true; this.story.refreshCast(); g.updateObjective(); g.save(false); });   // (PUMPROOM-277: the worker to the pump room's door)
        if (!f.ct_bypass) return c([['zoe', 'ct_zoe_wait']]);
        if (!f.ct_home) return c([['zoe', 'ct_zoe_runs'], ['arthur', 'ct_ar_runs']], () => { f.ct_home = true; g.updateObjective(); g.save(false); });
        return false;
      case 'arthur':
        if (g.room?.id !== 'house' || !f.ct_dry || f.ct_home) return false;
        return c([['arthur', f.ct_bypass ? 'ct_ar_runs' : 'ct_ar_dry']]);
      case 'worker':
        if (f.ct_wback || pumpWaits(f)) return false;   // (PUMPROOM-277: not yet at the door: his station line, chapter1.js)
        if (f.ct_bypass) return c([['worker', 'ct_worker_done']]);
        if (!f.ct_worker) return c([['worker', 'ct_worker_1'], ['hero', 'ct_tw_worker'], ['worker', 'ct_worker_2']], () => { f.ct_worker = true; g.save(false); });
        return c([['worker', 'ct_worker_3']]);
      case 'guard': return this.done ? false : c([['guard', 'ct_guard_later']]);
      case 'pippa':
        if (!f.ct_bypass) return false;
        ch.chain([['pippa', 'ct_pippa_step']], () => g.openShop());
        return true;
    }
    return false;
  }
  onEnterRoom(id) {
    const f = this.f;
    if (id === 'pumproom' && this.on && !f.ct_roomIn) { f.ct_roomIn = true; this.ch.chain([['hero', 'ct_room_in']], () => this.game.updateObjective()); }
    if (id === 'house') this.push();
  }

  // ---------------------------------------------------------------- what moves
  after(t, fn) { (this.later ||= []).push({ t, fn }); }
  // Zoé's knocks on the lower pipe, from the kitchen: n of them, the pipe shaking with each
  knocks(n, later = (t, fn) => this.after(t, fn)) {
    const g = this.game, U = this.R?.pump; if (!U) return;
    for (let i = 0; i < n; i++) later(i * 0.32, () => { g.audio.play('pipeKnock', U.lowerAt); U.shake('lower', 0.25); g.particles.burst(U.lowerAt.x, 1.6, U.lowerAt.z + 0.1, '#b8a890', 3, 0.7); });
  }
  update(dt) {
    const g = this.game, f = this.f, h = g.hero;
    if (this.later?.length) { for (const l of this.later) l.t -= dt; const due = this.later.filter((l) => l.t <= 0); this.later = this.later.filter((l) => l.t > 0); for (const l of due) l.fn(); }
    if (this.pending && g.state === 'play' && (this.pending.t -= dt) <= 0) { const fn = this.pending.fn; this.pending = null; fn(); }
    if (!this.on || !f.c1_water) return;
    const R = this.R, U = R?.pump;
    if (U && g.room === R && g.state === 'play' && !f.ct_bypass) {
      // the copper pipe followed: it rattles at the pier as he comes by, and the bypass is seen in the alcove behind it
      if (!this._pier && Math.hypot(h.pos.x - U.pier.x, h.pos.z - U.pier.z) < 1.7) { this._pier = true; U.shake('copper', 0.7); g.audio.play('rattle', U.pier); g.particles.burst(U.pier.x + 0.3, 0.9, U.pier.z - 0.8, '#b8a890', 5, 0.8); }
      if (!f.ct_seen && h.pos.x > U.alcoveX + 0.2) { f.ct_seen = true; this.ch.chain([['hero', 'ct_bypass_see']], () => { g.updateObjective(); g.save(false); }); }
    }
    // the worker goes back up to the station once Twinsen has left the lane (never seen to vanish)
    if (f.ct_bypass && !f.ct_wback && g.state === 'play') {
      const K = this.kiosk, far = K ? Math.hypot(h.pos.x - K.x, h.pos.z - K.z) : 99;
      if ((g.room && g.room.id !== 'pumproom') || (!g.room && far > 45)) { f.ct_wback = true; this.story.refreshCast(); }
    }
    // the kitchen floor's puddle while the tap Arthur left open runs
    const H = this.home?.parts?.house;
    if (H && g.room === H.H && f.ct_bypass && !f.ct_tapShut && Math.random() < dt * 6) g.particles.burst(H.spout.x, H.K.basin.y + 0.05, H.spout.z + 0.05, '#cfe8ff', 1, 0.8);
  }
}
