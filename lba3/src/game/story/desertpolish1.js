// DESERT-POLISH-1 (docs/world-polish.md "Desert Island"): what the first sample's new places do. Not a chapter: the
// director (index.js) asks it after the chapter in progress. No story flags and nothing saved: the fountain follows
// Kesh's water (story/kesh.js phase: dry until the pump runs), the practice room's targets stand again on each visit.
// The outdoor boards (fountain, café, bazaar, graves) are read through desertlife.js (the region's reads); here the
// School's entrance hall (the graduates' board) and its practice room (the line, the lever).
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import '../text/desertpolish1.js';
import { boxOf } from '../said2612.js';   // (SPOKEN-2612: whose words a reading box holds)
import { DP4 } from '../desertpolish4.js';
import '../text/places164.js';   // (PLACES-164 §8: the sheet's and Tiko's lines)   // (DESERT-POLISH-4: the hatch, the sheets and the bazaar's gears follow Kesh's water; the practice room's tallies)

export class DesertPolish1 extends ChapterBase {
  get D() { return this.game.regions?.built('desert'); }
  // the fountain runs once Kesh has water again (wet, steam, after); before chapter 4 and while the pump is seized it is dry
  update(dt = 1 / 60) {
    const D = this.D, K = this.story.kesh;
    // (DESERT-POLISH-4: desertpolish4.js R.dp4.setPhase, which does nothing when the phase is the same)
    if (D?.dp4) D.dp4.setPhase(K?.open ? K.lifePhase() : null, this.game.hero);   // (the hero: the hatch's solid waits till he is off it)
    const F = D?.dp1Fountain; if (!F) return;
    const wet = !!K?.open && K.phase() !== 'dry';
    // (PLACES-164 §9: seen happen (the same fountain, dry a moment ago): the trough first, then the basin; else as it is)
    const T = F.p164;
    if (T) { const ph = K?.open ? K.phase() : null; if (ph !== T.ph || F !== this._F) T.set(ph, F === this._F && this._wet === false && wet); T.step(dt); }
    if (wet !== this._wet || F !== this._F) { this._wet = wet; this._F = F; if (!T) F.setWet(wet); }
  }
  regionBuilt(ids) { if (ids.includes('desert')) this._F = null; }
  onEnterRoom(id) {
    if (id === 'schoolpractice') { const P = this.game.room?.practice; if (P) { P.reset(); P.onBreak = () => this.ballHitAll(); this._done = false; } }
    // PLACES-164 §8: the draught's sheet, each visit as the room was left; once taken, Tiko shows his way the next visit
    const D = id === 'schoolpractice' ? this.game.room?.p164 : null;
    if (D) { D.reset(); if (D.taken && !this._tikoTaught) { this._tikoTaught = true; this.tiko('p164_tiko_2'); } }
  }
  // (Tiko, the practice room's pupil (storylife.js pl_pupil), says a line where he stands)
  tiko(key, done) { const n = this.game.npcs?.find((x) => x.def.id === 'pl_pupil' && x.present); this.game.say(n ? 'n_pl_pupil' : '', [t(key)], done, n || undefined, n?.def?.color); }
  interactables(consider, dist) {
    const g = this.game, R = g.room;
    if (R?.id === 'schoolfoyer' && R.dp1Board) consider(dist(R.dp1Board.x, R.dp1Board.z), R.dp1Board.r, { kind: 'dp1_read', id: 'dp1_board', label: 'p_read' });
    if (R?.id === 'schoolpractice' && R.practice) {
      const P = R.practice;
      consider(dist(P.lever.x, P.lever.z), P.lever.r, { kind: 'dp1_lever', label: 'p_lever' });
      consider(dist(P.line.x, P.line.z), 1.3, { kind: 'dp1_read', id: P.broken() >= 3 ? 'dp1_practice_done' : 'dp1_practice', label: 'p_look' });
      if (DP4) consider(P.tally ? dist(P.tally.x, P.tally.z) : dist(P.line.x - 3.7, P.line.z - 2.2), 1.0, { kind: 'dp1_read', id: 'dl_practice4', label: 'p_read' });   // (DESERT-POLISH-4: the tallies on the left wall)
      const Dr = R.p164;   // (PLACES-164 §8: the shutter's cord while it stands open; the sheet once it is down)
      if (Dr && Dr.open) consider(dist(Dr.cord.x, Dr.cord.z), Dr.cord.r, { kind: 'p164_cord', label: 'p_sw_shut' });
      if (Dr && Dr.down && !Dr.taken) consider(dist(Dr.sheetAt.x, Dr.sheetAt.z), Dr.sheetAt.r, { kind: 'p164_sheet', label: 'p_take' });
    }
  }
  interact(it) {
    const g = this.game;
    if (it.kind === 'dp1_read') { g.audio.play('paper'); g.say(boxOf(it.id), [t(it.id)]); return true; }
    if (it.kind === 'p164_cord') { const Dr = g.room?.p164; if (!Dr) return false; Dr.pull(); g.audio.play('clunk'); return true; }
    if (it.kind === 'p164_sheet') {
      const Dr = g.room?.p164; if (!Dr) return false; Dr.take(); g.audio.play('paper');
      g.say(boxOf('p164_sheet'), [t('p164_sheet')], () => this.tiko('p164_tiko_1'), g.hero);
      return true;
    }
    if (it.kind === 'dp1_lever') { const P = g.room?.practice; if (!P) return false; P.reset(); this._done = false; g.audio.play('lever'); g.say('', [t('dp1_lever')]); return true; }
    return false;
  }
  // the practice room: all three broken says so, once per set
  ballHitAll() {
    const P = this.game.room?.id === 'schoolpractice' ? this.game.room.practice : null;
    if (P && !this._done && P.broken() >= 3) { this._done = true; this.game.say('', [t('dp1_practice_done')]); }
  }
}
