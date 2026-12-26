// TEMPLE-163 phase 2 (ORDER-163b; docs/lba-maturity/TEMPLE-163-brief.he.md §3, TEMPLE-163.md "שלב 2"): the Temple of Bù's
// secrets and return visits. Not a chapter: story/temple163.js holds it (this.side) and hands it its hooks. The places:
// src/game/temple163b.js. ?temple163=old: none of it; ?temple163b=old: phase 1 only.
//
// The Broken Cart (t163_bc*): seen from the cart's miss loop, a siding with the Project's service cart on its side by the
//   staff hoist. In butemple a shove rights it (t163_bcUp); in buhall the hoist's brake, rusted half-over, is a lever
//   (t163_bcStop: LIFE-165's lever in buhall, not a ball). Both done, in either order: the winch takes the cart up, and the
//   hoist is a way between the upper hall and the station (t163_bcAt: where the platform is, 'down' or 'up'): get on, or
//   pull the cord to call it. Nothing feeds the main path; the split's lever is not fitted again.
// The Last Tour (t163_lt*): once a way down is open (the hoist, or the stair after chapter 4), Odo hears of it in the upper
//   hall (after his first talk) and goes down to the station (t163_lt0) with a small group: Dunya and Tobi, BU-70's
//   people from the old pad (no new characters). E on him: the tour, three stops: the tour map; the bare wall where the
//   route board hung (the Project moved it to the far platform: he stops at the wrong place); the station's bell, rung
//   by hand (t163_lt, t163_ltCh: the chapter it was in). From a later chapter on, while he is downstairs, the tour runs
//   for real, round and round: join it (E on Odo), walk off midway, or let it be. Upstairs he keeps his booth, so
//   LIFE-165's and PARK-170's lines there stay his.
// The Silent Bells (t163_sb*): in the tour's last room (bu_old) the three end bells hang at three heights, the Project's
//   wire on their clappers (TREMOR WATCH). E: he unties them (t163_sbFree); then E on a bell rings it. The order: the
//   ticket's punched marks (middle, top, bottom), or the tune Odo names at the end of his first tour. A wrong bell: the
//   try starts again from it at once. The three in order: the tune (t163_sb); from then on Odo's tour plays it at its
//   bell stop.
// A Message for Arthur (t163_toy*, t163_model*): the souvenir kiosk's last wind-up tour cart, its spring gone (E: taken,
//   t163_toy). At home, Arthur (when he is there: otherwise the toy waits in the pocket) takes it: "give me a little
//   while" (t163_modelAsk). The next time Twinsen comes into the house it is a rail model on Arthur's desk (t163_model):
//   the tour line, its fork and spur, the cart on it. E: it runs round and the fork sends it off on the spur: how the
//   cart is turned off the main line. Along its back five beads for the stabilization grid: lit as the network comes
//   back (the world after the crisis).
// The Other Sky (t163_sky*): from the observatory's chapter on (a late visit), the lens on the station's tour map shows
//   an engraving under its paint (t163_sky1): a ring of stars round two suns, a line down to a shell. E on the shell's
//   model by the relief (once seen): its vanes turned to it, it throws those stars on the wall over the relief: another
//   sky (t163_sky). A journal entry; nothing else hangs on it.
// The lens outside (t163_lx*): Citadel's square, by the well: a Water Works cover in the paving, under the Project's tape
//   ring (the old well-house shaft down to the sewers' hall, which the Project's heat pipe now uses; HOLES-2512: it had an
//   old Bù seal, and the Temple of Bù is on the Desert Island: ?holes2512=old): seen, E pushes the slab aside (t163_lxSeal, t163_lxOpen); E again: down the shaft to the hall's island (one way: the tent's stair is the
//   way up, always open). The Hamalayi's heat station: the lens follows the heat line from the shed to the post and
//   shows why nothing flows: cold at the post's foot, its fuse box empty (before the heat is on); after, warm all the
//   way (t163_lxPipe0, t163_lxPipe1). No new item, nothing depends on either.
// The Missing Explorer (t163_ex*): Vera, the Project's archivist (BU-70's, from the upper hall's store), went down to
//   record the catacombs once the crew's work was done (c5_planned) and has not come up: the old keepers' little room
//   north of the burial room, whose door opens only from the inside; she came in by the service way from the landing and
//   its hatch fell to behind her. Her note on the store's counter upstairs: back after the catacombs (t163_exHeard). The bell in the burial room
//   rung (the ball): knocks answer from its north wall (t163_exKnock). The lens on the landing's west wall: a hatch
//   painted the stone's colour (t163_exHatch); E: open (t163_exOpen). In the little room, E on Vera: her lines; E on the
//   door's latch: open (t163_ex). She chalks the hatch and the door: the Project's other way in (the passage is the way
//   as ever), and goes up. No new character: Vera is BU-70's.
// The world: after chapter 4, the Project's crates on the station's platform are gone (the workers cleared them), pale
//   squares where they stood; until the crisis is over (c3_done) an aftershock now and then still swings the station's
//   bell; after it, the bell is still, but for Odo's hand on his tour. (The brief's side way opened by a
//   tremor is not built: in S11 every hall a crack could open is a few steps' walk away already; see TEMPLE-163.md.)
import * as THREE from 'three';
import { t } from '../i18n.js';
import { cellWorld, NOLENS } from '../temple161plan.js';
import { ChapterBase } from './base.js';
import { TEMPLE163B, P163B } from '../temple163b.js';
import { whereOf } from '../journal613.js';
import { TrackRunner } from '../../engine/scripts.js';
import { railModel } from '../temple163b.js';
import { MAT, rbox, plane, cyl, canvasTex } from '../props.js';
import { HOLES, opening, rect } from '../holes2512.js';   // (HOLES-2512: real openings; ?holes2512=old)
import '../text/temple163b.js';

const HOIST = { up: 3.2, lift: 2.3 };   // (seconds a haul takes; metres it rises: below, to the beam, where it goes on up out of the cut-away room)
const sm = (k) => k * k * (3 - 2 * k);
// the tour's places at the station (butemple cells): where they wait, and each stop: Odo, then Dunya and Tobi, a facing
const GROUP = ['bu_odo', 'bu_dunya', 'bu_tobi'];
const TOUR = {
  wait: [[12.4, 17.9, 0.6], [14.0, 18.4, -2.2], [13.3, 18.9, -2.6]],
  map: [[12.6, 14.0, Math.PI], [11.6, 15.0, Math.PI * 0.9], [13.6, 15.0, Math.PI * 1.1]],
  wall: [[16.2, 14.0, Math.PI], [15.4, 15.0, Math.PI * 0.9], [17.0, 15.0, Math.PI * 1.1]],
  far: [[18.8, 15.0, Math.PI / 2], [17.8, 15.6, Math.PI / 2], [17.9, 14.4, Math.PI / 2]],
  bell: [[10.1, 15.2, -Math.PI * 0.6], [10.8, 17.8, -Math.PI * 0.8], [11.9, 17.9, -Math.PI * 0.7]],
};
const cw = (c) => cellWorld('butemple', c[0], c[1]);

