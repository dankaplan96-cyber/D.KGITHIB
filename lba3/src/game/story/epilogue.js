// Epilogue — "Home".
//
// Four days later, back on Citadel Island: dinner at home with Zoé and Arthur (the prologue's "be back for
// dinner"), the ending film (ending.js, #13), then the end screen, and free roam where everyone in town has something
// new to say.
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
const LIGHTHOUSE_DOOR = { x: -107.5, z: 94.2 };   // (as network.js: the lamp room's door on the headland)
import '../text/ch3.js';
import { PLACES164 } from '../places164.js';   // (PLACES-164 §3: the kitchen tap run clean, Arthur's boat afloat)
import { sleepersScene } from './balances.js';   // (EXP-3: the Cradle Hall before the end card, the expanded campaign)
import { playEnding, endingOn } from './ending.js';   // (#13: the ending film before the end card)
import { Ch17Entry } from './ch17entry.js';   // (CH17-ENTRY: the flicker and the flare after the film, the envoy, the ferry; ?ch1718=old none)
import { c18Verdict } from '../ch1718.js';   // (CH18-TRIAL: the verdict, for the cell's journal line; CH18-FEST: the cell's talk and Baldino's line by it)
import { buildEmbassyView, buildIslandScaffold } from '../embassy17.js';   // (CH17-COUNCIL: and the island's own embassy in scaffolding until the landing)   // (CH17-ENTRY: the embassy in scaffolding, seen from Citadel's harbour, chapter 9 on)
import { CRITIC } from '../critic2412.js';
import { CH1718 } from '../ch1718.js';
const DINNERHANDS = typeof location === 'undefined' || !/[?&]dinnerhands=old\b/.test(location.search);   // (DINNERHANDS-2412: handsEmpty below)

// CH18-FEST: Baldino on Vesk, by the verdict (pulled clear at the core before it: the notes from his cell, as before)
function baldinoKey(f) {
  const v = c18Verdict(f);
  if (v === 'repair') return 'c18_bal_r';
  if (v === 'partial') return f.c3_veskHelped ? 'c18_bal_q' : null;
  return f.c3_veskHelped ? 'ep_baldino_vesk' : null;
}

const LINES = {
  gilbert: 'ep_gilbert', mira: 'ep_mira', doran: 'ep_doran', pippa: 'ep_pippa', tim: 'ep_tim', lulu: 'ep_lulu', xil: 'ep_xil', arthur: 'ep_arthur', zoe: 'ep_zoe_idle',
};

export class Epilogue extends ChapterBase {
  on() { return this.reached(); }
  // CH17-ENTRY (story/ch17entry.js): the way into chapter 17, asked from this chapter's own hooks
  get c17() { return (this._c17 ??= new Ch17Entry(this)); }
  decorate() {
    if (this.once('embassy17')) buildEmbassyView(this.game.world, this.game);
    const P = this.game.regions?.built?.('p68');
    if (P && this.once('embassy17i')) buildIslandScaffold(P, this.game);
  }

