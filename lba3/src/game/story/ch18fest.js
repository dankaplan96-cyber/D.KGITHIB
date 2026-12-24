// CH18-FEST (docs/lba-maturity/CH18-FEST.md; CH17-18-PLAN.he.md chapter 18, "the end"): part 2, after the verdict
// (ch18trial.js, c18_done): the island's celebration of the two planets, the new end card chosen by the verdict, then
// free play. Owned by ch17entry.js (the epilogue asks it, as it asks the trial). `?ch18=old`, `?ch1718=old` and
// `?principal68=old`: none of it (ch1718.js c18Verdict is null there: no flag below is read or written).
//
//   THE LOOK (no flag of its own: c18Verdict(flags), so a reload, an old save and every switch agree): the island's
//      lanterns lit by day too (principal68s2.js lanterns), the Library warmed (fest18.js festLib18: the old
//      headquarters' line along its front wall, its lamps warmer), the old grounds' market extended (fest18.js: two more
//      stalls and a line of flags) with peoples of both planets: Bzizz (a Mosquibee) and Mr Pelleck (a Sup) from
//      Zeelich's street behind the new stalls, Delegate Vatta of the Esmer crews between them, Old Grumm (a Wannie) and
//      Ondine behind the stall they built; Zoé and Arthur before the west stall. All borrowed: nobody new is built.
//      While Twinsen is off the island, the borrowed go back to their own places (as chapter 17's Grumm: rs.away()).
//      Grumm, Ondine and Vatta wait for chapter 17's coda on an old save that never finished it (rs.complete()).
//   1  OUT OF THE HALL (c18_fest): the first settled moment outdoors on the island after the verdict, one narrated line.
//      Saved; nothing waits on it.
//   2  THE MARKET (c18_card): Zoé or Arthur, talked to: Arthur has tried every stall; Zoé on the verdict (one line for
//      each); Twinsen: stay a while. Then the end card (the old #ending screen and its two buttons) with the verdict's
//      text, once (c18_card set and saved before it shows). "Keep exploring": free play, the island still celebrating.
//      Before the card Zoé and Arthur are at the market wherever Twinsen is (on Citadel the house is empty: they went
//      over); after it, at the market while he is on the island, else at home.
//   Ambient: each of the borrowed has one line at the market (Vatta's is the verdict's); Merrow in the warm Library.
// Elsewhere (epilogue.js, deeplife.js): with the verdict, Vesk's cell talk (prison), Baldino's and Tolli's lines.
// Nothing is timed; every change saves; a save at any step loads to it.
import { CRITIC } from '../critic2412.js';
import { LSKY } from '../../engine/lightsky.js';
import { t } from '../i18n.js';
import { P68 } from '../principal68.js';
import { CH18, c18Verdict } from '../ch1718.js';
import { FLOW613 } from '../hint613.js';
import '../text/ch18fest.js';

const HALL = 'p68_embassy', LIB = 'p68_library';
const ZOE = 'zoe', ARTHUR = 'arthur', GRUMM = 'zmole1', ONDINE = 'p68_hessa', VATTA = 'c17_esmer', BZIZZ = 'zbee1', PELLECK = 'ztri1', MERROW = 'p68_merrow';
const WHO = new Set([ZOE, ARTHUR, GRUMM, ONDINE, VATTA, BZIZZ, PELLECK]);
const CODA = new Set([GRUMM, ONDINE, VATTA]);   // (chapter 17's coda speaks with these: they wait for it)
const EVENING = 'dusk';
const LANTERNS = 1.0;   // (the flames' level by day: 0 out, 1 the night's full glow; the same mesh, no added light)
// the verdict's lines (literal keys, for the text checks and the dub scan)
const ZOE_V = { repair: 'c18f_zoe_r', prison: 'c18f_zoe_p', partial: 'c18f_zoe_q' };
const VATTA_V = { repair: 'c18f_es_r', prison: 'c18f_es_p', partial: 'c18f_es_q' };
const AMBIENT = { [GRUMM]: 'c18f_gr', [ONDINE]: 'c18f_on', [BZIZZ]: 'c18f_bz', [PELLECK]: 'c18f_pe' };