const PIPEHERE = !/^(old|.*\bold-pipe\b.*)$/.test(typeof location === 'undefined' ? '' : (/[?&]stutter2212=([\w,-]+)/.exec(location.search)?.[1] || ''));
export class Side163 extends ChapterBase {
  constructor(t163) { super(t163.story); this.t = t163; }
  get on() { return TEMPLE163B && this.t.on; }
  R(id) { return this.game.regions?.built?.(id) || null; }
  get D() { return this.R('butemple')?.t163b || null; }
  get U() { return this.R('buhall')?.t163b || null; }
  get O() { return this.R('bu_old')?.t163b || null; }
  get C() { return this.R('bu_cata')?.t163b || null; }
  here(id) { return this.game.room?.id === id; }
  // the temple open below (chapter 4's seals, or any later chapter)
  open() { return this.on && (!!this.f.c4_seals3 || this.t.past()); }
  bcDone(f = this.f) { return !!f.t163_bcUp && !!f.t163_bcStop; }
  at() { return this.f.t163_bcAt || 'down'; }

  // ================================================================ the world from the flags
  apply() {
    if (!this.on) return;
    const f = this.f, D = this.D, U = this.U;
    this.O?.setTied(!f.t163_sbFree);
    if (D?.toy) D.toy.g.visible = !f.t163_toy;
    this.applyWorld();
    if (this.U?.cup) this.U.cup.visible = this.missing();
    if (this.C) { this.C.door.set(!!f.t163_ex); this.C.hatch.set(!!f.t163_exOpen); this.C.setChalk(!!f.t163_ex); }
    if (this.slab) this.slab.set(!!f.t163_lxOpen);
    this.applyHouse();
    if (this.haul) return;   // (a haul in progress places them itself)
    const at = this.at();
    if (D) {
      const up = !!f.t163_bcUp;
      D.spill.visible = !up; D.tipCol.enabled = !up;
      D.hoist.set(0, at === 'down');
      D.deckCol.enabled = at === 'down';
      if (!up) this.tipPose(D, 1);
      else { D.cart.g.visible = at === 'down'; this.onDeck(D, 0); }
    }
    if (U) {
      const here = at === 'up';
      U.hoist.set(0, here); U.setShut(!here);
      U.cart.g.visible = here && !!f.t163_bcUp; if (here) this.onDeck(U, 0);
      U.lever.set(!!f.t163_bcStop);
    }
  }
  // the cart on its side (k = 1) or righted onto the platform (k = 0), in the pocket below
  tipPose(D, k) {
    const g = D.cart.g, a = D.tippedAt, h = D.hoist, e = sm(k);
    g.visible = true;
    g.rotation.set(0, e * 1.45, e * 1.38, 'YXZ');
    g.position.set(h.x + (a.x - h.x) * e, h.plat.position.y + (a.y + 0.45 - h.plat.position.y) * e, h.z + (a.z - h.z) * e);
  }
  onDeck(E, dy) { const h = E.hoist, g = E.cart.g; g.rotation.set(0, 0, 0); g.position.set(h.x, h.plat.position.y + 0.07 + dy, h.z); }

  onEnterRoom(id) { if (id !== 'bu_cata' && this._veraOut) { this._veraOut = false; this.story.refreshCast?.(); } if (id === 'house' && this.on && this.f.t163_modelAsk && !this.f.t163_model) { this.f.t163_model = true; this.game.save(false); } if (id === 'house') this.applyHouse(); if (id === 'butemple' || id === 'buhall' || id === 'bu_old') this.apply(); this.tour = null; this.joined = false; this._next = null; if (this.f.t163_lt) this.recast(); }

  // ================================================================ per frame
  update(dt) {
    if (!this.on) return;
    const g = this.game, f = this.f;
    this.updateTour(dt);
    this.stepWorld(dt);
    if (this.mrun) { const M = this.R('house')?.t163model; this.mrun.t += dt / 3.0; if (!M || this.mrun.t >= 1) { M?.rest(); this.mrun = null; } else { const t0 = this.mrun.t; M.run(t0); if (t0 > 0.6 && !this.mrun.c) { this.mrun.c = true; g.audio.play('tClick'); } } }
    if (this.O && this.here('bu_old')) for (const b of this.O.bells) if (b.swing > 0) { b.swing = Math.max(0, b.swing - dt * 0.6); b.g.rotation.x = Math.sin(b.swing * 14) * 0.35 * b.swing; }
    // the righting: the cart rolls up onto its wheels and onto the platform
    if (this.rt) {
      this.rt.t += dt; const D = this.D, k = 1 - Math.min(1, this.rt.t / 0.9);
      if (D) this.tipPose(D, k);
      if (this.rt.t >= 0.9) { const then = this.rt.then; this.rt = null; if (D) this.onDeck(D, 0); then?.(); }
    }
    // a haul: the platform (and the cart on it) rises out of the pocket below, or up out of the shaft above
    if (this.haul) {
      const H = this.haul; H.t += dt; const k = sm(Math.min(1, H.t / HOIST.up));
      const E = H.room === 'butemple' ? this.D : this.U;
      if (E) {
        E.hoist.set(H.h0 + (H.h1 - H.h0) * k, true);   // (below: up out of sight, or down into view; above: up out of the shaft)
        if (H.cart) { E.cart.g.visible = true; this.onDeck(E, 0); }
        if (H.room === 'buhall') E.setShut(true);
      }
      if (Math.random() < dt * 3) g.audio.play('winch');
      if (H.t >= HOIST.up) { this.haul = null; f.t163_bcAt = H.to; this.apply(); H.then?.(); }
    }
    // the siding seen from the miss loop: a line once he is off the cart (not at the split stop, where he aims at the
    // plate: a line there would take the throw's key)
    const r = this.t.ride, c = this.t.cart;
    if (r && c?.route === 'loop' && !f.t163_bcSeen && !f.t163_bcUp && this.D) {
      const w = this.D.world(P163B.sid[1]);
      if (Math.hypot(c.wx - w.x, c.wz - w.z) < 3.5) this._seen = true;
    }
    if (this._seen && !r && g.state === 'play' && !g.trans) { this._seen = false; f.t163_bcSeen = true; this.chain([['hero', 't163b_tw_bc_seen']], () => g.save(false)); }
  }
  // room: the end he sees it at; to: where the platform ends ('up' or 'down'); h0 → h1: its height there
  startHaul(room, to, h0, h1, cart, then) {
    this.haul = { room, to, h0, h1, cart, t: 0, then };
    this.game.audio.play('winch'); this.game.audio.play('clunk');
  }

