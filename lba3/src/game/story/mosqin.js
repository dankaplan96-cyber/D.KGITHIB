// MOSQIN-2112 (docs/lba-maturity/MOSQIN-2112.md; the owner 21.12: idea B, the Queen's trial). Not a chapter: the director
// (index.js) asks it before the islands' people. The rooms are src/game/mosqin.js (the Nest, the Queen's hall, the arena),
// in through the hive keepers' hall's back door (ihomes.js).
//   - Zuzz in the keepers' hall points the way: up through the comb to the Queen.
//   - Queen Astrid by her great hive, from chapter 6 once he carries the blowgun: not here, come to my hall (the journal's
//     entry). Inside, before her throne: the invitation (or, earlier, come back later); she opens the arena's gate.
//   - The arena: three barred doors with a curtain behind the bars, the prize behind one of them, picked anew each time he
//     comes in. The gallery over the alcoves has a grate on each: looking down tells which. A wrong door: the crowd laughs,
//     the bars drop back and every door stays shut until he has left the arena. The right one: the crowd roars and the
//     hive's Blowtron is his, or, if he bought one at Nara's already, its price (35 kashes).
//   - After the win: the Queen's lines by the islands' state; in the crisis honey barrels stand where the crowd stood, after
//     it the arena feasts.
// Flags (saved): mq_zuzz (Zuzz said the way), mq_asked (her outdoor word), mq_met, mq_open (the gate), mq_door (0-2, the
// prize's door this visit), mq_lock (a wrong door this visit), mq_tries, mq_won, mq_paid (kashes instead of the Blowtron).
// `?mosqin=old`: no door into the rooms, none of the words; a save inside still loads (regions.js) and leads out.
import * as THREE from 'three';
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import { MOSQIN, MQ } from '../mosqin.js';
import { islePhase } from '../islandlife.js';
import { PRICE } from './arsenal.js';
import { whereOf } from '../journal613.js';
import '../text/mosqin.js';

const L = 0.434;
// the people inside: their room (a function of where he is, for the Queen), their spot (mosqin.js MQ[room].spots), look
const CAST = {
  mq_astrid: { room: (g) => (g.room?.id === 'mq_arena' ? 'mq_arena' : 'mq_queen'), spot: 'mq_astrid', anim: 'stand',
    def: { name: 'n_mb_astrid', char: 'zbee2', colors: { tunic: '#7a2a7a', tunicTrim: '#7a2a7a' }, kit: ['bigCrown'], tint: '#ffffff', color: '#d0a0e0', dress: 0, dressOf: 'mb_astrid' } },
  mq_guard1: { room: () => 'mq_queen', spot: 'mq_guard1', anim: 'stand', def: { char: 'zbee1', colors: { tunic: '#8a2a2a', tunicTrim: '#e8c060' }, color: '#e0a040' } },
  mq_guard2: { room: () => 'mq_queen', spot: 'mq_guard2', anim: 'stand', def: { char: 'zbee1', colors: { tunic: '#8a2a2a', tunicTrim: '#e8c060' }, color: '#e0a040' } },
  mq_w1: { room: () => 'mq_nest', spot: 'mq_w1', anim: 'tend', def: { char: 'zbee1_b', tint: '#fff8e0', color: '#e8c060' } },
  mq_w2: { room: () => 'mq_nest', spot: 'mq_w2', anim: 'tend', def: { char: 'zbee1_c', tint: '#ffe8d0', color: '#f0b050' } },
  mq_bzzra: { room: () => 'mq_arena', spot: 'mq_bzzra', anim: 'stand', def: { name: 'n_mb_bzzra', char: 'zbee2', tint: '#fff4d8', color: '#f0c050', dress: 0, dressOf: 'mb_bzzra' } },
};
// their outdoor selves, away while he is inside
const OUTDOOR_OF = { mb_astrid: 'mq_astrid', mb_bzzra: 'mq_bzzra' };

