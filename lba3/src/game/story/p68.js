// #68 (ORDER-89 / ORDER-91; docs/lba-maturity/PRINCIPAL-68.md): Principal Island's people, behind ?principal68=1. Not a
// chapter: the director (index.js) asks it beside the chapter in progress, as it asks bu70.js. Without the switch this
// module has no people and no beats; the island's region is registered either way (a save made there loads).
//
// Any time (once he has been ferried over):
//   Corporal Tull, one of FunFrock's troopers, still keeping the old headquarters' shut gate twelve years on (his model:
//     cast_poly.py build_fclone `old`, fetched only here); Brannoc the locksmith in his shop (he made the gate's lock
//     and will not make its key); Merrow the librarian in the reading hall.
// Chapter 8 (Evacuation) and after — the island is the refuge of the families left off the list (Doran's boats):
//   0. On Citadel, once he is home (c8_home) and before Vesk's broadcast: Zoé, beside him, adds that Doran's boats took
//      twelve families to Principal Island (p68_sent; sendOver). Only here, only with the switch: the chapter's own
//      conversations and objective are untouched.
//   1. Hessa and her son Lio on the quay by Doran's boat: twelve families, the children cold, no roof (p68_met).
//   2. Merrow: books do not like children… then the hall is theirs (p68_shelter: the bedrolls in the hall, the boat
//      gone back, the two in the hall).
//   3. Hessa in the hall: a roof (p68_told). Tull and Brannoc have their chapter-8 lines once the families are in.
// FunFrock's headquarters stays shut (who holds the key is left open).
// State (new flags only; an old save has none): p68_sent, p68_met, p68_shelter, p68_told.
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import { P68 } from '../principal68.js';
import { loadPolys } from '../characters.js';
import '../text/principal68.js';

// ORDER-119 (docs/lba-maturity/P68-PEOPLE-119.md): Brannoc, Merrow, Hessa and Lio in looks of their own (characters.js
// p68*, built by cast_poly.py); `?people119=old`: the recoloured Citadel and Desert looks they wore before
const PEOPLE119 = !(typeof location !== 'undefined' && /[?&]people119=old\b/.test(location.search));
const CAST = PEOPLE119 ? [
  { id: 'p68_guard', char: 'fcloneOld', color: '#c8d0a8', guard: true },
  { id: 'p68_lock', char: 'p68Brannoc', kit: [], color: '#e8c070' },
  { id: 'p68_merrow', char: 'p68Merrow', kit: ['notebook'], color: '#a8c8e8' },
  { id: 'p68_hessa', char: 'p68Hessa', kit: [], color: '#f0b0a0' },
  { id: 'p68_lio', char: 'p68Lio', kit: [], color: '#b8e0ff' },
] : [
  { id: 'p68_guard', char: 'fcloneOld', color: '#c8d0a8', guard: true },
  { id: 'p68_lock', char: 'farmerC', colors: { tunic: '#6a5a8a', tunicTrim: '#d8c080', pants: '#4a4038', belt: '#3a2a1a' }, kit: ['roundSpecs'], color: '#e8c070' },
  { id: 'p68_merrow', char: 'archivist_b', colors: { tunic: '#3a5a6a', tunicTrim: '#e8d8a8', pants: '#2a3a42' }, kit: ['roundSpecs', 'notebook'], color: '#a8c8e8' },
  { id: 'p68_hessa', char: 'farmerB', colors: { tunic: '#a85a4a', tunicTrim: '#f0e0c0', pants: '#5a4a3a', belt: '#4a3020' }, kit: [], color: '#f0b0a0' },
  { id: 'p68_lio', char: 'desertkid_b', colors: { tunic: '#5a8ac8', tunicTrim: '#f2e2b0', pants: '#6a5a4a', belt: '#a85a4a' }, kit: [], color: '#b8e0ff' },
];
const IDS = CAST.map((c) => c.id);
// the old guard's model: fetched once, when the island is first built (characters.js loadPolys)
let READY = false, READY_P = null;

export class P68Story extends ChapterBase {
  get evac() { const i = this.story.chapters.findIndex((c) => c.key === 'evacuation'); return i >= 0 && this.story.index >= i; }
  built(id) { return this.game.regions?.built?.(id) || null; }
  get R() { return this.built('p68'); }
  able() { const b = this.game.hero.body; return !b || b === 'twinsen'; }

  // ================================================================ the cast
  npcDefs() {
    if (!P68) return [];
    return CAST.filter((c) => !c.guard || READY).map((c, i) => ({ id: c.id, name: 'n_' + c.id, char: c.char, colors: c.colors, dress: 0, kit: c.kit || [], color: c.color, x: 5200, z: -2700 - i * 2, angle: 0 }));
  }
  place(id) {
    if (!IDS.includes(id)) return undefined;
    if (!P68) return null;
    const f = this.f, sp = (room, k) => { const s = this.built(room)?.npcSpots?.[k]; return s ? { x: s.x, z: s.z, a: s.a, anim: null, track: null } : null; };
    switch (id) {
      case 'p68_guard': return sp('p68', 'guard');
      case 'p68_lock': return sp('p68_lock', 'lock');
      case 'p68_merrow': return sp('p68_library', 'merrow');
      case 'p68_hessa': case 'p68_lio':
        if (!this.evac) return null;
        return f.p68_shelter ? sp('p68_library', id.slice(4)) : sp('p68', id.slice(4));
    }
    return null;
  }

