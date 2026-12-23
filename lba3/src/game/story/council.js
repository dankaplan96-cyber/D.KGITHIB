// Chapter 9 — "The Council" (Zeelich and its upper district).
//
// A project ship flies Twinsen from Citadel Spaceport to Zeelich Spaceport. Baldino explains how the council
// works: a petition on Form 12-B with two citizens' stamps. Nara stamps it after hearing him out; Oku wants the mills turning
// again first (Twinsen braked them for the shield in chapter 3), so the ball knocks the three brakes loose.
// The clerk in the council house lets him through. The council fears the cold more than the crack, and
// wants proof the project itself wrote down. Next door is the project's archive: a locker holds a
// technician's coat (the archivist notices a "colleague" more slowly), and one of three cabinets holds the
// master plans of the bore, "Integrity: not assessed." That cabinet is locked; its key hangs on the archivist's ring on
// his desk, by his round's near side (CHAPTER-BALANCE, 7.11.2026, flag c9_key: a second stealth step, timed to his
// back). Back in the chamber, Dallan arrives with Ilka's
// rubbings of the seals, a map of the shell with the bore through its thinnest part. The council votes to
// reverse the bore. But only Vesk's console below can switch it, and the shaft opens only on a code sent
// from every station at once. Baldino: "A network!" → chapter 10.
import { ChapterBase } from './base.js';
//
// CAMPAIGN-7 (wave 5): in a game with the thread (story/cnline.js, story._cn; Mill Lane's part in story/zeelift.js) the
// archive's door is shut to him by Vesk's standing order and Kell takes him up to its back gallery; the BORE cabinet holds
// the uncut log of test 14 and the order that cut it; the vote orders the bore stopped, he throws the stop at the platform's
// console, Mill Lane goes dry, Baldino's isolator is tried at his bench and gives the lane back; the chapter ends there.
import { Watcher } from '../enemies.js';
import { CouncilThread } from './cnline.js';
import { KellThread } from './zeelift.js';
import { PLACES164 } from '../places164.js';   // (PLACES-164 §6: the mills' release, story/millwork.js)
import '../text/ch9.js';
import { STR } from '../i18n.js';
import { P207 } from '../puzzles207.js';   // (PUZZLES-207, ?puzzles207=1: Nara stamps for something off the drill itself)
import '../text/puzzles207.js';
import { PX612 } from '../px612.js';   // (PX-612 #4: Baldino's line at the first hearing on his radio while he is away)
import { CH1718 } from '../ch1718.js';
import { FLOW613E, FLOW613F, FLOW1612 } from '../hint613.js';   // (FLOW-613 wave 6: a Hint for each stamp)   // (CH17-ENTRY: Amaru's line after the vote)
// TRIM-613 (the owner, 16.12: "shorten the sentences that repeat each other"): Twinsen no longer echoes the chair's "Bring us
// proof" (c9_tw_c2) after Baldino's tip. `?trim613=old`: as before
const TRIM613 = typeof location === 'undefined' || !/[?&]trim613=old\b/.test(location.search);
const TUNNELS613 = typeof location === 'undefined' || !/[?&]tunnels613=old\b/.test(location.search);   // (DEADENDS-613 C9: only Citadel's tunnels can be visited; ?tunnels613=old: "on every island")

const HALLREAD = !/^(old|.*\bold-hall\b.*)$/.test(typeof location === 'undefined' ? '' : (/[?&]stutter2212=([\w,-]+)/.exec(location.search)?.[1] || '')), NOWHERE = { npcSpots: {} };
export class Council extends ChapterBase {
  get thread() { return (this.story._cn ||= new CouncilThread(this)); }
  get kell() { return (this._kell ||= new KellThread(this)); }
  get Z() { return this.game.rooms.zeelich; }
  get U() { return this.game.rooms.upper; }
  get C() { return this.game.rooms.council; }
  get A() { return this.game.rooms.archive; }
  room() { return this.game.room?.id; }
  // (MILLS: a mill let go in chapter 3, once the shield was open (c2_free_<mill>), is free already: never freed twice)
  freeNow(m) { return !!(this.f['c9_free_' + m.id] || this.f['c2_free_' + m.id]); }
  millsFree() { return (this.Z?.mills || []).filter((m) => this.freeNow(m)).length; }
  // all three let go in chapter 3: Oku remembers, and stamps without his errand
  early() { return ['north', 'east', 'south'].every((id) => this.f['c2_free_' + id]); }
  stamps() { return (this.f.c9_nara ? 1 : 0) + (this.f.c9_oku ? 1 : 0); }