  // EPILOGUE-HOME (the campaign): four days on, everyone the later chapters moved is back where they live, and has a
  // word about it (idle_<id>_home, said through baseTalk where the epilogue has no line of its own). Before, the last
  // chapter to place someone kept him there for good: Gilbert at the fortress shelter's door, Tim and Lulu at the depot
  // bunker, the hill families up by the plateau, Mira down in the valve room, Ilka and Dallan at the bore, Oku on his
  // mill, Pim holding the dome's mirror, Yorna's village in the monks' camp; and Doran, Baldino, Nara and Oku were not
  // in the world at all. (Each spot is read from its own area: an area not built yet makes him wait for it, refreshCast.)
  place(id) {
    // (VESK-CELL: the council guard at the holding room's bars is the epilogue's own; nobody before it)
    { const c = this.c17.place(id); if (c !== undefined) return c; }   // (CH17-ENTRY: the envoy; CH17-COUNCIL: the council at its table)
    if (id === 'vc_guard') { if (!this.on()) return null; const s = this.game.rooms.zcell?.npcSpots?.guard; return s ? { ...s } : null; }
    if (!this.on()) return undefined;
    const g = this.game, R = g.rooms, W = g.world;
    const H = R.house?.npcSpots || {};
    const def = () => { const n = this.npc(id); return n ? { x: n.def.x, z: n.def.z, a: n.def.angle ?? 0 } : undefined; };
    switch (id) {
      case 'zoe': return H.zoe || undefined;
      case 'arthur': return H.arthur || undefined;
      // VESK-CELL (P259): Vesk waits in the council house's holding room on Zeelich for the Twin Council's judgement (the
      // end card); before, he was nowhere after the ending. (Read from the room: he waits hidden until it is built.)
      case 'vesk': { const s = R.zcell?.npcSpots?.vesk; return s ? { ...s } : null; }
      case 'guard': case 'worker': return null;
      // Citadel: the well, the water office, the harbour, the street
      case 'gilbert': return { x: W.well.x + 2.2, z: W.well.z + 1.4, a: Math.atan2(-1, 1.4), anim: 'wipe' };
      case 'mira': return R.office?.npcSpots?.mira;
      case 'doran': return { x: W.pierStart.x, z: W.pierStart.z + 2.2, a: Math.PI };
      case 'tim': case 'lulu': case 'xil': case 'farmer1': case 'farmer2': case 'farmer3': return def();
      // Zeelich: Baldino at his bench, Nara and Oku on the street
      case 'baldino': return R.workshop?.npcSpots?.baldino ?? R.zeelich?.npcSpots?.baldinoOut;
      case 'nara': return R.zeelich?.npcSpots?.esmer1;
      case 'oku': return R.zeelich?.npcSpots?.esmer2;
      // Desert Island: Kesh's square (Ilka and Dallan as after the vent, chapter 5)
      case 'ilka': case 'dallan': case 'tarra': case 'hesk': {
        const D = R.desert; if (!D) return undefined;
        const pz = D.plaza, S = D.npcSpots;
        if (id === 'ilka') return { x: pz.x + 2.2, z: pz.z + 1.0, a: -1.2 };
        if (id === 'dallan') return { x: pz.x - 2.4, z: pz.z + 1.6, a: 1.4 };
        return S[id];
      }
      // the Hamalayi: Lhar lived in again (its people were in the monks' camp since chapter 6)
      case 'yorna': case 'pim': case 'lhar1': case 'lhar2': case 'lhar3': {
        const M = R.hamalayi; if (!M) return undefined;
        const S = M.npcSpots;
        return { yorna: S.yorna, pim: S.pim, lhar1: S.v1, lhar2: S.v2, lhar3: S.v3 }[id];
      }
    }
    return undefined;
  }

