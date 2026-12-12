// DESERT-POLISH-1 (docs/world-polish.md "Desert Island"): what the first sample's new places do. Not a chapter: the
// director (index.js) asks it after the chapter in progress. No story flags and nothing saved: the fountain follows
// Kesh's water (story/kesh.js phase: dry until the pump runs), the practice room's targets stand again on each visit.
// The outdoor boards (fountain, café, bazaar, graves) are read through desertlife.js (the region's reads); here the
// School's entrance hall (the graduates' board) and its practice room (the line, the lever).
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import '../text/desertpolish1.js';

export class DesertPolish1 extends ChapterBase {
  get D() { return this.game.regions?.built('desert'); }
  // the fountain runs once Kesh has water again (wet, steam, after); before chapter 4 and while the pump is seized it is dry
  update() {
    const F = this.D?.dp1Fountain; if (!F) return;
    const K = this.story.kesh, wet = !!K?.open && K.phase() !== 'dry';
    if (wet !== this._wet || F !== this._F) { this._wet = wet; this._F = F; F.setWet(wet); }
  }
  regionBuilt(ids) { if (ids.includes('desert')) this._F = null; }
  onEnterRoom(id) { if (id === 'schoolpractice') { const P = this.game.room?.practice; if (P) { P.reset(); P.onBreak = () => this.ballHitAll(); this._done = false; } } }
  interactables(consider, dist) {
    const g = this.game, R = g.room;
    if (R?.id === 'schoolfoyer' && R.dp1Board) consider(dist(R.dp1Board.x, R.dp1Board.z), R.dp1Board.r, { kind: 'dp1_read', id: 'dp1_board', label: 'p_read' });
    if (R?.id === 'schoolpractice' && R.practice) {
      const P = R.practice;
      consider(dist(P.lever.x, P.lever.z), P.lever.r, { kind: 'dp1_lever', label: 'p_lever' });
      consider(dist(P.line.x, P.line.z), 1.3, { kind: 'dp1_read', id: P.broken() >= 3 ? 'dp1_practice_done' : 'dp1_practice', label: 'p_look' });
    }
  }
  interact(it) {
    const g = this.game;
    if (it.kind === 'dp1_read') { g.audio.play('paper'); g.say('', [t(it.id)]); return true; }
    if (it.kind === 'dp1_lever') { const P = g.room?.practice; if (!P) return false; P.reset(); this._done = false; g.audio.play('lever'); g.say('', [t('dp1_lever')]); return true; }
    return false;
  }
  // the practice room: all three broken says so, once per set
  ballHitAll() {
    const P = this.game.room?.id === 'schoolpractice' ? this.game.room.practice : null;
    if (P && !this._done && P.broken() >= 3) { this._done = true; this.game.say('', [t('dp1_practice_done')]); }
  }
}
