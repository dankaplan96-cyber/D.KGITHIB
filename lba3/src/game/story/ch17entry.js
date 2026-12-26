// CH17-ENTRY (CH17-30-PLAN.he.md "the island goes dark", the owner's pick 9.12; docs/lba-maturity/CH17-ENTRY.md): the
// way from the ending into chapter 17. Owned by the epilogue (epilogue.js asks it from its own hooks); `?ch1718=old`:
// none of it (no flag below is read or written).
//
// One state, in the save's flags (new flags only: an old save has none):
//   ep_dinner (the epilogue's)  →  c17_flare  →  c17_morning  →  c17_letter  →  c17_arrived
//   1. THE DINNER (a fresh run): after the ending film, before the end card, a short scene (dinner() below): the house's
//      lights flicker twice, Zoé "Did you see that?", Arthur sends them to the window, and outside (the evening pinned)
//      a red distress flare rises over the sea from Principal Island's side, from the far island embassy17.js draws
//      west-north-west of the harbour. Then the end card as before. c17_flare, saved.
//      AN OLD SAVE past the ending (ep_dinner, no c17_flare) gets the same flare on its next load: the first time he is
//      outdoors on Citadel by the harbour or by his house, a short night scene (night()) — the night pinned for it.
//      Both are skippable films; with ?nocine (developers, the tests) the flare is taken as seen, at once.
//   2. THE MORNING: the next time he walks into the house after the flare (or after a minute of play since it), a knock
//      (a toast, no conversation forced): Envoy Zuri of the embassy stands inside the door (c17_morning, saved).
//   3. THE LETTER (on talk, the player's choice when): the envoy, wet from the ferry; Zoé lets him in; the letter under
//      Citadel's and Zeelich's seals, "The council cannot sit in the cold. They ask for the one who was there."; why the
//      island went dark (the shield draws, the island's pipe was never joined); Zoé: "be back for dinner"; Arthur asks to
//      come (c17_letter, saved). A star on Citadel's ferry. The envoy waits at the harbour.
//   4. THE FERRY: with Principal Island on (the default, principal68.js P68) the ferry runs there from chapter 8 already;
//      landing on it sets c17_arrived and the envoy is on its quay. Chapter 17 itself is not built: nothing more happens
//      there yet. Under ?principal68=old the star leads to the harbour and the envoy says the ferry isn't running yet.
//   5. CH17-COUNCIL (docs/lba-maturity/CH17-COUNCIL.md; CH17-30-PLAN.he.md "chapter 17: the joint council"): on the
//      island the envoy points to the embassy's hall (a step and a star on its door). Walking into the hall (the envoy
//      gone ahead to his chair) plays the chapter's card, "Chapter 17 / The Joint Council", then the council in session:
//      Mira and Mayor Bertol (Citadel), Amaru and Sela (Zeelich), Envoy Zuri and Delegate Vatta (the Esmer crews) argue
//      the shield against the heat; they cannot judge Vesk until both are settled. Twinsen leaves with two threads
//      (c17_council_open, saved; c17_heat = 1 and c17_cat = 1, each thread's step): (A) restore: the heat to the harbour
//      row, the copper pipe's three breaks, the first at the Library's heat column; (B) evidence: Vesk's figures start
//      halfway through, Merrow keeps the Library's catalogue. Both are stubs here (their stars and steps); the pipe's
//      puzzle and the catalogue are the next steps. From the landing on the council sits in the hall (Mira, Amaru and
//      Sela leave their usual places for it); talked to again, one line each. ?principal68=old: none of it.
// The free roam's own objective stays its headline ("See how everyone is doing") until the council opens; then the
// council's headline and its two threads.
import { BIG, bigCard, pageTitle } from '../bigchapters2412.js';
import * as THREE from 'three';
import { t } from '../i18n.js';
import { Cinematic } from '../../engine/cinematic.js';
import { LSKY } from '../../engine/lightsky.js';
import { VOICES } from '../../engine/voice.js';
import { loadPolys } from '../characters.js';
import { P68, P68_PIER } from '../principal68.js';
import { CH1718 } from '../ch1718.js';
import { EMB_FLARE } from '../embassy17.js';
import { endingOn } from './ending.js';
import { POI } from '../world.js';
import { Resident } from '../walkers.js';
import { whereOf } from '../journal613.js';
import { Ch17Heat } from './ch17heat.js';   // (CH17-HEAT: thread A's first task, the heat to the harbour row)
import { Ch17Evidence } from './ch17evidence.js';   // (CH17-EVIDENCE: thread B, the catalogue to the council's end)
import { Ch17Restore } from './ch17restore.js';   // (CH17-RESTORE: thread A's water list and market stall)
import { Ch18Trial } from './ch18trial.js';   // (CH18-TRIAL: chapter 18, the hearing, after c17_done; ?ch18=old none)
import { Ch18Fest } from './ch18fest.js';   // (CH18-FEST: chapter 18's end, the celebration and the verdict's end card; ?ch18=old none)
import { Ch19 } from './ch19.js';   // (CH19: chapter 19, the boat that comes back, after the card; ?ch19=old none)

