// Chapters 11 and 12 — "The Shell" and "The Core" (one story, one set of rooms and flags, two chapters).
//
// The Shell (chapter 11): the lift down the shaft, the deep installation, the crystal galleries and Sendell's
// chamber. It ends when Twinsen leaves Sendell's chamber for the core (once her words are done): chapter 12's card
// shows and The Core begins in the core room. The Core (chapter 12): Vesk, the guardian, the three pylons, the
// overload coil, the console. -> the epilogue.
// The two chapters are this one class (ChapterCore at the bottom is the second part): every hook the rooms need
// works in both, so a room can be walked back through in either; only what starts, ends, shows and journals a part
// differs.
//
// Twinsen follows Vesk down the drill shaft at Citadel's station (SHAFT-CITADEL: its top is the bore's collar in the old
// fort's yard; the network's code opened its blast doors in chapter 10, and the lift comes back up there). In the project's deep installation he cools the bore's heat
// exchanger to free a jammed shutter (a cooling diagram on the wall shows the circuit: one pump for the bore's drive
// and, by valves A and C, the exchanger; B from the exchanger to a drain, found open. PUZZLES P-C phase 2: both feeds
// open with the drain running starve the drive, which must not stop halfway; shut the drain and the loop closes; valve
// C sits on a catwalk reached by knocking a ladder down with the ball),
// past a maintenance drone. In the crystal galleries the well's crystals have grown huge; waking three
// pillars with the ball raises stepping stones across the chasm (the cliffs' mechanic, bigger). Sendell
// tells him plainly what lies under the shell and why stopping the drill is not enough. In the core Vesk
// sets the bore's guardian on him; Twinsen converts the three pylons with bank shots while his allies,
// by radio, feed each one (Zoé's signal, Mira's valves, Oku's mills). Vesk will not let go: he wants her
// power for the project and overloads the guardian. Ilka and Dallan open the desert vent to bleed the surge, but it
// needs a way out on his side too: Twinsen turns the bore's bleed valve on the deck ring while the overloaded guardian
// hunts him (CHAPTER-BALANCE: stun it first, as with the plates; flag c3_bleed). With the surge draining, Vesk raises a
// coil over his console to take her power himself; three hits with the ball break it, the console bursts, and
// Twinsen switches the bore to shield mode himself. → epilogue.
import * as THREE from 'three';
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import '../text/ch3.js';
import { FinaleFx, COIL_Y, COIL_R } from './finale-fx.js';
import { revealBeat, twoShot, solidAt } from './revealcam.js';
import { storyChoice, CHOICE } from '../choice2412.js';   // (CHOICE-2412: the story's choices as pictures; ?choice2412=old)
import { CoreClose } from './coreclose2412.js';   // (CORECLOSE-2412: the core's talk seen close; ?coreclose=old)
import { SHAFT_TOP } from '../island.js';
import { ShellThread } from './answer.js';
import { RelayThread, FeedThread, FEEDS } from './relays.js';
import { DOORS613 } from '../doors613.js';   // (DOORS-613 D4: Sendell's door to the core says it is shut)
import { PX612 } from '../px612.js';   // (PX-612 #2: Zoé's signal in the lighthouse's one order)
import { openCloseup, CLOSEUP_W2 } from '../closeup613.js';   // (CLOSEUP-613 wave 2: the three cooling valves enlarged; ?closeup613w2=old: a prompt each)
import { paintWheel, CTRL_W1 } from '../closeup613w1.js';
import '../closeup613w2.js';
import { FLOW1512, FLOW1612 } from '../hint613.js';   // (FLOW-1512, FLOW-613 wave 7: the deep rooms' and the last act's Hints; ?flow1512=old; FLOW-1612: the valves' line)

const ROOMS = { 'c3-shaft': 'c3shaft', 'c3-deep': 'c3deep', 'c3-gallery': 'c3gallery', 'c3-sendell': 'c3sendell', 'c3-core': 'c3core' };
const CIRCUIT = { A: true, B: false, C: true }; // the diagram: A and C to the exchanger, B to the drain
// (EXPANSION WAVE 1, H-2: each pylon's own station speaks as it holds: the lighthouse's, the mains', the mills' — story/relays.js FEEDS)
const ALLIES = [['zoeradio', PX612 ? 'c3_pylon_1_612' : 'c3_pylon_1'], ['miraradio', 'c3_pylon_2'], ['okuradio', 'c3_pylon_3']];
// a brass throw plate in front of each pylon: the spot (from the room's suggested bank-shot spot) and the
// 8-way direction a bank shot off the panels was measured to reach the receiver from (tests/chapter3.mjs)
// (the third plate: a shot from where it first stood (bankFrom - 1 m) struck the bay's shield wall; the shot clears it from
//  0.5-1.0 m right of there. tests/chapter3.mjs throws from each plate's centre and wants the first throw to hit)
const PLATE = [{ dx: 0, dz: 0, k: 7 }, { dx: -0.5, dz: 0, k: 5 }, { dx: -0.25, dz: 0, k: 3 }];
// SHAFT-CITADEL: where the lift brings him up (on the bore's deck, south of the collar, facing it) and how near the collar
// the way down is offered, facing it (the collar is 2.85 m round; its deck runs to 4.8 m)
export const SHAFT_UP = { x: SHAFT_TOP.x + 1.4, z: SHAFT_TOP.z + 4.3, a: Math.PI };
const SHAFT_REACH = 5.0;

export class Chapter3 extends ChapterBase {
  get part() { return 1; }   // 1: The Shell (to Sendell), 2: The Core (ChapterCore)
  get R() { return this.game.rooms; }
  // CAMPAIGN-9 (wave 7): the answer under the shell and the last act (story/answer.js; one instance for both parts)
  get sh() { return (this.story._sh ||= new ShellThread(this)); }
  // EXPANSION WAVE 1 (story/relays.js): Baldino's relays down the shaft (H-1) and the allies' feeds at the deck ring (H-2)
  get rl() { return (this.story._rl ||= new RelayThread(this)); }
  get fd() { return (this.story._fd ||= new FeedThread(this)); }
  on() { return this.isCur(); }
  pylons() { return [0, 1, 2].filter((i) => this.f['c3_pylon' + i]).length; }