  // ================================================================ interaction
  interactables(consider, dist) {
    const g = this.game, f = this.f, h = g.hero;
    if (!this.on || !this.t.able() || g.state !== 'play' || this.haul || this.rt) return;
    const id = g.room?.id;
    const near = (p, r, it) => { if (p && (p.y == null || Math.abs(h.pos.y - p.y) < 1.8)) consider(dist(p.x, p.z), r, { kind: 't163b', ...it, x: p.x, z: p.z }); };
    if (id === 'butemple' && this.D && this.open() && !this.t.ride) {
      const D = this.D, at = this.at();
      if (!f.t163_bcUp) near({ ...D.tipW, y: D.yT }, 1.9, { what: 'right', label: 't163b_p_right' });
      else if (this.bcDone()) {
        const w = { ...D.hoistW, y: D.yT };
        if (at === 'down') near(w, 1.7, { what: 'ride', to: 'buhall', label: 't163b_p_rideup' });
        else near({ ...D.world(P163B.cordD) }, 1.3, { what: 'cord', room: 'butemple', label: 't163b_p_cord' });
      }
    }
    if (id === 'butemple' && this.D?.toy && !f.t163_toy && this.open()) near(this.D.toy, 0.9, { what: 'toy', label: 't163b_p_toy' });
    if (id === 'butemple' && f.t163_sky1 && this.t.T?.model && !(this.starT > 0)) near({ x: this.t.T.model.x, z: this.t.T.model.z + 1.3, y: this.t.T.model.y }, 1.2, { what: 'align', label: 't163b_p_align' });
    // (NOLENS-2312: what the lens showed is looked at where it is: the map's worn paint, the cover in the paving, the cold pipe)
    if (NOLENS) {
      const E = this.D?.engraving, M = id === 'hamalayi' ? g.room : null;
      if (id === 'butemple' && E && this.late() && !f.t163_sky1) near({ x: E.x, z: E.z }, 1.3, { what: 'see', see: 'sky', label: 'p_look' });
      if (!id && this.slab && !f.t163_lxSeal) near({ x: this.slab.x, z: this.slab.z, y: this.slab.y }, 1.3, { what: 'see', see: 'seal', label: 'p_look' });
      if (M?.pipeB && !f[f.c6_heat ? 't163_lxPipe1' : 't163_lxPipe0']) near(M.pipeB, 1.1, { what: 'see', see: 'pipe', label: 'p_look' });
    }
    if (!id && this.slab && f.t163_lxSeal) near({ x: this.slab.x, z: this.slab.z, y: this.slab.y }, 1.5, f.t163_lxOpen ? { what: 'shaft', label: 't163b_p_shaft' } : { what: 'slab', label: 't163b_p_slab' });
    if (id === 'house' && f.t163_model && !this.mrun) { const Rh = this.R('house'), Dk = Rh?.artDesk163; if (Dk) near({ x: Dk.x, z: Dk.z + 0.8 }, 1.0, { what: 'model', label: 't163b_p_model' }); }
    // (her note on the store's counter in the upper hall, where she stood: she went down and is not back)
    if (id === 'buhall' && this.missing()) { const v = g.room?.npcSpots?.vera; if (v) near({ x: v.x, z: v.z }, 1.3, { what: 'note', label: 't163b_p_note' }); }
    if (id === 'bu_cata' && this.C) {
      const C = this.C;
      if (NOLENS && this.missing() && f.t163_exKnock && !f.t163_exHatch) near(C.hatch, 1.3, { what: 'see', see: 'hatch', label: 'p_look' });
      if (f.t163_exHatch && !f.t163_exOpen) near(C.hatch, 1.3, { what: 'hatch', label: 't163b_p_hatch' });
      // (the latch: from the little room's side only)
      if (this.missing() && f.t163_exMet && h.pos.z < C.door.z) near({ x: C.door.x, z: C.door.z - 0.5 }, 1.0, { what: 'latch', label: 't163b_p_latch' });
    }
    if (id === 'bu_old' && this.O) {
      const O = this.O;
      if (!f.t163_sbFree) near({ x: O.bells[1].x, z: O.bells[1].z }, 2.2, { what: 'untie', label: 't163b_p_untie' });
      else O.bells.forEach((b, n) => near({ x: b.x, z: b.z }, 0.75, { what: 'bell', n, label: 't163b_p_bell' + n }));
    }
    if (id === 'buhall' && this.U) {
      const U = this.U, at = this.at();
      if (!f.t163_bcStop) near({ x: U.lever.x, z: U.lever.z, y: U.yT }, 1.3, { what: 'brake', label: 't163b_p_brake' });
      else if (this.bcDone()) {
        const w = { ...U.hoistW, y: U.yT };
        if (at === 'up') near(w, 1.7, { what: 'ride', to: 'butemple', label: 't163b_p_ridedown' });
        else near({ ...U.world(P163B.cordU) }, 1.3, { what: 'cord', room: 'buhall', label: 't163b_p_cord' });
      }
    }
  }
  interact(it) {
    if (it?.kind !== 't163b') return false;
    const g = this.game, f = this.f, h = g.hero;
    const say = (lines, done) => this.chain(lines, () => { done?.(); g.save(false); });
    switch (it.what) {
      case 'right': {   // a shove: back on its wheels, onto the platform
        f.t163_bcUp = true; h.act?.('use', 0.7, null, 0.35);
        g.audio.play('hitWood'); g.audio.play('clunk');
        this.rt = { t: 0, then: () => {
          this.apply();
          if (f.t163_bcStop) say([['hero', 't163b_tw_bc_right_go']], () => this.startHaul('butemple', 'up', 0, HOIST.lift, true, () => g.save(false)));
          else say([['hero', 't163b_tw_bc_right']]);
        } };
        return true;
      }
      case 'brake': {
        f.t163_bcStop = true; this.U?.lever.set(true);
        h.act?.('use', 0.8, null, 0.4); g.audio.play('lever'); g.audio.play('clunk');
        if (f.t163_bcUp && this.at() === 'down') { this.startHaul('buhall', 'up', -HOIST.lift, 0, true, () => say([['hero', 't163b_tw_bc_comes']])); }
        else say([['hero', f.t163_bcSeen || f.t163_bcUp ? 't163b_tw_bc_slack_seen' : 't163b_tw_bc_slack']]);
        return true;
      }
      case 'cord':   // the platform called to this end
        g.audio.play('tRing');
        if (it.room === 'butemple') this.startHaul('butemple', 'down', HOIST.lift, 0, true, () => g.save(false));
        else this.startHaul('buhall', 'up', -HOIST.lift, 0, true, () => g.save(false));
        return true;
      case 'ride': this.ride(it.to); return true;
      case 'untie': {
        f.t163_sbFree = true; this.O?.setTied(false); h.act?.('use', 0.8, null, 0.4); g.audio.play('tSlack');
        const hint = f.t163_ticket ? 't163b_tw_sb_ticket' : f.t163_lt ? 't163b_tw_sb_tune' : 't163b_tw_sb_none';
        say([['hero', 't163b_tw_sb_free'], ['hero', hint]]);
        return true;
      }
      case 'see': this.lensSaw(it.see, 0.15); return true;
      case 'bell': this.ringBell(it.n); return true;
      case 'hatch':
        f.t163_exOpen = true; this.C?.hatch.set(true); h.act?.('use', 0.8, null, 0.4); g.audio.play('clang');
        say([['hero', 't163b_tw_ex_hatch']]);
        return true;
      case 'note': f.t163_exHeard = true; g.audio.play('paper'); say([['narrator', 't163b_note_vera'], ['hero', 't163b_tw_ex_note']]); return true;
      case 'latch': h.act?.('use', 0.7, null, 0.35); this.freeVera(); return true;
      case 'align': h.act?.('use', 0.8, null, 0.4); this.align(); return true;
      case 'slab':
        f.t163_lxOpen = true; h.act?.('use', 0.9, null, 0.45); g.audio.play('hitStone'); g.audio.play('rumble');
        this.slab?.set(true); say([['hero', 't163b_tw_slab']]);
        return true;
      case 'shaft':
        f.t163_lxDown = (f.t163_lxDown || 0) + 1; g.audio.play('whoosh'); g.save(false);
        g.enterRoom('sewer', (Rm) => Rm.entries?.fall || Rm.spawn);
        return true;
      case 'toy':
        f.t163_toy = true; if (this.D?.toy) this.D.toy.g.visible = false;
        g.found('t163toy', 'it_t163toy', () => say([['hero', 't163b_tw_toy']]));
        return true;
      case 'model': {
        const M = this.model(); if (!M) return true;
        h.act?.('use', 0.5, null, 0.25); g.audio.play('tClick');
        this.mrun = { t: 0 }; f.t163_modelRuns = (f.t163_modelRuns || 0) + 1;
        if (!f.t163_modelSeen) { f.t163_modelSeen = true; this.t.later?.(3.2, () => say([['hero', 't163b_tw_model']])); }
        return true;
      }
    }
    return false;
  }
  // an end bell rung: the try goes on, or starts again from it (a wrong bell may be the tune's first)
  ringBell(n) {
    const g = this.game, f = this.f, O = this.O, tune = P163B.tune; if (!O) return;
    const b = O.bells[n]; b.swing = 1; g.hero.act?.('use', 0.45, null, 0.2);
    g.audio.play('tBell' + n, { x: b.x, y: b.y, z: b.z });
    if (f.t163_sb) return;   // (played: they ring as he likes)
    const seq = (this.sbSeq ||= []);
    seq.push(n);
    if (seq[seq.length - 1] !== tune[seq.length - 1]) { this.sbSeq = n === tune[0] ? [n] : []; this.sbMiss = (this.sbMiss || 0) + 1; return; }
    if (seq.length === tune.length) {
      this.sbSeq = []; f.t163_sb = true;
      this.t.later?.(1.4, () => { g.audio.play('tTune', { x: O.bells[1].x, y: O.bells[1].y, z: O.bells[1].z }); for (const q of O.bells) q.swing = 1;
        this.t.later?.(2.2, () => this.chain([['hero', 't163b_tw_sb_done']], () => g.save(false))); });
    }
  }
  // a ride on the hoist: on the platform, a short black, off at the other end beside it
  ride(to) {
    const g = this.game, f = this.f;
    const P = P163B;
    g.audio.play('winch'); g.audio.play('clunk');
    f.t163_bcAt = to === 'buhall' ? 'up' : 'down';
    f.t163_bcRode = (f.t163_bcRode || 0) + 1;
    const spot = (room, c, a) => { const R = this.R(room); if (!R) return null; const ER = R.t163b; return ER ? { ...ER.world(c), a } : null; };
    const s = to === 'buhall' ? spot('buhall', P.standU, Math.PI) : spot('butemple', P.standD, Math.PI * 0.85);
    if (!s) return;
    g.enterRoom(to, s);   // (its own black; it saves)
  }