export class MosqIn extends ChapterBase {
  open() { return islePhase(this.story) != null; }
  phase() { return islePhase(this.story) || 'ord'; }
  able() { const b = this.game.hero.body; return b !== 'zoe' && b !== 'worker'; }
  inside() { return !!this.game.room?.id?.startsWith('mq_'); }
  // the invitation's condition: chapter 6 or later, the blowgun carried
  canInvite() { return MOSQIN && !!this.game.hero.arms?.blowgun && !!this.story.arsenal?.at('pass'); }
  Q(id) { return MQ[id] && this.game.regions?.built(id) ? MQ[id] : null; }

  npcDefs() { return Object.entries(CAST).map(([id, c]) => ({ id, name: 'n_' + id, ...c.def, x: 0, z: 0, angle: 0, pending: true })); }
  place(id) {
    if (OUTDOOR_OF[id]) return this.inside() ? null : undefined;
    const c = CAST[id]; if (!c) return undefined;
    if (!this.open()) return null;
    const Q = this.Q(c.room(this.game)), s = Q?.spots[c.spot];
    return s ? { x: s.x, z: s.z, y: s.y, a: s.a, anim: c.anim } : null;
  }

  // ---------------------------------------------------------------- the rooms' state from the flags
  applyFlags() { this.applyThings(); }
  regionBuilt(ids) { if (ids.some((i) => i.startsWith('mq_'))) this.applyThings(); }
  applyThings() {
    const f = this.f, Hq = this.Q('mq_queen'), A = this.Q('mq_arena');
    if (Hq?.gate) { const G = Hq.gate; G.open = !!f.mq_open; G.g.visible = !G.open; G.col.enabled = !G.open; }
    if (A?.doors) {
      A.tick = (dt) => this.moveDoors(dt);
      for (const D of A.doors) {
        const won = f.mq_won && f.mq_wonDoor === D.n;
        if (!D.anim) this.setDoor(D, won ? 0 : 1);
        D.col.enabled = !won;
        D.prize.visible = !f.mq_won && f.mq_door === D.n;
      }
      const ph = this.phase(), crisis = !!f.mq_won && ph === 'crisis', after = !!f.mq_won && ph === 'after';
      A.dress.barrels.visible = crisis; A.dress.barrelCol.enabled = crisis;
      A.dress.feast.visible = after; A.dress.feastCol.enabled = after;
      for (const g of A.crowd.groups) g.visible = !crisis;
    }
  }
  // a door's bars and curtain rolled up into the lintel (s 0) or down (s 1)
  setDoor(D, s) { D.g.scale.y = Math.max(0.04, s); D.g.position.y = 2 * L + 2.3 * (1 - Math.max(0.04, s)); D.g.visible = s > 0.05; D.shut = s; }
  // (from the arena's own updaters, which run while a line stands: the story's update does not, and the bars went up only
  //  after "the bars drop back" had been read)
  update() {}
  moveDoors(dt) {
    const A = MQ.mq_arena; if (!A?.doors) return;
    for (const D of A.doors) {
      const a = D.anim; if (!a) continue;
      a.t += dt || 0;
      if (a.t < 0.5) this.setDoor(D, 1 - a.t / 0.5);   // (up into the lintel)
      else if (!a.back) { this.setDoor(D, 0); D.anim = null; }   // (and stays: the prize's door)
      else if (a.t < a.back) this.setDoor(D, 0);
      else if (a.t < a.back + 0.35) this.setDoor(D, (a.t - a.back) / 0.35);   // (a wrong one drops back)
      else { this.setDoor(D, 1); D.anim = null; D.col.enabled = true; }
    }
  }
  onEnterRoom(id) {
    const f = this.f;
    // a wrong door shuts them all until he has left the arena; the prize is put behind a door anew each time he comes in
    if (id !== 'mq_arena' && f.mq_lock) { delete f.mq_lock; delete f.mq_door; }
    if (id === 'mq_arena' && !f.mq_won && f.mq_door == null) f.mq_door = Math.floor(Math.random() * 3);
    if (id === 'mq_arena' && !f.mq_won) MQ.mq_arena?.crowd?.cheer(1.2);
    if (id?.startsWith('mq_') || id === 'ih_mosquibee_26_15') { this.applyThings(); this.story.refreshCast(); }
  }