  // ================================================================ the world from the flags
  decorate() { this.apply(); }
  applyFlags() { this.apply(); }
  regionBuilt(ids) {
    if (!P68) return;
    if ((ids || []).some((id) => String(id).startsWith('p68')) && !READY) {
      const g = this.game;
      READY_P ??= loadPolys(['fcloneOld', ...(PEOPLE119 ? ['p68Brannoc', 'p68Merrow', 'p68Hessa', 'p68Lio', 'p68Pember', 'p68Edrin', 'p68Corvel', 'p68Mayor', 'p68Envoy', 'p68Esmer'] : [])]).catch(() => {}).then(() => { READY = true; g.addActors?.(); this.story.refreshCast?.(); });
    }
    this.apply();
  }
  apply() {
    if (!P68) return;
    const f = this.f;
    this.R?.p68?.setBoat?.(this.evac && !f.p68_shelter);   // (Doran's boat at the quay until the families are in)
    this.built('p68_library')?.p68lib?.setBeds?.(!!f.p68_shelter);
  }
  update(dt) {
    if (!P68) return;
    if (this.evac !== this._evac) { this._evac = this.evac; this.apply(); }
    this.sendOver(dt);
  }
  // The hand-off (chapter 8, on Citadel): Zoé's one line, said once, when he stands by her with nothing else going on —
  // right after her first conversation at home, or the next time he passes her (a save from before it). Not once he has
  // met the families anyway, and not after Vesk's three days have begun (c8_vesk: the ship is the errand then). Never
  // inside the lane thread's scenes (laneline.js: the cart, the handover, the pump room's kicks).
  sendOver(dt) {
    const g = this.game, f = this.f, lane = this.story._ev;
    const due = this.story.cur?.key === 'evacuation' && f.c8_home && !f.c8_vesk && !f.p68_sent && !f.p68_met && this.able()
      && !(lane?.scene || lane?.handing || lane?.busy);
    const z = due && g.state === 'play' && !g.trans ? this.npc('zoe') : null, h = g.hero?.pos;
    if (!z?.present || !h || Math.hypot(z.pos.x - h.x, z.pos.z - h.z) > 4.5) { this._sendT = 0; return; }
    if ((this._sendT = (this._sendT || 0) + (dt || 0)) < 0.25) return;   // (a beat after her own last line)
    this._sendT = 0; f.p68_sent = true;
    z.engage?.();   // (a walker's hold, as for the island's people; a no-op for Zoé: her house round pauses anyway while she talks, roomlife.js)
    this.chain([['zoe', 'p68_zoe_send']], () => { z.release?.(); g.save(false); });
  }

  // ================================================================ the people
  talkFirst(npc) {
    const id = npc?.def?.id, g = this.game, f = this.f;
    if (!P68 || !IDS.includes(id) || !this.able()) return false;
    const c = (lines, done) => { npc.engage?.(); this.chain(lines.map((l) => (Array.isArray(l) ? l : [id, l])), () => { npc.release?.(); done?.(); }); return true; };
    const cyc = (list) => { const k = '_c' + id, n = (this[k] = ((this[k] ?? -1) + 1)); return list[n % list.length]; };
    switch (id) {
      case 'p68_hessa':
        if (!f.p68_met) return c(['p68_hs_1', 'p68_hs_2'], () => { f.p68_met = true; g.save(false); });
        if (!f.p68_shelter) return c([cyc(['p68_hs_wait', 'p68_hs_wait2'])]);
        if (!f.p68_told) return c(['p68_hs_roof'], () => { f.p68_told = true; g.save(false); });
        return c([cyc(['p68_hs_after', 'p68_hs_after2'])]);
      case 'p68_lio': return c([f.p68_shelter ? 'p68_li_1' : 'p68_li_0']);
      case 'p68_merrow':
        if (this.evac && f.p68_met && !f.p68_shelter) return c([['hero', 'p68_tw_ask'], 'p68_mw_ask1', 'p68_mw_ask2', 'p68_mw_ask3'], () => {
          f.p68_shelter = true; this.apply(); this.story.refreshCast?.(); g.audio.play('heal'); g.hud.toast('p68_toast_shelter'); g.save(false);
        });
        if (f.p68_shelter) return c([cyc(['p68_mw_after', 'p68_mw_0'])]);
        return c([cyc(['p68_mw_0', 'p68_mw_1', 'p68_mw_2'])]);
      case 'p68_guard': return c([f.p68_shelter ? cyc(['p68_gd_night', 'p68_gd_0']) : cyc(['p68_gd_0', 'p68_gd_tw', 'p68_gd_1', 'p68_gd_2', 'p68_gd_3'])]);
      case 'p68_lock': return c([cyc(f.p68_shelter ? ['p68_lk_evac', 'p68_lk_0', 'p68_lk_1'] : ['p68_lk_0', 'p68_lk_1', 'p68_lk_2'])]);
    }
    return false;
  }

  // ================================================================ the journal (chapter 8 and after)
  // (from Zoé's word or from meeting Hessa, whichever came first — or, on a save past her chance to say it (Vesk's
  //  broadcast, a later chapter), from then on: the first line is what he knows, true either way; the open lines are the
  //  steps ahead, as the chapter's objective panel is not this module's)
  journal() {
    const f = this.f;
    if (!P68 || !this.evac) return [];
    const late = this.story.cur?.key !== 'evacuation' || !!f.c8_vesk;
    if (!(f.p68_sent || f.p68_met || late)) return [];
    return [{ title: t('p68_j_title'), lines: [{ key: f.p68_sent ? 'p68_j_zoe' : 'p68_j_0', done: true }, ...(f.p68_sent || late ? [{ key: 'p68_j_go', done: !!f.p68_met }] : []), ...(f.p68_met ? [{ key: 'p68_j_1', done: !!f.p68_shelter }] : []), ...(f.p68_shelter ? [{ key: 'p68_j_2', done: !!f.p68_told }] : [])] }];
  }
}
