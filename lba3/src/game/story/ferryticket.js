// FERRYTICKET-2112 (the owner, 21.12, a photo of the harbour's "Ferry: where to?" menu: "This doesn't work well. I want
// you to have to buy a real ticket with money and then go to the boat, as in the second game"). The harbour's ferry
// (Citadel's harbour ⇄ Desert Island's quay, and ⇄ Port-Belooga from chapter 8: travel.js, its routes and gates
// unchanged) is taken as in LBA2:
//   1. the ticket: Ines at the harbour office (the ticket office, ticket.js) sells a ticket for each crossing open from
//      Citadel now, FARE kashes. It is carried (the inventory: "Ferry Ticket: Desert Island"), up to CARRY of each.
//      Short of kashes, she says so and lets him have it on credit (owed, ft_owe): the story's crossings (chapter 4's
//      ferry back, chapter 17's to Principal Island) never wait on money. What is owed is paid with the next ticket he
//      can pay for twice over.
//   2. the stop's board: E reads its timetable: where it sails, and where tickets are sold (or that his ticket is good).
//      It opens no menu and sails no one.
//   3. the gangway: Marlo, the ferry's deckhand, stands by her gangway wherever she lies. Talked to, he takes the ticket
//      (one line) and the crossing's film plays to the ticket's place (travelTo from the stop: the same film, landing
//      and save as the old menu). No ticket on Citadel while the office sells: he sends him to Ines.
//   4. the way back: on Desert Island's quay and Port-Belooga's pier (and on Citadel while the office is shut, chapter
//      8), Marlo sells the crossing on the spot; short of kashes, "Pay next time" and aboard. Nobody is stranded.
//   In chapter 5 (the Project has requisitioned the ferry) there is no route: no deckhand, and the desert's stop reads its
//   chained gate as before (story/islands.js). The story's own crossings (travelfilm.js storyJourney), Doran's boat line,
//   the yacht, the gliders, the shuttles and the map's labels are not touched.
//   The old cabin ticket (story/shops.js sh_ticket, "the deck is free") is folded in: a save carrying some has as many
//   Desert Island tickets.
// ?ferryticket=old: the stop's menu sails him, as before (story/islands.js), the cabin ticket on sale.
// Nothing here reads the hull's shape: Marlo's spots are the piers' own (SPOT), and the boat is only asked whether it is
// moored and shown (the ferry model may change: the berths stay).
// State: flags ft_ (saved with the game): ft_desert, ft_p68 (tickets carried), ft_owe (crossings owed), ft_met (Ines's
// first word said).
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import { destinations, travelTo, regionOf } from '../travel.js';
import { FERRYTICKET } from '../ferrytext.js';
import '../text/ferryticket.js';

export const FT = FERRYTICKET;
export const FARE = 3;
export const CARRY = 3;
// the stop in each region, and the ticket for each place a ticket from Citadel goes to
const STOP = { citadel: 'citadel_ferry', desert: 'desert_ferry', p68: 'p68_pier' };
export const TICKET = { desert_ferry: 'ft_desert', p68_pier: 'ft_p68' };
// Marlo's dress (DRESS-1's roles only: farmerA's body, the line's colours: a white jersey, navy trousers, a red cap)
const HAND = { tunic: '#f2efe6', tunicTrim: '#24406a', pants: '#24406a', belt: '#5a3a1a', hat: '#b0302c', shoes: '#2a2a30' };