export { CH1718 };
const ID = 'c17_envoy';
// the envoy's voice: a Mosquibee's, courteous and careful (voice.js; set here, as peoples512.js sets its residents')
VOICES[ID] ??= { race: 'bee', seed: 1701, f0: 330, rate: 1.15, range: 5, sex: 'm' };
// CH17-COUNCIL: the council's two new members (ORDER-125's looks, built for it): Citadel's mayor, a Quetch with the town's
// chain of office; the Esmer crews' delegate. Their voices, as the envoy's, until a cast voice is chosen
const MAYOR = 'c17_mayor', ESMER = 'c17_esmer';
VOICES[MAYOR] ??= { race: 'quetch', seed: 1702, f0: 118, k: 0.95, rate: 0.9, contour: 'fall', range: 4 };
VOICES[ESMER] ??= { race: 'esmer', seed: 1703, f0: 116, k: 0.94, rate: 1.0, contour: 'flat', range: 3 };
// the council's chairs (principal68s2.js embassyRoom: seat0 at the table's west end ... seat5 at its east end, all facing
// the hall): Citadel to the west, the chair and Sela in the middle, the crews and the embassy to the east
const SEATS = { [MAYOR]: 'seat0', mira: 'seat1', chair: 'seat2', councilB: 'seat3', [ESMER]: 'seat4', [ID]: 'seat5' };
const CHAIR = { seatY: 0.54, back: -0.18, front: 0.26 };   // (kit 126's councilChair: its seat's top, its back's face, its front edge)
const HALL = 'p68_embassy';
const HOUSE_AT = { x: 1.55, z: -1.7 };   // (the envoy at home: from the house's spawn, 2.3 m in and to the east)
const COUNCIL_LINES = [[MAYOR, 'c17_cn_1'], ['councilB', 'c17_cn_2'], [ESMER, 'c17_cn_3'], ['chair', 'c17_cn_4'], ['mira', 'c17_cn_5'], [ID, 'c17_cn_6'],
  ['hero', 'c17_cn_7'], ['mira', 'c17_cn_8'], ['councilB', 'c17_cn_9'], ['chair', 'c17_cn_10'], [MAYOR, 'c17_cn_11'], ['chair', 'c17_cn_12']];
const AGAIN = { chair: 'c17_rt_chair', mira: 'c17_rt_mira', councilB: 'c17_rt_sela', [MAYOR]: 'c17_rt_mayor', [ESMER]: 'c17_rt_esmer', [ID]: 'c17_rt_envoy' };
const MORNING_AFTER = 60;   // seconds of play after the flare before the knock comes anyway (no clock otherwise)
const NEAR_HARBOUR = 30, NEAR_HOME = 16;
const C = { zoe: '#ffb0d0', hero: '#8fc2ff', arthur: '#ffe070' };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

let READY = false, READY_P = null;

export class Ch17Entry {
  constructor(epi) { this.epi = epi; this.story = epi.story; this.game = epi.game; this._out = false; this._t = 0; this._loadT = 0; this.scene = null; }
  get f() { return this.game.flags; }
  get heat() { return (this._heat ??= new Ch17Heat(this)); }   // (CH17-HEAT)
  get ev() { return (this._ev ??= new Ch17Evidence(this)); }   // (CH17-EVIDENCE)
  get rs() { return (this._rs ??= new Ch17Restore(this)); }   // (CH17-RESTORE)
  get c18() { return (this._c18 ??= new Ch18Trial(this)); }   // (CH18-TRIAL)
  get fest() { return (this._fest ??= new Ch18Fest(this)); }   // (CH18-FEST)
  get c19() { return (this._c19 ??= new Ch19(this)); }   // (CH19)
  on() { return CH1718 && this.epi.on() && !!this.f.ep_dinner; }