  // ---------------------------------------------------------------- talk
  say(id, key, done) { this.chain([[id, key]], done); return true; }
  talkFirst(npc) {
    const id = npc?.def?.id, g = this.game, f = this.f;
    if (!id || !MOSQIN || !this.able()) return false;
    switch (id) {
      case 'il_zuzz':   // (the keepers' hall: the way in, the first time and again while she waits)
        if (!this.open() || (f.mq_zuzz && !(f.mq_asked && !f.mq_met))) return false;
        f.mq_zuzz = true;
        return this.talk(npc, [['il_zuzz', 'mq_zuzz_way']]);
      case 'mb_astrid': {   // (outdoors: her word, then, every other talk, a reminder)
        if (!this.canInvite() || f.mq_open || f.mq_won) return false;
        if (!f.mq_asked) return this.talk(npc, [['mb_astrid', 'mq_out_ask1'], ['mb_astrid', 'mq_out_ask2']], () => { f.mq_asked = true; g.save(false); });
        if ((npc._mqN = (npc._mqN ?? -1) + 1) % 2) return false;
        return this.talk(npc, [['mb_astrid', 'mq_out_wait']]);
      }
      case 'mq_astrid': return this.queenTalk(npc);
      case 'mq_guard1': case 'mq_guard2': return this.talk(npc, [[id, 'mq_guard']]);
      case 'mq_w1': case 'mq_w2': return this.talk(npc, [[id, `${id}_${this.phase()}`]]);
      case 'mq_bzzra': return this.talk(npc, [[id, f.mq_won ? 'mq_bzzra_won' : 'mq_bzzra']]);
    }
    return false;
  }
  talk(npc, lines, done) { npc.engage?.(); this.chain(lines, () => { npc.release?.(); done?.(); }); return true; }
  queenTalk(npc) {
    const g = this.game, f = this.f, A = g.hero.arms || {};
    if (f.mq_won) return this.talk(npc, [['mq_astrid', { ord: 'mq_as_won', crisis: 'mq_as_won_crisis', after: 'mq_as_won_after' }[this.phase()]]]);
    if (f.mq_open) return this.talk(npc, [['mq_astrid', 'mq_as_go']]);
    if (this.canInvite()) {
      return this.talk(npc, [['mq_astrid', 'mq_as_invite'], ['hero', 'mq_tw_test'], ['mq_astrid', 'mq_as_rule']], () => {
        f.mq_asked = f.mq_met = f.mq_open = true;
        g.audio.play('clang'); this.applyThings();
        this.chain([['mq_astrid', 'mq_as_open']], () => g.save(false));
      });
    }
    const wait = A.blowgun ? 'mq_as_later' : 'mq_as_early2';
    const first = !f.mq_met; f.mq_met = true;
    return this.talk(npc, first ? [['mq_astrid', 'mq_as_early1'], ['mq_astrid', wait]] : [['mq_astrid', wait]], () => g.save(false));
  }