  // ---------------------------------------------------------------- cast
  enemyDefs() {
    const D = this.R.c3deep, G = this.R.c3gallery, C = this.R.c3core, out = [];
    if (this.part === 1 && D?.patrol?.length) {
      const n = D.patrol.length;
      out.push({ id: 'c3drone', kind: 'drone', group: 'c3deep', x: D.patrol[0][0], z: D.patrol[0][1], patrol: D.patrol, wp: 1 % n, when: (f) => this.isCur(f) });
    }
    // (DIFFICULTY: the four mites wake one after the other: the second of each shelf stirs 2.5 s after it notices him)
    if (this.part === 1) (G?.mites || []).forEach((p, i) => out.push({ id: 'c3mite' + i, kind: 'mite', x: p.x, z: p.z, wake: i % 2 ? 2.5 : 0, when: (f) => this.isCur(f) }));
    if (this.part === 2 && C?.bossSpot) out.push({ id: 'guardian', kind: 'guardian', group: 'core', x: C.bossSpot.x, z: C.bossSpot.z, arena: C.arena, when: (f) => this.isCur(f) && !!f.c3_fight && !f.c3_turned });
    return out;
  }
  place(id) {
    const f = this.f;
    if (!this.reached()) return undefined;
    { const tp = this.sh.place(id); if (tp !== undefined) return tp; }
    if (id === 'vesk') return f.c3_done ? null : (this.R.c3core?.npcSpots?.vesk ?? null);
    return undefined;
  }
  get guardian() { return this.game.enemies.find((e) => e.def?.id === 'guardian'); }

  // ---------------------------------------------------------------- start
  begin() {
    const g = this.game;
    if (this.part === 2) {   // The Core: in through the door from Sendell's chamber; Vesk's scene starts as the room is entered
      if (!this.R.c3core) return;
      // Sendell's light renews him on his way out of her chamber: the chapter's save (and every Retry of the final
      // fight from it) starts at full life, not at whatever the galleries left him with (2 of 3 bot runs had died at
      // 6 HP and come back at 6 HP each time)
      g.hero.hp = g.hero.maxHp;
      this.sh.beginCore();
      const to = this.exitTo('c3-core');
      g.enterRoom('c3core', to?.x != null ? to : null, true);
      return;
    }
    g.world.station?.setSealed?.(false, true);   // (SHAFT-CITADEL: the network's code opened the collar's blast doors)
    if (!this.R.c3shaft) return; // (rooms missing in this build)
    g.enterRoom('c3shaft', null, true);
    this.sh.begin(); this.rl.begin();
    this.chain([['narrator', this.f.cn_stop ? 'c3_arrive_stop' : 'c3_arrive'], ['hero', 'c3_tw_arrive'], ['balradio', 'c3_bal_radio1'], ...this.rl.hookLines(), ...this.sh.arriveLines()], () => {
      this.f.c3_started = true; g.updateObjective(); g.save(false);
    });
  }

  // ---------------------------------------------------------------- moving between rooms
  exitTo(to) {
    if (to === 'c3-up') return { ...SHAFT_UP };   // (up the lift to the station's yard on Citadel)
    const id = ROOMS[to];
    if (!id || !this.R[id]) return null;
    const T = this.R[id], from = this.game.room?.id;
    const back = T.exits.find((e) => ROOMS[e.to] === from);
    if (!back) return { room: id };
    // step in from the matching doorway, toward the middle of the room
    const dx = T.center.x - back.x, dz = T.center.z - back.z, l = Math.hypot(dx, dz) || 1;
    return { room: id, x: back.x + (dx / l) * 1.7, z: back.z + (dz / l) * 1.7, a: Math.atan2(dx, dz) };
  }
  canExit(room, to) {
    // the door from Sendell's chamber to the core is where The Shell ends (once her words are done)
    if (this.part === 1 && room.id === 'c3sendell' && to === 'c3-core') {
      if (this.f.c3_sendell && !this.game.trans) this.toCore();
      // (DOORS-613 D4: until her words are done the door refused with nothing said; once a refusal: main.js exitRefused)
      else if (DOORS613 && !this.f.c3_sendell && this.game.state === 'play' && !this.sh.busy) this.game.say('', [t('w_door_c3_core')]);
      return false;
    }
    if (room.id === 'c3core' && this.f.c3_fight && !this.f.c3_done) { this.chain([['hero', 'c3_exit_block']]); return false; }
    // CAMPAIGN-9: the heat shutter comes down as he reaches it (her crystal holds it: answer.js); the arch behind him in Sendell's
    // chamber is grown shut until the shield holds
    if (this.part === 1 && room.id === 'c3deep' && to === 'c3-gallery' && this.sh.shell() && this.f.c3_cooled && !this.f.sh_held) { this.sh.holdShutter(); return false; }
    if (room.id === 'c3sendell' && to === 'c3-gallery' && this.sh.sealed()) { if (this.game.state === 'play') this.chain([['hero', 'sh_sealed']]); return false; }
    // (H-1: a hall's far door waits for a relay there that sees both doors; through it, the hall's relay is set)
    if (this.part === 1 && !this.rl.canExit(room, to)) return false;
    return true;
  }
  // chapter 12: its title card, then The Core's first scene (its rooms are built behind the black)
  toCore() {
    const g = this.game;
    g.audio.play('door');
    g.startTransition(() => { this.story.nextChapter(); }, this.story.nextAreas());
  }

