// SPELLS-613 (the user's decisions of 7.12, docs/lba-maturity/SPELLS-613.he.md): Twinsen's spells on the main path.
// Not a chapter: the director (index.js) asks it first (talk, interact, the cast's places) and wraps the objective and
// the stars while one of its steps is open. The spells themselves: weapons.js (lightning), gadgets.js (protection),
// ../spells613.js (the wind gust). `?spells613=old`: none of this, the game as before.
//
//   Chapter 4 (The Dig), lightning. With the notebook read and the bore test over, the dig's keypad waits: from the
//     gate Twinsen sees the mites on the terraces, and Ilka, at the rim, names them and Bersimon's lightning, which
//     jumps from one to the next. The step: Rector Hougo's pearl (the School of Magic, Desert Island), then Bersimon
//     (his tent on Citadel's north plateau, a ferry ride away). He makes the spell and tops up the magic; back at the gate, the code; the
//     dig's three mites are its first use (a line says how, once). Already owned (the old side errand): no step.
//   Chapter 6 (The Pass), protection. The School sent Ker'aooc north to see Lhar through the move: in Lhar's square,
//     then by the lift once it thaws. At the winch, before the first trip, he wards Twinsen against the ice mites
//     that the winch wakes (free; the School's lesson for 20 kashes stays, for anyone who wants it sooner) and tops up
//     his magic. When the mites climb out, a line says how to cast it, once. Ker'aooc rides up with the village and
//     stays at the monastery through chapter 7, then he is back at the School.
//   Chapter 10 (Borrowed Time, the expanded campaign), the wind gust. The kicks tipped the fortress shelter's stove:
//     straw smoulders in its doorway and the old vent fan beside it is seized, smoke inside with forty people. Bersimon
//     (the Weather Wizard; his tent is 50 m off) is there: he teaches the gust. Its puzzle, safe and immediate: blow
//     out the straw, push the fan round (it draws the smoke up its stack). Gilbert's thanks wait for both. Bersimon
//     stays by the shelter while the chapter lasts (he tops up magic when talked to).
//     Later uses (optional, each with its own small reward): see LATER below.
//
//   Old saves: a spell already owned stays. A save past the chapter that gives it (or past its step: the dig open,
//   the first trip made, Gilbert's thanks) has it given on load or at the next chapter's start, with one toast at the
//   first frame of play. A base-game save (exp_base: no chapter 10) has the gust from its own chapter 10 (the network)
//   on. Nothing gates the ending on the later uses.
//
// Flags (saved): sp_c4ask (the gate scene), sp_c4hint, sp_c6ward (Ker'aooc's scene), sp_c6hint, sp_c10learn,
// sp_c10fire, sp_c10fan, sp_c10done; sp_l_<id> (a later use done).
import * as THREE from 'three';
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import { SPELLS613 } from '../spells613.js';
import { WIZ } from '../wizards.js';
import { shelterFrame } from './shelters.js';
import { Plume } from '../../engine/softfx.js';
import '../text/spells613.js';
import { SPELLSUNIQUE } from '../spellsunique.js';   // (SPELLS-UNIQUE-2112: the dig's shelled mites hold the last ramp; the ball's lines; ?spellsunique=old)
import '../text/spellsunique.js';
import { CLEAR4 } from '../clear4.js';   // (CLEAR-4: each leg of the lightning detour names the ferry, and the way back)
import '../text/clear4.js';
import { MITETOAST } from '../mitetoast2412.js';

// NESTMAGIC-2312 (row 447): the lightning costs 3 magic, and with less and a shelled mite left nothing said how to go on.
// Now the step itself becomes Ilka at the dig's rim (her crystal water), its star on her, a toast when it happens and the
// Hint's row; and she fills him up at any talk while the nest holds, not only below 3. `?nestmagic=old`: as before
const NESTMAGIC = typeof location === 'undefined' || !/[?&]nestmagic=old\b/.test(location.search);
const BOLT_MP = 3;   // (weapons.js ARMS.lightning.mp)

const ORDER_KEYS = ['well', 'project', 'zeelich', 'dig', 'steam', 'pass', 'observatory', 'evacuation', 'council', 'throttle', 'ballastra', 'balances', 'survey', 'network', 'shell', 'core', 'home'];
const IX = (k) => ORDER_KEYS.indexOf(k);
// the fortress shelter (story/throttle.js FORT, story/evacuation.js FORT_RY); at(f, s): f m out from the door, s along it
const FORT = { x: -50, z: -71, ry: 0.3 };
const FORT_F = shelterFrame(FORT.x, FORT.z, FORT.ry);
const SPOT = {
  fire: { f: 1.35, s: -0.55 },   // the smouldering straw, before the door's left half (Gilbert stands at f 2.6, s 0.3)
  vent: { f: -2.2, s: 3.85 },    // the old vent stack, beside the mound's right flank, its fan facing out sideways (+s),
                                 // so it is blown from the shelter's side, not from the door (the B-7's riser: s 2.05, f 0.3)
  ber: { f: 5.2, s: 1.4 },       // Bersimon, back from the door where he sees both
};
const NEAR_SHELTER = 13;         // m: the scene starts when he comes this near the door
const ARR = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

export class Spells613 extends ChapterBase {
  get on() { return SPELLS613; }
  get A() { return this.game.hero.arms; }
  get key() { return this.story.cur?.key; }
  hero() { return this.game.hero; }
  isTwinsen() { const b = this.game.hero?.body; return b !== 'zoe' && b !== 'worker'; }
  refill() { const h = this.game.hero; if (h.mp < h.mpMax) { h.mp = h.mpMax; this.game.hud.stats?.(h); } }
  saveObj() { const g = this.game; g.updateObjective(); g.save(false); }

  // ---------------------------------------------------------------- which step is open
  // chapter 4: the gate scene has been seen and the lightning is still to get
  c4Need() { const f = this.f; return this.on && this.key === 'dig' && !!f.sp_c4ask && !this.A.lightning && !f.c4_digOpen; }
  // chapter 4: at the keypad, ready for the code (the notebook read, the test over) without the lightning
  c4Gate() { const f = this.f, D = this.story.chapters[IX('dig')]; return this.on && this.key === 'dig' && !!f.c4_notebook && !f.c4_digOpen && !this.A.lightning && !D?.test?.gateDark?.(); }
  // chapter 6: the platform free and the first trip not made, the ward not his
  c6Ward() { const f = this.f; return this.on && this.key === 'pass' && !!f.c6_liftReady && !!f.c6_rope && !f.c6_trip1 && !this.A.protect; }
  // chapter 10: the valve room steady, Gilbert's thanks not given, the shelter's smoke not cleared
  c10Open() { const f = this.f; return this.on && this.key === 'throttle' && !!f.og_steady && !f.og_thanks && !f.sp_c10done; }