// the end card's line for Vesk, by the verdict (prison: with or without the shield's numbers, as the old card)
export function endVeskKey(f) {
  const v = c18Verdict(f);
  if (v === 'repair') return 'c18_end_v_repair';
  if (v === 'partial') return 'c18_end_v_partial';
  if (v === 'prison') return f.c3_veskHelped ? 'c18_end_v_prison_h' : 'c18_end_v_prison';
  return null;
}

export class Ch18Fest {
  constructor(c17) { this.c17 = c17; this.epi = c17.epi; this.game = c17.game; this.story = c17.story; this._busy = false; this._t = 0; this._card = false; }
  get f() { return this.game.flags; }
  built(id) { return this.game.regions?.built?.(id) || null; }
  get R() { return this.built('p68')?.p68 || null; }
  verdict() { return P68 ? c18Verdict(this.f) : null; }
  // the celebration is on: the verdict given (the switches on)
  on() { return !!this.verdict() && this.c17.on(); }
  // the card still to come
  due() { return this.on() && !this.f.c18_card; }
  busy() { return this._busy; }
  away() { return this.c17.rs.away(); }
  able() { const b = this.game.hero.body; return !b || b === 'twinsen'; }

  // ---------------------------------------------------------------- where the borrowed stand (ch17entry.js place)
  place(id) {
    if (!WHO.has(id) || !this.on()) return undefined;
    const f = this.f, c18 = this.c17.c18;
    if (c18._keep && this.c17.inHall()) return undefined;   // (the verdict's scene holds until he leaves the hall)
    if (CODA.has(id) && !this.c17.rs.complete()) return undefined;   // (an old save's coda first: chapter 17's own places)
    if ((id === ZOE || id === ARTHUR) ? !!f.c18_card && this.away() : this.away()) return undefined;
    const F = this.R?.fest18; if (!F) return null;   // (read through the area: not built, they wait hidden)
    const p = F.spots[id]; if (!p) return undefined;
    return { x: p.x, z: p.z, a: p.a, anim: null, pin: true, track: null };
  }

  // ---------------------------------------------------------------- the look from the flags
  // (CRITIC-2412 A3: "the island has lit its lanterns", and it was broad day. The evening, from the hall's door to the end card,
  //  on the island alone: pinned as ch17entry.js pins its films' evening, let go when he leaves, when the card has shown, or
  //  when another scene has pinned its own; ?sky= wins)
  evening() {
    const want = CRITIC && this.on() && !this.f.c18_card && this.game.room?.id === 'p68';
    if (want && !this._eve && !LSKY.pinned) { this._eve = true; LSKY.pin(EVENING); }
    else if (!want && this._eve) { this._eve = false; if (LSKY.pinned === EVENING) LSKY.pin(null); }
  }
  apply() {
    if (!CH18 || !P68) return;
    this.evening();
    const on = this.on(), R = this.R;
    R?.fest18?.set(on); R?.lanterns?.set(on ? LANTERNS : 0);
    this.built(LIB)?.fest18lib?.set(on);
  }
  applyFlags() { this._busy = false; this._t = 0; this.apply(); }
  regionBuilt() { this.apply(); }

  // ---------------------------------------------------------------- update: the line out of the hall
  update(dt) {
    if (!CH18 || !P68) return;
    this.apply();
    const g = this.game, f = this.f, c = this.c17;
    if (!this.on() || f.c18_fest) return;
    if (g.room?.id !== 'p68' || g.state !== 'play' || g.trans || g.cine || this._busy || c._busy || c.c18.busy() || c.rs.busy() || c.ev._busy || c.heat._tell || !this.able()) { this._t = 0; return; }
    if ((this._t += dt) < 1.0) return;
    f.c18_fest = true; g.save(false);
    this.epi.chain([['narrator', 'c18f_narr']]);
  }