  npcDefs() {
    const sp = (R, k) => R?.npcSpots?.[k] || { x: 0, z: 0, a: 0, pending: true };
    const d = (id, char, color, s) => ({ id, name: 'n_' + id, char, color, x: s.x, z: s.z, angle: s.a, ...(s.pending ? { pending: true } : {}) });
    return [
      d('clerk', 'clerk', '#d8d0ff', sp(this.U, 'clerk')),
      d('chair', 'councilChair', '#e8c0ff', sp(this.C, 'chair')),
      d('councilB', 'councilB', '#ffb0c8', sp(this.C, 'c2')),
      d('councilC', 'councilC', '#a8b8ff', sp(this.C, 'c3')),
      d('archivist', 'archivist', '#9fe0d0', this.A?.patrol?.[0] ? { x: this.A.patrol[0][0], z: this.A.patrol[0][1], a: 0 } : { x: 0, z: 0, a: 0, pending: true }),
    ];
  }
  place(id) {
    const f = this.f, R = this.game.rooms;
    if (!this.reached()) return ['clerk', 'chair', 'councilB', 'councilC', 'archivist'].includes(id) ? null : undefined;
    { const tp = this.thread.place(id); if (tp !== undefined) return tp; }
    if (!['clerk', 'chair', 'councilB', 'councilC', 'archivist', 'baldino', 'dallan', 'nara', 'oku', 'guard', 'vesk', 'doran', 'hesk', 'worker'].includes(id)) return undefined;
    if (['vesk', 'doran', 'hesk', 'worker'].includes(id)) return null;
    // THE SECOND SHIFT (story/zeelift.js KellThread): once he has run Mill Lane's lift, Brum keeps its handle on later
    // visits (his council coat on its peg, clear of the rope); his council's scenes were all before it
    if (id === 'councilC' && f.cn_brum === true && !this.isCur()) { const L = this.Z?.lift; return L ? { ...L.spots.kell, anim: 'use' } : undefined; }
    // (LAZY-REGIONS: the area is read only for this chapter's own cast: an NPC whose spot is in an area not built
    //  yet waits for it, Story.refreshCast)
    // (STUTTER-2212: and only what this person stands in: read for all, the street's three waited hidden for the hall, and the
    //  hall's people for the street, wherever the other area was not built. `?stutter2212=old-hall`: both read for everyone)
    const hall = !HALLREAD || !(['nara', 'oku', 'guard'].includes(id) || (id === 'baldino' && !f.c9_heard) || (id === 'dallan' && !f.c9_dallan)), street = !HALLREAD || !hall;
    const Z = street ? this.Z : NOWHERE, C = hall ? this.C : NOWHERE;
    if (!Z || !C) return undefined;
    const S = Z.npcSpots, pl = Z.platform;
    switch (id) {
      case 'clerk': return this.U.npcSpots.clerk;
      case 'chair': return C.npcSpots.chair;
      case 'councilB': return C.npcSpots.c2;
      case 'councilC': return C.npcSpots.c3;
      case 'archivist': return { x: this.A.patrol[0][0], z: this.A.patrol[0][1], a: 0 };
      case 'baldino': return f.c9_heard ? C.npcSpots.baldino : (R.workshop?.npcSpots?.baldino ?? S.baldinoOut);
      case 'dallan': return f.c9_dallan ? C.npcSpots.dallan : null;
      case 'nara': return S.esmer1;
      case 'oku': return S.esmer2;
      case 'guard': return { x: pl.gate.x + 0.5, z: pl.gate.z + 3.2, a: -Math.PI / 2 };
      case 'vesk': case 'doran': case 'hesk': case 'worker': return null;
    }
    return undefined;
  }

  begin() {
    const g = this.game, Z = this.Z;
    g.enterRoom('zeelich', Z.spaceport?.landing || Z.dock, true);   // (off the project ship, on Zeelich Spaceport's deck)
    g.hero.hasBall = true;
    this.freezeMills();
    this.thread.begin();
    this.story.refreshCast({ walk: true });
    this.chain([['narrator', 'c9_narr'], ['hero', 'c9_tw_arrive']], () => { this.f.c9_started = true; g.updateObjective(); g.save(false); });
  }
  // the mills are still braked from chapter 3 unless Oku's errand freed them
  freezeMills() { for (const m of this.Z?.mills || []) m.setSpinning(this.freeNow(m)); }