  // ================================================================ The Last Tour
  passage() { return this.bcDone() || this.t.past(); }
  // the tour for real: the first one given, a later chapter, not while the island is evacuated
  real() { const f = this.f; return this.on && !!f.t163_lt && this.story.index > (f.t163_ltCh ?? 1e9) && this.story.cur?.key !== 'evacuation'; }
  // the group at the station: waiting for the first tour, or (later) on the tour while he is downstairs
  downstairs() { const f = this.f; return this.on && ((!!f.t163_lt0 && !f.t163_lt) || (this.real() && this.here('butemple'))); }
  place(id) {
    if (id === 'bu_vera') return this.on ? this.veraPlace() : undefined;
    if (!GROUP.includes(id) || !this.downstairs()) return undefined;
    const n = GROUP.indexOf(id), c = (this.f.t163_lt ? TOUR.bell : TOUR.wait)[n], w = cw(c);
    return { x: w.x, z: w.z, a: c[2], anim: null, track: null };
  }
  recast() { if (this.on && this.f.t163_lt0) this.story.refreshCast?.(); }
  talkFirst(npc) {
    const id = npc?.def?.id, f = this.f, g = this.game;
    if (this.on && id === 'arthur') return this.arthurTalk(npc);
    if (this.on && id === 'bu_vera') return this.veraTalk(npc);
    if (!this.on || !GROUP.includes(id) || !this.t.able()) return false;
    const say = (lines, done) => { npc.engage?.(); this.chain(lines, () => { npc.release?.(); done?.(); g.save(false); }); return true; };
    // upstairs: the news that a way down is open
    if (id === 'bu_odo' && this.here('buhall') && f.t163_odo && !f.t163_lt0 && this.passage()) {
      return say([['hero', this.bcDone() ? 't163b_tw_lt_hoist' : 't163b_tw_lt_stair'], ['bu_odo', 't163b_od_lt_1'], ['bu_odo', 't163b_od_lt_2']], () => { f.t163_lt0 = true; this.recast(); });
    }
    if (!this.here('butemple')) return false;
    // the first tour: Odo starts it; the others wait for him (on it, they are busy with it)
    if (f.t163_lt0 && !f.t163_lt) {
      if (this.tour) return false;
      if (id !== 'bu_odo') return say([[id, id === 'bu_tobi' ? 't163b_tb_wait' : 't163b_dn_wait']]);
      this.chain([['bu_odo', 't163b_od_t_hello']], () => this.startTour('first'));
      return true;
    }
    // the real tour: join it, or rejoin after walking off
    if (this.real() && id === 'bu_odo') {
      if (this.joined) return say([['bu_odo', 't163b_od_r_on']]);
      const key = this._left ? 't163b_od_r_back' : 't163b_od_r_join';
      this._left = false;
      return say([['bu_odo', key]], () => { this.joined = true; });
    }
    if (this.real() && id !== 'bu_odo') return say([[id, id === 'bu_tobi' ? 't163b_tb_real' : 't163b_dn_real']]);
    return false;
  }
  // a tour: the group walks stop to stop; at each, Odo's lines (the first tour: all of them, Twinsen with them; the real
  // one: while he has joined and stands near)
  startTour(kind) {
    const stops = kind === 'first' ? ['map', 'wall', 'bell'] : ['bell', 'map', 'far'];
    this.tour = { kind, stops, i: -1, phase: 'go', t: 0 };
    this.nextStop();
  }
  nextStop() {
    const T = this.tour; T.i++; T.t = 0;
    if (T.i >= T.stops.length) { this.endTour(); return; }
    T.phase = 'go';
    const at = TOUR[T.stops[T.i]];
    GROUP.forEach((id, n) => { const p = this.npc(id); if (!p?.present) return; const w = cw(at[n]); p.forceAnim = 'walk';
      p.track = new TrackRunner([{ op: 'goto', x: w.x, z: w.z, speed: 0.75, near: 0.25 }, { op: 'face', a: at[n][2] }, { op: 'call', fn: (q) => { q.forceAnim = null; } }]); });
  }
  arrived() { return GROUP.every((id) => { const p = this.npc(id); return !p?.present || !(p.track && p.track.cmds[p.track.pc]); }); }
  stepTour(dt) {
    const T = this.tour, g = this.game, f = this.f; if (!T) return;
    if (!this.here('butemple')) { this.tour = null; for (const id of GROUP) { const p = this.npc(id); if (p) { p.track = null; p.forceAnim = null; } } return; }
    T.t += dt;
    if (T.phase === 'go') { if (this.arrived() || T.t > 14) { T.phase = 'stop'; T.t = 0; } return; }
    if (T.phase !== 'stop' || g.state !== 'play' || g.trans) return;
    T.phase = 'talk';
    const stop = T.stops[T.i], odo = this.npc('bu_odo');
    const lines = T.kind === 'first' ? {
      map: [['bu_odo', 't163b_od_t_map1'], ['bu_odo', 't163b_od_t_map2']],
      wall: [['bu_odo', 't163b_od_t_wall1'], ['hero', 't163b_tw_t_wall'], ['bu_odo', 't163b_od_t_wall2'], ['bu_tobi', 't163b_tb_t_wall']],
      bell: [['bu_odo', 't163b_od_t_bell1'], ['bu_odo', 't163b_od_t_bell2']],
    }[stop] : { bell: [['bu_odo', 't163b_od_r_bell']], map: [['bu_odo', 't163b_od_r_map']], far: [['bu_odo', 't163b_od_r_far']] }[stop];
    if (stop === 'bell') this.ringByHand();
    if (stop === 'bell' && T.kind !== 'first' && f.t163_sb) { lines.splice(0, 1, ['bu_odo', 't163b_od_r_tune']); this.t.later?.(1.0, () => g.audio.play('tTune', { x: odo.pos.x, y: odo.pos.y + 1.5, z: odo.pos.z })); }
    if (stop === 'bell' && T.kind === 'first') lines.splice(1, 0, ['bu_odo', 't163b_od_t_bell3']);
    // (the real tour: his lines only to a visitor who has joined and stands with the group; walked off: he has left it)
    const near = odo?.present && Math.hypot(odo.pos.x - g.hero.pos.x, odo.pos.z - g.hero.pos.z) < 7;
    if (T.kind !== 'first' && this.joined && !near) { this.joined = false; this._left = true; }   // (not with the group at a stop: he has left it)
    if (T.kind === 'first' || (this.joined && near)) {
      if (T.kind !== 'first') f.t163_ltJoined = (f.t163_ltJoined || 0) + 1;
      this.chain(lines, () => { T.phase = 'wait'; T.t = 0; });
    } else { T.phase = 'wait'; T.t = -4; }
  }
  waitTour(dt) { const T = this.tour; if (T?.phase === 'wait') { T.t += dt; if (T.t > 1.2) this.nextStop(); } }
  endTour() {
    const T = this.tour, f = this.f, g = this.game; this.tour = null;
    if (T.kind === 'first' && !f.t163_lt) { f.t163_lt = true; f.t163_ltCh = this.story.index; g.save(false); }
    else if (T.kind !== 'first') this._next = 8;   // (the next round in a few seconds)
  }
  // Odo rings the station's bell by hand (it calls nobody: his group is with him)
  ringByHand() {
    const g = this.game, T = this.t.T; if (!T) return;
    this.t._sb = 1; g.audio.play('tRing', { x: T.stationBell.position.x + T.cx, y: T.stationBell.position.y, z: T.stationBell.position.z + T.cz });
    const odo = this.npc('bu_odo'); if (odo) { odo.forceAnim = 'reachHigh'; this.t.later?.(1.2, () => { if (odo.forceAnim === 'reachHigh') odo.forceAnim = null; }); }
  }
  updateTour(dt) {
    if (!this.on) return;
    this.stepTour(dt); this.waitTour(dt);
    // the real tour goes round while he is downstairs
    if (!this.tour && this.real() && this.here('butemple') && this.npc('bu_odo')?.present) {
      this._next = (this._next ?? 2) - dt;
      if (this._next <= 0) { this._next = null; this.startTour('real'); }
    }
  }