  // ---------------------------------------------------------------- the cast
  // asked before the chapters (Story.refreshCast's first places): Ker'aooc in the Hamalayi (chapters 6-7), Bersimon at
  // the fortress shelter (chapter 10); each back home afterwards. undefined: as before
  placeFirst(id, n) {
    if (!this.on || (id !== 'keraooc' && id !== 'bersimon')) return undefined;
    const i = this.story.index;
    const home = () => (n?.def?.pending ? null : { x: n.def.x, z: n.def.z, a: n.def.angle ?? 0 });
    if (id === 'keraooc') {
      if (i < IX('pass')) return undefined;
      if (i > IX('observatory')) return home();
      return this.kerSpot() ?? null;
    }
    if (i < IX('throttle')) return undefined;
    if (this.key === 'throttle' && this.f.og_steady) { const p = FORT_F.at(SPOT.ber.f, SPOT.ber.s), d = FORT_F.at(0.8, -0.8); return { x: p.x, z: p.z, a: ARR(p, d) }; }
    return this.key === 'throttle' ? undefined : home();
  }
  kerSpot() {
    const M = this.game.regions?.built('hamalayi'); if (!M) return null;
    const f = this.f, L = M.lift, y = M.monastery.yard, S = M.npcSpots;
    if (this.key === 'observatory' || f.c6_trip2 || f.c6_up) return { x: y.x + 4.2, z: y.z + 1.6, a: Math.PI };
    if (f.c6_thawed) return { x: L.winch.x - 1.1, z: L.winch.z + 3.4, a: Math.PI * 0.95 };
    // (in Lhar's square, among the people packing)
    const v = S.v3 || S.v1; return v ? { x: v.x + 1.7, z: v.z + 0.9, a: (v.a ?? 0) + 0.6 } : null;
  }

  // ---------------------------------------------------------------- talk (asked first)
  talkFirst(npc) {
    if (!this.on || !this.isTwinsen()) return false;
    const g = this.game, f = this.f, A = this.A, id = npc.def.id;
    const c = (lines, done) => { this.chain(lines, done); return true; };
    // chapter 4: the pearl, then the spell
    if (this.c4Need() && id === 'magus' && !f.a_pearl) {
      return c(f.a_berAsk ? [['magus', 'a_hougo_pearl_asked'], ['magus', 'sp_c4_hougo2']] : [['magus', 'sp_c4_hougo1'], ['magus', 'sp_c4_hougo2']], () => {
        f.a_pearl = true; g.found('pearl', 'it_pearl', () => this.saveObj());
      });
    }
    if (this.c4Need() && id === 'bersimon') {
      this.refill();
      if (!f.a_pearl) return c([['bersimon', 'sp_c4_ber_ask']], () => { f.a_berAsk = true; this.saveObj(); });
      return c([['bersimon', 'a_ber_pearl1'], ['bersimon', 'a_ber_pearl2'], ['bersimon', 'sp_c4_ber3'], ...(CLEAR4 ? [['hero', 'cl4_tw_back']] : [])], () => {
        g.audio.play('thunder'); g.camRig.shake(0.3); this.refill();
        this.story.arsenal.gain('lightning', 'it_lightning', () => this.saveObj());
        this.saveObj();
      });
    }
    // (SPELLS-UNIQUE-2112: at the dig's rim while the nest holds the ramp, out of magic for the lightning: Ilka tops it up)
    //  (once he has met their shells she says so; before that she tops it up quietly and says what she would have)
    if (id === 'ilka' && this.c4Guard() && A.lightning && g.hero.mp < (NESTMAGIC ? g.hero.mpMax : BOLT_MP)) {
      const out = g.hero.mp < BOLT_MP;
      this.refill(); g.audio.play('heal'); g.hud.toast('w8t_gift_magic');
      if ((NESTMAGIC ? out : f.su_bounce) && !f.su_ilkaMp) { f.su_ilkaMp = true; return c([['ilka', 'su_c4_ilka_mp'], ...(NESTMAGIC && !f.su_bounce && !f.c4_bottom ? [['ilka', 'c4_ilka_down']] : [])]); }   // (before he has been down: her word on the way too)
    }
    // chapter 6: Ker'aooc in Lhar (he heals, as at the School); at the winch, the ward
    if (id === 'keraooc' && this.key === 'pass' && this.placeFirst('keraooc', npc) !== undefined) {
      const h = g.hero; if (h.hp < h.maxHp) { h.hp = h.maxHp; g.audio.play('heal'); g.hud.toast('wz_toast_heal'); }
      if (this.c6Ward() || (f.c6_thawed && !A.protect && !f.c6_trip1)) return this.wardScene();
      return c([['keraooc', A.protect ? 'sp_c6_ker_after' : 'sp_c6_ker_hi']]);
    }
    if (id === 'keraooc' && this.key === 'observatory' && this.placeFirst('keraooc', npc) !== undefined) {
      const h = g.hero; if (h.hp < h.maxHp) { h.hp = h.maxHp; g.audio.play('heal'); g.hud.toast('wz_toast_heal'); }
      return c([['keraooc', 'sp_c7_ker']]);
    }
    // chapter 10: the shelter's smoke
    if (this.c10Open() && (id === 'bersimon' || id === 'gilbert')) {
      if (!f.sp_c10learn) { this.windScene(); return true; }
      if (id === 'bersimon') { this.refill(); g.audio.play('heal'); g.hud.toast('wz_toast_magic'); return c([['bersimon', !f.sp_c10fire ? 'sp_c10_ber_fire' : 'sp_c10_ber_fan']]); }
      return c([['gilbert', 'sp_c10_gil_wait']]);
    }
    return false;
  }