  // ---------------------------------------------------------------- the envoy
  // (ORDER-125's p68Envoy, the embassy's Mosquibee in Zeelich's colours; fetched on demand as p68.js fetches the island's
  //  people; until it has loaded the def is held back, so nobody wears the sculpted stand-in by accident)
  fetch() {
    const g = this.game;
    READY_P ??= loadPolys(P68 ? ['p68Envoy', 'p68Mayor', 'p68Esmer'] : ['p68Envoy']).catch(() => {}).then(() => { READY = true; g.addActors?.(); this.story.refreshCast?.(); });
  }
  npcDefs() {
    if (!CH1718 || !READY) return [];
    const d = (id, char, color) => ({ id, name: 'n_' + id, char, dress: 0, kit: [], color, x: 0, z: 0, angle: 0, pending: true });
    return [d(ID, 'p68Envoy', '#c8b4e4'), ...(P68 ? [d(MAYOR, 'p68Mayor', '#e8b8d0'), d(ESMER, 'p68Esmer', '#f0b878')] : []), ...this.c18.npcDefs()];   // (CH18-TRIAL: the second council guard)
  }
  houseSpot() {
    const R = this.game.rooms.house; if (!R?.spawn) return null;
    const s = R.spawn;   // (the hall, 1.6 m inside the front door, facing in)
    // (CH17-COUNCIL: 0.9 m from the spawn he overlapped Twinsen in the room's camera as he came in: now further into the
    //  hall and to its east side, turned toward the door)
    const x = s.x + HOUSE_AT.x, z = s.z + HOUSE_AT.z;
    return { x, z, a: Math.atan2(s.x - x, s.z + 1.2 - z) };
  }
  harbourSpot() { return { x: -111.6, z: 46.4, a: -2.2 }; }   // (by the ferry's board on the quay, facing the boat: travel.js CIT.ferry)
  // (epilogue.js place asks here first: the envoy, and the council's six from the landing on; undefined: not ours)
  place(id) {
    { const r = this.c19.place(id); if (r !== undefined) return r; }   // (CH19: Zoé, Mira and Arthur through chapter 19; Vesk by the verdict)
    { const r = this.c18.place(id); if (r !== undefined) return r; }   // (CH18-TRIAL: Vesk, his guards and the audience in the hall, first)
    { const r = this.fest.place(id); if (r !== undefined) return r; }   // (CH18-FEST: the market's people, after the verdict)
    { const r = this.rs.place(id); if (r !== undefined) return r; }   // (CH17-RESTORE: Grumm and Jory in the hall, Grumm and Ondine at the stall)
    if (id === ID) return this.envoyPlace();
    if (!(id in SEATS)) return undefined;
    const mine = id === MAYOR || id === ESMER;
    if (!this.councilOn()) return mine ? null : undefined;   // (Mira, Amaru and Sela: where their own chapters put them)
    return this.seat(id);
  }
  councilOn() { return this.on() && P68 && !!this.f.c17_arrived; }
  inHall() { return this.game.room?.id === HALL; }
  envoyPlace() {
    if (!this.on() || !this.f.c17_morning) return null;
    const f = this.f;
    if (!f.c17_letter) return this.houseSpot();
    if (!P68 || !f.c17_arrived) return this.harbourSpot();
    // (CH17-COUNCIL: he goes ahead to his chair: there once the council has opened, or while Twinsen is in the hall)
    if (f.c17_council_open || this.inHall()) return this.seat(ID);
    const R = this.game.rooms.p68; if (!R) return null;   // (read through the area: he waits hidden until it is built)
    const L = P68_PIER.landing;
    return { x: L.x + 1.6, z: L.z - 1.4, a: Math.PI - 0.6 };
  }
  // a council member's place at the table: seated on the chair (the body's own seated shape, as walkers.js seatPose); a
  // robe to the ground cannot sit (walkers.js canSit: Amaru's, the delegate's), so they stand behind their chairs.
  // Read with regions.built: the hall not built yet, he is not anywhere else either (hidden: null)
  seat(id) {
    const E = this.game.regions?.built?.(HALL), s = E?.npcSpots?.[SEATS[id]];
    if (!s) return null;
    const n = this.epi.npc(id), char = n?.def?.char, sx = Math.sin(s.a), sz = Math.cos(s.a);
    if (n?.rig && Resident.prototype.canSit.call({ def: { char } })) {
      const sh = Resident.prototype.sitShape.call({ def: { char }, rig: n.rig, carryMesh: null, foldCoat: Resident.prototype.foldCoat });
      const zl = Math.max(CHAIR.back + 0.07 - sh.back, CHAIR.front + 0.015 - sh.shin);
      return { x: s.x + sx * zl, z: s.z + sz * zl, y: CHAIR.seatY + 0.008 - sh.bottom, a: s.a, anim: 'sit', pin: true, track: null };
    }
    return { x: s.x - sx * 0.62, z: s.z - sz * 0.62, a: s.a, anim: null, pin: true, track: null };
  }

  // ---------------------------------------------------------------- the dinner's scene (fresh run)
  // Called by the epilogue after the ending film (its finish), before the end card: `done` is showEnd.
  dinner(done) {
    if (!CH1718) { done(); return; }
    if (this.f.c17_flare || !endingOn()) { this.f.c17_flare = true; done(); return; }
    // (the film's Cinematic clears game.cine only after its finish() returns — and this is called from that finish — so
    //  the scene starts a moment later; a second Cinematic started inside the first's finish would be dropped)
    setTimeout(() => { if (this.game.cine) { this.f.c17_flare = true; done(); return; } this.play('dinner', done); }, 80);
  }