  // ================================================================ A Message for Arthur
  arthurTalk(npc) {
    const f = this.f, g = this.game;
    if (!f.t163_toy || f.t163_modelAsk || g.room?.id !== 'house') return false;
    npc.engage?.();
    this.chain([['hero', 't163b_tw_ar_1'], ['arthur', 't163b_ar_1'], ['arthur', 't163b_ar_2'], ['hero', 't163b_tw_ar_2'], ['arthur', 't163b_ar_3']], () => { npc.release?.(); f.t163_modelAsk = true; g.save(false); });
    return true;
  }
  // the model on his desk (built once, in the house's room group)
  model() {
    const R = this.R('house'); if (!R?.artDesk163) return null;
    if (!R.t163model) { const M = railModel(), D = R.artDesk163; M.g.position.set(D.x - R.center.x, D.y, D.z - R.center.z); M.g.rotation.y = 0.05; R.group.add(M.g); R.t163model = M; }
    return R.t163model;
  }
  gridDone() { const f = this.f; if (f.c10_done) return 5; return this.story.chapters.find((c) => c.key === 'network')?.done?.() || 0; }
  applyHouse() {
    const f = this.f, R = this.R('house'); if (!R?.artDesk163) return;
    if (!f.t163_model && !R.t163model) return;
    const M = this.model(); M.g.visible = !!f.t163_model; M.setGrid(this.gridDone());
  }