  // ---------------------------------------------------------------- SPELLS-UNIQUE-2112: the dig's nest, the ball's lines
  // the dig's three shelled mites hold the head of the last ramp, their nest solid across it, until the lightning kills
  // them (desert.js R.dig.nest, story/dig.js enemyDefs). Over once they are dead (sp_c4clear), and for any save already
  // down there or past the dig (c4_bottom, the seals, a later chapter): such a save keeps the dig as it had it
  nest() { return this.game.regions?.built('desert')?.dig?.nest || null; }
  // (a save already down there when it was loaded: sp_c4past, decided once at the load, applyFlags; never from c4_bottom
  //  while playing, so the nest can't be stepped round and dropped by reaching the floor)
  guardOver(f = this.f) { return !SPELLSUNIQUE || !this.on || !!f.sp_c4clear || !!f.sp_c4past || !!f.c4_seals3 || !!f.c4_done || this.story.index > IX('dig'); }
  // a load: a save past the nest (down there, or its mites dead) keeps the dig as it had it: no collapse, no line
  guardLoad() {
    const f = this.f, g = this.game;
    if (!SPELLSUNIQUE || !this.on || this.guardOver()) return;
    if (f.c4_bottom) f.sp_c4past = true;
    else if (this.guardIds().every((id) => g.killed?.includes(id))) f.sp_c4clear = true;
  }
  c4Guard() { return SPELLSUNIQUE && this.on && this.key === 'dig' && !!this.f.c4_digOpen && !this.guardOver() && this.isTwinsen(); }
  guardIds() { return ['dmite0', 'dmite1', 'dmite2']; }
  // (NESTMAGIC-2312) out of magic for the lightning while the nest holds, for a moment (`_dry`, 2.5 s: a dead mite's magic may be on its way to him, or the last cast
  // still killing the last of them), and Ilka there to give it back
  needMp() { return NESTMAGIC && !!this._dry && this.c4Guard(); }
  dryTick(dt) {
    const g = this.game, dry = NESTMAGIC && !!this.A.lightning && this.c4Guard() && g.hero.mp < BOLT_MP && !!this.npc('ilka')?.present;
    this._dryT = dry ? (this._dryT || 0) + dt : 0;
    const now = dry && (this._dry || this._dryT > 2.5);
    if (now === !!this._dry) return;
    this._dry = now; g.updateObjective();
    if (now && g.state === 'play') g.hud.toast('su_c4_mp_toast', null, 4600);
  }
  // the nest as the flags have it (fx: the last mite just died: it cracks and falls in)
  showNest(fx = false) {
    const N = this.nest(); if (!N) return;
    N.fx ??= (p) => { const g = this.game; g.audio.play('break', p); g.audio.play('rumble', p); g.particles.burst(p.x, p.y + 0.6, p.z, '#e6f2ff', 34, 5); g.particles.burst(p.x, p.y + 0.3, p.z, '#c8b89a', 26, 2.2); g.camRig?.shake?.(0.25); };
    const up = SPELLSUNIQUE && this.on && !this.guardOver() && this.story.index === IX('dig');
    if (N.up !== up) N.set(up, fx);
  }
  // something that isn't the lightning glanced off a shell (enemies.js Mite shellBlock): the first time, a line
  shellBounce(e, src) {
    const f = this.f; if (f.su_bounce || !this.isTwinsen()) return;
    f.su_bounce = true;
    const line = src === 'ball' ? 'su_bounce_ball' : 'su_bounce_hand';
    this._suLine = { t: 0.45, toast: MITETOAST, keys: [line], then: () => { if (this.A.lightning && this.game.hero.combat?.weapon !== 'lightning') this.game.hud.toast('sp_c4_toast_mites', { r: this.game.hud.kref('swap'), k: this.game.hud.kref('attack') }, 4200); } };
  }
  // chapter 6: an ice mite's slide broke on the ward (enemies.js), or floored him without it: his line, once each, as a
  // toast (a dialogue box would stop the fight: the other mites stand frozen while he talks); with it the ward's key
  wardTurned() { const f = this.f; if (f.su_wardTurn || !this.isTwinsen()) return; f.su_wardTurn = true; this.game.hud.toast('su_ward_turned', null, 3200); }
  slideHit() { const f = this.f, g = this.game; if (f.su_wardNeed || !this.A.protect || !this.isTwinsen() || g.gadgets?.warded) return; f.su_wardNeed = true; g.hud.toast('su_ward_need', null, 3600); g.hud.toast('sp_c6_toast_ward', { i: g.hud.kref('inventory') }, 4200); }
  // chapter 10: the ball at the shelter's straw or fan (Story.ballHit): it doesn't do there; a line, once each
  ballHit(p) {
    if (!SPELLSUNIQUE || !this.on || this.key !== 'throttle' || !this.fort || this.game.room || !this.isTwinsen()) return false;
    const F = this.fort, f = this.f, g = this.game;
    if (!f.sp_c10fire && Math.hypot(p.x - F.fireAt.x, p.z - F.fireAt.z) < 0.9 && p.y < F.fireAt.y + 1.4) {
      g.particles.burst(F.fireAt.x, F.fireAt.y + 0.5, F.fireAt.z, '#ffb060', 14, 3);
      if (!f.su_c10ballFire) { f.su_c10ballFire = true; this._suLine = { t: 0.5, keys: ['su_c10_ball_fire'] }; }
      return true;
    }
    if (!f.sp_c10fan && Math.hypot(p.x - F.ventAt.x, p.z - F.ventAt.z) < 0.85 && Math.abs(p.y - F.ventAt.y) < 0.9) {
      F.spin = Math.max(F.spin, 1.2); g.audio.play('clunk', F.ventAt);
      if (!f.su_c10ballFan) { f.su_c10ballFan = true; this._suLine = { t: 0.5, keys: ['su_c10_ball_fan'] }; }
      return true;
    }
    return false;
  }
  // per frame (update): the nest and its guards
  guardTick(dt) {
    const g = this.game, f = this.f;
    this.showNest();
    const mites = g.enemies.filter((e) => /^dmite\d$/.test(e.id || ''));
    if (this.guardOver()) { for (const e of mites) if (e.shelled) e.dropShell(false); return; }
    if (this.key !== 'dig' || !f.c4_digOpen) return;
    if (g.state === 'play') this.dryTick(dt);
    const N = this.nest();
    // (a guard thrown off the terrace, a gust or a knock: back on its ground after a moment, as if it climbed)
    for (const e of mites) {
      if (!e.alive || !e.present || !N || !e.def.guard) continue;
      const far = Math.hypot(e.pos.x - e.home.x, e.pos.z - e.home.z) > 5 || Math.abs(e.pos.y - N.y) > 1.2;
      e._lostT = far ? (e._lostT || 0) + dt : 0;
      if (e._lostT > 3) { e._lostT = 0; e.pos.set(e.home.x, g.physics.groundAt(e.home.x, e.home.z, N.y + 1.5), e.home.z); e.kb?.set(0, 0); e.state = 'idle'; g.particles.burst(e.pos.x, e.pos.y + 0.3, e.pos.z, '#c8b89a', 8, 1.5); }
    }
    // the last of the three dead: the nest falls in, the ramp is free (dead by the killed list, or a guard here and dead:
    //  never a nest up with no guard left to break)
    if (this.guardIds().every((id) => g.killed?.includes(id) || mites.some((e) => e.id === id && !e.alive))) {
      f.sp_c4clear = true; this.showNest(true);
      this._suLine = { t: 0.9, keys: ['su_c4_clear'], then: () => this.saveObj() };
      this.saveObj();
    }
  }

