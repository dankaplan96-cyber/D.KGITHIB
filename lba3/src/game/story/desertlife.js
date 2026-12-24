// DESERT-BAR (8.11.2026, Citadel's bar: docs/lba-maturity/citadel-bar.md; the inventory: desert-inventory.md): Desert
// Island's structures a player reads as usable do something, as Citadel's stands do (story/stands.js). Not a chapter:
// the director (index.js) asks it after the chapter in progress. No story flags: what it says is read from the story
// (story/kesh.js lifePhase: dry · wet · steam · after · evac · net · home).
//   - the pier's KESH sign, the research post's gate sign, Ilka's survey board at her camp (a hint in chapter 4: the
//     crystals grow on warm ground, as the dig's warm discs will show), the School of Magic's signpost (its slate thanks
//     him once the pupils' crystal is awake: purposes.js), Hesk's yacht stop (the ferry chalked out while the project
//     has it, the glider later);
//   - the oasis: dry mud before the pump runs; a drink once it does gives back a little life (once in a while), warm and
//     sour while the steam threatens it (chapter 5 before the vent).
//   - the places the story opened stay open after their chapter: the Temple of Bù at the bottom of the dig (from chapter
//     5; its door was only the chapter's own, so from then on its open gate led nowhere and said nothing) and FunFrock's
//     condenser hall under the dunes, dug out (from chapter 6). Inside, the great carving and the hall's wall diagram are
//     read again, with what has changed since (Ilka's chalk on them).
// The words are text/desertlife.js's; so are the story's people's lines between their chapters (idle_<id>_<chapter>:
// prologue.js baseTalk), Kesh's three walkers' (story/citizens.js) and the keepers' in Kesh's homes (story/ihomes.js).
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import '../text/desertlife.js';
import { alongPoint } from './edgereach.js';

const DRINK_EVERY = 20;   // s between two drinks that give life back
// the oasis's drinking place (desert-local: the pond at (−40, −15), its collider 7.7 m round; on the village side, 3.5 m
// from Safi's dipping place, clear of the pump's joint and of the listening spot by the tower)
const OASIS_DRINK = { x: -45.8, z: -9.2, r: 1.8 };