  // ================================================================ the lens (phase 1's lensFire asks)
  late() { return this.on && this.story.index > this.t.ix('observatory'); }
  // the lens's marks of phase 2 in front of him: shown (show), and what each tells; the count
  lens(R, h, fx, fz, show) {
    if (!this.on) return 0;
    const g = this.game, f = this.f, id = g.room?.id, out = [];
    if (id === 'butemple' && this.D?.engraving && this.late()) { const E = this.D.engraving; out.push({ id: 'sky', x: E.x, z: E.z - 0.5, y: E.y }); }
    if (id === 'bu_cata' && this.C && this.missing() && f.t163_exKnock && !f.t163_exOpen) out.push({ id: 'hatch', ...this.C.hatch.mark });
    if (!id && this.slab) out.push({ id: 'seal', x: this.slab.x, z: this.slab.z, y: this.slab.y + 0.4 });
    // (STUTTER-2212: the heat line only in the Hamalayi, off the room he is in. Asked from Citadel, `rooms.hamalayi` built the
    //  whole area, 0.9 s of one frame; and out there `id` is 'hamalayi', so the mark was never shown)
    const M = PIPEHERE ? (id === 'hamalayi' ? g.room : null) : !id ? g.rooms?.hamalayi : null;
    if (M?.heatPost && M.pipeA) out.push({ id: 'pipe', ...M.pipeA, to: M.pipeB });
    let n = 0;
    for (const m of out) {
      const dx = m.x - h.pos.x, dz = m.z - h.pos.z, d = Math.hypot(dx, dz);
      if (d > 10 || (dx * fx + dz * fz) / (d || 1) < 0.2) continue;
      show(m); n++; this.lensSaw(m.id);
    }
    return n;
  }
  lensSaw(id, wait = 1.2) {
    const f = this.f, g = this.game, say = (k, flag) => { if (f[flag]) return; f[flag] = true; this.t.later?.(wait, () => this.chain([['hero', k]], () => g.save(false))); };
    if (id === 'sky') { this.skyT = 10; say('t163b_tw_sky_1', 't163_sky1'); }
    if (id === 'seal') say(HOLES ? 't163b_tw_cover' : 't163b_tw_seal', 't163_lxSeal');
    if (id === 'hatch') say('t163b_tw_ex_lens', 't163_exHatch');
    if (id === 'pipe') { const warm = !!f.c6_heat; say(warm ? 't163b_tw_pipe_warm' : 't163b_tw_pipe_cold', warm ? 't163_lxPipe1' : 't163_lxPipe0'); }
  }
  // the slab by Citadel's well (built once the square is: world places)
  ensureSlab() {
    if (this.slab !== undefined) return this.slab;
    const g = this.game, W = g.world?.well; if (!W || !g.physics) return null;
    const x = W.x + 4.7, z = W.z + 4.7, y = g.physics.groundAt(x, z);   // (outside the Project's tape ring, 5.6 m round the well from chapter 8)
    const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = 0.35; g.scene.add(grp);
    if (HOLES) { this.slab = this.coverSlab(grp, x, z, y); this.slab.set(!!this.f.t163_lxOpen); return this.slab; }
    const tex = canvasTex(128, 96, (c, w, hh) => { c.fillStyle = '#a89c88'; c.fillRect(0, 0, w, hh); c.strokeStyle = 'rgba(70,58,46,0.55)'; c.lineWidth = 3;
      c.beginPath(); c.arc(64, 48, 26, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(64, 26); c.lineTo(64, 70); c.moveTo(46, 58); c.quadraticCurveTo(64, 40, 82, 58); c.stroke();
      c.strokeStyle = 'rgba(60,50,40,0.35)'; c.lineWidth = 2; c.strokeRect(4, 4, w - 8, hh - 8); });
    const hole = new THREE.Mesh(plane(0.9, 0.6), MAT.flat('#0a0908', 1)); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.012; hole.visible = false; grp.add(hole);
    for (let n = 0; n < 2; n++) { const r = new THREE.Mesh(cyl(0.018, 0.018, 0.5, 5), MAT.iron()); r.rotation.z = Math.PI / 2; r.position.set(0, -0.08 - n * 0.22, -0.22); r.visible = false; hole.add(r); }
    const lid = new THREE.Group(); grp.add(lid);
    { const m = new THREE.Mesh(rbox(1.0, 0.08, 0.7, 0.02), MAT.stone('grey', 1)); m.position.y = 0.03; m.castShadow = true; lid.add(m);
      const t = new THREE.Mesh(plane(0.96, 0.66), MAT.map(tex, 0.95)); t.rotation.x = -Math.PI / 2; t.position.y = 0.072; lid.add(t); }
    this.slab = { g: grp, lid, hole, x, z, y, open: false, set(b) { this.open = !!b; hole.visible = !!b; hole.children.forEach((r) => (r.visible = !!b)); lid.position.set(b ? 0.95 : 0, b ? 0.04 : 0, b ? 0.25 : 0); lid.rotation.z = b ? -0.12 : 0; } };
    this.slab.set(!!this.f.t163_lxOpen);
    return this.slab;
  }
  // HOLES-2512: the Water Works' cover, let into a stone frame; pushed aside it lies flat on the paving beside the frame, and
  // the well-house shaft is seen going down, its ladder's hoops over the edge. Shut it is a floor; open, the frame stops
  // him as a low kerb does (once he is off it: he may push the slab from where he stands on its edge)
  coverSlab(grp, x, z, y) {
    const P = this.game.physics, W = 0.96, D = 0.66, RW = 0.14, up = 0.06, ry = grp.rotation.y;
    const O = opening(grp, { pts: rect(W, D), depth: 3.6, wall: 'stone', rim: { w: RW, h: 0.2 }, ladder: { w: 0.4, up: 0.3 }, name: 'square' }); O.g.position.y = up;
    // the mark: a drop over three waves in a cast ring, the works' name round it, two lifting slots
    const tex = canvasTex(384, 264, (c, w, h) => {
      c.fillStyle = '#9a948a'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(60,54,48,0.10)' : 'rgba(255,250,240,0.10)'; c.fillRect((i * 97) % w, (i * 61) % h, 3 + (i % 5) * 2, 2 + (i % 3)); }
      c.strokeStyle = 'rgba(50,44,38,0.7)'; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18);
      c.fillStyle = '#3a342e'; for (const sx of [30, w - 48]) { c.beginPath(); c.roundRect(sx, h / 2 - 34, 18, 68, 8); c.fill(); }
      c.fillStyle = '#1c3550'; c.beginPath(); c.arc(w / 2, h / 2, 114, 0, 7); c.fill();
      c.strokeStyle = '#a9cde8'; c.lineWidth = 8; c.beginPath(); c.arc(w / 2, h / 2, 106, 0, 7); c.stroke();
      c.lineWidth = 4; c.beginPath(); c.arc(w / 2, h / 2, 70, 0, 7); c.stroke();
      c.fillStyle = '#e4f0fa'; c.beginPath(); c.moveTo(w / 2, 72); c.bezierCurveTo(w / 2 + 34, 112, w / 2 + 28, 146, w / 2, 146); c.bezierCurveTo(w / 2 - 28, 146, w / 2 - 34, 112, w / 2, 72); c.fill();
      c.lineWidth = 7; c.lineCap = 'round'; for (const [yy, n] of [[160, 2], [176, 1]]) { c.beginPath(); for (let i = -n; i < n; i++) { const a = w / 2 + i * 26; c.moveTo(a, yy); c.quadraticCurveTo(a + 6.5, yy - 9, a + 13, yy); c.quadraticCurveTo(a + 19.5, yy + 9, a + 26, yy); } c.stroke(); }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 25px sans-serif';
      const arc = (word, mid, dir) => { const st = 0.215; [...word].forEach((ch, i) => { const a = mid + dir * (i - (word.length - 1) / 2) * st; c.save(); c.translate(w / 2 + Math.cos(a) * 88, h / 2 + Math.sin(a) * 88); c.rotate(a + dir * Math.PI / 2); c.fillText(ch, 0, 0); c.restore(); }); };
      arc('WATER', -Math.PI / 2, 1); arc('WORKS', Math.PI / 2, -1);
    });
    const lid = new THREE.Group(); lid.userData.keep = true; grp.add(lid);
    { const m = new THREE.Mesh(rbox(W - 0.03, 0.09, D - 0.03, 0.015), MAT.stone('grey', 1)); m.castShadow = m.receiveShadow = true; lid.add(m);
      const t = new THREE.Mesh(plane(W - 0.07, D - 0.07), MAT.map(tex, 0.85)); t.rotation.x = -Math.PI / 2; t.position.y = 0.047; t.receiveShadow = true; lid.add(t); }
    const at = (lx, lz) => ({ x: x + Math.cos(ry) * lx + Math.sin(ry) * lz, z: z - Math.sin(ry) * lx + Math.cos(ry) * lz });
    const LX = W / 2 + RW + 0.06 + W / 2, LZ = 0.05, L = at(LX, LZ), ly = P.groundAt(L.x, L.z, y + 0.5) - y;
    const hw = W / 2 + RW, hd = D / 2 + RW, box = (o) => P.add({ type: 'box', rot: ry, seeThrough: true, ...o });
    const shut = box({ x, z, hw, hd, top: y + up + 0.005 }), kerb = box({ x, z, hw, hd, top: y + 0.45, noStand: true, block: true, enabled: false });
    const laid = box({ ...L, hw: W / 2, hd: D / 2, top: y + ly + 0.09, enabled: false });
    return { g: grp, lid, hole: O.g, x, z, y, open: false, col: { shut, kerb, laid }, lidAt: L,
      set(b) { this.open = !!b; O.set(b); lid.position.set(b ? LX : 0, b ? ly + 0.045 : up - 0.045 + 0.005, b ? LZ : 0); lid.rotation.y = b ? 0.09 : 0; laid.enabled = this.open; if (!b) { kerb.enabled = false; shut.enabled = true; } },
      step(h) { if (this.open && !kerb.enabled && !P._inside(kerb, h.pos.x, h.pos.z, 0.44)) { kerb.enabled = true; shut.enabled = false; } } };
  }
  // the Hamalayi's heat line: its two ends (world), read off the region (the pipe from the shed to the post's foot)
  pipeEnds() {
    const M = PIPEHERE ? (this.here('hamalayi') ? this.game.room : null) : this.game.rooms?.hamalayi; if (!M?.heatPost || M.pipeA) return;
    const P = M.heatPost, gh = (x, z) => this.game.physics.groundAt(x, z);
    M.pipeA = { x: P.x - 0.4, z: P.z + 0.05, y: gh(P.x - 0.4, P.z) + 0.3 };
    M.pipeB = { x: P.x - 3.65, z: P.z + 0.25, y: gh(P.x - 3.65, P.z + 0.25) + 0.55 };
  }