  begin() {
    const g = this.game, h = g.hero;
    this.story.chapters.find((c) => c.key === 'network')?.showProps?.();   // (Baldino's code box leaves the bore with him)
    h.swapBody?.('twinsen');
    h.hasBall = true; h.noBehaviours = false;
    this.sheathe();   // (at the family table he is unarmed; the weapon he chose is still equipped for free play)
    g.world.bunting?.setVisible(true);
    // (as a load into the epilogue has it, applyFlags: the evacuation's fences round the square and its props are gone
    //  and the heat posts glow again. Played straight through from chapter 12 the fences stood and the posts stayed dark
    //  until the next load)
    this.story.chapters.find((c) => c.key === 'evacuation')?.showProps?.(false);
    g.world.station?.setActive?.(true);
    g.enterRoom('house', null, true);
    g.audio.setMood?.('home');
    this.story.refreshCast({ walk: true });
    this.chain([['narrator', 'ep_narr'], ['zoe', 'ep_zoe_1'], ['hero', 'ep_tw_1'], ['arthur', 'ep_ar_1'], ['hero', 'ep_tw_2'], ['zoe', 'ep_zoe_2'], ['zoe', 'ep_zoe_3']], () => {
      this.f.ep_dinner = true;
      g.save(false);
      // (#13: the ending film after the dinner — and after the Cradle Hall in the expanded campaign —, then the end card)
      // (CH17-ENTRY: after the film, the lights flicker and the flare rises; then the card: ch17entry.js dinner)
      const end = () => this.film(() => this.c17.dinner(() => this.showEnd()));
      if (!sleepersScene(this, end)) end();
    });
  }
  // the ending film (story/ending.js), then `done` (the end card). ?nocine — developers, the tests — goes straight on. Its
  // finish() leaves the same state played or skipped: the family at home, the camera on them; it sets no flag and saves
  // nothing (the save is the dinner's, above: a save from before the film loads into free play as it always did)
  film(done) {
    if (!endingOn() || this.game.cine) { done(); return; }
    this.handsEmpty(true);
    this.ending = playEnding(this, () => { this.ending = null; this.filmed = true; done(); });
    this.ending.start();
  }
  // The sword in his hand is only drawn (Hero.showSword); the equipped weapon is left alone, so free play has it back
  // as the player chose. Hero.update shows it again each play frame, so until the dinner is over it is hidden again
  // after that (update() below).
  // CH19: Arthur's talk waits for chapter 19 while it runs (wave4.js puts him at the pier after the ending otherwise);
  // the Cold Flask's spray on the chapter's hot things (tools.js spray → Story.coldHit)
  pendingTalk(id) { return this.c17.c19.pendingTalk(id); }
  coldHit(o) { return this.on() && this.c17.c19.coldHit(o); }
  // DINNERHANDS-2412: from the ending film to the end card nothing is in his hand, whatever he had chosen: update() above stops
  // with the dinner, and the film showed him at the table with the sword drawn. Keep Exploring gives it back (afterEnding), and so does any play (Hero.sheathed).
  handsEmpty(on) { const h = this.game.hero; h.putAway = on && DINNERHANDS; h.syncSword?.(); this.game.weapons?.updateHeld?.(); }
  sheathe() { const m = this.game.hero.swordMesh; if (m) m.visible = false; }
  update(dt) {
    if (this.on() && !this.f.ep_dinner) this.sheathe(); this.c17.update(dt);
    // (PLACES-164 §3: the tap's run: Arthur's line once the boat floats, the stream off after a while)
    const T = this.tapRun; if (T && (T.t += dt) > 0) {
      const K = this.game.rooms.house?.kitchen;
      if (!T.said && T.t > 3.2 && this.game.state === 'play') { T.said = true; const a = this.npc('arthur'); if (a?.present && this.game.room?.id === 'house') this.chain([['arthur', 'ep_ar_boat']]); K?.toyBoat?.setLevel(true); }
      if (T.t > 4.5 && K) { K.stream.visible = false; K.handle.rotation.y = 0; this.tapRun = null; }
    }
  }
  showEnd() {
    const g = this.game;
    g.setState('ending');
    g.hud.show(false);
    const part = CRITIC && CH1718;   // (CRITIC-2412 A5: more chapters follow)
    document.querySelector('#ending h1').textContent = t(part ? 'ep_part_title' : 'ep_end_title');
    const vesk = t(this.f.c3_veskHelped ? 'ep_vesk_helped' : 'ep_vesk_left');   // (VESK-CHOICE)
    // (CAMPAIGN-CLARITY §7.2: with the Ballastra chapters played — the same test as the Cradle Hall's scene before it,
    //  balances.js sleepersScene — the card names Ballastra too; a base-campaign save keeps the original)
    const bl = this.story.inCampaign('survey') && !!this.f.wk_awake;
    document.querySelector('#ending p').innerHTML = (bl ? t('ep_end_text_bl', { vesk }) : t('ep_end_text', { vesk })).replace(/<br><br>[^<]*$/, (x) => (part ? '<br><br>' + t('ep_part_more') : x))
      + '<br><br><small>' + t('ep_credit_gleb') + '</small>';   // (NPCS-179: the thanks under the card, story/npcs179.js Gleb)
    g.showScreen('ending');
    g.audio.setMood?.('ending');
  }
  afterEnding() {
    this.handsEmpty(false);
    this.f.ep_free = true;
    this.c17.fest.afterCard();   // (CH18-FEST: after the verdict's end card, the island's music again)
    // (after the film the three stood at the table under the card: Zoé and Arthur go back to their places for free play)
    if (this.filmed) { this.filmed = false; this.story.refreshCast(); }
    this.game.updateObjective();
  }

