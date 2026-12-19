// NPCS-179 (docs/lba-maturity/NPCS-179.md; LBA2-NPCS.md §8, the user's picks 28.11): LBA2's people twelve years on, the
// first wave, and Gleb the Chronicler (the pilot tester's thank-you). Not a chapter: the director (index.js) asks it beside
// the chapter in progress, as it asks wave4.js. Names and characters are a fan tribute; every model, prop and line is ours.
//
// Who is where (the residents on rounds are walkrounds.js's, roomlife.js's, storylife.js's and islandlife.js's; the ones
// who stay at one place are placed here):
//   Citadel    Zed and Felix walk (walkrounds.js); Amos sits on his stone under the plateau's tree (here); Miss Bloop in
//              Mr Bazoo's shop and Old Tim at Chez Luc (roomlife.js); Ferdi and two Zeelichians in the spaceport's
//              terminal, a Zeelichian loader on its apron (roomlife.js); Gleb by the square's notice board, chapters 1–3
//              and the epilogue (here)
//   the School Leone beside Ker'aooc in the hall (here), Tabata in the classroom (storylife.js SCHOOL_ROOM), chapter 4 on
//   Kesh       Anatole and Carlo at their bowls by the yacht stop, chapter 4 on (here; Port-Ludo is #73's, later); Gleb by
//              the ferry board in chapters 4–5
//   Zeelich    Gleb on the street, chapter 6 on; Johnny Rocket on his deck chair by the Imperial's pool, chapter 4 on
//              (here); Queen Astrid at the great hive (islandlife.js)
//   Hamalayi   Colonel Kroptman in Lhar until the second trip, then at the monastery's camp (here)
// Three states everywhere: the everyday, the crisis (Citadel's evacuation, chapter 8; the council, chapter 9), the
// aftermath (chapter 10 on, the epilogue). Lines are text/npcs179.js.
//
// Two small side stories (LBA2-NPCS.md §7.1, §7.3), no main-path flag touched:
//   The Project Years (from the water's return): Miss Bloop wants one real thing for her new case; Tibbo kept the first
//     heat-post bulb to burn out; she labels it, 15 kashes, and the bulb stands in her case from then on.
//   The note under the tree (once Raph has his guitar, wave4.js w4r_found): Amos's note to the pharmacist; Raph, her
//     brother, says she always knew; she reads it; Amos after, and the two of them in the epilogue.
// State (new flags only; an old save has none and every story is there as for a new player): n179_bloopAsk, n179_bulb,
//   n179_bloopDone; n179_amosNote, n179_raphKnew, n179_amosRead, n179_amosDone; n179_oldTim, n179_timName; n179_gleb.
import { t } from '../i18n.js';
import { whereOf } from '../journal613.js';   // (JOURNAL-613: where each section takes place)
import { ChapterBase } from './base.js';
import { LAST } from '../storylife.js';
import { islePhase } from '../islandlife.js';
import { OTRHOTEL_AT, HOTEL } from '../otrhotel.js';
import { buildCitadelBits, buildBazooBits, buildKeshBits, AMOS_ROCK, PITCH, BLOOP, GLEB_SPOTS, LEONE_AT, KROPT } from '../npcs179world.js';
import '../text/npcs179.js';
import { STR } from '../i18n.js';
import { dubLead } from '../../engine/voice.js';
import { GLEB613, glebObj } from './gleb613.js';
// (GLEB-299: the nudge plays its fixed words' file; GLEB-613: an objective recorded whole plays its own file first)
dubLead(/^my notes say you're after this: /i, STR.en.gl_nudge_lead, { first: !GLEB613 });
import { D73 } from '../desert73.js';   // (DESERT-73, ?desert73=new: the old wise man on the Hacienda's roof)
import { HP1, HP1_KROPT_CAMP } from '../hamapolish1.js';   // (HAMA-POLISH-1: Kroptman's place at the camp, out of its walking)

export const BLOOP_PAY = 15;
const PI = Math.PI;
const COLORS = { amos: '#c8a070', leone: '#d8b0c0', anatole: '#a8d0a0', carlo: '#d0c0a0', johnny: '#f0f0f0', kroptman: '#b8b890', gleb: '#a8c8f0', wiseman: '#e8d8a8' };
// each one's body, clothes (characters.js DRESS_ROLES) and the small pieces that tell them apart (npckit179.js)
const CAST = [
  { id: 'amos', char: 'lharMan', colors: { tunic: '#7a5a3a', tunicTrim: '#5a3e26', pants: '#4a4a5a', belt: '#3a2a1a' }, kit: ['drops'] },
  { id: 'leone', char: 'sphero2', colors: { tunic: '#b87a9a', tunicTrim: '#f2e8d8' }, kit: ['umbrella'] },
  { id: 'anatole', char: 'sphero1', colors: { tunic: '#e8e0c8', tunicTrim: '#c8b890' }, kit: ['sailorCap'] },
  { id: 'carlo', char: 'lharMan_b', colors: { tunic: '#f2ead8', tunicTrim: '#6a4a2a', pants: '#5a4a3a', belt: '#2a2a2a' }, kit: ['flatCap'] },
  { id: 'johnny', char: 'ztri1', colors: { tunic: '#f4f2ea', pants: '#f4f2ea', shoes: '#c8a050', hair: '#f2d890', tie: '#d8b04a' }, kit: ['shades', 'scarf'] },
  { id: 'kroptman', char: 'sphero1', colors: { tunic: '#6a7048', tunicTrim: '#4a5032', shoes: '#2a2a20' }, kit: ['beret', 'medals', 'stick'] },
  { id: 'gleb', char: 'sphero2', colors: { tunic: '#4a6a8a', tunicTrim: '#c8a868', shoes: '#3a2a1a' }, kit: ['roundSpecs', 'notebook', 'satchel'] },
  // DESERT-73 (?desert73=new): LBA2's old wise man of Desert Island, on the Hacienda's roof again, as in LBA2 (LBA2-NPCS.md);
  // no snake, no flute. Only with the switch (an old save never lists him: no flag is his)
  ...(D73 ? [{ id: 'wiseman', char: 'lharElder', colors: { tunic: '#e2d4b4', tunicTrim: '#a8763a', belt: '#7a4a2a', pants: '#8a7a5a' }, kit: ['stick'] }] : []),
];
export const N179_IDS = CAST.map((c) => c.id);

export class Npcs179 extends ChapterBase {
  constructor(story) { super(story); this.pose = {}; }
  get ck() { return this.story.cur?.key; }
  ix(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  at(key) { const i = this.ix(key); return i >= 0 && this.story.index >= i; }
  able() { const b = this.game.hero.body; return !b || b === 'twinsen'; }
  built(id) { return this.game.regions?.built?.(id); }
  pending(id) { return !!this.story.cur?.pendingTalk?.(id); }
  here() { return this.game.room?.id || 'citadel'; }
  // the three states: 'ord', 'crisis' (the evacuation, the council), 'after' (chapter 10 on, the epilogue)
  state() { const k = this.ck; return k === 'evacuation' || k === 'council' ? 'crisis' : (this.at('network') || k === 'home') ? 'after' : 'ord'; }

  // ================================================================ the cast
  npcDefs() { return CAST.map((c, i) => ({ id: c.id, name: 'n_' + c.id, char: c.char, colors: c.colors, dress: 0, kit: c.kit, color: COLORS[c.id], x: 0, z: -60 - i * 2, angle: 0 })); }
  place(id) {
    if (!N179_IDS.includes(id)) return undefined;
    const P = this.game.physics;
    switch (id) {
      case 'amos': {
        const W = this.game.world; if (!W?.root) return null;
        buildCitadelBits(this.game);
        const { x, z, a } = AMOS_ROCK, fx = Math.sin(a), fz = Math.cos(a);
        return { x: x - fx * 0.02, y: P.groundAt(x, z, 40), z: z - fz * 0.02, a, anim: 'sit', pin: true, track: null };
      }
      case 'gleb': {
        const s = this.gleb(); if (!s) return null;
        return { x: s.x, z: s.z, a: s.a, anim: null, track: null };
      }
      case 'leone': {
        if (!this.at('dig')) return null;
        const R = this.built('school'); const s = R?.npcSpots?.keraooc; if (!s) return null;
        return { x: s.x + LEONE_AT.dx, z: s.z + LEONE_AT.dz, a: s.a + LEONE_AT.da, anim: null, track: null };
      }
      case 'anatole': case 'carlo': {
        if (!this.at('dig')) return null;
        const R = this.built('desert'); if (!R) return null;
        buildKeshBits(this.game);
        const o = R.group.position, p = PITCH.people[id], kneel = this.pose.pitch === id;
        return { x: o.x + p.x, z: o.z + p.z, a: p.a, anim: kneel ? 'kneelWork' : null, track: null };
      }
      case 'wiseman': {   // (DESERT-73: on the Hacienda's bar roof, by its east parapet: talked to from the path below)
        if (!this.at('dig')) return null;
        const H = this.built('desert')?.hacienda; if (!H?.sage) return null;
        return { x: H.sage.x, y: H.roofY, z: H.sage.z, a: Math.PI / 2, anim: null, pin: true, track: null };
      }
      case 'johnny': {
        if (islePhase(this.story) == null) return null;
        if (!this.built('otrhotel')) return null;
        // (the far deck chair by the pool: otrhotel.js puts them at (−1.2, 4.4) and (−1.2, 6.2) of its frame, turned a
        //  quarter: its back to the west, its foot toward the pool)
        const c = this.hotelChair(); if (!c) return null;
        return { x: c.x, y: c.y, z: c.z, a: c.a, anim: 'sit', pin: true, track: null };
      }
      case 'kroptman': {
        if (!this.at('pass')) return null;
        const R = this.built('hamalayi'); if (!R) return null;
        const o = R.group.position, s = this.kroptPhase() === 'lhar' ? KROPT.lhar : HP1 ? HP1_KROPT_CAMP : KROPT.camp;
        return { x: o.x + s.x, z: o.z + s.z, a: s.a, anim: null, track: null };
      }
    }
    return null;
  }
  kroptPhase() { const k = this.ck; if (k === 'home') return 'lhar'; if (k === 'pass') return LAST(this.f) ? 'camp' : 'lhar'; return 'camp'; }
  // Gleb's place for the chapter: Citadel's square (chapters 1–3, the epilogue), Kesh (4–5), Zeelich's street (6 on)
  gleb() {
    const k = this.ck, o = (id) => this.built(id)?.group?.position;
    if (k === 'home' || !this.at('dig')) { if (!this.game.world?.root) return null; return GLEB_SPOTS.citadel; }
    if (!this.at('pass')) { const p = o('desert'); if (!p) return null; const s = GLEB_SPOTS.kesh; return { x: p.x + s.x, z: p.z + s.z, a: s.a }; }
    const p = o('zeelich'); if (!p) return null; const s = GLEB_SPOTS.zeelich; return { x: p.x + s.x, z: s.z, a: s.a };
  }
  hotelChair() {
    const { x, z } = HOTEL.deckChair || { x: OTRHOTEL_AT.x - 1.2, z: OTRHOTEL_AT.z + 6.2 };   // (ROOMS-161i: the lobby's own)
    return { x: x + 0.05, z, y: this.game.physics.groundAt(x - 0.9, z, 3), a: PI / 2 };
  }

  // ================================================================ the world
  decorate() { this.ensure(); }
  regionBuilt() { this.ensure(); }
  ensure() {
    const g = this.game;
    if (g.world?.root) buildCitadelBits(g);
    if (this.built('bazoo')) { buildBazooBits(g); BLOOP.setBulb?.(!!this.f.n179_bloopDone); }
    if (this.built('desert')) buildKeshBits(g);
  }
  applyFlags() { BLOOP.setBulb?.(!!this.f.n179_bloopDone); }
  // the bowls: every so often the other one kneels to measure who is nearer the jack (only while nobody talks to them)
  update(dt) {
    if (!this.at('dig') || this.here() !== 'desert') return;
    this._t = (this._t || 0) + dt; if (this._t < 11) return; this._t = 0;
    const a = this.npc('anatole'), c = this.npc('carlo');
    if (!a?.present || !c?.present || a.talking || c.talking || a.engaged || c.engaged || this.game.state !== 'play') return;
    this.pose.pitch = this.pose.pitch === 'carlo' ? 'anatole' : this.pose.pitch === 'anatole' ? null : 'carlo';
    for (const n of [a, c]) { const k = this.pose.pitch === n.def.id; n.forceAnim = k ? 'kneelWork' : null; }
  }

  // ================================================================ the people (asked before the chapters' own talk)
  talkFirst(npc) {
    const id = npc?.def?.id, g = this.game, f = this.f;
    if (!id || !this.able()) return false;
    const c = (lines, done) => { npc.engage?.(); this.chain(lines.map((l) => (Array.isArray(l) ? l : [id, l])), () => { npc.release?.(); done?.(); }); return true; };
    const cyc = (key, list) => { const n = (this.pose[key] = ((this.pose[key] ?? -1) + 1)); return list[n % list.length]; };
    const st = this.state();
    switch (id) {
      // ---- the Project Years
      case 'missbloop': {
        if (f.n179_bloopDone) { if (f.n179_bloopSaid) return false; return c(['mb179_after'], () => { f.n179_bloopSaid = true; }); }
        if (f.n179_bulb) return c(['mb179_give1', 'mb179_give2'], () => {
          f.n179_bloopDone = true; delete f.n179_bulb;
          const h = g.hero; h.coins += BLOOP_PAY; g.audio.play('coin'); g.hud.toast('mb179_toast', { n: BLOOP_PAY }); g.hud.stats?.(h);
          BLOOP.setBulb?.(true); g.save(false);
        });
        if (!this.heatLit()) return false;
        if (!f.n179_bloopAsk) return c(['mb179_ask1', 'mb179_ask2'], () => { f.n179_bloopAsk = true; g.save(false); });
        if (this.pose.bloopWait) { this.pose.bloopWait = false; return false; }   // (every other time her own lines)
        this.pose.bloopWait = true;
        return c(['mb179_wait', 'mb179_hint']);
      }
      case 'tibbo': {
        if (!f.n179_bloopAsk || f.n179_bulb || f.n179_bloopDone || this.pending('tibbo')) return false;
        return c(['tb179_bulb1', 'tb179_bulb2'], () => { f.n179_bulb = true; g.audio.play('pickup'); g.save(false); });
      }
      // ---- the note under the tree
      case 'amos': {
        if (f.n179_amosRead && !f.n179_amosDone) return c(['am_after'], () => { f.n179_amosDone = true; g.save(false); });
        if (this.ck === 'evacuation') return c(['am_evac']);
        if (this.ck === 'home') return c([f.n179_amosDone ? 'am_home_done' : 'am_home']);
        if (f.n179_amosNote) return c(['am_wait']);
        if (f.w4r_found && !f.n179_amosDone) return c(['am_2', 'am_ask1', 'am_ask2'], () => { f.n179_amosNote = true; g.audio.play('pickup'); g.save(false); });
        if (f.n179_amosDone) return c(['am_after']);
        return c([cyc('amos', ['am_0', 'am_1'])]);
      }
      case 'pharmacist': {
        if (!f.n179_amosNote || f.n179_amosRead) return false;
        return c([['hero', 'am_tw_give'], 'ph_note1', 'ph_note2'], () => { f.n179_amosRead = true; delete f.n179_amosNote; g.save(false); });
      }
      case 'w4_raph': {
        if (!f.n179_amosNote || f.n179_raphKnew) return false;
        return c(['w179_raph_note'], () => { f.n179_raphKnew = true; });
      }
      // ---- the two Tims
      case 'oldtim': f.n179_oldTim = true; return false;   // (his own lines: story/citizens.js)
      case 'tim': {
        if (!f.n179_oldTim || f.n179_timName || this.pending('tim') || this.here() !== 'citadel') return false;
        return c(['tim179_name'], () => { f.n179_timName = true; });
      }
      // ---- the ones who stay at one place
      case 'leone': return c([st === 'crisis' ? 'le_crisis' : st === 'after' ? 'le_after' : cyc('leone', ['le_0', 'le_1', 'le_2'])]);
      case 'anatole': case 'carlo': {
        const a = id === 'anatole' ? 'an' : 'ca', kp = this.kesh();
        const line = kp ? `${a}_${kp}` : cyc(id, [`${a}_0`, `${a}_1`]);
        // (a word from the other one after, now and then: they never agree)
        const other = id === 'anatole' ? 'carlo' : 'anatole', o = this.npc(other);
        return c(!kp && o?.present && (this.pose[id] % 2) === 1 ? [line, [other, `${other === 'anatole' ? 'an' : 'ca'}_${this.pose[id] % 4 === 1 ? 1 : 0}`]] : [line]);
      }
      case 'johnny': { const ph = islePhase(this.story); return c([ph === 'crisis' ? 'jr_crisis' : ph === 'after' ? 'jr_after' : cyc('johnny', ['jr_0', 'jr_1', 'jr_2', 'jr_3'])]); }
      case 'kroptman': {
        const k2 = this.ck;
        if (k2 === 'home') return c(['kr_home']);
        if (this.kroptPhase() === 'lhar') return c([cyc('kropt', ['kr_0', 'kr_1'])]);
        return c([st === 'ord' ? cyc('kroptC', ['kr_mon', 'kr_1']) : 'kr_mend']);
      }
      case 'gleb': return this.glebTalk(npc, c, cyc);
      case 'wiseman': {   // (DESERT-73: the temple's line only once chapter 4 has found it)
        if (st !== 'ord') return c([st === 'crisis' ? 'wm_crisis' : 'wm_after']);
        return c([cyc('wiseman', this.story.index > this.ix('dig') ? ['wm_0', 'wm_1', 'wm_dig', 'wm_2'] : ['wm_0', 'wm_1', 'wm_2'])]);
      }
    }
    return false;
  }
  // Kesh's state for the two bowlers: the ferry taken (chapter 5, Dallan's order), Citadel's evacuation, the epilogue
  kesh() { const k = this.ck, f = this.f; if (k === 'steam' && f.c5_planned && !f.c5_vent) return 'ferry'; if (k === 'evacuation') return 'evac'; if (k === 'home') return 'home'; return null; }
  heatLit() { return this.story.index > this.ix('project') || !!this.f.c1_water; }
  // Gleb: what he is noting, then a gentle word toward what the player is doing now (the objective's own line, as the
  // HUD shows it; never anything further on). Said by him; nothing is changed.
  glebTalk(npc, c, cyc) {
    const g = this.game, f = this.f;
    const note = !f.n179_gleb ? 'gl_0' : cyc('gleb', this.glebNotes());
    const obj = glebObj(this.story.objective?.());   // (GLEB-613: the words the dub tool records, gleb613.js)
    npc.engage?.();
    this.chain([['gleb', note]], () => {
      f.n179_gleb = true;
      g.say('n_gleb', [obj ? t('gl_nudge', { obj }) : t('gl_nudge_none')], () => npc.release?.(), npc, COLORS.gleb);
    });
    return true;
  }
  glebNotes() {
    const k = this.ck, out = ['gl_1', 'gl_2'];
    if (k === 'home' || !this.at('dig')) out.push('gl_bloop', 'gl_square');
    else if (!this.at('pass')) out.push(D73 ? 'gl_kesh73' : 'gl_kesh');
    else out.push('gl_zee', ...(this.built('zeelich')?.z29 ? ['gl_zee2'] : []));   // (#29 third pass: the east street's people)
    if (this.state() === 'crisis') out.push('gl_crisis');
    return out;
  }

  // ================================================================ the journal and the bag
  journal() {
    const f = this.f, out = [];
    if (f.n179_bloopAsk) out.push({ where: whereOf('citadel'), title: t('n179_j_bloop'), lines: [{ key: 'n179_j_bloop1', done: !!f.n179_bulb || !!f.n179_bloopDone }, ...(f.n179_bulb || f.n179_bloopDone ? [{ key: 'n179_j_bloop2', done: !!f.n179_bloopDone }] : [])] });
    if (f.n179_amosNote || f.n179_amosRead) out.push({ where: whereOf('citadel'), title: t('n179_j_amos'), lines: [{ key: 'n179_j_amos1', done: !!f.n179_amosRead }, ...(f.n179_amosRead ? [{ key: 'n179_j_amos2', done: !!f.n179_amosDone }] : [])] });
    return out;
  }
  items() {
    const f = this.f, out = [];
    if (f.n179_bulb && !f.n179_bloopDone) out.push({ id: 'n179_bulb', icon: 'part' });
    if (f.n179_amosNote && !f.n179_amosRead) out.push({ id: 'n179_note', icon: 'leaflet' });
    return out;
  }
  // Miss Bloop's case: its label read (the prompt is the case's)
  interactables(consider, dist) {
    if (this.here() !== 'bazoo' || !BLOOP.caseAt || this.game.state !== 'play') return;
    const c = BLOOP.caseAt;
    consider(dist(c.x, c.z), 1.0, { kind: 'n179_case', x: c.x, z: c.z, label: 'p_n179_case' });
  }
  interact(it) {
    if (it?.kind !== 'n179_case') return false;
    this.chain([['narrator', this.f.n179_bloopDone ? 'mb179_case' : 'mb179_case_empty'], ['narrator', 'mb179_tunic']]);
    return true;
  }
}