  // ---------------------------------------------------------------- the rooms' things
  interactables(consider, dist) {
    const g = this.game, rid = g.room?.id;
    if (!rid?.startsWith('mq_') || !this.able()) return;
    const Q = this.Q(rid), h = g.hero, f = this.f; if (!Q) return;
    for (const l of Q.looks) {
      if (l.key === 'mq_gate_shut' && f.mq_open) continue;
      if (Math.abs(l.y - h.pos.y) > 1.6) continue;
      consider(dist(l.x, l.z), l.r, { kind: 'mq_look', key: l.key, label: 'p_look' });
    }
    if (rid !== 'mq_arena') return;
    for (const P of Q.peeks) if (Math.abs(P.y - h.pos.y) < 1.0 && !f.mq_won) consider(dist(P.x, P.z), 1.3, { kind: 'mq_peek', n: P.n, label: 'mq_p_peek' });
    for (const D of Q.doors) {
      if (Math.abs(D.y - h.pos.y) > 1.0) continue;
      const won = f.mq_won && f.mq_wonDoor === D.n;
      if (f.mq_won && !won) continue;
      consider(dist(D.front.x, D.front.z), 1.4, { kind: 'mq_door', n: D.n, label: won ? 'p_look' : 'mq_p_open' });
    }
  }
  interact(it) {
    const g = this.game, f = this.f, h = g.hero;
    switch (it.kind) {
      case 'mq_look': g.say('n_hero', [t(it.key)], null, h); return true;
      case 'mq_peek': return this.peek(it.n);
      case 'mq_door': return this.tryDoor(it.n);
    }
    return false;
  }
  // a look down a grate: the view from over his shoulder, through the bars onto that alcove's cushion (the room's lens is
  // a long one, 9 degrees: so from 7 m up, past the front of him), while he says what is
  // there; then back to the room's own view
  peek(n) {
    const g = this.game, f = this.f, h = g.hero, D = MQ.mq_arena?.doors[n], C = g.camRig;
    const key = f.mq_door === n ? 'mq_peek_prize' : 'mq_peek_empty';
    if (!D?.grate || !C || C.override) { g.say('n_hero', [t(key)], null, h); return true; }
    const G = D.grate, look = new THREE.Vector3(G.x, D.y + 0.86, G.cz + 0.14), pos = new THREE.Vector3(G.x, D.y + 7.6, G.cz - 0.24), ov = { pos, look };
    C.override = ov; g.camera.position.copy(pos); C.look?.copy?.(look); g.camera.lookAt(look);
    g.say('n_hero', [t(key)], () => { if (C.override === ov) { C.override = null; C.snap(); } }, h);
    return true;
  }
  tryDoor(n) {
    const g = this.game, f = this.f, A = MQ.mq_arena, D = A?.doors[n];
    if (!D) return false;
    if (f.mq_won) { g.say('', [t('mq_door_won')]); return true; }
    if (f.mq_lock || D.anim) { g.audio.play('deny'); this.chain([['narrator', 'mq_door_locked']]); return true; }
    if (f.mq_door == null) f.mq_door = Math.floor(Math.random() * 3);   // (a save made in the arena before this rule: one now)
    g.audio.play('clang');
    // (the wrong door: the cushion is bare; the crowd laughs, the bars drop, the doors stay shut. Its solid never opens: a
    //  quick step in under the bars, and he would stand shut up in the alcove)
    if (f.mq_door !== n) {
      f.mq_lock = true; f.mq_tries = (f.mq_tries || 0) + 1;
      D.anim = { t: 0, back: 1.9 }; A.crowd.laugh(3);
      this.chain([['narrator', 'mq_crowd_laugh'], ['mq_astrid', 'mq_ar_wrong']], () => g.save(false));
      return true;
    }
    D.col.enabled = false;
    D.anim = { t: 0 }; A.crowd.cheer(4.5);
    this.chain([['narrator', 'mq_crowd_cheer'], ['mq_astrid', g.hero.arms?.blowtron ? 'mq_ar_win_paid' : 'mq_ar_win']], () => this.win(n));
    return true;
  }
  win(n) {
    const g = this.game, f = this.f, h = g.hero;
    if (f.mq_won) return;
    f.mq_won = true; f.mq_wonDoor = n; delete f.mq_door; delete f.mq_lock;
    this.applyThings();
    if (h.arms?.blowtron) {   // (bought at Nara's already: its price back)
      f.mq_paid = true; h.coins += PRICE.blowtron;
      g.audio.play('coin'); g.hud.toast('a_toast_kashes', { n: PRICE.blowtron }); g.hud.stats?.(h); g.save(false);
    } else this.story.arsenal.gain('blowtron', 'it_blowtron', () => g.save(false));
  }

  journal() {
    const f = this.f;
    if (!MOSQIN || !(f.mq_asked || f.mq_open || f.mq_won)) return [];
    return [{ where: whereOf('mosquibee'), title: t('mq_j_title'), lines: [{ key: 'mq_j_trial', done: !!(f.mq_open || f.mq_won) }, ...(f.mq_open || f.mq_won ? [{ key: 'mq_j_doors', done: !!f.mq_won }] : [])] }];
  }
}