  // ---------------------------------------------------------------- update (free roam, in play only: Story.update)
  update(dt) {
    if (!this.on()) return;
    const g = this.game, f = this.f;
    if (!READY && !READY_P) this.fetch();
    // (CH17-COUNCIL: into the hall before the council has opened, the envoy is at his chair: the cast is asked again on the
    //  way in and out, under the door's fade; nothing else asks it when a room changes)
    if (P68 && f.c17_arrived && !f.c17_council_open && this.inHall() !== !!this._inHall) { this._inHall = this.inHall(); this._hallT = 0; this.story.refreshCast(); }
    if (g.state !== 'play' || g.trans || g.cine) return;
    this.heat.update();   // (CH17-HEAT: Mira's word at the table once the row is warm)
    this.rs.update(dt);   // (CH17-RESTORE: Mira's word about the book; the council's line when only the file is left)
    this.ev.update(dt);   // (CH17-EVIDENCE: the press's safety; in the hall, the end or the heat first)
    this.c18.update(dt);   // (CH18-TRIAL: the audience with him in and out of the hall; the last word, the verdict after a load)
    this.fest.update(dt);   // (CH18-FEST: the celebration's look; the line out of the hall)
    this.c19.update(dt);   // (CH19: the chapter after the card)
    const twinsen = !g.hero.body || g.hero.body === 'twinsen';
    this._loadT += dt;
    // 1b. an old save past the ending: the flare, the first time he is out by the harbour or by his house
    if (!f.c17_flare) {
      if (g.room || !twinsen || this._loadT < 4) return;
      const h = g.hero.pos, home = g.world.houses?.[0]?.door;
      const near = Math.hypot(h.x - POI.harbour.x, h.z - POI.harbour.z) < NEAR_HARBOUR || (home && Math.hypot(h.x - home.x, h.z - home.z) < NEAR_HOME);
      if (!near) return;
      if (!endingOn()) { f.c17_flare = true; g.updateObjective(); g.save(false); return; }
      this.play('night');
      return;
    }
    // 2. the morning: the next walk into the house, or a minute of play since the flare
    if (!f.c17_morning) {
      const inHouse = g.room?.id === 'house';
      if (!inHouse) this._out = true;
      if (twinsen) this._t += dt;
      if ((inHouse && this._out) || this._t >= MORNING_AFTER) this.morning(inHouse);
      return;
    }
    // 4. the ferry: landed on Principal Island with the letter
    if (f.c17_letter && !f.c17_arrived && P68 && String(g.room?.id || '').startsWith('p68')) {
      f.c17_arrived = true; this.story.refreshCast(); g.updateObjective(); g.save(false);
      return;
    }
    // 5. the council (CH17-COUNCIL): a beat after he is in the hall, once the six are at the table (their looks load on
    //    demand; after 8 s it starts with whoever is there rather than never)
    if (P68 && f.c17_arrived && !f.c17_council_open && this.inHall() && twinsen && !this._busy) {
      this._hallT = (this._hallT || 0) + dt;
      const all = Object.keys(SEATS).every((id) => this.epi.npc(id)?.present);
      if (this._hallT > 0.6 && (all || this._hallT > 8)) this.council();
      return;
    }
    // (?principal68=old: at the ferry's stop, once a visit, the line that it isn't running)
    if (f.c17_letter && !P68 && !g.room) {
      const p = g.travel?.points?.citadel_ferry, h = g.hero.pos;
      const at = p && Math.hypot(h.x - p.x, h.z - p.z) < 5;
      if (at && !this._toldFerry) { this._toldFerry = true; g.hud.toast('c17_toast_noferry'); }
      if (!at && p && Math.hypot(h.x - p.x, h.z - p.z) > 12) this._toldFerry = false;
    }
  }
  morning(inHouse) {
    const g = this.game;
    this.f.c17_morning = true;
    this.story.refreshCast();
    if (inHouse) { g.audio.play('thump'); setTimeout(() => g.audio.play('thump'), 260); g.hud.toast('c17_toast_knock'); }
    g.updateObjective(); g.save(false);
  }
  // after a load: the morning's timer and the "back home" walk start again (nothing of them is saved but the flags)
  applyFlags() { this._out = false; this._t = 0; this._loadT = 0; this._toldFerry = false; this._inHall = undefined; this._hallT = 0; this._busy = false; this.heat.applyFlags(); this.rs.applyFlags(); this.ev.applyFlags(); this.c18.applyFlags(); this.fest.applyFlags(); this.c19.applyFlags(); }