  doors() {
    const Z = this.game.regions.built('zeelich');   // (doors on Zeelich: once it is built)
    if (!this.isCur() || !Z) return [];
    const out = [{ region: 'zeelich', x: Z.councilDoor.x, z: Z.councilDoor.z, r: 1.0, room: 'upper' }];
    if (this.game.regions.has('workshop')) out.push({ region: 'zeelich', x: Z.workshopDoor.x, z: Z.workshopDoor.z, r: 0.9, room: 'workshop' });
    return out;
  }
  exitTo(to) {
    if (!['up-down', 'up-council', 'up-archive', 'council-out', 'archive-out', 'archive-gallery'].includes(to)) return null;
    const Z = this.Z, U = this.U, C = this.C, A = this.A;
    // CAMPAIGN-7: the back gallery's service door, down to Mill Lane's landing (outside the stair-house on the terrace)
    if (to === 'archive-gallery') { const L = this.game.regions.built('zeelich')?.lift; return L ? { room: 'zeelich', ...L.hutFront } : null; }
    if (!U) return null;
    const ux = U.spawn.x + 5, uz = U.spawn.z; // the antechamber's centre
    switch (to) {
      case 'up-down': {
        const d = Z.councilDoor, s = Z.street, l = Math.hypot(s.x - d.x, s.z - d.z) || 1;
        return { room: 'zeelich', x: d.x + ((s.x - d.x) / l) * 1.8, z: d.z + ((s.z - d.z) / l) * 1.8, a: Math.atan2(s.x - d.x, s.z - d.z) };
      }
      case 'up-council': return { room: 'council', ...C.spawn };
      case 'up-archive': return { room: 'archive', ...A.spawn };
      case 'council-out': return { room: 'upper', x: ux - 3.5, z: uz - 3.4, a: 0 };
      case 'archive-out': return { room: 'upper', x: ux + 3.5, z: uz - 3.4, a: 0 };
    }
    return null;
  }
  canExit(room, to) {
    const f = this.f;
    if (!this.isCur() || room.id !== 'upper') return true;
    const refuse = (key) => {
      const h = this.game.hero, U = this.U;
      h.pos.z += 1.2; h.angle = 0; void U;
      this.chain([['clerk', key]]);
      return false;
    };
    if (to === 'up-council' && !f.c9_clerk) return refuse(this.stamps() ? 'c9_clerk_half' : 'c9_clerk_none');
    if (to === 'up-archive' && !f.c9_heard) return refuse('c9_clerk_archive');
    if (to === 'up-archive' && this.thread.refuseArchive()) return false;   // (CAMPAIGN-7: Vesk's standing order, read on the door)
    return true;
  }

  // ---------------------------------------------------------------- interaction
  interactables(consider, dist) {
    const f = this.f, r = this.room();
    if (this.isCur()) this.thread.interactables(consider, dist);
    if (!this.isCur() || r !== 'archive' || f.c9_plans) return;
    const A = this.A;
    if (!f.c9_coat) consider(dist(A.locker.x, A.locker.z), 1.4, { kind: 'c9coat', label: 'p_coat' });
    if (!f.c9_key && A.keys) consider(dist(A.keys.x, A.keys.z), 1.3, { kind: 'c9key', label: 'p_take' });
    for (const c of A.cabinets) if (!(c.label === 'BORE' && f.cn_drawer)) consider(dist(c.x, c.z), 1.2, { kind: 'c9cab', cab: c, label: 'p_cabinet' });
  }
  talkFirst(npc) { return this.thread.talkFirst(npc); }
  interact(it) {
    const g = this.game, f = this.f, h = g.hero;
    if (this.thread.interact(it)) return true;
    switch (it.kind) {
      case 'c9coat':
        h.act('use', 0.6, () => {
          f.c9_coat = true; this.wearCoat(true); g.audio.play('chest');
          this.chain([['hero', 'c9_coat_1']], () => { g.hud.toast('c9_toast_coat'); g.save(false); });
        }, 0.3);
        return true;
      case 'c9key':
        f.c9_key = true; this.A.keys?.setTaken(true); g.audio.play('coin');
        this.chain([['hero', 'c9_key_take']], () => { g.updateObjective(); g.save(false); });
        return true;
      case 'c9cab': {
        const c = it.cab;
        h.act('use', 0.8, () => {
          g.audio.play('chest');
          if (c.label !== 'BORE') { this.chain([['hero', c.label === 'TUNNELS' ? (TUNNELS613 ? 'c9_cab_tunnels2' : 'c9_cab_tunnels') : 'c9_cab_ferries']]); return; }
          if (!f.c9_key) { g.audio.play('doorLocked'); f.c9_locked = true; this.chain([['hero', 'c9_cab_locked']], () => g.updateObjective()); return; }
          if (this.thread.on) { this.thread.openBore(); return; }   // (CAMPAIGN-7: the drawer, the log of test 14 and the order that cut it)
          f.c9_plans = true; this.watcher?.stop();
          g.audio.play('shard');
          this.chain([['hero', 'c9_cab_bore']], () => { g.updateObjective(); g.save(false); g.found('plans', 'c9_toast_plans'); });
        }, 0.4);
        return true;
      }
    }
    return false;
  }
  wearCoat(on) {
    const h = this.game.hero;
    h.disguised = on;
    if (on) { h.swapBody('worker'); h.hasBall = false; } else { h.swapBody('twinsen'); h.hasBall = true; }
    if (this.watcher) this.watcher.cone.scale.setScalar(on ? 0.7 : 1);
  }