  // ---------------------------------------------------------------- the scenes
  // chapter 4, at the keypad: the mites below, Ilka names them and the lightning
  gateScene() {
    const g = this.game, f = this.f, ilka = this.speaker('ilka');
    const near = ilka?.present && g.hero.distTo(ilka) < 30;
    const lines = near ? [['hero', 'sp_c4_look'], ['ilka', 'sp_c4_ilka1'], ['hero', 'sp_c4_tw1'], ['ilka', 'sp_c4_ilka2']] : [['hero', 'sp_c4_look'], ['hero', 'sp_c4_alone']];
    this.chain(lines, () => { f.sp_c4ask = true; this.saveObj(); g.hud.toast('sp_c4_toast_where'); });
  }
  // chapter 6, the first press of the winch: Ker'aooc's ward
  wardScene() {
    const g = this.game, f = this.f, k = this.speaker('keraooc');
    if (k) k.listenTo = g.hero;
    this.chain([['keraooc', 'sp_c6_ker1'], ['hero', 'sp_c6_tw1'], ['keraooc', 'sp_c6_ker2'], ['keraooc', 'sp_c6_ker3']], () => {
      f.sp_c6ward = true; this.refill(); g.audio.play('heal');
      this.story.arsenal.gain('protect', 'it_protect', () => this.saveObj());
      this.saveObj();
    });
    return true;
  }
  // chapter 10, at the fortress shelter: Bersimon's gust
  windScene() {
    const g = this.game, f = this.f;
    if (this._windBusy) return;
    this._windBusy = true;
    const gil = this.speaker('gilbert');
    const lines = [['bersimon', 'sp_c10_ber1'], ...(gil?.present ? [['gilbert', 'sp_c10_gil1']] : []), ['bersimon', 'sp_c10_ber2'], ['bersimon', 'sp_c10_ber3'], ['bersimon', 'sp_c10_ber4']];
    this.chain(lines, () => {
      this._windBusy = false;
      f.sp_c10learn = true; this.A.wind = true; this.refill();
      g.audio.play('mode');
      g.found('wind', 'it_wind', () => {
        const h = g.hero; if (h.combat?.has('wind')) h.combat.equip('wind');
        this.howWind(); this.saveObj();
      });
      g.hud.stats?.(g.hero);
      this.saveObj();
    });
  }
  howWind() {
    const g = this.game, f = this.f, H = g.hud;
    if (f.p190_how_wind) return;
    f.p190_how_wind = true;
    H.toast('sp_how_wind', { r: H.kref('swap'), w: H.kref('weapons'), k: H.kref('attack') }, 4600);
  }

  // ---------------------------------------------------------------- interaction
  interactables(consider, dist) {
    if (!this.on || !this.isTwinsen()) return;
    const g = this.game, f = this.f;
    // (the shelter's straw and fan answer a look: what they need)
    if (this.key === 'throttle' && f.og_steady && !g.room && this.fort) {
      if (!f.sp_c10fire) { const p = this.fort.fireAt; consider(dist(p.x, p.z), 1.7, { kind: 'sp_fire', label: 'p_look' }); }
      if (!f.sp_c10fan) { const p = this.fort.ventAt; consider(dist(p.x, p.z), 1.5, { kind: 'sp_fan', label: 'p_look' }); }
    }
    for (const L of this.later || []) if (L.look && !f['sp_l_' + L.id] && (L.room ?? null) === (g.room?.id ?? null) && L.when()) consider(dist(L.x, L.z), L.lookR ?? 1.6, { kind: 'sp_later', label: 'p_look', id: L.id });
  }
  interact(it) {
    if (!this.on) return false;
    const g = this.game, f = this.f, hero = (keys) => { this.chain(keys.map((k) => ['hero', k])); return true; };
    if (it.kind === 'c4gate' && this.c4Gate()) {
      if (!f.sp_c4ask) { this.gateScene(); return true; }
      return hero([f.a_pearl ? 'sp_c4_gate_ber' : 'sp_c4_gate_again']);
    }
    if ((it.kind === 'c6winch' || it.kind === 'ps_winch') && this.c6Ward()) {   // (CAMPAIGN-5's crank: passline.js)
      const k = this.speaker('keraooc');
      if (k?.present && g.hero.distTo(k) < 25) return this.wardScene();
    }
    if (it.kind === 'sp_fire') return hero([this.A.wind ? 'sp_c10_fire_look' : 'sp_c10_fire_look0']);
    if (it.kind === 'sp_fan') return hero([this.A.wind ? 'sp_c10_fan_look' : 'sp_c10_fan_look0']);
    if (it.kind === 'sp_later') { const L = this.later?.find((x) => x.id === it.id); if (L) { f['sp_l_' + L.id + 'Seen'] = true; return hero([this.A.wind ? L.look : (L.look0 || L.look)]); } }
    return false;
  }