  // ---------------------------------------------------------------- the council in session (CH17-COUNCIL)
  // The chapter's card ("Chapter 17": the number after the campaign's last chapter), Twinsen behind the lectern facing the
  // table, then the twelve turns. The flags are set only when the last line has been read: a scene cut short (the game
  // closed) plays again on the next walk into the hall.
  council() {
    const g = this.game, f = this.f, S = this.story, H = g.hero, sp = g.regions?.built?.(HALL)?.npcSpots?.speaker;
    this._busy = true;
    if (sp) { H.pos.set(sp.x, H.pos.y, sp.z); H.prevPos?.copy?.(H.pos); H.angle = sp.a; H.sync?.(); }
    const n = S.number('core');
    if (BIG) bigCard(g, 'c17'); else g.hud.chapterCard(n ? t('chapter_n', { n: n + 1 }) : '', t('c17_title'));
    // (the first line waits for the card, as a chapter's own does: Story.holdForCard)
    const held = [], own = Object.prototype.hasOwnProperty.call(g, 'say') ? g.say : null;
    g.say = (...a) => { held.push(a); };
    try {
      this.epi.chain(COUNCIL_LINES, () => {
        f.c17_council_open = true; f.c17_heat ??= 1; f.c17_cat ??= 1;
        this._busy = false; S.refreshCast(); g.updateObjective(); g.save(false);
      });
    } finally { if (own) g.say = own; else delete g.say; }
    if (held.length) S.holdForCard(held);
  }

  // ---------------------------------------------------------------- the envoy's talk
  talk(npc) {
    const id = npc.def.id;
    if (this.c19.talk(npc)) return true;   // (CH19: chapter 19's people, first)
    if (this.c18.talk(npc)) return true;   // (CH18-TRIAL: the envoy's rest, then the hearing's people, first)
    if (this.fest.talk(npc)) return true;   // (CH18-FEST: the market's people after the verdict; Zoé and Arthur, then the end card)
    if (this.heat.talk(npc)) return true;   // (CH17-HEAT: the row's two neighbours, once it is warm)
    if (this.rs.talk(npc)) return true;   // (CH17-RESTORE: the witnesses, the two at the stall)
    if (!this.on() || !(id in SEATS)) return false;
    const f = this.f, g = this.game, ep = this.epi;
    // (CH17-COUNCIL: the council at its table; before it has opened, talking to one of them opens it)
    if (this.councilOn() && this.inHall()) {
      if (!f.c17_council_open) { if (!this._busy) this.council(); return true; }
      if (this.rs.talkCouncil(npc) || this.ev.talkCouncil(npc)) return true;   // (CH17-RESTORE: Mira and the book)   // (CH17-EVIDENCE: Amaru's signed order, the heat first, after the end)
      ep.chain([[id, (id === 'mira' && this.heat.miraLine()) || (id === 'chair' && this.heat.chairLine()) || AGAIN[id]]]);   // (CH17-HEAT: Mira's and Amaru's follow the pipe)
      return true;
    }
    if (id !== ID) return false;
    if (!f.c17_letter) {
      const lines = [['c17_envoy', 'c17_env_1'], ['zoe', 'c17_zoe_1'], ['c17_envoy', 'c17_env_2'], ['narrator', 'c17_letter'], ['hero', 'c17_tw_1'], ['c17_envoy', 'c17_env_3'],
        ['zoe', 'c17_zoe_2'], ['arthur', 'c17_ar_1'], ['zoe', 'en_zoe_2'], ['hero', 'en_tw_2'], P68 ? ['c17_envoy', 'c17_env_4'] : ['c17_envoy', 'c17_env_4_off']];
      g.audio.play('paper');
      ep.chain(lines, () => { f.c17_letter = true; this.story.refreshCast({ walk: true }); g.updateObjective(); g.save(false); });
      return true;
    }
    if (P68 && f.c17_arrived && String(g.room?.id || '').startsWith('p68')) { ep.chain([['c17_envoy', f.c17_council_open ? 'c17_rt_envoy' : 'c17_env_island']]); return true; }
    ep.chain([P68 ? ['c17_envoy', 'c17_env_wait'] : ['c17_envoy', 'c17_env_wait_off']]);
    return true;
  }