  // Oku's errand: the ball knocks a mill's brake loose
  ballHit(p) {
    const f = this.f;
    if (!this.isCur() || this.room() !== 'zeelich' || !f.c9_okuAsk || f.c9_oku) return false;
    for (const m of this.Z.mills) {
      if (this.freeNow(m)) continue;
      if (Math.hypot(p.x - m.brake.x, p.y - m.brake.y, p.z - m.brake.z) < 0.9) {
        const g = this.game, first = this.millsFree() === 0;
        f['c9_free_' + m.id] = true; m.setSpinning(true);
        g.audio.play('chest'); g.particles.burst(m.brake.x, m.brake.y, m.brake.z, '#ffe8a0', 16, 3);
        // (PLACES-164 §6: no box after each hit; Dusa's sack on the old mill, dust off the others' sails; the objective's
        //  row counts them. ?places164=old: the hero's line in a box)
        if (PLACES164) { this.story.zlife?.mw?.released(m, first); g.updateObjective(); g.save(false); return true; }
        this.chain([['hero', 'c9_mill_free']], () => { g.updateObjective(); g.save(false); });
        return true;
      }
    }
    return false;
  }
  ballTargets() {
    const f = this.f;
    if (!this.isCur() || this.room() !== 'zeelich' || !f.c9_okuAsk || f.c9_oku) return [];
    return this.Z.mills.filter((m) => !this.freeNow(m)).map((m) => ({ x: m.brake.x, y: m.brake.y, z: m.brake.z }));
  }