const idx = (S, key) => S.chapters.findIndex((c) => c.key === key);
export class DesertLife extends ChapterBase {
  // the temple's and the hall's doors after their chapters (their exits are the chapters' own: dig.js bu-out, steam.js
  // cond-out, which answer in every later chapter)
  doors() {
    const S = this.story, f = this.f, RG = this.game.regions, D = RG?.built('desert'), out = [];
    if (!D) return out;
    if (S.index > idx(S, 'dig') && f.c4_seals3 && D.dig?.door && RG.has('butemple')) out.push({ region: 'desert', x: D.dig.door.x, z: D.dig.door.z, r: 1.3, room: 'butemple' });
    if (S.index > idx(S, 'steam') && f.c5_dug && D.ruins?.door && RG.has('condA')) out.push({ region: 'desert', x: D.ruins.door.x, z: D.ruins.door.z, r: 1.0, room: 'condA' });
    return out;
  }
  get D() { return this.game.regions?.built('desert'); }
  get K() { return this.story.kesh; }
  phase() { return this.K?.open ? this.K.lifePhase() : null; }
  // a key for the state, else the plain one
  keyFor(base, late = false) {
    const p = this.phase(), k = `${base}_${p}`;
    if (p && t(k) !== k) return k;
    // (DESERT-POLISH-4: a read whose thing keeps its 'after' state in the later chapters (evac, net, home: the hatch
    //  shut, the sheets out) takes its _after line there, not the drought's base line; only reads marked `late`)
    if (late && (p === 'evac' || p === 'net' || p === 'home')) { const a = `${base}_after`; if (t(a) !== a) return a; }
    return base;
  }
  things() {
    const D = this.D; if (!D) return [];
    if (this._things && this._D === D) return this._things;
    const out = (D.reads || []).map((r) => ({ kind: 'dl_read', id: r.id, x: r.x, z: r.z, r: r.r, ...(r.late ? { late: true } : {}), ...(r.look ? { look: r.look } : {}) }));
    // (Hesk's yacht stop faces (−0.91, −0.41), toward the pier road: keshlife.js; read from 1.4 m before it)
    if (D.kesh?.board) out.push({ kind: 'dl_read', id: 'board', x: D.kesh.board.x - 0.91 * 1.4, z: D.kesh.board.z - 0.41 * 1.4, r: 1.5 });
    const dk = D.oasisDrink || { x: D.group.position.x + OASIS_DRINK.x, z: D.group.position.z + OASIS_DRINK.z };   // (DESERT-1812 D1: the room's, at the moved pool: desert.js R.oasisDrink)
    out.push({ kind: 'dl_oasis', x: dk.x, z: dk.z, r: OASIS_DRINK.r });
    this._D = D; this._things = out;
    return out;
  }
  interactables(consider, dist) {
    const g = this.game, S = this.story, rid = g.room?.id;
    // inside the temple and the hall after their chapters: the carving, the wall diagram
    if (rid === 'butemple' && S.index > idx(S, 'dig') && g.room.carving) {
      const C = g.room.carving, p = alongPoint(g.hero.pos.x, g.hero.pos.z, C.x, C.z, 2.8);   // (STUCK-190: along the 6.8 m relief)
      consider(dist(C.x, C.z), 2.2, { kind: 'dl_read', id: 'carving', label: 'p_carving' });
      consider(dist(p.x, p.z), 1.9, { kind: 'dl_read', id: 'carving', label: 'p_carving' });
      return;
    }
    if (rid === 'condA' && S.index > idx(S, 'steam') && g.room.diagram) { consider(dist(g.room.diagram.x, g.room.diagram.z), 1.8, { kind: 'dl_read', id: 'diagram', label: 'p_read' }); return; }
    if (rid !== 'desert' || !this.K?.open) return;
    const b = g.hero.body; if (b === 'zoe' || b === 'worker') return;
    for (const it of this.things()) {
      const label = it.kind === 'dl_oasis' ? (this.wet() ? 'p_drink' : 'p_look') : 'p_read';
      consider(dist(it.x, it.z), it.r, { ...it, label });
    }
  }
  wet() { return (this.D?.oasis?.level ?? 0) > 0.5; }
  interact(it) {
    const g = this.game, h = g.hero;
    if (it.kind === 'dl_read') {
      g.audio.play('paper');
      // (chapter 5: the ferry is requisitioned partway through; until then the board and the gate read as in chapter 4)
      const early = this.phase() === 'steam' && !this.f.c5_ferryTaken && (it.id === 'board' || it.id === 'post');
      // (STORY-FIX: chapter 5 after the vent is Kesh's 'after', but the ferry is still the project's and Hesk still here)
      const noFerry = it.id === 'board' && this.phase() === 'after' && this.story.cur?.key === 'steam' && !!this.f.c5_ferryTaken;
      const key = it.id === 'well' && this.D?.dp3?.wellOpen ? 'dl_well_open' : it.id === 'school' ? (this.f.pp_lamp ? 'dl_school_lit' : 'dl_school') : early ? `dl_${it.id}_wet` : noFerry ? 'dl_board_steam' : this.keyFor('dl_' + it.id, !!it.late);
      if (it.look) g.readLook = it.look;   // (READVIEW-2312: main.js camRig.talk)
      g.say('', [t(key)]);
      return true;
    }
    if (it.kind === 'dl_oasis') {
      if (!this.wet()) { g.say('n_hero', [t('dl_oasis_dry')], null, h); return true; }
      if (h.hp < h.maxHp && !(this._drank > g.time - DRINK_EVERY)) { this._drank = g.time; h.hp = Math.min(h.maxHp, h.hp + 2); g.audio.play('heal'); }
      const p = this.phase();
      g.say('n_hero', [t(p === 'steam' ? 'dl_oasis_steam' : p === 'wet' ? 'dl_oasis_drink' : 'dl_oasis_full')], null, h);
      return true;
    }
    return false;
  }
}