  // ================================================================ the world
  // the shell's model turned to the engraving: its stars on the wall over the relief for a while
  align() {
    const g = this.game, f = this.f, D = this.D; if (!D?.stars) return;
    g.audio.play('winch'); this.starT = 14; D.stars.visible = true;
    if (!f.t163_sky) { f.t163_sky = true; this.t.later?.(2.0, () => this.chain([['hero', 't163b_tw_sky_2'], ['hero', 't163b_tw_sky_3']], () => g.save(false))); }
  }
  stepWorld(dt) {
    const g = this.game, f = this.f, D = this.D;
    if (NOLENS && this.C?.hatch?.leak) this.C.hatch.leak.visible = this.missing() && !f.t163_exOpen;
    // the engraving fades in with the lens, out after
    if (D?.engraving) { if (this.skyT > 0) this.skyT -= dt; const o = D.engraving.mesh.material, want = this.skyT > 0 ? 0.85 : NOLENS && this.late() ? 0.3 : 0; o.opacity += (want - o.opacity) * Math.min(1, dt * 2); }
    if (D?.stars && this.starT != null) { this.starT -= dt; const k = Math.max(0, Math.min(1, this.starT / 3, (14 - this.starT) / 2)); D.stars.children.forEach((sp) => { sp.material.opacity = 0.9 * k; }); if (this.starT <= 0) { D.stars.visible = false; this.starT = null; } }
    // the aftershocks: after chapter 4 until the crisis is over, now and then the station's bell swings with one
    if (this.here('butemple') && this.t.past() && !f.c3_done && !this.tour) {
      this._after = (this._after ?? 18) - dt;
      if (this._after <= 0) { this._after = 22 + Math.random() * 14; const T = this.t.T; if (T) { this.t._sb = 0.6; g.audio.play('tRing', { x: T.stationBell.position.x + T.cx, y: T.stationBell.position.y, z: T.stationBell.position.z + T.cz }); g.camRig?.shake?.(0.015); } }
    }
    // outdoors: the slab (built when the square is); in the Hamalayi, the pipe's ends
    if (!g.room && g.world?.well) this.ensureSlab()?.step?.(g.hero);
    if (PIPEHERE ? this.here('hamalayi') : !g.room) this.pipeEnds();
  }
  // what changes with the chapters in the temple: the crates
  applyWorld() {
    const D = this.D; if (!D) return;
    D.crates?.set(!this.t.past());
  }