  // ---------------------------------------------------------------- the objective's step, the star, the journal
  step() {
    if (!this.on() || !this.f.c17_flare) return '';
    const f = this.f, e = this.epi;
    if (!f.c17_morning) return e.sub(false, 'c17_obj_night');
    if (!f.c17_letter) return e.sub(false, 'c17_obj_door');
    if (P68 && f.c17_arrived) return f.c17_council_open ? '' : e.sub(false, 'c17_obj_hall');
    return e.sub(false, P68 ? 'c17_obj_ferry' : 'c17_obj_harbour');
  }
  // CH17-COUNCIL: the council's own objective once it has opened (the free roam's headline gives way to it)
  head() {
    { const h = this.c19.head(); if (h) return h; }   // (CH19: chapter 19's own objective, from the card on)
    if (!this.on() || !P68 || !this.f.c17_council_open) return '';
    const e = this.epi;
    if (this.c18.active()) return this.c18.head(e) + this.fest.sub(e) + (this.f.c18_done && !(this.f.c17_wl_done && this.f.c17_st_done) ? this.rs.sub(e) : '');   // (CH18-FEST: the celebration's step after the verdict)   // (CH18-TRIAL: chapter 18's own, from its morning; after the verdict the list and the stall again, if an old save left them)
    return e.goal(this.f.c17_done ? 'c17_obj_head_done' : 'c17_obj_head') + this.heat.sub(e) + this.rs.sub(e) + this.ev.sub(e) + this.c18.step(e);   // (CH18-TRIAL: the rest's step after the end)   // (CH17-HEAT: the heat's step follows its breaks; CH17-EVIDENCE: the evidence's)
  }
  markers() {
    { const m = this.c19.markers(); if (m) return m; }   // (CH19)
    if (!this.on() || !this.f.c17_flare) return [];
    const f = this.f, g = this.game, door = g.world.houses?.[0]?.door;
    if (!f.c17_letter) {
      if (g.room?.id === 'house') return f.c17_morning ? this.epi.stars(this.epi.starNpc(ID)) : [];
      return door ? this.epi.stars(door) : [];
    }
    if (P68 && f.c17_arrived) {
      // (CH17-COUNCIL: the embassy's door until the council has opened; then the pipe's first break and the Library's door
      //  for the catalogue (Merrow himself inside); nothing inside the hall)
      const R = g.regions?.built?.('p68')?.p68, room = g.room?.id;
      if (!R) return [];
      if (!f.c17_council_open) return room === HALL ? [] : R.embDoor ? this.epi.stars(R.embDoor) : [];
      if (this.c18.open() && !f.c18_done) return this.epi.stars(...this.c18.targets());   // (CH18-TRIAL: the hearing's stars outrank chapter 17's coda)
      if (this.fest.due() && (room === HALL || !room || room === 'p68')) return this.epi.stars(...this.rs.targets(), ...this.fest.targets());   // (CH18-FEST: the market (Zoé), or the hall's way out; with an old save's coda, its stars too)
      // (CH17-EVIDENCE: inside a room only the evidence thread's own stars (the Library, the shop, the guardroom, Amaru for
      //  the order); outdoors both threads': the heat's next break and the evidence's next door or place)
      if (room && room !== 'p68') return this.epi.stars(...this.rs.targets(), ...this.ev.targets());   // (CH17-RESTORE: the witnesses, Mira)
      return this.epi.stars(this.heat.target(), ...this.rs.targets(), ...this.ev.targets());   // (CH17-HEAT: the first break not mended, then the hall)
    }
    const p = g.travel?.points?.citadel_ferry;
    return p ? this.epi.stars({ x: p.x, z: p.z }) : [];
  }
  journal() {
    if (!this.on() || !this.f.c17_flare) return [];
    const f = this.f, out = [{ key: 'c17_j_flare', done: !!f.c17_letter }];
    if (f.c17_letter) out.push({ key: P68 ? 'c17_j_letter' : 'c17_j_letter_off', done: P68 && !!f.c17_arrived });
    return out;
  }
  // CH17-COUNCIL: the journal's own section for chapter 17, from the council's opening (Story.journal asks the epilogue)
  section() {
    const f = this.f;
    if (!this.on() || !P68 || !f.c17_council_open) return this.c19.section();   // (CH19: its own section after chapter 18's)
    const n = this.story.number('core'), lines = [{ key: 'c17_j_hall', done: true }, ...this.heat.journal(), ...this.rs.journal(), ...this.ev.journal()];   // (CH17-HEAT; CH17-EVIDENCE)
    return [{ title: BIG ? pageTitle('c17', this.f) : (n ? n + 1 + '. ' : '') + t('c17_title'), lines, where: whereOf('p68') }, ...this.c18.section(), ...this.c19.section()];   // (CH18-TRIAL: chapter 18's section after it; CH19: then chapter 19's)
  }