  // ---------------------------------------------------------------- interaction
  interactables(consider, dist) {
    const g = this.game, f = this.f, room = g.room?.id, h = g.hero;
    if (!this.on()) return;
    this.sh.interactables(consider, dist);
    this.rl.interactables(consider, dist); this.fd.interactables(consider, dist);
    if (!room) {   // (Citadel, outdoors: the shaft's collar in the station's yard)
      if (this.R.c3shaft) consider(dist(SHAFT_TOP.x, SHAFT_TOP.z), SHAFT_REACH, { kind: 'c3down', label: 'p_down' });
    } else if (room === 'c3deep') {
      const D = this.R.c3deep;
      if (D.diagram) consider(dist(D.diagram.x, D.diagram.z), 1.9, { kind: 'c3diagram', label: 'p_read' });
      if (!f.c3_cooled) for (const v of D.valves || []) {
        if (v.y != null && Math.abs(h.pos.y - v.y) > 1.3) continue; // (valve C: only from the catwalk)
        consider(dist(v.x, v.z), 1.7, { kind: 'c3valve', valve: v, label: 'p_valve' });
      }
    } else if (room === 'c3core') {
      const B = this.R.c3core?.bleed;
      if (B && f.c3_overload && !f.c3_bleed && !f.c3_turned) consider(dist(B.x, B.z), 1.5, { kind: 'c3bleed', label: 'p_valve' });
    }
  }
  interact(it) {
    const g = this.game, f = this.f, h = g.hero;
    if (this.sh.interact(it)) return true;
    if (this.rl.interact(it) || this.fd.interact(it)) return true;
    switch (it.kind) {
      case 'c3down':
        g.startTransition(() => { g.enterRoom('c3shaft', null, true); g.updateObjective(); });
        return true;
      case 'c3diagram': {
        f.c3_diagram = true;
        const lines = [['hero', 'c3_diagram'], ['hero', 'c3_diagram_tw']];
        if (!this.R.c3deep.ladder?.lowered) lines.push(['hero', 'c3_diagram_high']);
        this.chain(lines, () => g.updateObjective());
        return true;
      }
      case 'c3bleed':
        h.act('use', 1.0, () => this.openBleed(), 0.5);
        return true;
      case 'c3valve': {
        const v = it.valve;
        if (CLOSEUP_W2) { this.valvesCloseup(v); return true; }
        h.act('use', 0.8, () => {
          const said = this.turnValve(v);
          g.hud.toast(v.open ? 'c3_toast_valve_open' : 'c3_toast_valve_closed', { v: v.id });
          if (said) { this.chain([['hero', said]]); return; }
          this.checkCooling();
        }, 0.45);
        return true;
      }
    }
    return false;
  }
  // a cooling valve turned (the prompt's and the close-up's): its state; the line it is news for, if any
  turnValve(v) {
    const g = this.game, f = this.f, open = !v.open;
    v.setOpen(open); v.open = open;
    (f.c3_valves ||= {})[v.id] = open;
    g.audio.play(open ? 'chest' : 'select');
    this.turnedAt = g.time;
    // (PUZZLES P-C 2: what the room shows, said once where it is news: the drive starving; the drain taking the feed)
    const c = this.R.c3deep?.coolState?.() || {};
    if (c.starve && !f.c3_starve) { f.c3_starve = true; return 'c3_starve'; }
    if (v.id === 'B' && open && c.feeds) return 'c3_valve_drain';
    return null;
  }
  // CLOSEUP-613 wave 2: the three valves enlarged (closeup613.js), lettered as on the diagram, each with its state. A valve
  // turns only from where its prompt would offer it (C from the catwalk, A and B from the floor: the ladder and the ball
  // still matter); the others say where they are. The circuit right closes the screen and the shutter opens as before
  valvesCloseup(v0) {
    const g = this.game, f = this.f, vs = [...(this.R.c3deep?.valves || [])].sort((a, b) => (a.id < b.id ? -1 : 1));
    const reach = (v) => v.y == null || Math.abs(g.hero.pos.y - v.y) <= 1.3;
    const good = () => Object.entries(CIRCUIT).every(([k, want]) => !!(f.c3_valves || {})[k] === want);
    openCloseup(g, {
      title: 'c3_obj_cool', note: f.c3_diagram ? 'cuw2_c3_note' : 'cuw1_c5_note0', ctrl: CTRL_W1, paint: paintWheel, steps: 2,
      angle: (val) => (val ? Math.PI / 2 : 0),
      parts: () => vs.map((v) => ({ value: v.open ? 1 : 0, num: v.id, label: v.open ? 'c5_open' : 'c5_shut', rim: reach(v) ? '#c8302a' : '#6a6a6a' })),
      turn: (i) => {
        const v = vs[i];
        if (f.c3_cooled) return { close: true };
        if (!reach(v)) return ['hero', v.y ? 'cuw2_c3_up' : 'cuw2_c3_down'];
        const said = this.turnValve(v);
        // (the drive starving is a long spoken warning, said once: the screen closes and he says it in play)
        if (said === 'c3_starve') return { close: true, then: () => this.chain([['hero', said]]) };
        if (said) return ['hero', said];
        if (good()) return { close: true, then: () => this.checkCooling() };
        return [null, v.open ? 'c3_toast_valve_open' : 'c3_toast_valve_closed', { v: v.id }];
      },
    }, Math.max(0, vs.indexOf(v0)));
  }
  checkCooling() {
    const g = this.game, f = this.f, D = this.R.c3deep;
    const st = f.c3_valves || {};
    if (f.c3_cooled || !Object.entries(CIRCUIT).every(([k, want]) => !!st[k] === want)) return;
    f.c3_cooled = true;
    D.coolDoor?.open?.();
    g.audio.play('rumble'); g.camRig.shake(0.25);
    this.chain([['hero', 'c3_cooled']], () => { g.updateObjective(); g.save(false); });
  }

  // ---------------------------------------------------------------- the magic ball
  ballHit(p) {
    const g = this.game, f = this.f, room = g.room?.id;
    if (!this.on() || !g.room) return false;
    for (const tg of g.room.ballTargets || []) {
      if (tg.done) continue;
      if (Math.hypot(p.x - tg.x, p.y - tg.y, p.z - tg.z) > (tg.r || 1) + 0.15) continue;
      if (room === 'c3deep' && tg.ballSwitch) { tg.done = true; this.lowerLadder(); return true; }
      if (room === 'c3shaft' && tg.teach) { tg.done = true; this.sh.teachHit(); return true; }
      if (room === 'c3gallery' && tg.pillar != null) { tg.done = true; this.lightPillar(tg.pillar); return true; }
      if (room === 'c3core' && tg.coil) { this.hitCoil(tg); return true; }
      if (room === 'c3core' && tg.feedWheel) { if (this.fd.wheelHit(tg)) return true; continue; }
      if (room === 'c3core' && tg.pylon != null) {
        if (!f.c3_fight || f.c3_overload) return false;
        // (H-2: the bank shot opens the pylon; it holds once its station's box is fed. One open at a time)
        if (this.fd.pending() != null) return false;
        tg.done = true; this.fd.prime(tg.pylon); return true;
      }
    }
    return false;
  }
  lowerLadder(silent = false) {
    const g = this.game, D = this.R.c3deep;
    this.f.c3_ladder = true;
    D.ballSwitch?.setOn?.(true);
    if (!D.ladder?.lowered) D.ladder?.lower?.();
    if (silent) return;
    g.audio.play('door');
    this.chain([['hero', 'c3_ladder']], () => { g.updateObjective(); g.save(false); });
  }
  lightPillar(i, silent = false) {
    const g = this.game, f = this.f, G = this.R.c3gallery;
    f['c3_pillar' + i] = true;
    G.pillars?.[i]?.setLit?.(true);
    G.stones?.raise?.(i);
    if (silent) return;
    const n = [0, 1, 2].filter((k) => f['c3_pillar' + k]).length;
    g.audio.play('shard');
    const p = G.pillars?.[i];
    if (p) g.particles.burst(p.x, p.y ?? 2, p.z, '#bff4ff', 20, 3);
    g.hud.toast('c3_toast_pillar', { n });
    if (n >= 3) this.chain([['hero', 'c3_stones_all']], () => { g.updateObjective(); g.save(false); });
    else g.save(false);
    this.sh.onPillar(i);
  }