  talk(npc) {
    const g = this.game, f = this.f, id = npc.def.id;
    if (!this.isCur()) return false;
    const c = (lines, done) => { this.chain(lines, done); return true; };
    const ok = () => { g.updateObjective(); g.save(false); };
    switch (id) {
      case 'baldino':
        if (!f.c9_form) return c([['baldino', 'c9_bal_1'], ['hero', 'c9_tw_b1'], ['baldino', 'c9_bal_2'], ['baldino', 'c9_bal_3']], () => { f.c9_form = true; g.found('petition', 'c9_toast_form'); ok(); });
        if (f.c9_heard && !f.c9_plans) return c([['baldino', 'c9_bal_c1']]);
        return c([['baldino', 'c9_bal_after']]);
      case 'nara':
        if (P207 && f.c9_form && !f.c9_nara && this.p207Strip()) { this.p207Nara(); return true; }
        if (f.c9_form && !f.c9_nara) return c([['nara', 'c9_nara_1'], ['hero', 'c9_tw_n1'], ['nara', 'c9_nara_2'], ['narrator', 'c9_nara_stamp']], () => { f.c9_nara = true; g.audio.play('select'); ok(); });
        return c([['nara', f.c9_nara ? 'c9_nara_after' : 'c9_nara_1']]);
      case 'oku':
        // (MILLS: he let go of the grievance when Twinsen let go of the brakes in chapter 3: the stamp, no errand)
        if (this.early() && !f.c9_oku) {
          if (!f.c9_form) return c([['oku', 'c9_oku_r1']]);
          return c([['oku', 'c9_oku_r1'], ['oku', 'c9_oku_r2'], ['narrator', 'c9_oku_stamp']], () => { f.c9_okuAsk = true; f.c9_oku = true; g.audio.play('select'); ok(); });
        }
        if (f.c9_form && !f.c9_okuAsk) return c([['oku', 'c9_oku_1'], ['oku', 'c9_oku_2']], () => { f.c9_okuAsk = true; ok(); });
        if (f.c9_okuAsk && !f.c9_oku && this.millsFree() >= 3) return c([['oku', 'c9_oku_3'], ['narrator', 'c9_oku_stamp']], () => { f.c9_oku = true; g.audio.play('select'); ok(); });
        if (f.c9_oku) return c([['oku', 'c9_oku_after']]);
        return c([['oku', f.c9_okuAsk ? 'c9_oku_2' : 'c9_oku_1']]);
      case 'clerk':
        if (f.c9_clerk) return c([['clerk', f.c9_heard ? 'c9_clerk_archive' : 'c9_clerk_after']]);
        if (this.stamps() >= 2) return c([['clerk', 'c9_clerk_ok']], () => { f.c9_clerk = true; g.audio.play('select'); ok(); });
        return c([['clerk', this.stamps() ? 'c9_clerk_half' : 'c9_clerk_none']]);
      case 'chair': case 'councilB': case 'councilC':
        if (f.c9_clerk && !f.c9_heard) { this.hearing(); return true; }
        if (f.c9_plans && !f.c9_vote) { this.verdict(); return true; }
        return c([['chair', f.c9_vote ? 'c9_chair_4' : 'c9_chair_wait']]);
      case 'dallan': return c([['dallan', 'c9_dallan_3']]);
      case 'archivist': return c([['archivist', f.c9_coat ? 'c9_arch_spot_coat' : 'c9_arch_spot']]);
    }
    return false;
  }

  // ---------------------------------------------------------------- PUZZLES-207: Nara's stamp (?puzzles207=1)
  // Nara's customers have family on the drill crews; she won't put her flower on words, the project has nicer ones. She
  // wants something off the drill itself, something the crews would know: the carbon of test 14, torn off the recorder at
  // the bore's test stand in chapter 4 (digtest.js, item tstrip; the journal's dt_j_test ends "I kept the carbon"). A menu
  // of what he carries ("Show Nara"); she reads the carbon, recognises the knock the crews talk about, and stamps. He keeps
  // the carbon (the archive's comparison needs it later: cnline.js cn_compare). The ladder: (1) her want, said on the
  // first ask; (2) Twinsen thinks of the test stand: on asking again, or after the first wrong thing shown; (3) after a
  // second wrong thing, the toast naming the carbon. A game without the carbon (no bore test: a save from before the
  // thread, dt_strip unset) has today's route. Flags (saved): p207_naraAsk (asks), p207_naraNo (wrong things shown);
  // the outcome is c9_nara, as before.
  p207Strip() { const f = this.f; return !!f.dt_strip && !f.cn_log; }
  p207Nara() {
    const f = this.f, again = !!f.p207_naraAsk;
    const lines = again ? [['nara', 'p207_nara_wait'], ['hero', 'p207_tw_think']] : [['nara', 'c9_nara_1'], ['hero', 'c9_tw_n1'], ['nara', 'p207_nara_want']];
    this.chain(lines, () => {
      f.p207_naraAsk = (f.p207_naraAsk || 0) + 1;
      if (again && (f.p207_naraNo || 0) >= 2) this.game.hud.toast('p207_how_strip');
      this.game.save(false);
      this.p207Show();
    });
  }
  p207Show() {
    const g = this.game, f = this.f, seen = new Set(), items = [];
    for (const it of this.story.items()) { if (!it?.id || seen.has(it.id) || !(('it_' + it.id) in STR.en)) continue; seen.add(it.id); items.push({ key: 'it_' + it.id, id: it.id, icon: it.icon }); }
    // (ANSWERS-269, the user 1.12: shown as every shop's list: each thing's look, name and what it is; "Nothing yet" is
    //  the Leave row, as Back / Esc)
    g.openShow('p207_m_title', items, (o) => {
      if (o.id === 'tstrip') {
        this.chain([['hero', 'p207_tw_show'], ['nara', 'p207_nara_yes'], ['narrator', 'c9_nara_stamp']], () => { f.c9_nara = true; g.audio.play('select'); g.updateObjective(); g.save(false); });
        return;
      }
      const n = (f.p207_naraNo = (f.p207_naraNo || 0) + 1);
      this.chain([['nara', 'p207_nara_no'], ...(n === 1 ? [['hero', 'p207_tw_think']] : [])], () => { if (n >= 2) g.hud.toast('p207_how_strip'); g.save(false); });
    }, 'p207_m_none');
  }

