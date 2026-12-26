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
// FunFrock's headquarters stays shut (who holds the key is left open) — until, late:
// HQ-613 (docs/lba-maturity/HQ-613.md; ?hq613=old: none of it, the gate shut for ever). Once the families are in
// (p68_told) and the story has reached Baldino's Network (chapter 14, as keysclover.js's late door):
//   1. Brannoc asks what is behind his lock; Twinsen tells him: an empty fortress, dust, and Tull still on guard
//      (p68_hq_told). The key is a promise to Tull now, and he files it: ready once Twinsen has been out of the shop
//      (p68_hq_filed: no clock), given at the next talk (p68_hq_key).
//   2. The gate on the hill: without the key its line names the lock's maker; with it the leaves swing in
//      (p68_hq_open) and the way in is a door (doors(): the guardroom, p68_hq).
//   3. The desk's drawer: the twelve-year-old orders about Twinsen and the canteen's tin, once (p68_hq_read, +40 kashes).
//   4. Tull hears what his orders said and is relieved; he keeps the gate, open (p68_hq_done). Brannoc has his line
//      (p68_hq_heard: said first, once).
// State (new flags only; an old save has none): p68_sent, p68_met, p68_shelter, p68_told; p68_hq_told, p68_hq_filed,
// p68_hq_key, p68_hq_open, p68_hq_read, p68_hq_done, p68_hq_heard.
import { CP18 } from '../ch1718polish.js';
import { t } from '../i18n.js';
import { whereOf } from '../journal613.js';   // (JOURNAL-613: where each section takes place)
import { ChapterBase } from './base.js';
import { P68 } from '../principal68.js';
import { loadPolys, ONDINE349 } from '../characters.js';
import '../text/principal68.js';
import { HQ613, HQ_FUND } from '../hq613.js';