  // ---------------------------------------------------------------- the core
  startFight() {
    const g = this.game, f = this.f;
    f.c3_fight = true;
    this.story.refreshCast({ walk: true });
    const gd = this.guardian;
    if (gd) { gd.state = 'chase'; gd.stateT = 0; gd.coolT = 2.5; gd.setLevel?.(this.pylons()); }
    // (no toast: Baldino's radio said how; a stuck player gets a nudge later, update())
    g.audio.setMood?.('boss');
    g.updateObjective();
    if (this.pylons() >= 3) this.overload(); // (a reload after the third pylon: straight to Vesk's overload)
  }
  convertPylon(i, silent = false) {
    const g = this.game, f = this.f, C = this.R.c3core;
    f['c3_pylon' + i] = true;
    f[FEEDS[i].flag] ||= 'past';   // (H-2: turned without its box — a save from before, or the story's own call)
    if (f.c3_prime === i) delete f.c3_prime;
    C.pylons?.[i]?.setState?.(2);
    const n = this.pylons();
    C.field?.setLevel?.(n / 3 * 0.8);
    if (silent) return;
    g.audio.play('shard'); g.camRig.shake(0.2);
    const p = C.pylons?.[i];
    if (p) g.particles.burst(p.x, p.y ?? 2.5, p.z, '#9fe8ff', 26, 4);
    g.hud.toast('c3_toast_pylon', { n });
    this.guardian?.setLevel?.(n);
    const [who, key] = ALLIES[i];
    this.chain([[who, key]], () => { g.save(false); if (n >= 3) this.overload(); else g.updateObjective(); });
  }
  // ---- the second phase: Vesk overloads the guardian; his coil must be broken (three hits)
  overload() {
    const g = this.game, f = this.f;
    f.c3_overload = true; f.c3_coil = 0;
    // (FINALE-ALLIES: the overload pulls on every station; Ilka and Dallan bleed it off through the desert vent, Pim and Sefa
    //  keep the dome's light on the relay: the two stations not wired to a pylon are heard holding the line)
    // (CHAPTER-BALANCE: the surge needs a way out on his side as well: the bleed valve first, then Vesk's coil. A reload
    //  after the valve was turned comes back to the coil: c3_bleed is kept)
    const bled = !!f.c3_bleed;
    // (VESK: he reads the needles and refuses them; where chapter 10 was played he names the B-7 he hid: th_vesk)
    this.chain([['vesk', 'c3_vesk_over1'], ['hero', 'c3_tw_over'], ['vesk', f.th_vesk ? 'c3_vesk_over_b7' : 'c3_vesk_over_read'], ['vesk', 'c3_vesk_over2'], ['vesk', 'c3_vesk_over3'], ['ilkaradio', 'c3_ilka_hold'], ...(bled ? [] : [['ilkaradio', 'c3_ilka_bleed']]), ['pimradio', 'c3_pim_hold']], () => {
      this.close.close();
      if (bled) this.ensureCoil();
      const gd = this.guardian;
      if (gd) { gd.setLevel?.(4); gd.state = 'chase'; gd.stateT = 0; gd.coolT = 1.5; }
      g.audio.play('rumble'); g.camRig.shake(0.3);
      this.phaseHearts(bled ? 'c12-heart-bleed' : 'c12-heart-over');   // (HEARTS-243: life between the phases)
      g.updateObjective(); g.save(false);   // (the objective names the valve, then the coil; a nudge comes only if he is stuck)
    }, this.close.faces('c3_vesk_over3'));
  }
  // HEARTS-243: the guardian's fight lets out its hearts between two phases, from the bleed valve's spot on the deck
  // ring (where he goes next, or stands), toward him (game.phaseHearts: by the difficulty, none with ?hearts243=old)
  phaseHearts(key) {
    const g = this.game, C = this.R.c3core, at = C?.bleed;
    if (!at || g.room?.id !== 'c3core') return;
    g.phaseHearts?.(key, at.x, (C.floorY ?? 0) + 1.2, at.z);
  }
  // the bleed valve turned: the surge runs out to the vents; Vesk takes what is left into his coil
  openBleed() {
    const g = this.game, f = this.f, C = this.R.c3core;
    if (!f.c3_overload || f.c3_bleed || f.c3_turned) return;
    f.c3_bleed = true; C?.bleed?.setOpen(true);
    g.audio.play('horn'); g.camRig.shake(0.3);
    if (C?.bleed) g.particles.burst(C.bleed.x, (C.floorY ?? 0) + 1.2, C.bleed.z, '#ffd080', 24, 4);
    this.chain([['ilkaradio', 'c3_ilka_bled'], ['vesk', 'c3_vesk_coil']], () => {
      this.ensureCoil();
      this.phaseHearts('c12-heart-bleed');   // (HEARTS-243: life before the coil)
      g.updateObjective(); g.save(false);
    });
  }
  // the coil: a crackling ball of light high over Vesk's console (finale-fx.js draws it, and the burst after it), a ball
  // target while the overload lasts
  get close() { return (this._close ||= new CoreClose(this)); }   // (CORECLOSE-2412)
  get fx() { const C = this.R.c3core; return C ? (C.finaleFx ||= new FinaleFx(this.game, C)) : null; }
  ensureCoil() {
    const C = this.R.c3core, f = this.f;
    if (!C?.console || this.coil || !f.c3_overload || f.c3_turned) return;
    this.fx.spawn(f.c3_coil || 0);
    const tg = { x: C.console.x, y: COIL_Y, z: C.console.z, r: COIL_R, coil: true };
    C.ballTargets.push(tg);
    this.coil = { tg };
  }
  hitCoil(tg) {
    const g = this.game, f = this.f;
    f.c3_coil = (f.c3_coil || 0) + 1;
    g.audio.play('shard'); g.camRig.shake(0.25);
    g.particles.burst(tg.x, tg.y, tg.z, '#d8a0ff', 30, 5);
    if (f.c3_coil < 3) this.fx?.hit(f.c3_coil);
    g.hud.toast('c3_toast_coil_hit', { n: f.c3_coil });
    if (f.c3_coil >= 3) { tg.done = true; this.veskFalls(); return; }
    this.chain([['vesk', f.c3_coil === 1 ? 'c3_vesk_hit1' : 'c3_vesk_hit2']], () => { g.updateObjective(); g.save(false); });
  }
  // the third hit: the coil bursts, the console blows out, Vesk is thrown against the rail (all on screen under the
  // narrator's line, which opens at once as before: finale-fx.js plays it on the room's own clock, dialogue or not)
  veskFalls() {
    const g = this.game, f = this.f, C = this.R.c3core;
    f.c3_turned = true;
    this.coil = null;
    this.guardian?.powerDown?.();
    this.story.refreshCast({ walk: true });
    const vesk = this.npc('vesk'), fx = this.fx;
    g.particles.burst(C.console.x, (C.floorY ?? 0) + 1.6, C.console.z, '#ffd080', 40, 6);
    g.audio.play('break'); g.camRig.shake(0.45);
    const near = this.close; near.open(0.35)?.show(near.platform());   // (CORECLOSE-2412: his platform as it goes)
    if (fx) { fx.burst(); fx.throwVesk(vesk); } else vesk?.rig?.play?.('hurt');
    // (CAMPAIGN-9: after his choice, the last act in four steps: answer.js lastAct; without the thread, the switch as before)
    this.chain([['narrator', 'c3_vesk_fall'], ['vesk', 'c3_vesk_down'], ['hero', 'c3_tw_down']], () => this.veskChoice(() => (near.close(), f.co_v ? this.sh.lastAct() : this.chain([['hero', 'c3_tw_switch']], () => {
      g.hero?.act?.('use', 0.8);
      C.drill?.setMode?.('shield');
      C.field?.setLevel?.(1);
      g.audio.play('horn'); g.camRig.shake(0.3);
      this.chain([['sendell', 'c3_sendell_end'], ['balradio', 'c3_bal_end']], () => this.finish());
    }))), near.faces());
  }
  // VESK-CHOICE (the campaign): the console sparks over Vesk where he fell. Twinsen pulls him clear, or leaves him for the
  // council's guards; Vesk answers as himself (the engineer who would have left him), and the ending remembers it (the end
  // card; Baldino after the ending). E takes the first; the menu can't be closed without a choice. Not saved on its own: a
  // load before the chapter ends replays the fight's end (applyFlags).
  veskChoice(done) {
    const g = this.game, f = this.f;
    const P = CHOICE ? this.close.choiceShots() : null;
    const items = [{ key: 'c3_choice_help', id: 'help', shot: P?.help }, { key: 'c3_choice_leave', id: 'leave', shot: P?.leave }];
    const pick = (it) => {
      g.setState('play');
      f.c3_veskHelped = it.id === 'help';
      const near = this.close, say = () => this.chain(f.c3_veskHelped ? [['narrator', 'c3_help_narr'], ['vesk', 'c3_vesk_helped']] : [['vesk', 'c3_vesk_left']], done, f.c3_veskHelped ? undefined : near.faces());
      if (f.c3_veskHelped) near.beside(say); else say();
    };
    // (PLAYTHROUGH-11.9: the shared menu's Cancel button did nothing here but blink the menu shut and open again: a
    //  choice that must be made shows only its two answers; Esc still reopens it, as before)
    const open = () => { if (CHOICE) { storyChoice(g, { title: 'c3_choice_title', items, onPick: pick, onClose: open, forced: true }); return; } g.setState('shop'); g.hud.openMenu('c3_choice_title', items, pick, open); document.querySelector('#shop .leave')?.remove(); };
    open();
  }
  finish() {
    const g = this.game, f = this.f;
    f.c3_done = true;
    g.save(false);
    g.startTransition(() => {
      if (this.story.chapters.length > 4) this.story.nextChapter();
    }, this.story.nextAreas());
  }