  // (PX-612 #4: Baldino where Twinsen is, or seen: the rule Game.say uses for a speaker's body; else his radio)
  balHere() { const n = this.npc('baldino'); return !!n && this.game.speakerHere(n); }
  // the first hearing: the council wants proof
  hearing() {
    const g = this.game, f = this.f;
    if (this.busy) return;
    this.busy = true;
    // (PX-612 #4: he is in his workshop until the hearing is over (place: c9_heard): his "Psst!" comes over the radio he
    //  listens to the council on, not from a body in another room)
    const bal = PX612 && !this.balHere() ? 'balradio' : 'baldino';
    this.chain([['chair', 'c9_chair_1'], ['hero', 'c9_tw_c1'], ['councilC', 'c9_councilC_1'], ['councilB', 'c9_councilB_1'], ['chair', 'c9_chair_2'], [bal, 'c9_bal_c1'], ...(TRIM613 ? [] : [['hero', 'c9_tw_c2']])], () => {
      this.busy = false; f.c9_heard = true; g.updateObjective(); g.save(false);
    });
  }
  // (WAVE5 H-14, story/wave5.js: Ilka's three warm-ground readings, taken before the vote: Dallan adds them and Brum says
  //  his vote out loud; the vote itself is unchanged)
  breathLines() { return this.f.w5b_done ? [['dallan', 'w5b_c9_dallan'], ['councilC', 'w5b_c9_brum']] : []; }
  // the second: the plans, Dallan with Ilka's proof, the vote
  verdict() {
    const g = this.game, f = this.f;
    if (this.busy) return;
    this.busy = true;
    // CAMPAIGN-7: in a game with the thread the proof is the log of his own test, and the council orders the bore stopped
    // (he throws the stop himself: cnline.js); the chapter goes on
    if (this.thread.on) {
      const V = this.thread.verdictLines();
      this.chain(V.proof, () => {
        f.c9_dallan = true; this.story.refreshCast({ walk: true }); g.audio.play('door');
        this.chain([['dallan', 'c9_dallan_1'], ['hero', 'c9_tw_d1'], ['dallan', 'c9_dallan_2'], ['dallan', 'c9_dallan_3'], ...this.breathLines(), ...V.end], () => { this.busy = false; this.thread.voted(); });
      });
      return;
    }
    this.chain([['hero', 'c9_tw_plans'], ['councilB', 'c9_councilB_2'], ['councilC', 'c9_councilC_2']], () => {
      f.c9_dallan = true; this.story.refreshCast({ walk: true }); g.audio.play('door');
      this.chain([['dallan', 'c9_dallan_1'], ['hero', 'c9_tw_d1'], ['dallan', 'c9_dallan_2'], ['dallan', 'c9_dallan_3'], ...this.breathLines(), ['councilC', 'c9_councilC_3'], ['chair', 'c9_chair_3'], ...(CH1718 ? [['chair', 'c17_amaru_sit']] : [])], () => {
        g.audio.cue?.('revelation');
        this.chain([['chair', 'c9_chair_4'], ['baldino', 'c9_bal_c2'], ['baldino', 'c9_bal_c3'], ['hero', 'c9_tw_c3']], () => {
          g.audio.endCue?.(); this.busy = false;
          f.c9_vote = true; g.save(false);
          g.startTransition(() => this.story.nextChapter(), this.story.nextAreas());
        });
      });
    });
  }

