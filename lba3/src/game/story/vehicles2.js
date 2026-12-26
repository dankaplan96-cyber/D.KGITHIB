// VEHICLES-2 (P191 stage 2; the stops, the ways and the switch: ../vehicles2.js; docs/lba-maturity/VEHICLES2-191.md):
// Hesk's yacht line on Desert Island and Doran's boat on Citadel, by input. Not a chapter: the director (index.js) asks
// it beside the chapter in progress, as it asks the town cart (towncart.js). At a stop, E opens the list of the line's
// other stops; a pick is a ride: travel.js travelTo with the stop as a travel point of mode 'yacht' or 'boat' (the films:
// travelfilm.js), which moves him to the stop's landing and saves there. The first ride from the owner's own berth has
// his one line first (flags v2_yacht, v2_boat: off in every older save).
//
// When they run (no save field: read from the story's own state):
//   the yacht   chapter 5 (Steam and Sand) from the plan at Kesh (c5_planned: Hesk is at his berth from then) until Hesk
//               goes to the glider (c5_glider: he is in the hall from then, and nobody drives); and after the story
//               (the epilogue and free play: Hesk is back at his berth). Closed in chapter 4 (his own rides there, as
//               before: talk to him), before the plan in chapter 5, in chapters 6-9 (he is in the Hamalayi, then gone),
//               in chapter 10 (he flies the glider) and in the expanded campaign's chapters.
//   the boat    chapter 2 (the Project) until Doran agrees to fly the project's ship (c1_ship: he goes to the spaceport),
//               and after the story; and only while Doran stands on Citadel by his harbour (not walking off). Closed in
//               chapter 1 (asleep until the bell; the first walk teaches the town), in chapters 3-12 (he is on Zeelich,
//               Desert Island, then out of the story; chapter 8's boats are the evacuation's: this line takes no part).
//   both        Twinsen himself only (not Zoé's segments), out in the area of the line.
// In chapter 5 and later the yacht is parked at Kesh, by Hesk (an older save may have left it at the camp or the dig:
// it is brought home, c4_yacht 'village', as Hesk's round in chapter 5 already has it).
import { travelTo } from '../travel.js';
import { VEH2, BOATBYE, YACHT_STOPS, BOAT_STOPS, routeOf, rotOf, boatWays, buildBoatStage } from '../vehicles2.js';
import { DESERT } from '../desert.js';
import '../text/vehicles2.js';

const ox = DESERT.x, oz = DESERT.z;
const toW = ([x, z]) => [x + ox, z + oz];
// the yacht's stops in world metres
const YACHT = YACHT_STOPS.map((s) => ({ ...s, line: 'yacht', at: { x: s.at.x + ox, z: s.at.z + oz }, landing: { ...s.landing, x: s.landing.x + ox, z: s.landing.z + oz },
  stand: toW(s.stand), in: s.in.map(toW), out: s.out.map(toW), post: s.post && { x: s.post.x + ox, z: s.post.z + oz } }));
const BOAT = BOAT_STOPS.map((s) => ({ ...s, line: 'boat' }));
// (the riders' places aboard, in the craft's own frame: +x its bow. The yacht: Twinsen on his feet in the cockpit forward
//  of the mast; Hesk on the bench behind it, port of the boom, the sheet by his hand (a big Grobo at the helm in front
//  hid Twinsen from the departure's camera). The boat: Twinsen low on the middle thwart, to one side of the furled
//  sail's boom over it; Doran standing in the stern on his nets, aft of the boom's end)
const SEATS = {
  yacht: { hero: { seat: [0.7, 0.72, 0], anim: 'idle' }, crew: { npc: 'hesk', seat: [-0.95, 0.47, -0.25], anim: 'sit' } },
  boat: { hero: { seat: [0.0, -0.15, 0.4], anim: 'sit' }, crew: { npc: 'doran', seat: [-2.2, 0.12, -0.25], anim: 'idle' } },
};

export class Lines {
  constructor(story) {
    this.story = story; this.game = story.game;
    this.yacht = VEH2 ? YACHT : [];
    this.boat = VEH2 && !BOATBYE ? BOAT : [];   // (BOAT-BYE: ../vehicles2.js)
    this.routes = {};
    if (VEH2) buildBoatStage(this.game);
  }
  get f() { return this.game.flags; }
  npc(id) { return this.game.npcs?.find((n) => n.def?.id === id) || null; }
  idx(key) { return this.story.chapters.findIndex((c) => c.key === key); }

  // ---------------------------------------------------------------- when they run
  yachtRuns() {
    const g = this.game, f = this.f, key = this.story.cur?.key;
    if (!VEH2 || g.hero?.body === 'zoe') return false;
    if (key === 'steam') return !!f.c5_planned && !f.c5_glider;
    return key === 'home';
  }
  boatRuns() {
    const g = this.game, f = this.f, key = this.story.cur?.key;
    if (!VEH2 || BOATBYE || g.hero?.body === 'zoe') return false;
    if (key === 'project') { if (f.c1_ship) return false; } else if (key !== 'home') return false;
    // (Doran on Citadel, by his harbour: where the story has him, or standing by his boat after a ride)
    const n = this.npc('doran'), p = n?.placed;
    return !!(n?.present && p && Math.hypot(p.x - (-118), p.z - 45) < 6 && Math.hypot(n.pos.x - p.x, n.pos.z - p.z) < 20);
  }
  open(line) {
    const g = this.game;
    if (line === 'yacht') { const D = g.regions?.built?.('desert'); return g.room?.id === 'desert' && !!D?.yacht?.group && !!this.npc('hesk')?.present && this.yachtRuns(); }
    return !g.room && !!g.world?.fishingBoat && this.boatRuns();
  }
  stops(line) { return line === 'yacht' ? this.yacht : this.boat; }
  dests(from) { return this.stops(from.line).filter((s) => s !== from); }