// ORDER-119 (docs/lba-maturity/P68-PEOPLE-119.md): Brannoc, Merrow, Hessa and Lio in looks of their own (characters.js
// p68*, built by cast_poly.py); `?people119=old`: the recoloured Citadel and Desert looks they wore before
const PEOPLE119 = !(typeof location !== 'undefined' && /[?&]people119=old\b/.test(location.search));
const CAST = PEOPLE119 ? [
  { id: 'p68_guard', char: 'fcloneOld', color: '#c8d0a8', guard: true },
  { id: 'p68_lock', char: 'p68Brannoc', kit: [], color: '#e8c070', own: true },
  { id: 'p68_merrow', char: 'p68Merrow', kit: ['notebook'], color: '#a8c8e8', own: true },
  { id: 'p68_hessa', char: 'p68Hessa', kit: [], color: '#f0b0a0', own: true },
  { id: 'p68_lio', char: 'p68Lio', kit: [], color: '#b8e0ff', own: true },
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
  // HQ-613: the gate's story may begin (the families in, and late: Baldino's Network reached)
  get hqLate() { const i = this.story.chapters.findIndex((c) => c.key === 'network'); return HQ613 && P68 && !!this.f.p68_told && i >= 0 && this.story.index >= i; }

  // ================================================================ the cast
  npcDefs() {
    if (!P68) return [];
    // ONDINE-FACE (registry row 349; the owner on chapter 17's stall: "the girl's face is scary"): the four in looks of their own
    // (`own`) were built at the game's start, before their models (fetched when the island is first built, fetchCast) had
    // come, and nothing gave them their models after: in play they wore characters.js's sculpted stand-in all along (white
    // sphere eyes on a small round head). They now wait for their models as the guard does: built by addActors once the
    // fetch is done (a fetch that fails builds them as before). `?ondineface=old`: built at the start, as before.
    return CAST.filter((c) => !(c.guard || (c.own && ONDINE349)) || READY).map((c, i) => ({ id: c.id, name: 'n_' + c.id, char: c.char, colors: c.colors, dress: 0, kit: c.kit || [], color: c.color, x: 5200, z: -2700 - i * 2, angle: 0 }));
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
        if (CP18 && f.p68_shelter && f.c17_wl_done) return null;   // (CH1718-POLISH: the new list written, the families have gone home: the Library holds their marks, not them. Ondine's places in chapters 17-18, the stall, the hall's bench, the market, are ch17restore's / ch18trial's / ch18fest's)
        return f.p68_shelter ? sp('p68_library', id.slice(4)) : sp('p68', id.slice(4));
    }
    return null;
  }

  // ================================================================ the world from the flags
  decorate() { this.apply(); }
  applyFlags() { this.apply(); }
  regionBuilt(ids) {
    if (!P68) return;
    if ((ids || []).some((id) => String(id).startsWith('p68')) && !READY) this.fetchCast();
    this.apply();
  }
  // (HQ-613: also from update(): a save made on the island builds it at startup, before the game tells the story of
  //  builds (main.js regionsLive), and Tull and the island's own looks were never fetched after such a load)
  fetchCast() {
    {
      const g = this.game;
      READY_P ??= loadPolys(['fcloneOld', ...(PEOPLE119 ? ['p68Brannoc', 'p68Merrow', 'p68Hessa', 'p68Lio', 'p68Pember', 'p68Edrin', 'p68Corvel', 'p68Mayor', 'p68Envoy', 'p68Esmer'] : [])]).catch(() => {}).then(() => { READY = true; g.addActors?.(); this.story.refreshCast?.(); });
    }
  }
  apply() {
    if (!P68) return;
    const f = this.f;
    this.R?.p68?.setBoat?.(this.evac && !f.p68_shelter);   // (Doran's boat at the quay until the families are in)
    this.built('p68_library')?.p68lib?.setBeds?.(!!f.p68_shelter, !!f.c17_wl_done);   // (CH1718-POLISH: after chapter 17's new list the bedrolls are gone, their marks on the floor)
    if (HQ613) { this.R?.p68?.setGate?.(!!f.p68_hq_open, true); this.built('p68_hq')?.hq613?.setDrawer(!!f.p68_hq_read); }
  }
  update(dt) {
    if (!P68) return;
    if (!READY && !READY_P && this.R) this.fetchCast();
    // (HQ-613: the key is filed once he has been out of the shop: any other place, in play)
    { const f = this.f, g = this.game; if (HQ613 && f.p68_hq_told && !f.p68_hq_filed && g.state === 'play' && !g.trans && g.room?.id !== 'p68_lock') f.p68_hq_filed = true; }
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
    // (CH17-EVIDENCE: chapter 17's evidence thread asks Merrow, Brannoc and Tull first, at its own steps; else their lines here)
    // (CH17-RESTORE: Ondine, a witness for the water list and at the market stall)
    { const c17 = this.story.chapters.find((c) => c.key === 'home')?.c17; if (c17?.c18?.talk(npc) || c17?.fest?.talk(npc) || c17?.rs?.talk(npc) || c17?.ev?.talkIsland(npc)) return true; }   // (CH18-TRIAL: Ondine on the hearing's benches; CH18-FEST: Ondine at the stall, Merrow in the warm Library)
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
      case 'p68_guard':
        if (HQ613 && f.p68_hq_read && !f.p68_hq_done) return c([['hero', 'p68_hq_tw_gd'], 'p68_hq_gd_ask', ['hero', 'p68_hq_tw_relief'], 'p68_hq_gd_rel'], () => { f.p68_hq_done = true; g.save(false); });
        if (HQ613 && f.p68_hq_done) return c([cyc(['p68_hq_gd_after', 'p68_hq_gd_after2', 'p68_gd_night'])]);
        if (HQ613 && f.p68_hq_open) return c(['p68_hq_gd_in']);
        if (HQ613 && f.p68_hq_key) return c(['p68_hq_gd_key']);
        return c([f.p68_shelter ? cyc(['p68_gd_night', 'p68_gd_0']) : cyc(['p68_gd_0', 'p68_gd_tw', 'p68_gd_1', 'p68_gd_2', 'p68_gd_3'])]);
      case 'p68_lock':
        if (HQ613 && f.p68_hq_told) {
          if (!f.p68_hq_key) {
            if (!f.p68_hq_filed) return c(['p68_hq_lk_wait']);
            return c(['p68_hq_lk_key'], () => { f.p68_hq_key = true; g.found('p68_hq_key', 'it_p68_hq_key', () => g.save(false), { icon: 'key' }); });
          }
          if (!f.p68_hq_read) return c(['p68_hq_lk_go']);
          if (!f.p68_hq_heard) return c(['p68_hq_lk_after'], () => { f.p68_hq_heard = true; g.save(false); });   // (his closing line first, once)
          return c([cyc(['p68_hq_lk_after', 'p68_lk_evac'])]);
        }
        if (this.hqLate) return c(['p68_hq_lk_ask', ['hero', 'p68_hq_tw_tell'], 'p68_hq_lk_tell1', 'p68_hq_lk_tell2'], () => { f.p68_hq_told = true; g.save(false); });
        return c([cyc(f.p68_shelter ? ['p68_lk_evac', 'p68_lk_0', 'p68_lk_1'] : ['p68_lk_0', 'p68_lk_1', 'p68_lk_2'])]);
    }
    return false;
  }

  // ================================================================ HQ-613: the gate, the guardroom, the drawer
  doors() {
    const d = HQ613 && P68 && this.f.p68_hq_open ? this.R?.p68?.hqDoor : null;
    return d ? [{ region: 'p68', house: 'p68_hq', x: d.x, z: d.z, r: 0.75, room: 'p68_hq' }] : [];
  }
  interactables(consider, dist) {
    const g = this.game, f = this.f, here = g.room?.id;
    if (!HQ613 || !P68 || !this.able() || g.state !== 'play') return;
    if (here === 'p68' && !f.p68_hq_open) { const q = this.R?.p68?.hqDoor; if (q) consider(dist(q.x, q.z), 1.6, { kind: 'hq_gate', label: f.p68_hq_key ? 'p_kc_unlock' : 'p_door' }); }
    if (here === 'p68_hq') {
      const H = g.room.hq613; if (!H) return;
      consider(dist(H.drawer.x, H.drawer.z), 1.2, { kind: 'hq_drawer', label: f.p68_hq_read ? 'p_look' : 'p_open' });
      for (const l of H.looks) consider(dist(l.x, l.z), l.r, { kind: 'hq_look', key: l.key, label: 'p_look' });
    }
  }
  interact(it) {
    if (!HQ613 || typeof it?.kind !== 'string' || !it.kind.startsWith('hq_')) return false;
    const g = this.game, f = this.f, h = g.hero;
    switch (it.kind) {
      case 'hq_gate': {
        if (!f.p68_hq_key) { g.audio.play('doorLocked'); g.say('', [t('p68_hq_gate_shut')]); return true; }
        f.p68_hq_open = true;   // (the key is spent in this same step: items())
        g.audio.play('clunk', h.pos); g.audio.play('door', h.pos);
        this.R?.p68?.setGate?.(true);
        const tull = this.npc('p68_guard');
        if (tull?.present) { tull.engage?.(); this.chain([['p68_guard', 'p68_hq_gd_open']], () => { tull.release?.(); g.save(false); }); } else g.save(false);
        return true;
      }
      case 'hq_drawer':
        if (f.p68_hq_read) { this.chain([['hero', 'p68_hq_drawer_again']]); return true; }
        g.audio.play('chest', h.pos);
        g.room.hq613?.setDrawer(true);
        this.chain([['narrator', 'p68_hq_ord1'], ['narrator', 'p68_hq_ord2'], ['narrator', 'p68_hq_ord3'], ['narrator', 'p68_hq_ord4'], ['narrator', 'p68_hq_ord5'], ['hero', 'p68_hq_tw_read']], () => {
          if (f.p68_hq_read) return;
          f.p68_hq_read = true;
          h.coins += HQ_FUND; g.audio.play('coin'); g.hud.toast('p68_toast_hq_fund', { n: HQ_FUND }); g.hud.stats?.(h);
          g.save(false);
        });
        return true;
      case 'hq_look': this.chain([['hero', 'p68_hq_look_' + it.key]]); return true;
    }
    return false;
  }
  onEnterRoom() { if (P68 && HQ613) this.apply(); }
  items() { const f = this.f; return HQ613 && P68 && f.p68_hq_key && !f.p68_hq_open ? [{ id: 'p68_hq_key', icon: 'key' }] : []; }

  // ================================================================ the journal (chapter 8 and after)
  // (from Zoé's word or from meeting Hessa, whichever came first — or, on a save past her chance to say it (Vesk's
  //  broadcast, a later chapter), from then on: the first line is what he knows, true either way; the open lines are the
  //  steps ahead, as the chapter's objective panel is not this module's)
  journal() {
    const f = this.f;
    if (!P68 || !this.evac) return [];
    const late = this.story.cur?.key !== 'evacuation' || !!f.c8_vesk;
    if (!(f.p68_sent || f.p68_met || late)) return [];
    // (HQ-613: the old gate's own entry, from Brannoc's promise on)
    const hq = HQ613 && f.p68_hq_told ? [{ where: whereOf('p68'), title: t('p68_j_hq_title'), lines: [{ key: 'p68_j_hq_1', done: !!f.p68_hq_key }, ...(f.p68_hq_key ? [{ key: 'p68_j_hq_2', done: !!f.p68_hq_open }] : []), ...(f.p68_hq_open ? [{ key: 'p68_j_hq_3', done: !!f.p68_hq_read }] : []), ...(f.p68_hq_read ? [{ key: 'p68_j_hq_4', done: !!f.p68_hq_done }] : [])] }] : [];
    return [{ where: whereOf('p68'), title: t('p68_j_title'), lines: [{ key: f.p68_sent ? 'p68_j_zoe' : 'p68_j_0', done: true }, ...(f.p68_sent || late ? [{ key: 'p68_j_go', done: !!f.p68_met }] : []), ...(f.p68_met ? [{ key: 'p68_j_1', done: !!f.p68_shelter }] : []), ...(f.p68_shelter ? [{ key: 'p68_j_2', done: !!f.p68_told }] : [])] }, ...hq];
  }
}