  // ---------------------------------------------------------------- the archive (stealth)
  onEnterRoom(id) {
    const g = this.game, f = this.f;
    if (!this.isCur()) return;
    if (id !== 'archive') this.leaveArchive();
    this.thread.onEnterRoom(id);
    if (id === 'council' && f.c9_clerk && !f.c9_heard) this.hearing();
    else if (id === 'council' && f.c9_plans && !f.c9_vote) this.verdict();
    if (id === 'archive' && !f.c9_plans && !f.cn_drawer) {
      const arch = this.npc('archivist');
      if (arch && !this.watcher) { arch.controlled = true; this.watcher = new Watcher(g, arch, this.A.patrol, { range: 6.0, fov: 0.7, onSpot: () => this.spotted() }); }
      if (f.c9_coat) this.wearCoat(true);
      this.watcher?.start();
      // (CAMPAIGN-7: in by the back gallery, up over his round)
      if (!f.c9_archSeen) { f.c9_archSeen = true; this.chain([['hero', this.thread.on && f.cn_kell === true ? 'cn_tw_gallery' : 'c9_arch_door']]); }
    }
  }
  onExitRoom(id) { if (id === 'archive') this.leaveArchive(); }
  // (room-to-room moves don't call onExitRoom, so entering any other room does this too)
  leaveArchive() {
    this.watcher?.stop();
    const arch = this.npc('archivist');
    if (arch?.controlled) { arch.controlled = false; this.story.refreshCast({ walk: true }); }
    if (this.game.hero.disguised) this.wearCoat(false);
  }
  spotted() {
    const g = this.game, f = this.f, A = this.A;
    this.watcher.stop();
    g.audio.play('alert');
    this.chain([['archivist', f.c9_coat ? 'c9_arch_spot_coat' : 'c9_arch_spot'], ['hero', 'c9_tw_spot']], () => {
      g.startTransition(() => {
        const sp = A.spawn, h = g.hero;   // (back to the door, as he says — CAMPAIGN-7: also when he came in by the back gallery)
        h.pos.set(sp.x, g.physics.groundAt(sp.x, sp.z), sp.z); h.angle = sp.a ?? 0;
        if (this.room() === 'archive' && !f.c9_plans) this.watcher.start();
      });
    });
  }
  // (END-RESUME, base.js: the end saved, the next chapter not begun: on to it after a load)
  endSaved() { return !!this.f.c9_vote && !this.thread.on; }
  update(dt) {
    const g = this.game;
    if (!this.isCur()) return;
    if (this.watcher?.active && g.state === 'play') this.watcher.update(dt);
    this.thread.update(dt);
  }
  applyFlags() {
    this.thread.applyFlags();
    this.game.regions?.whenBuilt?.('archive', (A) => A.keys?.setTaken(!!this.f.c9_key));
    if (!this.isCur() || !this.Z) return;
    this.freezeMills();
    // (the dock's sky-ferry: the old line's ferry laid up there from chapter 3 on is U-1's, story/ferry.js, and its rule
    //  says whether it is seen — as chapter2.js; hiding it here held only until a load, where ferry.js ran last)
    this.Z.ferry?.setVisible?.(!!this.story.ferry?.open);
    if (this.game.hero?.disguised) this.wearCoat(false);
  }

