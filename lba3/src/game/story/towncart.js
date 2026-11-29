// TOWN-CART (P191 V1 stage 1; the stops and the switch: ../towncart.js): the service by input. Not a chapter: the director
// (index.js) asks it beside the chapter in progress, as it asks lifts69.js. At a stop, E opens the list of the other
// stops open now; a pick is a ride: travel.js travelTo with the stop as a Citadel travel point of mode 'cart' (the
// film: travelfilm.js), which moves him to the stop's landing and saves there. A Save & quit in the films loads him
// at the stop he left (the departure) or the one he reached (the arrival): travelTo's swap is the only move.
// No flag of its own: open() reads the story's own state, so an old save needs nothing.
import { travelTo } from '../travel.js';
import { CART191, CART_STOPS, buildCartStops } from '../towncart.js';
import '../text/towncart.js';

export class TownCart {
  constructor(story) {
    this.story = story; this.game = story.game;
    this.stops = CART191 ? CART_STOPS : [];
    if (CART191) buildCartStops(this.game);
  }
  // the service runs: the town's state 1 (walkers.js stageNow's rule: not chapter 1, not chapter 2
  // before the water, not the evacuation), Twinsen himself
  runs() {
    const g = this.game, S = this.story;
    if (!CART191 || g.hero?.body === 'zoe') return false;
    const ix = S.index;
    if (ix === 0 || (ix === 1 && !g.flags.c1_water)) return false;
    return S.cur?.key !== 'evacuation';
  }
  // (and he is out on Citadel: the stops are there)
  open() { return !this.game.room && this.runs(); }
  // a stop is open with the service (each is on ground he can walk to whenever it runs: towncart.js)
  stopOpen(s) { return this.open() && !!s; }
  // the other stops open from this one, in the line's order
  dests(from) { return this.stops.filter((s) => s !== from && this.stopOpen(s)); }
  // a stop as a Citadel travel point (travel.js travelTo, travelfilm.js mode 'cart')
  point(s) {
    return { id: 'cart_' + s.id, region: 'citadel', mode: 'cart', craft: 'cart', x: s.at.x, z: s.at.z, r: s.r, landing: { ...s.landing }, name: s.name,
      cart: { stand: s.stand, in: s.in, out: s.out } };
  }
  interactables(consider, dist) {
    if (!this.open()) return;
    for (const s of this.stops) if (this.dests(s).length) consider(dist(s.at.x, s.at.z), s.r, { kind: 'cartStop', stop: s, label: 'p_towncart' });
  }
  interact(it) {
    if (it.kind !== 'cartStop') return false;
    const g = this.game, from = it.stop, dests = this.dests(from);
    if (!dests.length) return true;
    const p0 = this.point(from);
    g.audio.play('select');
    g.openMenu('tc_title', dests.map((s) => ({ key: s.name, id: 'cart_' + s.id, stop: s, note: '' })), (o) => travelTo(g, this.point(o.stop), p0));
    return true;
  }
}