  // ---------------------------------------------------------------- the yacht at home (chapter 5 on)
  applyFlags() {
    if (!VEH2) return;
    const f = this.f, si = this.idx('steam');
    if (si < 0 || this.story.index < si || !f.c4_yacht || f.c4_yacht === 'village') return;
    f.c4_yacht = 'village';
    this.game.regions.whenBuilt('desert', (D) => D.yacht?.placeAt('village'));
  }
  // (also as the chapter moves on in play: chapter 4's last ride may have left it at the camp)
  home() {
    if (this.f.c4_yacht && this.f.c4_yacht !== 'village' && this.yachtRuns()) this.applyFlags();
  }

  // ---------------------------------------------------------------- a stop as a travel point
  route(key, pts) { return (this.routes[key] ??= routeOf(pts)); }
  point(s) {
    const g = this.game, line = s.line, base = { id: line + '_' + s.id, mode: line, craft: 'line', x: s.at.x, z: s.at.z, r: s.r, landing: { ...s.landing }, name: s.name };
    if (line === 'yacht') {
      const D = g.regions.built('desert'), mark = this.npc('hesk')?.placed || D?.npcSpots?.hesk;
      const n = s.in.length;
      return { ...base, region: 'desert', local: true,
        line: { kind: 'yacht', region: 'desert', parked: () => D?.yacht?.group || null, home: !!s.home, water: false, ...SEATS.yacht,
          stand: { x: s.stand[0], z: s.stand[1], rot: rotOf(s.in[n - 2], s.in[n - 1]) },
          in: this.route('y_in_' + s.id, s.in), out: this.route('y_out_' + s.id, s.out),
          crewOff: s.home && mark ? { x: mark.x, z: mark.z, a: mark.a ?? 0, way: [] } : null } };
    }
    // the boat: her ways from where she is parked (read once: she lies at her mooring for good)
    const W = g.world, B = W.fishingBoat;
    if (!this.berth) {
      B.updateWorldMatrix(true, false);
      const e = B.matrixWorld.elements, rot = Math.atan2(-e[2], e[0]);   // (her bow's +x in the world: rotation.y)
      this.berth = { x: e[12], z: e[14], rot, ...boatWays(e[12], e[14]) };
    }
    const Bh = this.berth, home = s.id === 'harbour', mark = this.npc('doran')?.placed;
    const toLight = this.route('b_toLight', Bh.toLight), toHarbour = this.route('b_toHarbour', Bh.toHarbour);
    return { ...base, region: 'citadel',
      line: { kind: 'boat', region: 'citadel', parked: () => B, home, water: true, ...SEATS.boat,
        stand: home ? { x: Bh.x, z: Bh.z, rot: Bh.rot } : { x: s.stand[0], z: s.stand[1], rot: -Math.PI / 2 },
        in: home ? toHarbour : toLight, out: home ? toLight : toHarbour,
        // (in chapter 2 he is put straight on his place at the film's end: his walk to the spaceport, c1_radio, starts
        //  from there, and from the leg's tip it would cross the crates and the slip)
        crewOff: home && s.crewOff && this.story.cur?.key === 'home' ? { ...s.crewOff } : null,
        onHide: (on) => W.mooring?.setHidden?.(on) } };
  }

  // ---------------------------------------------------------------- by input
  interactables(consider, dist) {
    for (const line of ['yacht', 'boat']) {
      if (!this.stops(line).length || !this.open(line)) continue;
      if (line === 'yacht') this.home();
      for (const s of this.stops(line)) consider(dist(s.at.x, s.at.z), s.r, { kind: 'lineStop', stop: s, label: line === 'yacht' ? 'p_yachtline' : 'p_doranboat' });
    }
  }
  interact(it) {
    if (it.kind !== 'lineStop') return false;
    const g = this.game, from = it.stop, line = from.line, dests = this.dests(from);
    if (!this.open(line) || !dests.length) return true;
    const p0 = this.point(from);
    g.audio.play('select');
    g.openMenu(line === 'yacht' ? 'yl_title' : 'bt_title', dests.map((s) => ({ key: s.name, id: line + '_' + s.id, stop: s, note: '' })), (o) => {
      const go = () => travelTo(g, this.point(o.stop), p0);
      // (the owner's one line, the first time he takes Twinsen from his own berth, where he stands)
      const flag = line === 'yacht' ? 'v2_yacht' : 'v2_boat', who = line === 'yacht' ? 'hesk' : 'doran', n = this.npc(who);
      if (from.home && !this.f[flag] && n?.present && this.story.cur?.chain && Math.hypot(n.pos.x - g.hero.pos.x, n.pos.z - g.hero.pos.z) < 12) {
        this.story.cur.chain([[who, line === 'yacht' ? 'yl_hesk_first' : 'bt_doran_first']], () => { this.f[flag] = 1; go(); });
      } else go();
    });
    return true;
  }
}