  // FLOW-613 wave 6 (the owner, 11.12): the two stamps are got in any order: each its own Hint (who, where, what to do),
  // the one he is near or asked about first (hint613.js pickRow). Oku's, once asked: the mills' brakes, the nearest
  // braked one marked. ?flow613e=old: the generic Hint (the first open row)
  // (wave 6f: the rows' places are on Zeelich's street (atRoom), so the one he stands near is the one the Hint picks)
  hint() {
    if (FLOW1612 && this.isCur()) { const th = this.thread.hint1612?.(); if (th) return th; }   // (FLOW-1612: the thread's steps, the archive's cabinet; cnline.js)
    const f = this.f, g = this.game, Z = this.Z, H = this.story.h613;
    if (!FLOW613F || !H || !Z || !this.isCur() || !f.c9_form || f.c9_clerk || this.stamps() >= 2 || this.thread.objective()) return null;
    const K = { k: g.hud?.key?.('interact') ?? 'E' }, at = (p) => (p && Number.isFinite(p.x) ? { x: p.x, z: p.z } : null), inZ = g.room?.id === 'zeelich';
    const who = (id) => { const n = this.npc(id); return inZ && n?.present ? at(n.pos) : null; }, rows = [];
    if (!f.c9_nara) {
      const proof = P207 && this.p207Strip() && f.p207_naraAsk;
      rows.push({ key: 'nara', id: 'c9:nara:' + (proof ? 'proof' : 'ask'), task: 'c9_sub_nara', dir: proof ? 'h613_c9_proof_dir' : 'h613_c9_nara_dir', place: proof ? 'h613_c9_proof_pl' : 'h613_c9_nara_pl', sol: proof ? 'p207_how_strip' : ['h613_c9_nara_sol', K], mark: proof ? null : who('nara'), at: who('nara'), atRoom: 'zeelich' });
    }
    if (!f.c9_oku) {
      const h = g.hero.pos, braked = f.c9_okuAsk && !this.early() ? Z.mills.filter((m) => !this.freeNow(m)) : [];
      const near = braked.reduce((b, m) => (!b || Math.hypot(m.brake.x - h.x, m.brake.z - h.z) < Math.hypot(b.brake.x - h.x, b.brake.z - h.z) ? m : b), null);
      const st = !f.c9_okuAsk ? 'ask' : near ? 'mills' : 'back';
      rows.push({ key: 'oku', id: 'c9:oku:' + st, task: 'c9_sub_oku', dir: 'h613_c9_oku_' + st + '_dir', place: 'h613_c9_oku_' + st + '_pl', sol: ['h613_c9_oku_' + st + '_sol', { ...K, ball: g.hud?.key?.('ball') ?? 'F' }], mark: near && inZ ? at(near.brake) : who('oku'), at: near ? at(near.brake) : who('oku'), atRoom: 'zeelich' });
    }
    return H.pickRow('c9', rows);
  }
  // ---------------------------------------------------------------- HUD
  // GUIDE: Baldino, Nara, Oku, the mills, the council house on Zeelich's map (base.js star)
  markers() {
    const f = this.f, Z = this.game.regions?.built('zeelich');
    if (!this.isCur() || !f.c9_started || !Z) return [];
    { const tm = this.thread.markers(); if (tm) return tm; }
    if (this.stamps() >= 2 || f.c9_clerk) return this.stars(Z.councilDoor);
    if (f.c9_form) {
      const mills = f.c9_okuAsk && !f.c9_oku && this.millsFree() < 3 ? Z.mills.filter((m) => !this.freeNow(m)).map((m) => m.brake) : [];
      return this.stars(!f.c9_nara && this.starNpc('nara'), !f.c9_oku && !mills.length && this.starNpc('oku'), mills);
    }
    return this.stars(Z.workshopDoor);
  }
  objective() {
    const f = this.f;
    if (!f.c9_started) return '';
    { const to = this.thread.objective(); if (to) return to; }
    if (f.c9_plans) return this.goal('c9_obj_back');
    if (f.c9_heard) return this.goal('c9_obj_archive') + (f.c9_locked || f.c9_key ? this.sub(!!f.c9_key, 'c9_sub_key') : '');
    if (f.c9_clerk) return this.goal('c9_obj_council');
    if (this.stamps() >= 2) return this.goal('c9_obj_clerk');
    if (f.c9_form) {
      const n = this.millsFree();
      return this.goal('c9_obj_stamps') + this.sub(!!f.c9_nara, 'c9_sub_nara') + this.sub(!!f.c9_oku, 'c9_sub_oku') + (f.c9_okuAsk && !f.c9_oku ? this.sub(n >= 3, 'c9_oku_mills', { n }) : '');
    }
    return this.goal('c9_obj_baldino');
  }
  items() {
    const f = this.f;
    if (!this.reached()) return [];
    const out = [];
    if (f.c9_form && !f.c9_clerk) out.push({ id: 'petition', icon: 'stamp', n: this.stamps() });
    if (f.c9_plans) out.push({ id: 'plans', icon: 'plan' });
    out.push(...this.thread.items());
    return out;
  }
  journal() {
    const f = this.f;
    return [
      { key: 'c9_j_petition', done: !!f.c9_form },
      { key: this.early() ? 'c9_j_oku_r' : 'c9_j_oku', done: !!f.c9_oku },   // (MILLS: the two ways to Oku's stamp)
      { key: 'c9_j_heard', done: !!f.c9_heard },
      ...(this.thread.on ? this.thread.journal().filter((l) => ['cn_j_order', 'cn_j_kell'].includes(l.key)) : []),
      { key: 'c9_j_plans', done: !!f.c9_plans && f.cn_log !== true },
      ...(this.thread.on ? this.thread.journal().filter((l) => l.key === 'cn_j_log') : []),
      { key: this.thread.on ? 'cn_j_vote' : 'c9_j_vote', done: !!f.c9_vote },
      ...(this.thread.on ? this.thread.journal().filter((l) => !['cn_j_order', 'cn_j_kell', 'cn_j_log'].includes(l.key)) : []),
    ].filter((l) => l.done);   // (G1-NARR: what has happened, in the past tense; the step ahead is the objective)
  }
}