export class FerryTicket extends ChapterBase {
  npcDefs() {
    if (!FT) return [];
    return [{ id: 'ft_hand', name: 'n_ft_hand', char: 'farmerA', colors: HAND, dress: 0, color: '#e8a890', x: -120, z: 49, angle: 0 }];
  }
  // ---------------------------------------------------------------- where things are
  // the ferry stop of the region he is in (indoors: the region outside), with its crossings open now
  stopHere() {
    const g = this.game, T = g.travel; if (!T) return null;
    const p = T.points[STOP[regionOf(g)]];
    return p ? { p, dests: destinations(g, p) } : null;
  }
  // the ferry moored at a stop (Citadel's in the world, the others in their built regions), or null
  boat(p) {
    const g = this.game;
    if (p.id === 'citadel_ferry') return g.world?.ferry || null;
    const R = g.regions ? g.regions.built(p.region) : g.rooms?.[p.region];
    return R?.ferry || null;
  }
  // Marlo's spot at a stop: on the pier or quay beside the moored ferry, off the way from the stop to the landing;
  // facing the stop (where people come from). Fixed to the stop (the pier's own place), not to the hull
  spotAt(p) {
    const o = SPOT[p.id]; if (!o) return null;
    const x = p.x + o.dx, z = p.z + o.dz;
    return { x, z, a: Math.atan2(p.x - x, p.z - z) };
  }
  // where he stands now (null: not on the ferry's line here now)
  spot() {
    if (!FT) return null;
    const s = this.stopHere(); if (!s || !s.dests.length) return null;
    const b = this.boat(s.p); if (!b?.group?.visible) return null;
    return this.spotAt(s.p);
  }
  place(id) {
    if (id !== 'ft_hand') return undefined;
    const s = this.spot();
    return s ? { x: s.x, z: s.z, a: s.a } : null;
  }
  hand() { const n = this.npc('ft_hand'); return n && n.present && !n.away ? n : null; }
  // is the harbour office selling? (Ines at work: not in the evacuation, story/shops.js)
  officeOpen() { const S = this.story.shops; return !!S && S.open('ticket') && this.able(); }
  able() { const b = this.game.hero.body; return b !== 'zoe' && b !== 'worker'; }
  // the tickets held for crossings from this stop (they are Citadel's: on the far side the fare is paid to Marlo)
  tickets(dests, p) { const f = this.f; return p?.id !== 'citadel_ferry' ? [] : dests.filter((d) => (f[TICKET[d.point.id]] || 0) > 0); }
  label(d) { return t(d.point.name); }

  // ---------------------------------------------------------------- each frame: Marlo follows the ferry
  update() {
    if (!FT) return;
    const n = this.npc('ft_hand'); if (!n) return;
    const g = this.game;
    if (g.trans || g.state === 'dialog' || g.cine) return;
    if ((this._t = (this._t || 0) + 1) % 15) return;   // (four times a second is enough)
    const s = this.spot(), key = s ? `${s.x.toFixed(2)},${s.z.toFixed(2)}` : '';
    if (key === this._at && n.present === !!s) return;
    this._at = key;
    n.setPresent(!!s); n.placed = s;
    if (s) n.placeAt(s);
  }
  applyFlags() {
    const f = this.f;
    if (!FT) return;
    // (the old cabin tickets: as many Desert Island tickets; story/shops.js sells no cabin ticket with the switch on)
    if (f.sh_ticket > 0) { f.ft_desert = Math.min(CARRY, (f.ft_desert || 0) + f.sh_ticket); f.sh_ticket = 0; }
    this._at = null;
  }
  items() {
    if (!FT) return [];
    const f = this.f, out = [];
    for (const k of ['ft_desert', 'ft_p68']) if (f[k] > 0) out.push({ id: k, icon: 'fticket', n: f[k] });
    return out;
  }