  // ---------------------------------------------------------------- talk (ch17entry.js talk, story/p68.js talkFirst)
  talk(npc) {
    const id = npc?.def?.id, f = this.f, v = this.verdict();
    if (!id || !this.on() || !this.able() || this._busy) return false;
    const c = (lines, done) => { npc.engage?.(); this.epi.chain(lines.map((l) => (Array.isArray(l) ? l : [id, l])), () => { npc.release?.(); done?.(); }); return true; };
    if (id === MERROW) {   // (in the warm Library: chapter 17's own word first, then his celebration line and his own talk in turn)
      if (this.game.room?.id !== LIB || this.c17.ev?.talkIsland?.(npc)) return this.game.room?.id === LIB;
      this._mw = (this._mw | 0) + 1;
      return this._mw % 2 === 1 ? c(['c18f_mw']) : false;
    }
    if (!WHO.has(id) || !this.place(id)) return false;   // (not at the market now: their own talk)
    if (id === ZOE || id === ARTHUR) {
      if (!f.c18_card) { this.market(npc); return true; }
      return c([id === ZOE ? 'c18f_zoe_again' : 'c18f_ar_again']);
    }
    if (id === VATTA) return c([VATTA_V[v]]);
    return c([AMBIENT[id]]);
  }
  // at the market: Zoé and Arthur, the verdict, stay a while; then the card
  market(npc) {
    const v = this.verdict();
    this._busy = true; npc?.engage?.();
    this.epi.chain([[ZOE, 'c18f_zoe_1'], [ARTHUR, 'c18f_ar_1'], [ZOE, ZOE_V[v]], ['hero', 'c18f_tw']], () => {
      npc?.release?.(); this._busy = false;
      if (!this.f.c18_card) this.card();
    });
  }

  // ---------------------------------------------------------------- the end card (the verdict's), once
  cardText() {
    const f = this.f, k = endVeskKey(f); if (!k) return null;
    const bl = this.story.inCampaign?.('survey') && !!f.wk_awake;   // (as the old card: Ballastra named where it was played)
    return (bl ? t('c18_end_text_bl', { vesk: t(k) }) : t('c18_end_text', { vesk: t(k) })) + '<br><br><small>' + t('ep_credit_gleb') + '</small>';
  }
  card() {
    const g = this.game, f = this.f, text = this.cardText();
    if (!text) return;
    f.c18_card = true;   // (saved before it shows: a reload never shows it twice)
    this.story.refreshCast(); g.updateObjective(); g.save(false);
    g.setState('ending');
    g.hud.show(false);
    document.querySelector('#ending h1').textContent = t('ep_end_title');
    document.querySelector('#ending p').innerHTML = text;
    g.showScreen('ending');
    g.audio.setMood?.('ending');
    this._card = true;
  }
  // "Keep exploring" (main.js explore → epilogue.js afterEnding): the island's music again
  afterCard() {
    if (!this._card) return;
    this._card = false;
    this.game.audio.setMood?.(this.game.room?.music || 'harbour');
  }

  // ---------------------------------------------------------------- the step, the stars, the journal, the Hint
  sub(e) {
    if (!this.on()) return '';
    return this.f.c18_card ? e.sub(true, 'c18f_obj_ok') : e.sub(false, 'c18f_obj');
  }
  targets() {
    if (!this.due()) return [];
    const g = this.game, room = g.room?.id;
    if (room === HALL) { const x = this.built(HALL)?.exits?.find((e) => e.room === 'p68'); return x ? [{ x: x.x, z: x.z }] : []; }
    if (room !== 'p68') return [];
    const z = this.epi.npc(ZOE);
    return z?.present ? [this.epi.starNpc(ZOE)] : this.R?.fest18 ? [this.R.fest18.site] : [];
  }
  journal() {
    if (!this.on()) return [];
    return [{ key: this.f.c18_card ? 'c18f_j_done' : 'c18f_j', done: !!this.f.c18_card }];
  }
  hint() {
    if (!FLOW613 || !this.due()) return null;
    const z = this.epi.npc(ZOE), S = this.R?.fest18?.site, here = this.game.room?.id === 'p68';
    const m = here && z?.present ? z.pos : S;
    return { id: 'c18fest:z', dir: 'h18f_z_dir', place: this.away() ? 'h18f_z_place_off' : 'h18f_z_place', sol: 'h18f_z_sol', mark: m ? { x: m.x, z: m.z } : null };
  }
}