  // ---------------------------------------------------------------- the two short films
  // 'dinner': at the table (the film's last frame), the lights twice, Zoé, Arthur at the window; out at the back window,
  //           the evening pinned: the flare; Twinsen, Zoé. Ends at the table again; `done` (the end card).
  // 'night':  wherever he stands by the harbour or his house, the night pinned: the flare; Twinsen twice. Back to play.
  play(mode, done) {
    const g = this.game, f = this.f, H = g.hero, W = g.world, R = g.rooms.house, dinner = mode === 'dinner';
    const zoe = this.epi.npc('zoe'), arthur = this.epi.npc('arthur');
    const ground = (x, z, y) => g.physics.groundAt(x, z, y);
    const keepPin = LSKY.pinned;
    const home = W.houses[0];
    const homeOut = { x: home.door.x + Math.sin(home.ry) * 1.4, z: home.door.z + Math.cos(home.ry) * 1.4, a: home.ry };
    const fl = flare(W.root, ground(EMB_FLARE.x, EMB_FLARE.z, 40));
    const subs = [], caps = [], ev = [], at = (tt, fn) => ev.push({ t: tt, fn });
    const say = (tt, id, key, d) => subs.push({ t: tt, d, who: t('n_' + id), color: C[id] || '#fff', text: t(key), voice: 'n_' + id });
    const P = (pos, lk, fov = 44) => ({ pos, look: lk, fov });
    // the flare's view: from a point, toward the flare's apex, the sky above the horizon in the upper two thirds
    const toward = (from, back, up, side = 0) => {
      const dx = EMB_FLARE.x - from.x, dz = EMB_FLARE.z - from.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
      const gy = ground(from.x, from.z, 20);
      const pos = V(from.x - ux * back - uz * side, gy + up, from.z - uz * back + ux * side);
      const k = 60, rise = (FLARE_TOP - gy) / l;
      return { pos, look: V(from.x + ux * k, gy + up + k * rise * 0.62, from.z + uz * k), ux, uz };
    };
    let shots, length, heroAt = null;
    // (each lamp's own strength, taken once before the scene. The stove's glow is re-set from userData.base every frame by
    //  its own updater (interiors.js), so the base is scaled with it and put back as it was.)
    const lamp0 = new Map((R?.lights || []).map((l) => [l, { i: l.intensity, b: l.userData.base }]));
    const lights = (k) => { for (const [l, s] of lamp0) { l.intensity = s.i * k; if (s.b != null) l.userData.base = s.b * k; } };
    const expo = (k) => { const r = g.renderer?.renderer; if (r) r.toneMappingExposure = k; };
    const fade = (on) => document.querySelector('#fade')?.classList.toggle('on', on);
    if (dinner) {
      length = 13.4;
      const T = R.table, tb = (x, y, z) => V(T.x + x, y, T.z + z);
      const inA = P(tb(-0.1, 2.05, 3.7), tb(-0.7, 1.15, -0.25), 40), inB = P(tb(-0.25, 1.95, 3.3), tb(-0.75, 1.2, -0.35), 38);
      // out at the house's back window (its west side, toward the flare), at a standing eye's height
      const back = { x: home.x - Math.sin(home.ry) * (home.d / 2 + 1.6), z: home.z - Math.cos(home.ry) * (home.d / 2 + 1.6) };
      const o = toward(back, 0.5, 1.75), o2 = toward(back, 0.1, 1.8);
      shots = [{ t0: 0, t1: 4.3, from: inA, to: inB }, { t0: 4.3, t1: length + 0.01, from: P(o.pos, o.look, 46), to: P(o2.pos, o2.look, 44) }];
      at(0.0, () => { zoe && (zoe.rig.lookAt = null); });
      // the lights: twice (the room's lamps nearly out and the picture's exposure down with them), a buzz
      at(0.55, () => { lights(0.05); expo(0.32); g.audio.play('buzz'); });
      at(0.68, () => { lights(1); expo(1); });
      at(0.95, () => { lights(0.05); expo(0.3); });
      at(1.22, () => { lights(1); expo(1); });
      say(1.7, 'zoe', 'c17_zoe_see', 1.4);
      at(1.7, () => { zoe?.rig.setFace?.('concerned', 0.8, 2.5); arthur?.rig.setFace?.('surprised', 0.9, 2); });
      say(3.1, 'arthur', 'c17_ar_look', 1.3);
      at(4.3, (c) => { heroAt = { x: H.pos.x, z: H.pos.z, a: H.angle }; g.exitRoom(homeOut, true, true); H.rig.root.visible = false; if (H.shadow) H.shadow.visible = false; LSKY.pin('dusk'); c.focus = o.pos.clone(); });
      at(4.6, () => fl.launch(0));
      say(6.3, 'hero', 'c17_tw_flare', 2.8);
      say(9.4, 'zoe', 'c17_zoe_morning', 3.2);
      at(length - 0.75, () => fade(true));
    } else {
      length = 10.2;
      // he turns toward the sea; the camera behind his shoulder
      const h0 = { x: H.pos.x, z: H.pos.z };
      const o = toward(h0, 4.4, 2.3, 1.3), o2 = toward(h0, 3.6, 2.1, 1.1);
      shots = [{ t0: 0, t1: length + 0.01, from: P(o.pos, o.look, 48), to: P(o2.pos, o2.look, 46) }];
      at(0.0, () => { LSKY.pin('night'); H.angle = Math.atan2(o.ux, o.uz); H.rig.play('idle'); H.sync?.(); });
      caps.push({ t: 0.3, d: 3.2, text: t('c17_cap_later'), sub: t('c17_cap_later_sub') });
      at(0.9, () => fl.launch(0));
      say(3.9, 'hero', 'c17_tw_flare', 2.8);
      say(7.0, 'hero', 'c17_tw_morning', 2.6);
      at(length - 0.7, () => fade(true));
    }
    const tracks = [{ t0: 0, t1: length, fn: (k, n, dt) => { fl.update(dt); if (!dinner || n < 4.3) { if (dt > 0) H.rig.update(dt, 0); H.sync?.(); } } }];
    const cine = new Cinematic(g, {
      length, events: ev, tracks, shots, subs, caps,
      async prepare(c) {
        if (dinner) {
          for (const a of [zoe, arthur]) if (a) { a.controlled = true; a.setPresent(true); }
          if (g.room !== R) g.enterRoom('house', null, true, true);
        } else c.focus = null;
      },
      finish: (skipped) => {
        LSKY.pin(keepPin);
        lights(1); expo(1);
        fl.dispose();
        f.c17_flare = true;
        if (dinner) {
          if (g.room !== R) g.enterRoom('house', heroAt || null, true, true);
          H.rig.root.visible = true; if (H.shadow) H.shadow.visible = true;
          for (const a of [zoe, arthur]) if (a) a.controlled = false;
          const cam = g.camera, E = shots[0].to;
          cam.position.copy(E.pos); cam.up.set(0, 1, 0); cam.lookAt(E.look); cam.fov = E.fov; cam.updateProjectionMatrix(); g.camRig.look.copy(E.look);
        }
        // (played out, the last frame is black: lifted once the world is back as it was)
        setTimeout(() => fade(false), 60);
        this.scene = null;
        g.save(false);
        if (dinner) { done?.(skipped); return; }
        // (back to play where he stood, as the opening hands back: prologue.js afterOpening)
        g.hud.show(true);
        document.querySelector('#touch')?.classList.toggle('hidden', !g.touch);
        g.camRig.override = null;
        g.setState('play');
        g.updateObjective();
      },
    });
    cine.c17 = { mode, flare: fl };   // (for the probe)
    this.scene = cine;
    cine.start();
    return cine;
  }
}