  // ---------------------------------------------------------------- the shelter's props (chapter 10)
  // built the first time the chapter is reached in the expanded campaign; the straw and its smoke go once blown out, the
  // fan turns on (slowly) once pushed
  ensureFort() {
    const g = this.game, root = g.world?.root;
    if (this.fort || !root || !this.on || this.story.index < IX('throttle') || !this.story.inCampaign('throttle')) return this.fort;
    const P = g.physics, at = (f, s) => FORT_F.at(f, s);
    const fp = at(SPOT.fire.f, SPOT.fire.s), vp = at(SPOT.vent.f, SPOT.vent.s);
    const fy = P.groundAt(fp.x, fp.z), vy = P.groundAt(vp.x, vp.z);
    // the straw: a low heap of loose bedding, scorched dark in its middle, small flames in it
    const straw = new THREE.Group(); straw.name = 'sp613_straw'; straw.position.set(fp.x, fy, fp.z); root.add(straw);
    const hay = new THREE.MeshStandardMaterial({ color: '#d8b456', roughness: 0.95, flatShading: true });
    const char = new THREE.MeshStandardMaterial({ color: '#3a2a1c', roughness: 1, flatShading: true });
    const heap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), hay); heap.scale.set(1.25, 0.42, 0.95); heap.castShadow = true; straw.add(heap);
    const burnt = new THREE.Mesh(new THREE.CircleGeometry(0.42, 10).rotateX(-Math.PI / 2), char); burnt.position.y = 0.24; burnt.scale.set(1.1, 1, 0.8); straw.add(burnt);
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 0.035), hay); s.position.set(Math.cos(i * 1.1) * 0.62, 0.04, Math.sin(i * 1.1) * 0.5); s.rotation.y = i * 0.9; straw.add(s); }
    const flameMat = new THREE.MeshBasicMaterial({ color: '#ffb44a', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const flames = [[0, 0], [0.22, 0.1], [-0.2, -0.08], [0.05, -0.2]].map(([x, z], i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.1 + (i ? 0 : 0.04), 0.42, 6, 1, true), flameMat); m.position.set(x, 0.42, z); m.renderOrder = 6; straw.add(m); return m; });
    // the vent stack: a square concrete stack against the wing, an iron cowl and a four-bladed fan facing out
    const vent = new THREE.Group(); vent.name = 'sp613_vent'; vent.position.set(vp.x, vy, vp.z); vent.rotation.y = FORT.ry + Math.PI / 2; root.add(vent);
    const face = { x: Math.sin(FORT.ry + Math.PI / 2), z: Math.cos(FORT.ry + Math.PI / 2) };   // (the way the fan faces: along the face, +s)
    const conc = new THREE.MeshStandardMaterial({ color: '#cfcabd', roughness: 0.9 }), iron = new THREE.MeshStandardMaterial({ color: '#59606a', roughness: 0.55, metalness: 0.5 }), rust = new THREE.MeshStandardMaterial({ color: '#8a5a3a', roughness: 0.75, metalness: 0.3 });
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.4, 0.6), conc); stack.position.set(0, 1.2, -0.1); stack.castShadow = true; vent.add(stack);
    const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.22, 16, 1, true), iron); cowl.rotation.x = Math.PI / 2; cowl.position.set(0, 1.95, 0.28); vent.add(cowl);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 0.72), iron); cap.position.set(0, 2.44, -0.1); vent.add(cap);
    const fan = new THREE.Group(); fan.position.set(0, 1.95, 0.33); vent.add(fan);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 10), iron); hub.rotation.x = Math.PI / 2; fan.add(hub);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.4, 0.015), rust); b.position.set(Math.sin(i * Math.PI / 2) * 0.22, Math.cos(i * Math.PI / 2) * 0.22, 0); b.rotation.set(0, 0.45, -i * Math.PI / 2); fan.add(b); }
    // (solid: a box round the stack, turned with it; the straw is soft and stays walkable)
    P.add({ type: 'box', x: vp.x - face.x * 0.1, z: vp.z - face.z * 0.1, hw: 0.36, hd: 0.32, rot: FORT.ry + Math.PI / 2, top: vy + 2.45, noStand: true });
    const fy2 = vy + 1.95, top = { x: vp.x - face.x * 0.1, y: vy + 2.55, z: vp.z - face.z * 0.1 };
    const door = at(0.25, 0);
    this.fort = { straw, flames, fan, spin: 0, fireAt: { x: fp.x, y: fy, z: fp.z }, ventAt: { x: vp.x, y: fy2, z: vp.z }, top, door: { ...door, y: P.groundAt(door.x, door.z) },
      smoke: new Plume({ rate: 7, rise: 1.3, h: 4.5, w0: 0.7, w1: 2.6, color: '#8a8478', a: 0.42, add: 0, drift: 0.7 }),
      doorSmoke: new Plume({ rate: 5, rise: 0.9, h: 3.2, w0: 1.0, w1: 2.4, color: '#9a948a', a: 0.3, add: 0, drift: 0.5 }),
      stackSmoke: new Plume({ rate: 6, rise: 2.2, h: 5, w0: 0.4, w1: 2.0, color: '#9a948a', a: 0.35, add: 0, drift: 1.0 }), clearT: 0 };
    const W = g.wind;
    // the sites the gust acts on
    W?.addSite({ id: 'c10fire', kind: 'fire', x: fp.x, y: fy + 0.4, z: fp.z, r: 0.7, h: 2.2, when: () => this.key === 'throttle' && !!this.f.sp_c10learn, done: () => !!this.f.sp_c10fire, hit: () => this.putOut() });
    W?.addSite({ id: 'c10fan', kind: 'fan', x: vp.x + face.x * 0.35, y: fy2, z: vp.z + face.z * 0.35, r: 0.55, h: 2.6, face, when: () => this.key === 'throttle' && !!this.f.sp_c10learn, done: () => !!this.f.sp_c10fan, hit: () => this.spinFan(), glance: () => this.rattle() });
    this.showFort();
    return this.fort;
  }
  showFort() {
    const F = this.fort; if (!F) return;
    const f = this.f, burning = this.key === 'throttle' && !f.sp_c10fire && this.on;
    F.straw.visible = this.key === 'throttle' || !f.sp_c10fire;
    for (const m of F.flames) m.visible = burning;
  }
  putOut() {
    const g = this.game, f = this.f, F = this.fort;
    if (f.sp_c10fire) return false;
    f.sp_c10fire = true; this.showFort();
    const p = F.fireAt;
    g.particles.burst(p.x, p.y + 0.4, p.z, '#ffb060', 10, 2.2);
    g.particles.burst(p.x, p.y + 0.5, p.z, '#a8a29a', 12, 1.0);
    this.hiss();
    this.after(f.sp_c10fan ? 'sp_c10_both' : 'sp_c10_fire_out');
    return true;
  }
  spinFan() {
    const g = this.game, f = this.f, F = this.fort;
    if (f.sp_c10fan) return false;
    f.sp_c10fan = true; F.spin = 14;
    g.audio.play('clunk', F.ventAt);
    g.particles.burst(F.ventAt.x, F.ventAt.y, F.ventAt.z, '#c8c0b0', 8, 1.4);
    this.after(f.sp_c10fire ? 'sp_c10_both' : 'sp_c10_fan_on');
    return true;
  }
  // a gust across the fan, not into it: a rattle, and once a line that says which way to stand
  rattle() {
    const g = this.game, F = this.fort, f = this.f;
    if (!F || f.sp_c10fan) return;
    F.spin = Math.max(F.spin, 0.9); F.rattleT = 0.5;
    g.audio.play('clunk', F.ventAt);
    if (!f.sp_c10rattle) { f.sp_c10rattle = true; this._afterT = 0.6; this._afterKey = 'sp_c10_fan_side'; }
  }
  // a later use's line, once his pose is over (then: its reward's toast)
  laterLine(key, then) { this._afterT = 0.6; this._afterKey = key; this._afterThen = then || null; }
  // (a line once the gust has done its work, after the cast's pose; both done: Bersimon's word, then Gilbert's thanks)
  after(key) {
    const g = this.game, f = this.f;
    this._afterT = 0.7; this._afterKey = key;
    if (f.sp_c10fire && f.sp_c10fan) f.sp_c10done = true;
    g.updateObjective(); g.save(false);
  }
  hiss() {
    const au = this.game.audio;
    if (!au?.ctx || au.ctx.state !== 'running' || !au._burst) return;
    au._burst({ dur: 0.7, vol: 0.14, f: 3200, f1: 1800, type: 'highpass', q: 0.7, atk: 0.02 });
  }

  // ---------------------------------------------------------------- the later uses (optional; LATER below)

  // ---------------------------------------------------------------- per frame
  decorate() { if (!this.on) return; this.ensureFort(); this.ensureLaterBuilt(); }
  regionBuilt() { if (!this.on) return; this.ensureFort(); this.ensureLaterBuilt(); }
  ensureLaterBuilt() { this.later ??= []; for (const L of LATER) if (!this.later.some((o) => o.id === L.id)) { const o = L.build(this); if (o) this.later.push(o); } }
  update(dt) {
    if (!this.on) return;
    const g = this.game, f = this.f, h = g.hero, A = this.A;
    if (SPELLSUNIQUE) {
      this.guardTick(dt);
      // (SPELLS-UNIQUE-2112: its one-time lines, once his pose is over and he is in play)
      if (this._suLine && g.state === 'play' && !g.trans && (this._suLine.t -= dt) <= 0 && !h.combat?.busy) { const L = this._suLine; this._suLine = null; if (L.toast) { for (const k of L.keys) g.hud.toast(k, null, 3000); L.then?.(); } else this.chain(L.keys.map((k) => ['hero', k]), () => L.then?.()); }
    }
    // (a catch-up's toast, at the first frame of play after a load or a chapter's card)
    if (this._toast && g.state === 'play' && !g.trans && !g.cutscene) { const T = this._toast; this._toast = null; g.hud.toast('sp_toast_catch', { what: T.map((k) => t('it_' + k)).join(', ') }, 4200); }
    if (g.state !== 'play' || g.trans || !this.isTwinsen()) { this.tickFort(dt); return; }
    // chapter 4: the dig's mites, the first time they are in view: how to cast it (once)
    // (FIX-163: on TEMPLE-163's tour there is no mite in the great hall or the old room, only in the catacombs: there it
    //  waits for them, as a save from before the spells, loaded on the tour, would otherwise show it with none in sight)
    const tour = /^(butemple|bu_old)$/.test(g.room?.id || '') && !!this.story.t163?.live?.();
    if (this.key === 'dig' && A.lightning && f.c4_digSeen && !f.sp_c4hint && !tour) { f.sp_c4hint = true; g.hud.toast('sp_c4_toast_mites', { r: g.hud.kref('swap'), k: g.hud.kref('attack') }, 4200); }
    // chapter 6: the ice mites out of the gorge, the ward his: how to cast it (once)
    if (this.key === 'pass' && A.protect && f.c6_trip1 && !f.c6_trip2 && !f.sp_c6hint && this.story.cur.mitesLeft?.() > 0) { f.sp_c6hint = true; g.hud.toast('sp_c6_toast_ward', { i: g.hud.kref('inventory') }, 4200); }
    // chapter 14: the mites on the ridge, the gust in hand: a word that it would push them off (once)
    if (this.key === 'network' && A.wind && !f.sp_l_ridge) {
      const m = g.enemies.find((e) => /^nmite|^ncrawler/.test(e.def?.id || '') && e.alive && e.present && h.distTo(e) < 16);
      if (m) { f.sp_l_ridge = true; g.hud.toast('sp_l_toast_ridge', { r: g.hud.kref('swap'), k: g.hud.kref('attack') }, 4200); }
    }
    // chapter 10: near the shelter, Bersimon calls him over
    if (this.c10Open() && !f.sp_c10learn && !g.room && this.fort) {
      const d = this.fort.door;
      if (Math.hypot(h.pos.x - d.x, h.pos.z - d.z) < NEAR_SHELTER && this.speaker('bersimon')?.present) this.windScene();
    }
    // (the line after a gust's work, once his pose is over)
    if (this._afterKey && (this._afterT -= dt) <= 0 && !h.combat?.busy) {
      const k = this._afterKey; this._afterKey = null;
      const then = this._afterThen; this._afterThen = null;
      if (k === 'sp_c10_both') this.chain([['hero', 'sp_c10_tw_both'], ['bersimon', 'sp_c10_ber_done']], () => this.saveObj());
      else this.chain([['hero', k]], () => then?.());
    }
    this.tickFort(dt);
  }
  tickFort(dt) {
    const F = this.fort, g = this.game, f = this.f; if (!F) return;
    if (this.key !== 'throttle') return;
    const h = g.hero; if (g.room || Math.hypot(h.pos.x - F.fireAt.x, h.pos.z - F.fireAt.z) > 70) return;
    const T = (this._ft = (this._ft || 0) + dt);
    if (!f.sp_c10fire) {
      F.flames.forEach((m, i) => { const k = 0.75 + 0.3 * Math.sin(T * (9 + i * 2.3) + i * 1.7) + 0.12 * Math.sin(T * 23 + i); m.scale.set(1, k, 1); m.material.opacity = 0.7 + 0.2 * Math.sin(T * 13 + i); });
      F.smoke.tick(g.particles, dt, F.fireAt.x, F.fireAt.y + 0.5, F.fireAt.z, 1);
      if (Math.random() < dt * 3) g.particles.burst(F.fireAt.x, F.fireAt.y + 0.5, F.fireAt.z, '#ffa050', 1, 1.4);
    }
    // smoke out of the door until the fan draws it; then up the stack for a while, thinning
    if (!f.sp_c10fan) F.doorSmoke.tick(g.particles, dt, F.door.x, F.door.y + 2.6, F.door.z, f.sp_c10fire ? 0.6 : 1);
    else {
      F.clearT += dt;
      const lv = Math.max(0, 1 - F.clearT / 25);
      if (lv > 0) F.stackSmoke.tick(g.particles, dt, F.top.x, F.top.y, F.top.z, lv);
      F.spin = Math.max(2.2, F.spin - dt * 3);
    }
    if (!f.sp_c10fan && F.spin > 0) F.spin = Math.max(0, F.spin - dt * 2.5);   // (a rattle dies away)
    if (F.spin) F.fan.rotation.z -= F.spin * dt;
  }

  // ---------------------------------------------------------------- loads and chapters
  applyFlags() {
    if (!this.on) return;
    this.catchUp();
    this.ensureFort(); this.showFort();
    if (this.fort) { this.fort.spin = this.f.sp_c10fan ? 2.2 : 0; this.fort.clearT = 30; }
    this._afterKey = null; this._afterThen = null; this._windBusy = false; this._suLine = null; this._dry = false; this._dryT = 0;
    if (SPELLSUNIQUE) { this.guardLoad(); this.showNest(); }
    for (const L of this.later || []) L.show?.();
  }
  // a chapter begins (Story.nextChapter, after the magic levels' catch-up): the same catch-up; the shelter's props
  onChapter() { if (!this.on) return; this.catchUp(); this.ensureFort(); this.showFort(); this.ensureLaterBuilt(); if (SPELLSUNIQUE) this.showNest(); }
  // a save past a spell's chapter (or its step) has the spell; one toast at the first frame of play
  catchUp() {
    if (!this.on) return [];
    const f = this.f, A = this.A, i = this.story.index, got = [];
    if (!A) return got;
    if (!A.lightning && (i > IX('dig') || (i === IX('dig') && f.c4_digOpen))) { A.lightning = true; got.push('lightning'); }
    if (!A.protect && (i > IX('pass') || (i === IX('pass') && f.c6_trip1))) { A.protect = true; got.push('protect'); }
    if (!A.wind && (i > IX('throttle') || (i === IX('throttle') && f.og_thanks))) { A.wind = true; f.p190_how_wind = f.p190_how_wind || false; got.push('wind'); }
    if (got.length) this._toast = [...(this._toast || []), ...got];
    return got;
  }

  // ---------------------------------------------------------------- HUD
  // (Story.objective/markers: this module's, while one of its steps is open; null: the chapter's own)
  objective() {
    if (!this.on || !this.isTwinsen()) return null;
    const f = this.f;
    // (OBJ-HEAD-613 O5: the headline is the next place; the tent's step says the north plateau, where it stands and where
    //  Hougo sends him: 'by the ferry' was 115 m and a cliff off)
    // (CLEAR-4: on the island where the next person is not, the ferry to take, under the headline)
    if (this.c4Need() && this.oh && CLEAR4) {
      const des = this.onDesert(), ferry = (want) => (des === want ? '' : this.sub(false, des ? 'cl4_sub_ferry_cit' : 'cl4_sub_ferry_des'));
      return f.a_pearl ? this.goal('oh_sp_ber') + ferry(false) + this.sub(true, 'sp_c4_sub_pearl') : this.goal('oh_sp_pearl') + ferry(true) + this.sub(false, 'oh_sp_sub_ber');
    }
    if (this.c4Need() && this.oh) return f.a_pearl ? this.goal('oh_sp_ber') + this.sub(true, 'sp_c4_sub_pearl') : this.goal('oh_sp_pearl') + this.sub(false, 'oh_sp_sub_ber');
    if (this.c4Need()) return this.goal('sp_c4_obj') + this.sub(!!f.a_pearl, 'sp_c4_sub_pearl') + this.sub(false, 'sp_c4_sub_ber');
    if (this.needMp()) return this.goal('su_c4_mp_obj') + this.sub(false, 'su_c4_mp_sub');   // (NESTMAGIC-2312)
    if (this.c4Guard()) return this.goal('su_c4_obj') + this.sub(false, 'su_c4_sub');   // (SPELLS-UNIQUE-2112: the nest)
    if (this.c10Open() && f.sp_c10learn) return this.goal('sp_c10_obj') + this.sub(!!f.sp_c10fire, 'sp_c10_sub_fire') + this.sub(!!f.sp_c10fan, 'sp_c10_sub_fan');
    return null;
  }
  // CLEAR-4: on Desert Island (chapter 4's own reading, story/dig.js onDesert)
  onDesert() { const d = this.story.chapters[IX('dig')]; return d?.onDesert ? d.onDesert() : true; }
  // CLEAR-4: the Hint for the detour's two legs (the generic one had no solution): the pearl, then Bersimon's tent
  hint() {
    if (this.needMp()) { const n = this.npc('ilka'); return { id: 'su:c4mp', dir: 'su_h_mp_dir', place: 'su_h_mp_pl', sol: ['su_h_mp_sol', { k: this.game.hud?.key?.('interact') ?? 'E' }], mark: n ? { x: n.pos.x, z: n.pos.z } : null }; }   // (NESTMAGIC-2312)
    if (this.c4Guard()) { const N = this.nest(), H = this.game.hud; return { id: 'su:c4nest', dir: 'su_h_nest_dir', place: 'su_h_nest_pl', sol: ['su_h_nest_sol', { r: H?.key?.('swap') ?? 'R', k: H?.key?.('attack') ?? 'K' }], mark: N ? { x: N.x, z: N.z } : null }; }   // (SPELLS-UNIQUE-2112)
    if (!CLEAR4 || !this.on || !this.isTwinsen() || !this.c4Need()) return null;
    const k = { k: this.game.hud?.key?.('interact') ?? 'E' };
    return this.f.a_pearl ? { id: 'sp:c4ber', dir: 'cl4_h_ber_dir', place: 'cl4_h_ber_pl', sol: ['cl4_h_ber_sol', k], mark: null }
      : { id: 'sp:c4pearl', dir: 'cl4_h_pearl_dir', place: 'cl4_h_pearl_pl', sol: ['cl4_h_pearl_sol', k], mark: null };
  }
  markers() {
    if (!this.on || !this.isTwinsen()) return null;
    const g = this.game, f = this.f, room = g.room?.id;
    if (this.c4Need()) {
      // (in the place itself, its person; anywhere else the place's door: Story.wayStar leads there from another region)
      // (DESERT-POLISH-1: from the School's entrance hall or practice room, the way on toward the study hall)
      // (SCHOOL-1912: the practice room opens on the study hall itself: its door, if it has one to it)
      const via = !f.a_pearl && (room === 'schoolfoyer' || room === 'schoolpractice') ? g.room.exits.find((e) => e.room === 'school') || g.room.exits.find((e) => e.room === 'schoolfoyer') : null;
      if (via) return this.stars({ x: via.x, z: via.z });
      if (!f.a_pearl) return room === 'school' ? this.stars(this.starNpc('magus')) : this.stars(WIZ.school.door);
      return room === 'wtent' ? this.stars(this.starNpc('bersimon')) : this.stars(WIZ.tent.door || WIZ.tent);
    }
    // (NESTMAGIC-2312: Desert Island is a room of its own, so with `!room` neither star ever showed: the chapter's own stood
    //  over the pit's middle instead)
    if (this.needMp()) return this.stars(this.starNpc('ilka'));
    if (this.c4Guard() && this.nest() && (NESTMAGIC || !room)) return this.stars(this.nest());   // (SPELLS-UNIQUE-2112: the nest on the last ramp)
    if (this.c10Open() && f.sp_c10learn && this.fort && !room) return this.stars(...(!f.sp_c10fire ? [this.fort.fireAt] : []), ...(!f.sp_c10fan ? [this.fort.ventAt] : []));
    return null;
  }
  journal() {
    if (!this.on) return [];
    const f = this.f, A = this.A;
    return [
      { key: 'sp_j_c4', done: !!A.lightning, show: !!f.sp_c4ask },
      { key: 'sp_j_c6', done: true, show: !!f.sp_c6ward },
      { key: 'sp_j_c10', done: !!f.sp_c10done, show: !!f.sp_c10learn },
      ...(this.later || []).map((L) => ({ key: L.journal, done: !!f['sp_l_' + L.id], show: !!f['sp_l_' + L.id] || (!!L.seen?.() && A.wind) })),
    ].filter((l) => l.show).map(({ key, done }) => ({ key, done }));
  }
}