  // ---------------------------------------------------------------- VESK-CELL (status P259)
  // After the ending Vesk can be visited in the council house's holding room on Zeelich (zcell.js; its door is the council
  // house's street door, doors() below). One talk that follows VESK-CHOICE (c3_veskHelped): pulled clear, a grudging
  // thanks, the shield's readings he asked for, a little respect; left for the guards, bitter, and the crack: he writes the
  // crew a note about the second coolant loop (deeplife.js: Tolli has it). Then one short line each time after (ep_vcell,
  // saved). A council guard at the bars has one line. The journal points there after the dinner until the visit.
  npcDefs() {
    const s = this.game.regions?.built?.('zcell')?.npcSpots?.guard;
    // (dress 0: the council guard's own uniform, keeper_b's, set here so nobody else's numbered dress moves: DRESS-1)
    return [...this.c17.npcDefs(), { id: 'vc_guard', name: 'n_vc_guard', char: 'keeper_b', dress: 0, color: '#9098e0', ...(s ? { x: s.x, z: s.z, angle: s.a } : { x: 0, z: 0, angle: 0, pending: true }) }];
  }
  cellProps() { this.game.regions?.built?.('zcell')?.setReadings?.(this.on() && !!this.f.c3_veskHelped); }
  regionBuilt(ids) { if (ids.includes('zcell')) this.cellProps(); if (ids.includes('p68')) this.c17.heat.regionBuilt(); if (ids.some((i) => String(i).startsWith('p68'))) { this.c17.ev.regionBuilt(); this.c17.rs.regionBuilt(); this.c17.c18.regionBuilt(); this.c17.fest.regionBuilt(); } }   // (CH18-FEST: the market, the lanterns, the Library)   // (CH18-TRIAL: the benches)   // (CH17-HEAT: the line's look from the flags; CH17-EVIDENCE: the press, the hook, the file)
  talkFirst(npc) {
    if (this.c17.talk(npc)) return true;
    if (!this.on() || this.game.room?.id !== 'zcell') return false;
    const id = npc.def.id, f = this.f, helped = !!f.c3_veskHelped;
    if (id === 'vc_guard') { this.chain([['vc_guard', 'ep_vc_guard']]); return true; }
    if (id !== 'vesk') return false;
    if (c18Verdict(f) === 'prison') { this.cellVerdict(); return true; }   // (CH18-FEST: sentenced, he talks of the sentence)
    if (f.ep_vcell) { this.chain([['vesk', helped ? 'ep_vc_h_again' : 'ep_vc_l_again']]); return true; }
    const done = () => { f.ep_vcell = true; this.game.save(false); };
    if (helped) this.chain([['vesk', 'ep_vc_h1'], ['hero', 'ep_vc_tw_h'], ['vesk', 'ep_vc_h2'], ['vesk', 'ep_vc_h3'], ['vesk', 'ep_vc_h4']], done);
    else this.chain([['vesk', 'ep_vc_l1'], ['hero', 'ep_vc_tw_l'], ['vesk', 'ep_vc_l2'], ['vesk', 'ep_vc_l3'], ['vesk', 'ep_vc_l4']], done);
    return true;
  }

  // CH18-FEST: the cell after a prison verdict (he is only there then). The first visit after it: what Twinsen asked of
  // the council (accuse: he hid the cost; repair: he never asked after the shield), then the readings he still reads, or,
  // never visited, the note on the second coolant loop (ep_vcell, as before: Tolli has it). Then one line each time.
  cellVerdict() {
    const f = this.f, helped = !!f.c3_veskHelped;
    if (f.c18_vcell) { this.chain([['vesk', helped ? 'c18_vc_h_again' : 'c18_vc_l_again']]); return; }
    const L = f.c18_plea === 'repair' ? [['vesk', 'c18_vc_r1'], ['hero', 'c18_vc_tw_r'], ['vesk', 'c18_vc_r2']] : [['vesk', 'c18_vc_a1'], ['hero', 'c18_vc_tw_a'], ['vesk', 'c18_vc_a2']];
    if (helped) L.push(['vesk', 'c18_vc_h']); else if (!f.ep_vcell) L.push(['vesk', 'ep_vc_l3'], ['vesk', 'ep_vc_l4']);
    this.chain(L, () => { f.c18_vcell = true; f.ep_vcell = true; this.game.save(false); });
  }