  // ---------------------------------------------------------------- the board and the gangway
  interactables(consider, dist) {
    if (!FT) return;
    const g = this.game, T = g.travel; if (!T || !this.able()) return;
    const region = g.room ? (g.room.outdoor ? g.room.id : null) : 'citadel'; if (!region) return;
    const p = T.points[STOP[region]];
    if (!p || p.region !== region) return;
    const dests = destinations(g, p); if (!dests.length) return;
    consider(dist(p.x, p.z), p.r, { kind: 'ftBoard', point: p, label: 'p_read' });
    // (Marlo answers himself; with nobody at the gangway — never expected — its foot boards as he would)
    if (!this.hand()) { const s = this.spotAt(p); if (s && this.boat(p)?.group?.visible) consider(dist(s.x, s.z), 1.6, { kind: 'ftGangway', point: p, label: 'p_ferry' }); }
  }
  interact(it) {
    if (!FT) return false;
    if (it.kind === 'ftBoard') return this.readBoard(it.point);
    if (it.kind === 'ftGangway') return this.gangway(it.point, null);
    if (it.kind === 'sh_note' && it.key === 'sh_tk_closed') { this.game.say('', [t('ft_tk_closed')]); return true; }   // (the office's card in the evacuation)
    return false;
  }
  readBoard(p) {
    const g = this.game, dests = destinations(g, p), d = dests.map((q) => this.label(q)).join(' · ');
    const have = this.tickets(dests, p).length > 0;
    const key = have ? 'ft_board_ticket' : p.id === 'citadel_ferry' && this.officeOpen() ? 'ft_board_office' : 'ft_board_hand';
    g.audio.play('paper');
    g.say('', [t(key, { d })]);
    return true;
  }
  talkFirst(npc) {
    if (!FT || !this.able()) return false;
    const id = npc.def.id;
    if (id === 'ft_hand') { const s = this.stopHere(); if (!s || !s.dests.length) return false; return this.gangway(s.p, npc); }
    if (id === 'ines' && this.officeOpen() && npc.present && !npc.away) return this.office(npc);
    return false;
  }
  // at the gangway: a ticket taken, or one sold here, or (Citadel, the office open) sent to Ines
  gangway(p, npc) {
    const g = this.game, f = this.f, dests = destinations(g, p);
    if (!dests.length) return false;
    const who = npc ? 'ft_hand' : 'narrator';
    npc?.engage?.();
    const done = () => npc?.release?.();
    const board = (d, key) => this.chain([[who, key]], () => { done(); g.save(false); travelTo(g, d.point, p); });   // (the film from this stop: travel.js)
    const held = this.tickets(dests, p);
    if (held.length) {
      const take = (d) => { const k = TICKET[d.point.id]; f[k] = Math.max(0, (f[k] || 0) - 1); board(d, 'ft_hand_take'); };
      if (held.length === 1) { take(held[0]); return true; }
      g.audio.play('select');
      done();
      g.openMenu('ft_title_board', held.map((d) => ({ key: d.point.name, id: d.point.id, point: d.point, d, note: 'ft_note_have' })), (o) => take(o.d));
      return true;
    }
    if (p.id === 'citadel_ferry' && this.officeOpen()) { this.chain([[who, 'ft_hand_office']], done); return true; }
    // sold here: the crossing at once
    this.chain([[who, 'ft_hand_sell']], () => {
      done();
      g.audio.play('select');
      g.openMenu('ft_title_hand', dests.map((d) => ({ key: d.point.name, id: d.point.id, point: d.point, d, note: 'ft_note_fare' })), (o) => {
        const h = g.hero;
        if (h.coins >= FARE) {
          h.coins -= FARE; g.audio.play('coin');
          const paid = this.settle();
          g.hud.stats?.(h);
          board(o.d, paid ? 'ft_hand_paid' : 'ft_hand_sold');
        } else { f.ft_owe = (f.ft_owe || 0) + 1; board(o.d, 'ft_hand_free'); }
      }, { purse: true });
    });
    return true;
  }
  // what is owed, paid while he has a fare to spare after this one: true when anything was
  settle() {
    const f = this.f, h = this.game.hero;
    let n = 0;
    while ((f.ft_owe || 0) > 0 && h.coins >= FARE) { h.coins -= FARE; f.ft_owe--; n++; }
    if (!f.ft_owe) delete f.ft_owe;
    return n > 0;
  }
  // the harbour office: Ines's word, then the crossings open from Citadel now
  office(npc) {
    const g = this.game, f = this.f, from = g.travel?.points?.citadel_ferry, dests = from ? destinations(g, from) : [];
    npc.engage?.();
    const done = () => npc.release?.();
    if (!dests.length) { this.chain([['ines', 'ft_ines_none']], done); return true; }
    const first = !f.ft_met;
    this.chain([['ines', first ? 'ft_ines_hi' : 'ft_ines_again']], () => {
      f.ft_met = true;
      done();
      g.audio.play('select');
      g.openMenu('ft_title_office', dests.map((d) => ({ key: d.point.name, id: d.point.id, point: d.point, d, note: 'ft_note_fare' })), (o) => {
        const k = TICKET[o.d.point.id], h = g.hero;
        if (!k) return;
        if ((f[k] || 0) >= CARRY) { g.audio.play('deny'); this.chain([['ines', 'ft_ines_full']]); return; }
        let line = 'ft_ines_sold';
        if (h.coins >= FARE) { h.coins -= FARE; g.audio.play('coin'); if (this.settle()) line = 'ft_ines_paid'; }
        else { f.ft_owe = (f.ft_owe || 0) + 1; line = 'ft_ines_short'; }
        f[k] = (f[k] || 0) + 1;
        g.hud.stats?.(h);
        g.hud.toast('sh_toast_carry', { n: t('it_' + k), c: f[k] });
        g.save(false);
        this.chain([['ines', line]]);
      }, { purse: true });
    });
    return true;
  }
}
// where Marlo stands, from each stop (metres): Citadel, on the pier's leg by the ferry's gangway; Desert Island, on the
// arm's east side south of the moored ferry (0.6 m in from its edge, 1.6 m off the walk from the stop to the landing, 2.7 m from Doran's rope);
// Port-Belooga, on the pier's east side by the ferry's middle (1.4 m off its centre line). Measured in the probe pictures
// (docs/lba-maturity/FERRYTICKET-2112.md)
const SPOT = { citadel_ferry: { dx: -10.65, dz: 3.35 }, desert_ferry: { dx: 0.4, dz: 8.8 }, p68_pier: { dx: 1.4, dz: -4.5 } };