  // ---------------------------------------------------------------- per room
  onEnterRoom(id) {
    const g = this.game, f = this.f;
    if (!this.on()) return;
    // (PUZZLES P-C 2: the crew left the drain open: reaching the hall with no valve turned, B is found running)
    if (id === 'c3deep' && this.part === 1 && !f.c3_cooled && !f.c3_valves) { f.c3_valves = { B: true }; for (const v of this.R.c3deep?.valves || []) { v.setOpen?.(v.id === 'B'); v.open = v.id === 'B'; } }
    if (id === 'c3deep' && !f.c3_deepSeen) { f.c3_deepSeen = true; this.chain([['hero', 'c3_deep_in']], () => g.updateObjective()); }
    if (id === 'c3gallery' && !f.c3_gallerySeen) { f.c3_gallerySeen = true; this.chain([['hero', 'c3_gallery_in'], ['hero', 'c3_gallery_hint']], () => g.updateObjective()); }
    // (CAMPAIGN-9: the arch he came in by grows shut behind him first, shown; Sendell explains it in her words)
    if (id === 'c3sendell' && !f.c3_sendell && !this.sh.sealFirst(() => this.sendellScene())) this.sendellScene();
    if (id === 'c3core' && !f.c3_fight && !this.resumeFight) {
      this.chain([['vesk', 'c3_core_vesk1'], ['hero', 'c3_core_tw1'], ['vesk', 'c3_core_vesk2'], ['vesk', 'c3_core_vesk3']], () => { this.close.close(); this.startFight(); }, this.close.faces('c3_core_vesk3'));
    }
    if (id === 'c3core' && f.c3_fight && !f.c3_turned) g.audio.setMood?.('boss');
  }
  sendellScene() {
    const g = this.game, f = this.f;
    const S = this.R.c3sendell;
    S.presence?.setVisible?.(true); S.presence?.setIntensity?.(1);
    g.audio.cue?.('revelation');   // (UNDER-BAR: her chamber's moment has the revelation's music, as the well's Sendell scene: prologue.js)
    const beat = this.sendellBeat(S);   // (REVEAL-CAMS: the camera closes on Twinsen and her light; null with ?nocine and in the tests)
    this.chain([['sendell', 'c3_sendell_1'], ['hero', 'c3_tw_sendell1'], ['sendell', 'c3_sendell_2'], ['hero', 'c3_tw_sendell2'], ['sendell', 'c3_sendell_3'],
      ['hero', 'c3_tw_sendell3'], ['sendell', 'c3_sendell_4'], ...this.sh.sendellLines(), ...(f.crystalsAll ? [['sendell', 'c3_sendell_crystals']] : []), ...this.rl.sendellLines(), ['balradio', 'c3_bal_radio2'], ['balradio', 'c3_bal_radio3']], () => {
      beat?.release();
      f.c3_sendell = true; S.presence?.setIntensity?.(0.45); g.updateObjective();
      // (CAMPAIGN-9: the checkpoint before the core, at full life, said)
      if (f.sh_v) { g.hero.hp = g.hero.maxHp; g.save(false); g.hud.toast('sh_toast_checkpoint'); } else g.save(false);
    }, (i, id) => { if (id === 'balradio') beat?.release(); });   // (her words done: the view eases back as Baldino's radio comes in)
  }
  // REVEAL-CAMS: Twinsen stands at the pool's rim, a few metres from her light and not across the room at the door, and the
  // camera comes in to a medium two-shot of the two of them; it holds through her words and eases back to the play view
  // as the radio comes in. The position is the same whether the beat plays, is cut short, or is off.
  sendellBeat(S) {
    const g = this.game, h = g.hero, sp = S.sendellSpot, from = S.spawn;
    if (!sp || !from) return null;
    const ux = from.x - sp.x, uz = from.z - sp.z, l = Math.hypot(ux, uz) || 1, r = 3.75;
    const x = sp.x + (ux / l) * r, z = sp.z + (uz / l) * r;
    h.pos.set(x, g.physics.groundAt(x, z), z);
    h.angle = Math.atan2(sp.x - x, sp.z - z);
    g.lastSafe = { x, z };
    const beat = revealBeat(g, { room: 'c3sendell' });
    if (!beat) return null;
    const bounds = { round: { x: sp.x, z: sp.z, r: 6.2 } };    // (the room's inside is 7.4 m; the wall stays well behind the lens)
    const memo = {};
    beat.show(({ t }) => twoShot({ x: h.pos.x, y: h.pos.y + 1.15, z: h.pos.z }, { x: sp.x, y: sp.y, z: sp.z }, { bounds, ok: (x, y, z) => !solidAt(g, x, y, z, 0.45), height: 1.05, drop: 0.7, fov: 44, dist: 5.8, memo, t }));
    return beat;
  }
  plates() {
    const C = this.R.c3core;
    return (C?.pylons || []).map((P, i) => (P.bankFrom ? { i, x: P.bankFrom.x + PLATE[i].dx, z: P.bankFrom.z + PLATE[i].dz, a: PLATE[i].k * Math.PI / 4 } : null)).filter(Boolean);
  }
  // the plates are drawn once, into the core room's group
  ensurePlates() {
    const C = this.R.c3core;
    if (!C || this.plateMeshes) return;
    const brass = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: 0.6, roughness: 0.35, emissive: '#ffb040', emissiveIntensity: 0 });
    const ring = new THREE.RingGeometry(0.34, 0.46, 24).rotateX(-Math.PI / 2);
    const disc = new THREE.CircleGeometry(0.34, 24).rotateX(-Math.PI / 2);
    const arrow = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0.42), new THREE.Vector3(-0.16, 0, 0.1), new THREE.Vector3(0.16, 0, 0.1)]);
    arrow.computeVertexNormals();
    const dark = new THREE.MeshStandardMaterial({ color: '#4a3a24', roughness: 0.6 });
    const y = (C.floorY ?? 0) + 0.02, gp = C.group.position;
    this.plateMeshes = this.plates().map((p) => {
      const k = new THREE.Group(); k.position.set(p.x - gp.x, y, p.z - gp.z); k.rotation.y = p.a;
      k.add(new THREE.Mesh(disc, dark), new THREE.Mesh(ring, brass));
      const ar = new THREE.Mesh(arrow, brass); ar.position.y = 0.005; k.add(ar);
      C.group.add(k);
      return k;
    });
    this.plateMat = brass;
  }
  // (END-RESUME, base.js: the end saved, the next chapter not begun: on to it after a load)
  endSaved() { return this.part === 2 && !!this.f.c3_done; }
  update(dt) {
    const g = this.game, f = this.f;
    if (!this.on()) return;
    this.sh.update(dt); this.rl.update(dt); this.fd.update(dt);
    if (this.resumeFight && g.room?.id === 'c3core' && g.state === 'play' && !g.trans) { this.resumeFight = false; this.startFight(); }
    // during the fight, standing still on a plate lines Twinsen up for the bank shot
    if (g.room?.id === 'c3core') {
      this.ensurePlates();
      if (this.plateMat) this.plateMat.emissiveIntensity = f.c3_fight && !f.c3_turned ? 0.35 + Math.sin(g.time * 3) * 0.2 : 0;
      const h = g.hero;
      if (f.c3_fight && !f.c3_turned && h.onGround && (h.speed ?? 0) < 0.4) {
        for (const p of this.plates()) {
          if (f['c3_pylon' + p.i] || f.c3_prime === p.i) continue;
          const d = Math.hypot(h.pos.x - p.x, h.pos.z - p.z);
          if (d < 0.55) { const k = Math.min(1, (dt || 0.016) * 8); h.pos.x += (p.x - h.pos.x) * k; h.pos.z += (p.z - h.pos.z) * k; h.angle = p.a; }
        }
      }
    }
    if (g.room?.id === 'c3core' && f.c3_overload && f.c3_bleed && !f.c3_turned) {
      this.ensureCoil();   // (it animates itself: finale-fx.js, on the room's updaters)
    }
    // (PUZZLES P-C 2: the drive seen starving, then a while with nothing turned: the drain)
    this.nudge(dt, 'c3drain', g.room?.id === 'c3deep' && !!f.c3_starve && !f.c3_cooled && g.time - (this.turnedAt ?? -1e9) > 20, 35, 'c3_nudge_drain');
    // nudges for a stuck player only (HINTS-LESS): no pylon after 40 s of the fight, no hit on the coil after 25 s
    const core = g.room?.id === 'c3core';
    this.nudge(dt, 'pylons', core && f.c3_fight && !f.c3_overload && this.pylons() === 0 && this.fd.pending() == null, 40, 'c3_toast_fight');
    this.nudge(dt, 'bleed', core && f.c3_overload && !f.c3_bleed && !f.c3_turned && g.state === 'play', 10, 'c3_toast_bleed');   // (P258, the main tester: "is the big drone immortal? how do I open the bleed valve?": 30 s → 10 s)
    this.nudge(dt, 'coil', core && f.c3_overload && !f.c3_turned && !(f.c3_coil > 0) && !!this.coil, 25, 'c3_toast_coil');
    // a defeat during the fight respawns at the core's entrance with the fight still on (pylons kept)
    if (f.c3_fight && !f.c3_turned && g.room?.id === 'c3core') {
      const gd = this.guardian;
      if (gd && !gd.present) this.story.refreshCast({ walk: true });
    }
  }
  applyFlags(past) {
    const f = this.f;
    if (!this.reached()) return;
    if (this.isCur()) this.sh.applyFlags();   // (CAMPAIGN-9: the thread on in a save from before, its steps past counted done)
    this.rl.applyFlags(); this.fd.applyFlags();   // (H-1, H-2: a save from before: the halls and pylons past counted done, before the rooms are dressed)
    // (LAZY-REGIONS: the flags are set now; what they change in an area goes on it when it is built — at once if it
    //  is: regions.whenBuilt. A load builds the save's area and its chapter's first.)
    if (this.part === 1) this.game.regions.whenBuilt('c3deep', () => this.applyRooms());   // (the rooms, for both parts: once)
    if (this.part !== 2) return;
    // a fight interrupted by a reload restarts once play is under way in the core (no intro again: the load enters the
    // room while the title is still up, and a dialogue started then is cut by the switch to play)
    if (f.c3_fight && !f.c3_turned) { f.c3_fight = false; this.resumeFight = true; }
    // (CAMPAIGN-9: a save in the last act — the coil broken, co_go — comes back to the last act, not to the overload)
    if (f.c3_turned && !f.c3_done && !f.co_go) f.c3_turned = false;
    if (f.c3_overload && !f.c3_done && !f.co_go) { f.c3_overload = false; f.c3_coil = 0; }
    void past;
  }
  // the underground's rooms as the flags have them
  applyRooms() {
    const f = this.f, R = this.R;
    const D = R.c3deep, G = R.c3gallery, C = R.c3core;
    if (D) {
      // (PUZZLES P-C 2: the crew left the drain open: a game that reaches the hall with no valve turned finds B running)
      if (this.isCur() && this.part === 1 && !f.c3_cooled && !f.c3_valves) f.c3_valves = { B: true };
      for (const v of D.valves || []) { const o = !!f.c3_valves?.[v.id]; v.setOpen?.(o); v.open = o; }
      if (f.c3_ladder) { for (const tg of D.ballTargets || []) if (tg.ballSwitch) tg.done = true; this.lowerLadder(true); }
      if (f.c3_cooled) D.coolDoor?.open?.();
    }
    if (G) for (const i of [0, 1, 2]) if (f['c3_pillar' + i]) { for (const tg of G.ballTargets || []) if (tg.pillar === i) tg.done = true; this.lightPillar(i, true); }
    if (C) {
      for (const i of [0, 1, 2]) if (f['c3_pylon' + i]) { for (const tg of C.ballTargets || []) if (tg.pylon === i) tg.done = true; this.convertPylon(i, true); }
      if (f.c3_done) { C.drill?.setMode?.('shield'); C.field?.setLevel?.(1); this.fx?.wreckNow(); }
      else if (f.c3_turned && f.co_go) this.fx?.wreckNow();   // (CAMPAIGN-9: a load in the last act: the console is burnt)
      C.bleed?.setOpen(!!(f.c3_bleed || f.c3_done));
    }
    if (f.c3_sendell) { R.c3sendell?.presence?.setVisible?.(true); R.c3sendell?.presence?.setIntensity?.(0.45); }
    this.sh.applyRooms(); this.rl.applyRooms(); this.fd.applyRooms();
  }

  // ---------------------------------------------------------------- the journal's Hint
  // FLOW-1512 (FLOW-613 wave 7; the owner's rule G, PUZZLE-CLARITY.he.md: no room or device where the hint is empty): the
  // deep installation's steps (the diagram, the hoisted stair, the steam over the catwalk, the three valves), the
  // galleries' pillars and the last act's three (answer.js) had the generic hint: the open step and a star, and a
  // solution only while a timed nudge's condition held. Each now has a reason, the place (marked), then the action. The
  // shaft: the way on, not the crew's optional test receiver (rule K). The core's fight keeps its own (P258). ?flow1512=old
  hint() {
    if (!FLOW1512 || !this.isCur()) return null;
    const f = this.f, g = this.game, room = g.room?.id, R = this.R;
    const K = { k: g.hud?.key?.('interact') ?? 'E' }, B = { ball: g.hud?.key?.('ball') ?? 'F' };
    const at = (p) => (p && Number.isFinite(p.x) ? { x: p.x, z: p.z } : null);
    if (this.part === 2) return this.sh.hint1512?.() || null;
    if (!f.c3_started || f.c3_sendell) return null;
    if (room === 'c3shaft' && !f.c3_cooled) return { id: 'c3:shaft', dir: 'f1512_c3_shaft_dir', place: 'f1512_c3_shaft_pl', sol: null, mark: at(R.c3shaft?.exits?.find((e) => e.to === 'c3-deep')) };
    if (room === 'c3deep' && !f.c3_cooled) {
      const D = R.c3deep;
      if (!f.c3_diagram) return { id: 'c3:diagram', dir: 'f1512_c3_diag_dir', place: 'f1512_c3_diag_pl', sol: ['f1512_c3_diag_sol', K], mark: at(D?.diagram) };
      if (!f.c3_ladder) return { id: 'c3:ladder', dir: 'f1512_c3_ladder_dir', place: 'f1512_c3_ladder_pl', sol: ['f1512_c3_ladder_sol', B], mark: at(D?.ballSwitch) };
      const sh = this.sh.hint1512?.(); if (sh) return sh;   // (the steam over the catwalk: her answer, the knocker)
      const st = f.c3_valves || {}, wrong = (D?.valves || []).filter((v) => !!st[v.id] !== CIRCUIT[v.id]).sort((a, b) => (a.id === 'B' ? -1 : b.id === 'B' ? 1 : a.id < b.id ? -1 : 1));
      return { id: 'c3:valves', dir: 'f1512_c3_valves_dir', place: 'f1512_c3_valves_pl', sol: ['f1512_c3_valves_sol', K], mark: at(wrong[0]) };
    }
    if (room === 'c3gallery' && !(f.c3_pillar0 && f.c3_pillar1 && f.c3_pillar2)) {
      const G = R.c3gallery, direct = [0, 1].filter((i) => !f['c3_pillar' + i]);
      if (direct.length) return { id: 'c3:pillars', dir: 'f1512_c3_pillar_dir', place: 'f1512_c3_pillar_pl', sol: ['f1512_c3_pillar_sol', B], mark: at(G?.pillars?.[direct[0]]) };
      return { id: 'c3:mirror', dir: 'f1512_c3_mirror_dir', place: 'f1512_c3_mirror_pl', sol: ['f1512_c3_mirror_sol', B], mark: at(G?.stonePlate) };
    }
    // the hall's relay (relays.js H-1; its far door waits for it): once the hall's own puzzle is done, while no relay
    // there sees both doors. The bracket is named only in the solution (no star: the brackets are the puzzle)
    if ((room === 'c3deep' || room === 'c3gallery') && this.rl.open?.(room) && !this.rl.goodHere?.(room)) {
      const deep = room === 'c3deep';
      return { id: 'c3:relay:' + room, dir: 'f1512_rl_dir', place: deep ? 'f1512_rl_deep_pl' : 'f1512_rl_gal_pl', sol: [deep ? 'f1512_rl_deep_sol' : 'f1512_rl_gal_sol', K], mark: null };
    }
    return null;
  }

  // ---------------------------------------------------------------- HUD
  objective() { const o = this.head613(this.objective0()); return o ? o + this.rl.sub() : o; }
  // OBJ-HEAD-613 O13 (The Shell): a place in each headline, and a star on the way on from the room he is in: the door
  // to the next room; in the deep installation the diagram until it is read, then the jammed shutter. Up on Citadel,
  // the shaft's collar. The Core's fight has none.
  head613(o) {
    if (!this.oh || this.part !== 1 || !o) return o;
    o = this.rehead(o, 'c3_obj_shaft', 'oh_c3_shaft');
    if (this.game.room?.id !== 'c3sendell') o = this.rehead(o, 'c3_obj_deeper', 'oh_c3_deeper');
    o = this.rehead(o, 'c3_obj_gallery', 'oh_c3_gallery');
    return this.rehead(o, 'c3_obj_core', 'oh_c3_core');
  }
  markers() {
    const f = this.f, R = this.R, room = this.game.room?.id;
    if (!this.oh || this.part !== 1 || !this.isCur() || !f.c3_started) return [];
    const door = (id, to) => R[id]?.exits?.find((e) => e.to === to);
    if (!room) return this.stars(SHAFT_TOP);
    if (room === 'c3shaft') return this.stars(door('c3shaft', 'c3-deep'));
    if (room === 'c3deep') return this.stars(f.c3_cooled ? door('c3deep', 'c3-gallery') : f.c3_diagram ? R.c3deep?.coolDoor : R.c3deep?.diagram);
    if (room === 'c3gallery') return this.stars(door('c3gallery', 'c3-sendell'));
    if (room === 'c3sendell') return this.stars(f.c3_sendell && door('c3sendell', 'c3-core'));
    return [];
  }
  objective0() {
    const f = this.f, room = this.game.room?.id;
    { const so = this.sh.objective(); if (so) return so; }
    { const fo = this.fd.objective(); if (fo) return fo; }   // (H-2: a pylon open, its box waiting)
    if (this.part === 2) {
      if (f.c3_overload && !f.c3_turned && !f.c3_bleed) return this.goal('c3_obj_bleed');
      if (f.c3_overload && !f.c3_turned) return this.goal('c3_obj_coil', { n: f.c3_coil || 0 });
      if (f.c3_fight) return this.goal('c3_obj_pylons', { n: this.pylons() });
      return this.goal('c3_obj_core');
    }
    if (!f.c3_started) return '';
    if (f.c3_sendell) return this.goal('c3_obj_core');
    if (f.c3_cooled) return this.goal(room === 'c3gallery' ? 'c3_obj_gallery' : 'c3_obj_deeper');
    if (room === 'c3deep') return this.goal('c3_obj_cool') + this.sub(!!f.c3_diagram, 'c3_sub_diagram') + this.sub(!!f.c3_ladder, 'c3_sub_up') + (FLOW1612 && f.c3_ladder ? this.sub(false, 'f1612_c3_sub_valves') : '');   // (FLOW-1612: the valves, the step the Hint names)
    return this.goal('c3_obj_shaft');
  }
  journal() {
    const f = this.f;
    // (CAMPAIGN-9: the thread's lines where they happened: the answer before the cooling, the held shutter after it, the shut arch
    //  before Sendell's words; the last act's three before the end, which the guard's words close)
    const sh = this.sh.journal(), one = (k) => sh.filter((l) => l.key === k);
    const lines = this.part === 2 ? [
      { key: 'c3_j_core', done: !!f.c3_fight || !!f.c3_overload || !!f.c3_turned },
      { key: 'c3_j_pylons', done: this.pylons() >= 3 },
      // (VESK: the overload and what he did with Vesk, in the order it happened; the choice is saved with the last act)
      { key: 'c3_j_over', done: !!f.co_v && !!f.c3_turned },
      { key: f.c3_veskHelped ? 'c3_j_help' : 'c3_j_left', done: !!f.co_v && !!f.c3_turned && typeof f.c3_veskHelped === 'boolean' },
      ...one('co_j_lane'), ...one('co_j_vesk'), ...one('co_j_vesk_helped'), ...one('co_j_signal'),
      { key: f.co_v ? 'co_j_end' : 'c3_j_vesk', done: !!f.c3_done },
    ] : [
      { key: 'c3_j_shaft', done: !!f.c3_started },
      ...one('sh_j_answer'),
      { key: 'c3_j_cool', done: !!f.c3_cooled },
      ...one('sh_j_held'),
      { key: 'c3_j_gallery', done: !!(f.c3_pillar0 && f.c3_pillar1 && f.c3_pillar2) },
      ...one('sh_j_shut'),
      { key: 'c3_j_sendell', done: !!f.c3_sendell },
    ];
    return lines.filter((l) => l.done);   // (G1-NARR: what has happened, in the past tense; the step ahead is the objective)
  }
}

// chapter 12, "The Core": the second part of the same story (see the top of this file)
export class ChapterCore extends Chapter3 {
  get part() { return 2; }
}