// ---------------------------------------------------------------- the flare
// A red star on a smoke trail, rising from the far island to ~75 m and drifting down: one core, one additive glow sprite,
// one instanced trail of puffs; no light of its own, unfogged (it is a light in the sky, seen past the fog's end). Built
// for its scene and disposed with it.
const FLARE_TOP = 78;
let GLOW = null;
function glowTex() {
  if (GLOW) return GLOW;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,200,180,0.9)'); gr.addColorStop(0.5, 'rgba(255,80,50,0.35)'); gr.addColorStop(1, 'rgba(255,40,20,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  GLOW = new THREE.CanvasTexture(c); GLOW.colorSpace = THREE.SRGBColorSpace;
  return GLOW;
}
function flare(root, gy) {
  const g = new THREE.Group(); g.name = 'c17flare'; g.visible = false; root.add(g);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd0c0', fog: false }));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#ff4a30', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  const N = 28, puffs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshBasicMaterial({ color: '#e8c8c0', transparent: true, opacity: 0.32, depthWrite: false, fog: false }), N);
  puffs.count = 0; puffs.frustumCulled = false;
  g.add(core, glow, puffs);
  const y0 = Math.max(gy, 0) + EMB_FLARE.y, pts = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let age = -1, drop = 0;
  const pos = (a) => {
    const up = a < 2.6 ? (1 - (1 - a / 2.6) ** 2.2) : 1;
    drop = a > 2.6 ? (a - 2.6) * 1.3 : 0;
    return [EMB_FLARE.x + a * 1.1, y0 + (FLARE_TOP - y0) * up - drop, EMB_FLARE.z - a * 0.5];
  };
  return {
    launch() { age = 0; g.visible = true; pts.length = 0; },
    update(dt) {
      if (age < 0) return;
      age += dt;
      const [x, y, z] = pos(age);
      core.position.set(x, y, z); glow.position.set(x, y, z);
      const fl = 1 + 0.18 * Math.sin(age * 31) + 0.1 * Math.sin(age * 17.3);
      const k = Math.min(1, age / 0.25);
      glow.scale.setScalar((age < 2.6 ? 9 : 15) * fl * k); core.scale.setScalar(k);
      if (age < 3.4 && (!pts.length || age - pts[pts.length - 1][3] > 0.11) && pts.length < N) pts.push([x, y, z, age]);
      for (let i = 0; i < pts.length; i++) {
        const [px, py, pz, t0] = pts[i], a = age - t0;
        s.setScalar(0.6 + a * 0.55); p.set(px + a * 0.35, py + a * 0.15, pz);
        m.compose(p, q, s); puffs.setMatrixAt(i, m);
      }
      puffs.count = pts.length; puffs.instanceMatrix.needsUpdate = true;
      puffs.material.opacity = 0.32 * Math.max(0, 1 - Math.max(0, age - 5) / 6);
    },
    get y() { return core.position.y; },
    get on() { return age >= 0; },
    obj: g,
    dispose() { g.parent?.remove(g); core.geometry.dispose(); core.material.dispose(); glow.material.dispose(); puffs.geometry.dispose(); puffs.material.dispose(); },
  };
}