  talk(npc) {
    if (!this.on()) return false;
    // (VESK-CHOICE: pulled clear at the core, Vesk sends Baldino corrections from his cell)
    // (CH18-FEST: after the verdict, where Vesk is: at the shield under watch, or on Principal Island on conditions)
    if (npc.def.id === 'baldino') { const k = baldinoKey(this.f); if (k) { this.chain([['baldino', k]]); return true; } }
    const key = LINES[npc.def.id];
    if (!key) return false;
    this.chain([[npc.def.id, key]]);
    return true;
  }
  applyFlags() { this.c17.applyFlags(); this.game.world.bunting?.setVisible(this.on()); if (this.on()) this.game.world.station?.setActive?.(true); this.cellProps(); } // (the bore runs as a shield: the heat posts glow again; VESK-CELL: his readings pinned up)
  // (Citadel's town doors, and the two rooms where someone waits with a word after the ending: Baldino's workshop on
  //  Zeelich and Sefa's dome in the Hamalayi; their doors belonged to their chapters only, so Baldino stood at his bench
  //  behind a door with no prompt. Their exits are the chapters' own: Story.exitTo looks back through them.)
  doors() {
    const out = this.story.townDoors(), RG = this.game.regions, Z = RG.built('zeelich'), M = RG.built('hamalayi');
    if (Z && RG.has('workshop')) out.push({ region: 'zeelich', x: Z.workshopDoor.x, z: Z.workshopDoor.z, r: 0.9, room: 'workshop' });
    if (M?.observatory && RG.has('obsv')) out.push({ region: 'hamalayi', x: M.observatory.door.x, z: M.observatory.door.z, r: 1.0, room: 'obsv' });
    // (LIGHTHOUSE-OPEN: the lamp room, where Zoé broadcast and Arthur read the needle; its way out: exitTo below)
    if (RG.has('lighttop')) out.push({ x: LIGHTHOUSE_DOOR.x, z: LIGHTHOUSE_DOOR.z, r: 1.0, room: 'lighttop' });
    // (VESK-CELL: the council house's street door, in free roam: the holding room where Vesk waits. Chapter 9's cloud
    //  lift behind the same door is that chapter's own, council.js doors)
    if (Z && this.f.ep_dinner && RG.has('zcell')) out.push({ region: 'zeelich', x: Z.councilDoor.x, z: Z.councilDoor.z, r: 1.0, room: 'zcell' });
    return out;
  }
  // the lamp room after the ending: the microphone Zoé warned the island through, Arthur's chalk on the dial
  interactables(consider, dist) {
    if (this.on()) this.c17.c19.interactables(consider, dist);   // (CH19: the flask's water, the square's pipe, the well's winch, the hatch, the ring)
    if (this.on()) { this.c17.heat.interactables(consider, dist); this.c17.rs.interactables(consider, dist); this.c17.ev.interactables(consider, dist); }   // (CH17-RESTORE: the half-built stall)   // (CH17-HEAT: the pipe's three breaks, on the island; CH17-EVIDENCE: the books, the hook, the press)
    // PLACES-164 §3 (the owner's brief): four days on, the same kitchen tap runs clean; Arthur's boat floats in the basin
    if (PLACES164 && this.on() && this.f.ep_dinner && this.game.room?.id === 'house' && !this.tapRun) { const K = this.game.room.kitchen; if (K?.toyBoat) consider(dist(K.spout.x, K.spout.z), 1.25, { kind: 'epTap', label: 'p_tap' }); }
    if (!this.on() || !this.f.ep_dinner || this.game.room?.id !== 'lighttop') return;
    const mic = this.game.room.searches?.find((s) => s.id === 'mic');
    if (mic) consider(dist(mic.x, mic.z), 0.9, { kind: 'epMic', label: 'p_look' });
  }
  // (out of the lamp room onto the headland: chapter 10's exit answers only in chapter 10, and chapter 3's sends Zoé's
  //  broadcast back to the workshop)
  // (VESK-CELL: out of the holding room onto Zeelich's street, before the council house's door facing the street, as
  //  council.js's 'up-down')
  exitTo(to) {
    { const r = this.c17.c19.exitTo(to); if (r) return r; }   // (CH19: up the valve room's ladder into the strongroom)
    if (to === 'zcell-out') {
      const Z = this.game.rooms.zeelich; if (!Z) return null;
      const d = Z.councilDoor, s = Z.street, l = Math.hypot(s.x - d.x, s.z - d.z) || 1;
      return { room: 'zeelich', x: d.x + ((s.x - d.x) / l) * 1.8, z: d.z + ((s.z - d.z) / l) * 1.8, a: Math.atan2(s.x - d.x, s.z - d.z) };
    }
    return to === 'outdoor-lighthouse' ? { x: LIGHTHOUSE_DOOR.x, z: LIGHTHOUSE_DOOR.z + 2.2, a: 0 } : null;
  }
  interact(it) {
    if (this.c17.c19.interact(it) || this.c17.heat.interact(it) || this.c17.rs.interact(it) || this.c17.ev.interact(it)) return true;   // (CH19)   // (CH17-RESTORE)   // (CH17-HEAT; CH17-EVIDENCE)
    if (it.kind === 'epTap') {   // (PLACES-164 §3: clean water; the basin fills and the boat floats, heeled, then levels. Again: it drains)
      const K = this.game.room?.kitchen, B = K?.toyBoat; if (!B) return true;
      if (B.fillTo > 0) { B.setFill(false); B.setLevel(false); this.game.audio.play('select'); return true; }
      K.handle.rotation.y = 1.2; K.stream.visible = true; K.stream.scale.set(1, 1, 1); this.game.audio.play('select');
      B.setFill(true); this.tapRun = { t: 0, said: false };
      return true;
    }
    if (it.kind !== 'epMic') return false;
    this.chain([['hero', 'ep_lighthouse']]);
    return true;
  }
  objective() { return this.c17.head() || this.goal(this.f.ep_dinner ? 'ep_obj_free' : 'ep_obj_home') + this.c17.step(); }   // (CH17-COUNCIL: the council's own, once it has opened)
  c17Section() { return this.c17.section(); }   // (CH17-COUNCIL: the journal's section for chapter 17, Story.journal)
  markers() { return this.c17.markers(); }
  // (CH17-HEAT: FLOW-613's Hint for each break; CH17-EVIDENCE: for each evidence step. Both open: in the Library, the
  //  shop or the guardroom the evidence's; outdoors on the island the one whose marked place is nearer; else the heat's)
  // (CH17-RESTORE: the restore thread is the heat, then the list, then the stall: its Hint is whichever is open; with the
  //  file in hand and the restore not done, the restore's; in the Library while Ondine is to be heard there, hers)
  hint() {
    { const c = this.c17.c19.hint(); if (c && c.id !== 'c19:next') return c; }   // (CH19: chapter 19's step; its last word, Kesh, after everything else)
    { const c = this.c17.c18.hint(); if (c) return c; }   // (CH18-TRIAL: the hearing's Hint outranks chapter 17's coda)
    const a = this.c17.heat.hint() || this.c17.rs.hint(), b = this.c17.ev.hint();
    if (!a || !b) return a || b || this.c17.fest.hint() || this.c17.c19.hint() || this.c17.c18.endHint();   // (CH18-TRIAL: once all is done, where Vesk is now; CH18-FEST: the market first)
    const room = this.game.room?.id;
    if (this.c17.ev.stepOf() === 5) return a;
    if (room === 'p68_library' && a.id === 'c17rs:o') return a;
    if (room === 'p68_library' || room === 'p68_lock' || room === 'p68_hq') return b;
    if (room !== 'p68' || !a.mark || !b.mark) return a;
    const h = this.game.hero.pos, d = (m) => Math.hypot(m.x - h.x, m.z - h.z);
    return d(b.mark) < d(a.mark) ? b : a;
  }
  items() { return [...this.c17.heat.items(), ...this.c17.rs.items(), ...this.c17.ev.items(), ...this.c17.c19.items()]; }   // (CH19: the coupling ring, the shipping ledger)   // (CH17-RESTORE: the testimonies)   // (CH17-HEAT: the copper length in his pocket; CH17-EVIDENCE: the halves, the order, the file)
  journal() {
    const f = this.f, out = [{ key: 'ep_j_home', done: !!f.ep_dinner }];
    // (VESK-CELL: after the dinner, where he is held, until the visit; then what he said)
    // (CH18-TRIAL: with Vesk out of the cell by the verdict, the visit not made is no longer asked for)
    if (f.ep_dinner && (f.ep_vcell || !c18Verdict(f) || c18Verdict(f) === 'prison')) out.push({ key: f.c18_vcell && c18Verdict(f) === 'prison' ? (f.c3_veskHelped ? 'c18_j_vcell_h' : 'c18_j_vcell_l') : f.ep_vcell ? (f.c3_veskHelped ? 'ep_j_vcell_h' : 'ep_j_vcell_l') : c18Verdict(f) === 'prison' ? 'c18_j_vcell' : 'ep_j_vcell', done: !!f.ep_vcell });   // (CH18-FEST: after a prison verdict, the cell as the sentence)
    out.push(...this.c17.journal());
    return out;
  }
}