// ---------------------------------------------------------------- LATER: the gust's later uses (optional)
// Each: an id, where it is (a room id or null outdoors), a look line, a wind site, and a reward once (sp_l_<id>, saved).
// They are built when their area is; their sites act only once Twinsen has the gust. Nothing on the main path needs one.
//   drift (Desert Island, behind FunFrock's condenser hall): sand banked against the back wall over an old tool locker.
//     Two gusts shift it (the first takes half); the locker's lid is rusted open: 30 kashes.
//   wheel (the Hamalayi's glider field, beside the windsock): the monks' wind wheel, its vanes frozen still. A gust into
//     its vanes sets it turning; its bell rings and the frost cracks off the offering box on its post: a clover leaf.
//     (Blown across its vanes it only creaks, as the shelter's fan does.)
//   ridge (chapter 14, the network: the ridge to the observatory): the mites and the crawler on the narrow ridge. With the
//     gust in hand, a line says it would push them off (once); the push is the gust's own.
const DESERT_O = { x: 3400, z: 0 }, HAM_O = { x: 4300, z: 0 };   // (desert.js DESERT, hamalayi.js HAMALAYI: the rooms' origins)
const RUINS_L = { x: 12, z: 50 }, WHEEL_L = { x: 4.5, z: 68.0 };
const has = (self) => !!self.A?.wind && self.isTwinsen();
const local = (grp, R, x, y, z) => grp.position.set(x - R.group.position.x, y - R.group.position.y, z - R.group.position.z);
export const LATER = [
  { id: 'drift', build(self) {
    const g = self.game, D = g.regions?.built('desert'); if (!D?.group) return null;
    const x = DESERT_O.x + RUINS_L.x + 1.0, z = DESERT_O.z + RUINS_L.z - 3.55, P = g.physics, gy = P.groundAt(x, z);
    const grp = new THREE.Group(); grp.name = 'sp613_drift'; local(grp, D, x, gy, z); D.group.add(grp);
    // the locker: a squat iron box, its lid rusted half open (inside: a dull glint)
    const iron = new THREE.MeshStandardMaterial({ color: '#6c6458', roughness: 0.7, metalness: 0.4 }), rust = new THREE.MeshStandardMaterial({ color: '#8a5030', roughness: 0.85, metalness: 0.2 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.55), iron); box.position.y = 0.25; box.castShadow = true; grp.add(box);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.57), rust); lid.position.set(0, 0.52, -0.18); lid.rotation.x = -0.6; grp.add(lid);
    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.18, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd86a' })); glint.position.y = 0.46; grp.add(glint);
    // the drift over it: a long bank of sand against the wall
    const sand = new THREE.Mesh(new THREE.SphereGeometry(1.0, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f2d8a8', roughness: 1 }));
    sand.castShadow = true; sand.receiveShadow = true; grp.add(sand);
    const o = { id: 'drift', room: 'desert', x, z, lookR: 1.9, look: 'sp_l_drift_look', look0: 'sp_l_drift_look0', journal: 'sp_j_l_drift', when: () => !self.f.sp_l_drift, seen: () => !!self.f.sp_l_driftSeen };
    o.show = () => { const f = self.f, k = f.sp_l_drift ? 0 : f.sp_l_drift1 ? 0.55 : 1; sand.visible = k > 0; sand.scale.set(1.6 * k || 0.01, 0.95 * k || 0.01, 1.05 * k || 0.01); sand.position.set(0, -0.05, 0.1); glint.visible = !f.sp_l_driftPaid; };
    o.show();
    g.wind?.addSite({ id: 'l_drift', kind: 'drift', room: 'desert', x, y: gy + 0.4, z, r: 1.3, h: 2.4, when: () => has(self), done: () => !!self.f.sp_l_drift, hit: () => {
      const f = self.f; g.particles.burst(x, gy + 0.6, z, '#f2d8a8', 18, 2.4);
      if (!f.sp_l_drift1) { f.sp_l_drift1 = true; o.show(); self.laterLine('sp_l_drift_half'); g.save(false); return true; }
      f.sp_l_drift = true; g.audio.play('chest');
      if (!f.sp_l_driftPaid) { f.sp_l_driftPaid = true; g.hero.coins += 30; self.laterLine('sp_l_drift_done', () => g.hud.toast('a_toast_kashes', { n: 30 })); }
      o.show(); g.save(false); return true;
    } });
    return o;
  } },
  { id: 'wheel', build(self) {
    const g = self.game, M = g.regions?.built('hamalayi'); if (!M?.group) return null;
    const x = HAM_O.x + WHEEL_L.x, z = HAM_O.z + WHEEL_L.z, P = g.physics, gy = P.groundAt(x, z), ry = -0.6;
    const grp = new THREE.Group(); grp.name = 'sp613_wheel'; local(grp, M, x, gy, z); grp.rotation.y = ry; M.group.add(grp);
    const wood = new THREE.MeshStandardMaterial({ color: '#7a5634', roughness: 0.85 }), red = new THREE.MeshStandardMaterial({ color: '#b8402e', roughness: 0.6 });
    const cloth = new THREE.MeshStandardMaterial({ color: '#e8d27a', roughness: 0.9, side: THREE.DoubleSide }), bronze = new THREE.MeshStandardMaterial({ color: '#b88a3a', roughness: 0.4, metalness: 0.6 });
    const frost = new THREE.MeshStandardMaterial({ color: '#e6f6ff', roughness: 0.3, transparent: true, opacity: 0.85 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 3.0, 8), wood); post.position.y = 1.5; post.castShadow = true; grp.add(post);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.28), red); box.position.set(0, 1.0, 0.16); grp.add(box);
    const ice = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.06), frost); ice.position.set(0, 1.0, 0.31); grp.add(ice);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.18, 10, 1, true), bronze); bell.position.set(0, 2.5, 0); grp.add(bell);
    const rotor = new THREE.Group(); rotor.position.set(0, 2.85, 0.2); grp.add(rotor);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 10), red); hub.rotation.x = Math.PI / 2; rotor.add(hub);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, v = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.62), cloth); v.position.set(Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0); v.rotation.set(0, 0.5, -a); rotor.add(v);
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 4), wood); sp.position.set(Math.sin(a) * 0.38, Math.cos(a) * 0.38, -0.01); sp.rotation.z = -a; rotor.add(sp);
    }
    P.add({ type: 'cyl', x, z, r: 0.2, top: gy + 3.0, noStand: true, seeThrough: true });
    const face = { x: Math.sin(ry), z: Math.cos(ry) };
    const o = { id: 'wheel', room: 'hamalayi', x, z, lookR: 1.6, look: 'sp_l_wheel_look', look0: 'sp_l_wheel_look0', journal: 'sp_j_l_wheel', when: () => !self.f.sp_l_wheel, seen: () => !!self.f.sp_l_wheelSeen, spin: 0 };
    o.show = () => { ice.visible = !self.f.sp_l_wheel; if (self.f.sp_l_wheel) o.spin = Math.max(o.spin, 1.6); };
    o.show();
    g.wind?.addSite({ id: 'l_wheel', kind: 'mill', room: 'hamalayi', x: x + face.x * 0.25, y: gy + 2.85, z: z + face.z * 0.25, r: 0.6, h: 3.2, face, when: () => has(self), done: () => !!self.f.sp_l_wheel,
      tick: (dt) => { if (o.spin > 0) { rotor.rotation.z -= o.spin * dt; o.spin = self.f.sp_l_wheel ? Math.max(1.6, o.spin - dt * 2) : Math.max(0, o.spin - dt * 2.5); } },
      glance: () => { o.spin = Math.max(o.spin, 0.8); g.audio.play('ropeCreak'); if (!self.f.sp_l_wheelSide) { self.f.sp_l_wheelSide = true; self.laterLine('sp_l_wheel_side'); } },
      hit: () => {
        self.f.sp_l_wheel = true; o.spin = 12; o.show();
        g.audio.play('heal'); g.particles.burst(x + face.x * 0.4, gy + 1.0, z + face.z * 0.4, '#e6f6ff', 14, 1.8);
        self.laterLine('sp_l_wheel_done', () => self.giveClover());
        g.save(false); return true;
      } });
    return o;
  } },
];