  // ================================================================ The Missing Explorer
  missing() { const f = this.f; return this.on && !!f.c5_planned && !f.t163_ex && this.t.past(); }   // (past the dig: a save rewound to chapter 4 keeps her above)
  veraPlace() {
    const C = this.C, f = this.f;
    if (this.missing()) { const p = C?.vera || cellWorld('bu_cata', 26.8, 3.0); return { x: p.x, z: p.z, a: Math.PI * 0.9, anim: null, track: null }; }
    if (this.on && f.t163_ex && this._veraOut && this.here('bu_cata')) { const p = C?.veraOut || cellWorld('bu_cata', 25.4, 7.4); return { x: p.x, z: p.z, a: 0.6, anim: null, track: null }; }
    return undefined;
  }
  bellOpen() { return this.missing(); }
  onCataBell() {
    if (!this.missing() || !this.here('bu_cata')) return;
    const g = this.game, f = this.f, C = this.C; if (!C) return;
    this.t.later?.(1.3, () => { for (let n = 0; n < 3; n++) this.t.later?.(n * 0.32, () => g.audio.play('hitWood', C.knock));
      if (!f.t163_exKnock) { f.t163_exKnock = true; this.t.later?.(1.4, () => this.chain([['hero', 't163b_tw_ex_knock']], () => g.save(false))); } });
  }
  veraTalk(npc) {
    const f = this.f, g = this.game;
    if (!this.here('bu_cata')) return false;
    if (this.missing()) {
      if (!f.t163_exMet) { npc.engage?.(); this.chain([['bu_vera', 't163b_ve_1'], ['hero', 't163b_tw_ex_1'], ['bu_vera', 't163b_ve_2'], ['bu_vera', 't163b_ve_3']], () => { npc.release?.(); f.t163_exMet = true; g.save(false); }); return true; }
      npc.engage?.(); this.chain([['bu_vera', 't163b_ve_wait']], () => npc.release?.()); return true;
    }
    if (f.t163_ex) { npc.engage?.(); this.chain([['bu_vera', 't163b_ve_after']], () => npc.release?.()); return true; }
    return false;
  }
  // the door's latch from the inside: she is out; she chalks the two ways and goes up
  freeVera() {
    const g = this.game, f = this.f, C = this.C; if (!C) return;
    f.t163_ex = true; C.door.set(true); g.audio.play('clunk'); g.audio.play('hitWood');
    this._veraOut = true;
    const v = this.npc('bu_vera');
    if (v) { const o = C.veraOut; v.forceAnim = 'walk'; v.track = new TrackRunner([{ op: 'goto', x: C.door.x, z: C.door.z + 1.2, speed: 0.8, near: 0.3 }, { op: 'goto', x: o.x, z: o.z, speed: 0.8, near: 0.3 }, { op: 'face', a: 0.6 }, { op: 'call', fn: (q) => { q.forceAnim = null; } }]); }
    this.t.later?.(3.5, () => this.chain([['bu_vera', 't163b_ve_free'], ['bu_vera', 't163b_ve_chalk']], () => { C.setChalk(true); g.audio.play('paper'); g.save(false); }));
  }

  // ================================================================ the journal (index.js: a section once one is found)
  items() {
    const f = this.f; if (!this.on) return [];
    return f.t163_toy && !f.t163_modelAsk ? [{ id: 't163toy', icon: 'part' }] : [];
  }
  journal() {
    if (!this.on) return [];
    const f = this.f, lines = [];
    if (f.t163_bcSeen || f.t163_bcUp || f.t163_bcStop) lines.push({ key: 't163b_j_bc', done: this.bcDone() });
    if (f.t163_lt0) lines.push({ key: 't163b_j_lt', done: !!f.t163_lt });
    if (f.t163_sbFree) lines.push({ key: 't163b_j_sb', done: !!f.t163_sb });
    if (f.t163_exHeard || f.t163_exKnock) lines.push({ key: 't163b_j_ex', done: !!f.t163_ex });
    if (f.t163_sky1) lines.push({ key: 't163b_j_sky', done: !!f.t163_sky });
    if (f.t163_toy) lines.push({ key: f.t163_model ? 't163b_j_ar2' : 't163b_j_ar', done: !!f.t163_model });
    return lines.length ? [{ where: whereOf('desert'), title: t('t163b_j_title'), lines }] : [];
  }
}
