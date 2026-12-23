// Zeelich's street twelve years on: the people and the small story of the places in src/game/zeelife.js. Not a
// chapter: the director (index.js) asks it after the chapter in progress, like Citadel's life (life.js), Baldino's
// workshop (workshop.js) and Kesh (kesh.js). Its state is flags prefixed zl_ (saved with the game).
//
// The Second Bake (from chapter 3 on, whenever Twinsen is on Zeelich; nothing on the main path depends on it):
// Mother Snuff bakes the street's bread in the old watch house, on the Joint Project's heat. Her oven is cold: the
// project's heat box shuts itself off when the flue can't breathe, and Bzizz the Mosquibee, who lands his nectar
// crates on the watch house's flat roof, has left one on the flue (unsigned crates stay on the stage: rules).
//   - Snuff, the heat box's red lamp or the hatch tell Twinsen; Bzizz says the crate is his and stays put.
//   - Up the guards' stair, a shove moves the crate off the flue (it stays on the roof: Bzizz is pleased); or the
//     magic ball knocks it off from the street (it falls and breaks: nectar on the grass, Bzizz is not). Either way the
//     heat box resets, the hatch glows, loaves go on the counter, the slate says FRESH BREAD.
//   - Snuff pays five kashes (one coin, owed until picked up: ChapterBase.reward); a roll at the hatch restores life;
//     Tavo carries the rolls to the depot.
// Lines change with the main story: chapter 3 before and after the shield drops, chapters 4–8 (the shuttles fly
// again), the council (chapter 9), the network (chapter 10) and after. The street folk's other lines carry the
// argument over the project's heat (Snuff, Bzizz and Mr Pelleck gain by it; Old Grumm and the west end wait; Oku
// would rather have his mills back), and the heat posts show who has it.
import { POP } from '../pop.js';
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import '../text/zeelife.js';
import { ZHOMES, ZH, zhomeDoors, zhomeExit } from '../zhomes.js';
import { hintWindow } from '../ch1718.js';   // (CH17-ENTRY: the council-of-both-worlds talk, chapters 9–16)
import { HEATBOX } from '../zeelife.js';
import { MillWork } from './millwork.js';   // (PLACES-164 §6: the old mill's work line, Dusa and her cart)
import { ZLiftCall } from './zliftcall.js';   // (ZPOLISH: the Cistern Rise's lift by hand between the story's beats)   // (HEAD-613 part 2: Fennick's heat box, on a stand of its own: fen_box follows it)
const TUPWASH = typeof location === 'undefined' || !/[?&]tupwash=old\b/.test(location.search);
// BZGROUND-613 (KNOWN-613 #10, tests/zeelich-life.mjs): Bzizz put back on his place by the story while up on the roof
// stays there (stepBzizz); ?bzground613=old: as before (he could fly 'down' from the street into the ground under it)
const BZGROUND613 = typeof location === 'undefined' || !/[?&]bzground613=old\b/.test(location.search);

// DOOR-CLEAR: a resident's stop never stands before a house door: 2.2 m out from it and 0.7 m either side of its middle
// (as the isles' dressing keeps it, zislands.js). A stop inside is moved sideways out of it, keeping where it faces
export function clearOfDoors(stops, Z) {
  const doors = (Z?.houseDoors || []).map((d, i) => ({ ...d, a: Z.houseFacing?.[i] ?? 0 }));
  return stops.map((s) => {
    for (const d of doors) {
      const fx = Math.sin(d.a), fz = Math.cos(d.a), dx = s.x - d.x, dz = s.z - d.z;
      const out = dx * fx + dz * fz, side = dx * fz - dz * fx;
      if (out < -0.2 || out > 2.2 || Math.abs(side) > 0.7) continue;
      const k = (side < 0 ? -1 : 1) * (1.05 - Math.abs(side));
      s = { ...s, x: s.x + fz * k, z: s.z - fx * k };
    }
    return s;
  });
}

const Z29_FOLK = ['zr_yarra', 'zr_tuppa', 'zr_brask'];
export class ZeelichLife extends ChapterBase {
  // (LAZY-REGIONS: Zeelich once it is built; never builds it — the street's state goes on it as it is built)
  get Z() { return this.game.regions?.built('zeelich'); }
  get L() { return this.Z?.life; }
  get mw() { return (this._mw ||= new MillWork(this)); }   // (PLACES-164 §6: story/millwork.js)
  idx(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  get open() { const i = this.idx('zeelich'); return i >= 0 && this.story.index >= i; }
  here() { return this.game.room?.id === 'zeelich' && !!this.L; }
  // where the street is in the main story: 'pre' / 'post' (chapter 3, before and after the shield drops) · 'mid'
  // (chapters 4–8: the shuttles fly again) · 'council' (9) · 'network' (10) · 'late' (after)
  phase() {
    const k = this.story.cur?.key, i = this.story.index;
    if (k === 'zeelich') return this.f.c2_shield ? 'post' : 'pre';
    if (k === 'council') return 'council';
    if (k === 'network') return 'network';
    return i > this.idx('network') ? 'late' : 'mid';
  }
  get off() { return !!this.f.zl_crate; }   // the crate is off the flue: the oven is hot
  // Twinsen up on the watch house (the roof, or the guards' stair above the first steps)
  up() { const h = this.game.hero.pos, w = this.L?.watch; return !!w && h.y > w.roofY - 3.1 && Math.hypot(h.x - w.flue.x, h.z - w.flue.z) < 6.5; }

  // ---------------------------------------------------------------- ZEELICH-DOORS: the houses inside (zhomes.js)
  // Lissa (Nara's niece, in the flower house) and Wenna (Oku's wife, at home): placed once their room is built
  npcDefs() {
    const at = (S) => (S ? { x: S.x, z: S.z, angle: S.a } : { x: 0, z: 0, angle: 0, pending: true });
    return [
      ...this.streetFolk(),
      ...this.mw.npcDefs(),
      { id: 'zh_lissa', name: 'n_zh_lissa', char: 'nara', color: '#f4c0d0', ...at(ZH.zh_nara?.npcSpots?.lissa) },
      { id: 'zh_wenna', name: 'n_zh_wenna', char: 'nara_b', color: '#e8c8a0', ...at(ZH.zh_oku?.npcSpots?.wenna) },
    ];
  }
  // ZEELICH-LIFE: three of the street's working people, on rounds (walkers.js Resident): Fennick the project's heat
  // fitter (the lit posts, the dark ones, the bakery's heat box, the feed under the street), Rezz the shuttle pilot
  // (grounded in chapter 3: on the bench by the pad, at his shuttle; away flying from chapter 4, back for the council's
  // checks in chapter 9), Oma who keeps the council's notices (the council door, the petition box, the street's tags)
  streetFolk() {
    const Z = this.Z, ox = Z?.group?.position.x ?? 2400, oz = Z?.group?.position.z ?? 0;
    const A = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);
    const S = (id, x, z, tx, tz, dur, act = 'stand', o = {}) => ({ id, x: ox + x, z: oz + z, a: A(x, z, tx, tz), dur, act, ...o });
    const pad = Z?.shuttlePad ? [Z.shuttlePad.x - ox, Z.shuttlePad.z - oz] : [-44, 8];
    const def = (id, char, color, speed, stops0, look = {}) => { const stops = Z ? clearOfDoors(stops0, Z) : stops0; return (Z ? { id, name: 'n_' + id, char, tint: '#ffffff', color, speed, ambient: true, x: stops[0].x, z: stops[0].z, angle: stops[0].a, round: stops, start: 0, ...look }
      : { id, name: 'n_' + id, char, tint: '#ffffff', color, ambient: true, x: 0, z: 0, angle: 0, pending: true, ...look }); };
    return [
      def('zr_fennick', 'worker_b', '#e8a040', 1.0, [
        S('fen_post1', 15.0, -5.6, 15.6, -6.4, [8, 12], 'tend'),
        HEATBOX.free ? S('fen_box', HEATBOX.x + 0.75, HEATBOX.z, HEATBOX.x, HEATBOX.z, [10, 14], 'tend') : S('fen_box', 14.6, -10.0, 13.56, -10.15, [10, 14], 'tend'),   // (HEAD-613 part 2: east of the box, facing it and the wall beyond)
        S('fen_feed', 16.9, 2.6, 16.0, 0, [6, 9]),
        S('fen_dark', -43.3, -6.3, -42.4, -7.2, [9, 13], 'tend'),
        S('fen_sw', -35.3, 6.5, -36.2, 7.5, [6, 9]),
      ]),
      def('zr_rezz', 'xil', '#80c0e8', 0.9, [
        S('rez_ship', pad[0] + 5.4, pad[1] + 0.6, pad[0], pad[1], [14, 20], 'browse'),
        S('rez_look', pad[0] + 6.2, pad[1] - 3.4, pad[0] + 30, pad[1] - 20, [8, 12]),
        S('rez_gate', -44.0, 1.6, -52, 0, [8, 12]),
      ]),
      // (DOOR-CLEAR: the notice board east of the council door and the petition box west of it were one leg of her
      //  round, and that leg crossed the door's front 1.5 m out: in chapter 9 she stood in the straight way in. Her stop
      //  at the box was inside the planter beside it, so she stopped wherever the planner put her, nearer the door. The
      //  box is reached from the tags now (down past the planter's door side, 1 m clear of the door's way in), and she
      //  leaves it north, to look the council house over from the street, before the notice board)
      def('zr_oma', 'archivist', '#c8b0e0', 0.85, [
        S('oma_door', -22.4, -5.7, -25.5, -8.4, [9, 13]),
        S('oma_fount', -21.6, 2.6, -24, 0, [6, 9]),
        S('oma_tag', -28.9, 6.8, -29.9, 8.0, [6, 9]),
        S('oma_box', -27.2, -6.7, -27.6, -8.4, [8, 11], 'put'),
        S('oma_look', -26.8, -1.8, -25.5, -8.4, [5, 8]),
      ]),
      // #29 third pass (docs/lba-maturity/ZEELICH-29.md §8): the east street's new houses get their people, each with a
      // job and a stake in the Sunbridge Project. Yarra keeps the east fruit stall (Twinsun fruit by shuttle: grounded in
      // chapter 3) and takes a basket to the depot's crews; Tuppa, a Wannie, moved up from the burrows into the small
      // domed house when the Project's heat warmed them (Old Grumm's complaint), hooded in the sun (CHARS-175), and
      // buys fruit at Yarra's stall; Brask paints and hangs the street's blade signs (emblems, no words: half the
      // street reads Esmer, half Twinsun's script). Their stops stand clear of the #29 pieces (zeelich29.js STOPS)
      def('zr_yarra', 'nara_b', '#7ac890', 0.9, [
        S('yar_stall', 19.8, -5.5, 19.8, -7.6, [12, 18], 'tend', { carry: null }),
        S('yar_call', 18.0, -4.2, 18.0, 0, [7, 10]),
        S('yar_depot', 13.6, 5.4, 12, 8, [6, 9], 'stand', { carry: 'basket' }),
      ], { colors: { tunic: '#3f8a66', tunicTrim: '#f2c45a', belt: '#7a4a2a' }, dress: 0 }),   // (dress 0: her own colours, no dress number taken from the others on nara_b; no kit piece: a draw each)
      def('zr_tuppa', 'zmole2_h', '#d8a070', 0.8, [
        // (TUPWASH-2312, the local agents, 23.12, row 451: the line is hung at z 6.7 (the south house's post is too near its own
        //  spot), and she stood 0.2 m from it with a cloth through her hood: 1.1 m before it now. ?tupwash=old)
        S('tup_wash', -1.6, TUPWASH ? 5.6 : 6.5, -1.6, TUPWASH ? 6.7 : 7.6, [12, 18], 'tend', { carry: null }),
        S('tup_house', 2.4, 9.0, 2.4, 11.8, [9, 13]),
        S('tup_fruit', 22.0, -5.3, 20.6, -7.6, [6, 9], 'browse', { carry: 'basket' }),
      ]),
      def('zr_brask', 'oku_b', '#e0c890', 1.0, [
        S('bra_north', 5.4, -7.8, 5.15, -9.2, [10, 14], 'tend'),
        S('bra_tower', 31.4, -6.9, 30.75, -8.3, [10, 14], 'tend'),
        S('bra_hall', 32.8, 7.6, 32.15, 9.2, [10, 14], 'tend'),
      ], { colors: { tunic: '#e8dcc4', tunicTrim: '#3a6a80', pants: '#5a6a8a' }, dress: 0 }),
    ];
  }
  // Gleb the Chronicler on Zeelich's street (story/npcs179.js gleb(): from chapter 6, 'pass', on; not after the ending)
  glebHere() { const i = this.idx('pass'); return i >= 0 && this.story.index >= i && this.story.cur?.key !== 'home'; }
  folkHere(id) {
    const ph = this.phase();
    if (id === 'zr_rezz') return ph === 'pre' || ph === 'post' || ph === 'council';   // (grounded, or the council checks every departure)
    if (Z29_FOLK.includes(id)) return !!this.Z?.z29;   // (#29's houses built: zeelich29.js sets R.z29; ?zeelich29=old: the street as it was, without them)
    return true;
  }
  place(id) {
    if (id.startsWith('zm_')) return this.mw.place(id);
    if (id.startsWith('zr_')) {
      const n = this.npc(id);
      if (!n?.ambient) return undefined;
      if (!this.open || !this.folkHere(id)) { n.away = 'zl'; return null; }
      if (n.away === 'zl') { n.away = null; return n.reset(); }
      return undefined;
    }
    const S = id === 'zh_lissa' ? ZH.zh_nara?.npcSpots?.lissa : id === 'zh_wenna' ? ZH.zh_oku?.npcSpots?.wenna : undefined;
    if (!id.startsWith('zh_')) return undefined;
    if (!this.open) return null;
    return S ? { x: S.x, z: S.z, a: S.a } : undefined;   // (the room not built yet: she waits hidden)
  }
  // the street's doors that lead in (from chapter 3); Baldino's workshop also in the chapters that offer no door of
  // their own to it (4–8, after the network: the test pair, his fee tin)
  doors() {
    const Z = this.Z;
    if (!this.open || !Z) return [];
    const out = zhomeDoors(Z);
    const cur = this.story.cur?.doors?.() || [];
    if (Z.workshopDoor && this.game.regions.has('workshop') && !cur.some((d) => d.room === 'workshop')) out.push({ region: 'zeelich', x: Z.workshopDoor.x, z: Z.workshopDoor.z, r: 0.9, room: 'workshop' });
    return out;
  }
  exitTo(to) { return zhomeExit(to, this.Z); }
  // a door kept shut on purpose, with its reason (the council house between hearings, the mills, the project's huts);
  // not where a door of the story's is live
  closedDoors() {
    const Z = this.Z; if (!Z) return [];
    const live = [...(this.story.cur?.doors?.() || []), ...this.doors()].filter((d) => d.region === 'zeelich');
    return (Z.closedDoors || []).filter((d) => !live.some((e) => Math.hypot(e.x - d.x, e.z - d.z) < 2.2));
  }
  // the rooms' state from the story: Nara's crates held while the shuttles are grounded; Snuff's oven
  applyHomes() {
    const held = this.phase() === 'pre' || this.phase() === 'post', hot = this.off;
    if (ZH.zh_nara?.setHeld && this._held !== held) { this._held = held; ZH.zh_nara.setHeld(held); }
    if (ZH.zh_bakery?.setOven && this._hot !== hot) { this._hot = hot; ZH.zh_bakery.setOven(hot); }
  }

  // ---------------------------------------------------------------- state → world
  applyFlags() {
    if (this.bz) this.bzHome();   // (POPULATION: Bzizz back at his place on a load)
    const f = this.f;
    if (f.zl_crate && !f.zl_done) f.zl_done = true;   // (a save made while it fell)
    this.applyStreet();
    if (this.mw.build()) this.mw.apply();   // (PLACES-164 §6: the cart and the sack as the flags have them)
    this.settleOwed('zl_owe', 'coin', 5, 'zl_toast_owed');
  }
  // the watch house as the flags have it (on a load; on Zeelich's build after it)
  applyStreet() {
    const L = this.L; if (!L) return;
    const f = this.f;
    L.watch.setCrate(f.zl_crate || 'flue');
    L.watch.setOven(this.off);
    this._ph = null; this.push();
    this.target();
  }
  regionBuilt(ids) { if (ids.includes('zeelich')) { this.applyStreet(); this.mw.build(); } if (ids.some((i) => ZHOMES.includes(i))) { this._held = this._hot = null; this.applyHomes(); } }
  // what follows the main story: Nara's crates wait by the pad only while the project grounds the shuttles (ch. 3)
  push() {
    const L = this.L; if (!L) return;
    const ph = this.phase();
    if (ph !== this._ph) {
      this._ph = ph; const grounded = ph === 'pre' || ph === 'post';
      L.flowers.setVisible(grounded);
      // (the user, 6.11, of Citadel: "Vesk's ship is already in the harbour in the opening, not logical": here, three
      //  shuttles circled over Zeelich in chapter 3 while the crates by the pad read HELD, the shuttles grounded. They
      //  fly from chapter 4, when the island routes open, travel.js)
      for (const s of this.Z?.traffic || []) s.visible = !grounded;
    }
  }
  // the crate as a target for the magic ball (thrown from the street, or anywhere): only while it sits on the flue
  target() {
    const Z = this.Z, L = this.L;
    if (!Z || !L || this._tgt) return;
    const me = this, w = L.watch;
    this._tgt = {
      r: 0.9, zl: true,
      get x() { return w.crateAt().x; }, get y() { return w.crateAt().y; }, get z() { return w.crateAt().z; },
      get done() { return !(me.open && w.crate === 'flue'); },
      onHit() { me.knock(); },
    };
    Z.ballTargets.push(this._tgt);
  }
  // where a street folk stands once the oven is hot (asked by chapter2.js for Zeelich's folk)
  spot(id) {
    if (id === 'ztri2' && this.off && this.L) return this.L.watch.tavo;
    return null;
  }
  journal() {
    const f = this.f;
    return [
      { key: 'zl_j_oven', done: !!f.zl_done, show: f.zl_ask || f.zl_bz || f.zl_done },
      { key: 'zl_j_paid', done: !!f.zl_paid, show: f.zl_done },
    ].filter((l) => l.show).map(({ key, done }) => ({ key, done }));
  }

  // ---------------------------------------------------------------- interaction
  get zlift() { return (this._zlift ??= new ZLiftCall(this.story)); }
  interactables(consider, dist) {
    this.zlift.interactables(consider, dist);
    const rid = this.game.room?.id;
    if (this.open && ZHOMES.includes(rid)) { for (const l of ZH[rid]?.looks || []) consider(dist(l.x, l.z), l.r, { kind: 'zhlook', key: l.key, label: 'p_look' }); return; }
    if (rid === 'zeelich' && this.Z) {
      const y = this.game.hero.pos.y;
      for (const d of this.closedDoors()) if (Math.abs(y - d.y) < 1.6) consider(dist(d.x, d.z), 1.6, { kind: 'zhshut', key: d.key, label: 'p_door' });
      if (this.open && Math.abs(y - 6.0) < 1.0) for (const d of this.doors()) if (d.prompt) consider(dist(d.x, d.z), 1.3, { kind: 'zhenter', room: d.room, label: 'p_door' });
    }
    if (!this.open || !this.here()) return;
    const L = this.L, w = L.watch, f = this.f, y = this.game.hero.pos.y;
    if (y > w.roofY - 0.4) {
      consider(dist(w.flue.x, w.flue.z), 1.45, w.crate === 'flue' ? { kind: 'zlshove', label: 'p_shove' } : { kind: 'zlflue', label: 'p_look' });
      return;
    }
    if (y > w.roofY - 3.0 && Math.hypot(this.game.hero.pos.x - w.stairMid.x, this.game.hero.pos.z - w.stairMid.z) < 3) return;   // (on the stair)
    consider(dist(w.hatch.x, w.hatch.z), 1.35, { kind: 'zlhatch', label: f.zl_done ? 'p_roll' : 'p_look' });
    consider(dist(w.heatbox.x, w.heatbox.z), 1.2, { kind: 'zlbox', label: 'p_look' });
    for (const p of L.posts) if (p.tag) consider(dist(p.x, p.z), 1.25, { kind: 'zltag', tag: p.tag, label: 'p_look' });
    consider(dist(L.burrow.vent.x, L.burrow.vent.z), 1.3, { kind: 'zlburrow', label: 'p_look' });
    if (this.phase() === 'pre' || this.phase() === 'post') consider(dist(L.flowers.x, L.flowers.z), 1.4, { kind: 'zlnara', label: 'p_look' });
  }
  interact(it) {
    if (this.zlift.interact(it)) return true;
    const g = this.game, f = this.f, h = g.hero, w = this.L?.watch;
    const say = (keys, done) => { this.chain(keys.map((k) => (Array.isArray(k) ? k : ['hero', k])), done); return true; };
    switch (it.kind) {
      case 'zlhatch': {
        if (f.zl_done) { if (h.hp < h.maxHp) { h.hp = Math.min(h.maxHp, h.hp + 3); g.audio.play('heal'); } return say(['zl_roll']); }
        const first = !f.zl_hatchSeen; f.zl_hatchSeen = true; f.zl_ask = true;
        return say([...(first ? ['zl_hatch_1'] : []), 'zl_hatch_cold', 'zl_hatch_hint'], () => g.save(false));
      }
      case 'zlbox': f.zl_ask = f.zl_ask || !f.zl_done; return say([f.zl_done ? 'zl_box_green' : 'zl_box_red']);
      case 'zlflue': return say(['zl_flue_hot']);
      case 'zltag': return say(['zl_tag_' + it.tag]);
      case 'zlburrow': return say(['zl_burrow']);
      case 'zlnara': return say(['zl_flowers']);
      case 'zhshut': g.audio.play('doorLocked'); return say([it.key]);
      case 'zhenter': g.audio.play('doorIn'); g.walkNext = true; g.enterRoom(it.room); g.walkNext = false; return true;   // (as a door walked into: main.js)
      case 'zhlook': return say([this.lookKey(it.key)]);
      case 'zlshove':
        h.act('use', 0.8, () => {
          if (this.off) return;
          f.zl_crate = 'shoved'; f.zl_done = true; w.setCrate('shoved'); g.audio.play('thump');
          this.heat('zl_shoved');
        }, 0.4);
        return true;
    }
    return false;
  }
  // a look inside the houses: some say what changed (the crates, the oven)
  lookKey(k) {
    const held = this.phase() === 'pre' || this.phase() === 'post';
    if (k === 'zh_nara_crates') return held ? 'zh_nara_crates' : 'zh_nara_crates_gone';
    if (k === 'zh_bak_oven') return this.off ? 'zh_bak_oven_hot' : 'zh_bak_oven';
    if (k === 'zh_bak_racks') return this.off ? 'zh_bak_racks_full' : 'zh_bak_racks';
    return k;
  }
  // the ball knocks the crate off the roof: it falls and breaks on the grass
  knock() {
    const g = this.game, f = this.f, w = this.L.watch;
    if (this.off || w.crate !== 'flue') return;
    f.zl_crate = 'broken'; f.zl_done = true;
    g.audio.play('hitWood');
    w.fall(() => {
      const b = w.broken;
      g.audio.play('break');
      g.particles.burst(b.x, g.physics.groundAt(b.x, b.z) + 0.3, b.z, '#f0a828', 18, 2.2);
      this.heat(null, true);
    });
  }
  // the heat box resets: the hatch glows, loaves on the counter, Tavo comes for the rolls
  heat(first, fell = false) {
    const g = this.game, w = this.L.watch;
    w.setOven(true);
    g.audio.play('bonus');
    this.story.refreshCast();
    const lines = [];
    if (fell) lines.push(['zbee1', 'zl_bz_nectar'], ['hero', 'zl_knocked']);
    if (first) lines.push(['hero', first]);
    // on the roof the heat box is somewhere below; from the street (the ball way) he sees its lamp
    lines.push(['hero', this.up() ? 'zl_draws' : 'zl_draws_st'], ['zmole2', 'zl_snuff_warm']);
    this.chain(lines, () => { g.save(false); });
  }

  // ---------------------------------------------------------------- people (asked before the chapter)
  talkFirst(npc) {
    if (!this.open || (!this.here() && !ZHOMES.includes(this.game.room?.id))) return false;
    if (this.mw.talk(npc)) return true;
    // (PLOT-CONSISTENCY: as ferry.js and yearslate.js, the chapters inside the shell talk as the network's: 'late''s quiet
    //  ground only once it is over, in the epilogue. Nara's and Oku's own turn below still asks the phase itself)
    const g = this.game, f = this.f, id = npc.def.id, ph0 = this.phase(), ph = ph0 === 'late' && this.story.cur?.key !== 'home' ? 'network' : ph0;
    const c = (lines, done) => { this.chain(lines.filter(Boolean), done); return true; };
    // one of a list, a different one each time
    const pick = (key) => { const a = t(key); return Array.isArray(a) ? a[(f['zl_n_' + key] = ((f['zl_n_' + key] ?? -1) + 1) % a.length)] : a; };
    const one = (spk, key) => { g.say('n_' + spk, [pick(key)], null, this.speaker(spk)); return true; };
    const pk = (base) => base + '_' + (ph === 'late' ? 'network' : ph === 'post' ? 'pre' : ph);   // (shared line sets)
    // (THE SECOND SHIFT, part 2: Mill Lane's Kell and Brel after the ending have their own word from the lift's thread —
    //  Kell's at his bread in this bakehouse, story/zeelift.js; their epilogue lines there were never reached: a later
    //  chapter's talk does not go through chapter 3's, and they said their generic idle lines)
    // (KELL-LINES: the same for Kell and Irsa in every chapter after the third but the council's (chapter 9 has its own
    //  Mill Lane talk, story/zeelift.js KellThread): their later words, picked by the flags chapter 3's own talk reads.
    //  Only in a game that played the lift (zt_v); one that never did keeps their idle lines, as Brel keeps his)
    const ck = this.story.cur?.key, lift = this.story.chapters[this.idx('zeelich')]?.lift;
    const later = this.story.index > this.idx('zeelich') && ck !== 'council' && !!lift?.on;
    if (((id === 'zl_kell' || id === 'zl_brel') && ck === 'home') || ((id === 'zl_kell' || id === 'zl_irsa') && later)) return !!lift?.talk(npc);
    switch (id) {
      case 'zmole2':   // Mother Snuff
        if (f.zl_done && !f.zl_paid) {
          if (this.ownFirst(npc)) return true;   // (TALK-ORDER: waits behind the chapter's own talk, base.js pendingTalk)
          const b = f.zl_crate === 'broken';   // (the ball way: the crate fell on her grass, nobody was on her roof)
          return c([['zmole2', !f.zl_ask ? (b ? 'zl_snuff_paynoask_b' : 'zl_snuff_paynoask') : b ? 'zl_snuff_pay_b' : 'zl_snuff_pay']], () => {
            f.zl_paid = true;
            this.reward('zl_owe', 'coin', 1, npc.pos.x, npc.pos.y + 1.2, npc.pos.z, { pop: true, value: 5 });
            g.save(false);
          });
        }
        if (f.zl_done) return one('zmole2', pk('zl_snuff_after'));
        // (she points him to the stair: she is talked to from the street only, never from her roof or the stair,
        // which are too high above her or out of reach: Game.findInteractable, TALK_ABOVE)
        if (!f.zl_ask) return c([['zmole2', 'zl_snuff_1'], ['zmole2', 'zl_snuff_i_' + ph], ['zmole2', 'zl_snuff_2']], () => { f.zl_ask = true; g.save(false); });
        // asked already: what the street talks about now, then the flue
        return c([['zmole2', 'zl_snuff_i_' + ph], ['zmole2', 'zl_snuff_wait']]);
      case 'zbee1':    // Bzizz
        if (f.zl_done && !f.zl_bzThanks) return this.ownFirst(npc) || c([['zbee1', f.zl_crate === 'broken' ? 'zl_bz_broken' : 'zl_bz_shoved']], () => { f.zl_bzThanks = true; g.save(false); });
        if (f.zl_done) return one('zbee1', pk('zl_bz_after'));
        if (!f.zl_bz) return c([['zbee1', 'zl_bz_1'], ['zbee1', 'zl_bz_2']], () => { f.zl_bz = true; g.save(false); });
        return c([['zbee1', 'zl_bz_i_' + (ph === 'post' ? 'pre' : ph)], ['zbee1', 'zl_bz_wait']]);
      case 'ztri1': return one('ztri1', pk('zl_pel'));     // Mr Pelleck
      case 'zr_fennick': case 'zr_rezz': case 'zr_oma': {   // (a resident on a round: it stops and turns while it talks)
        // (CH17-ENTRY: in chapters 9–16 Oma, who keeps the council's notices, passes on the talk of a council of both
        //  worlds, once; ?ch1718=old none)
        if (id === 'zr_oma' && hintWindow(this.story) && !f.c17_h_oma) {
          if (this.ownFirst(npc)) return true;   // (TALK-ORDER: behind the chapter's own talk, base.js)
          npc.engage?.(); f.c17_h_oma = true;
          return c([['zr_oma', 'c17_h_oma']], () => npc.release?.());
        }
        const k = { zr_fennick: 'zr_fen_', zr_rezz: 'zr_rez_', zr_oma: 'zr_oma_' }[id] + (ph === 'post' ? 'pre' : id === 'zr_rezz' && ph !== 'council' ? 'pre' : ph);
        npc.engage?.();
        g.say('n_' + id, [pick(k)], () => npc.release?.(), npc);
        return true;
      }
      // #29 third pass: the east street's people, by phase. Once Gleb the Chronicler is on the street (NPCS-179: chapter 6
      // on), Yarra says once that he wrote her prices down (zl_yarGleb, a new flag: an old save simply has not heard it)
      case 'zr_yarra': case 'zr_tuppa': case 'zr_brask': {
        const base = { zr_yarra: 'zr_yar_', zr_tuppa: 'zr_tup_', zr_brask: 'zr_bra_' }[id], k = base + (ph === 'post' ? 'pre' : ph);
        const gleb = id === 'zr_yarra' && !f.zl_yarGleb && this.glebHere();
        npc.engage?.();
        g.say('n_' + id, [gleb ? t('zr_yar_gleb') : pick(k)], () => npc.release?.(), npc);
        if (gleb) f.zl_yarGleb = true;
        return true;
      }
      case 'zh_lissa': return one('zh_lissa', 'zh_lissa_' + (ph === 'post' ? 'pre' : ph));
      case 'zh_wenna': {   // (MILLS: the braked mills while they stand; once Twinsen has let them go, the street as before)
        const ch3 = this.story.chapters[this.idx('zeelich')], braked = ch3?.millsBraked?.() > 0, back = !!ch3?.millsBack?.();
        return one('zh_wenna', 'zh_wenna_' + ((ph === 'pre' || ph === 'post') && back ? 'pre' : ph === 'pre' && braked ? 'braked' : ph === 'post' ? 'braked' : ph));
      }
      case 'zmole1': return one('zmole1', pk('zl_grumm')); // Old Grumm
      case 'ztri2': return f.zl_done ? one('ztri2', 'zl_tavo_done') : false;   // Tavo (his idle lines until then)
      // Nara and Oku when no chapter needs them (chapters 4–8 and after the network; after the ending they have their
      // own word about it: story/epilogue.js EPILOGUE-HOME)
      case 'nara': return (ph0 === 'mid' || ph0 === 'late') && this.story.cur?.key !== 'home' ? one('nara', 'zl_nara') : false;
      // (MILLS: Oku remembers whether the brakes came off the same day: chapter2.js millsBack)
      case 'oku': return (ph0 === 'mid' || ph0 === 'late') && this.story.cur?.key !== 'home' ? one('oku', this.story.chapters[this.idx('zeelich')]?.millsBack?.() ? 'zl_oku_back' : 'zl_oku') : false;
    }
    return false;
  }

  // ---------------------------------------------------------------- per frame
  // POPULATION (the user's population pass, 5.12: "noticing that a Mosquibee can reach a landing Twinsen cannot"): Bzizz
  // lands his nectar crates on the watch house's flat roof, the roof Twinsen reaches only by the guards' stair. Now and
  // then he flies up to it: a buzz and a rise, across, his feet set down on the roof deck beside the crates; he looks
  // them over, and flies back down to his place by the watch house. Not while Twinsen is close to him, talking or in a
  // scene; nothing saved: a load or a scene puts him back at his place. ?pop=old: he stands where he always stood
  stepBzizz(dt) {
    const n = this.npc('zbee1'), W = this.L?.watch, g = this.game;
    if (!POP || !n?.present || !W || n.region && n.region !== 'zeelich') return;
    const B = (this.bz ||= { st: 'ground', t: 9 + Math.random() * 6 }), h = g.hero;
    const near = Math.hypot(h.pos.x - n.pos.x, h.pos.z - n.pos.z) < 4.5;
    if (n.talking || n.listenTo) { if (B.st !== 'ground' && B.st !== 'roof') this.bzHold(n, B); return; }
    // (BZGROUND-613: the story's cast put him back on his place in the street — Story.refreshCast, when a region near is
    //  built, unpins him — while his flight still read the roof. Every flight frame pins him, so unpinned off the ground
    //  means he stands at his place: his flight is over. He went on 'down' from the street, to the ground under a top a
    //  metre below his feet: the island's underside, 12 m under the street, where no one could talk to him (TALK_ABOVE)
    //  until he flew again; tests/zeelich-life.mjs "that was a flue?" missed him that way)
    if (BZGROUND613 && B.st !== 'ground' && n.pinY == null) { n.rig.fly = 0; B.st = 'ground'; B.t = 22 + Math.random() * 12; return; }
    const home = W.bzizz, c = W.crateAt?.() || W.flue;
    // where he sets down: on the roof, a metre and a half from the flue on the side away from the crate
    const roof = () => { const ux = W.use.x - W.flue.x, uz = W.use.z - W.flue.z, l = Math.hypot(ux, uz) || 1; return { x: W.flue.x + (ux / l) * 1.5, y: W.roofY, z: W.flue.z + (uz / l) * 1.5, a: Math.atan2(c.x - W.flue.x - (ux / l) * 1.5, c.z - W.flue.z - (uz / l) * 1.5) }; };
    B.t -= dt;
    if (B.st === 'ground') {
      if (B.t > 0 || near) return;
      const y0 = n.pos.y;
      B.from = { x: n.pos.x, y: y0, z: n.pos.z }; B.to = roof(); B.st = 'up'; B.k = 0; B.dur = 2.6;
    } else if (B.st === 'roof') {
      if (B.t > 0) return;
      B.from = { x: n.pos.x, y: n.pos.y, z: n.pos.z }; B.to = { x: home.x, y: g.physics.groundAt(home.x, home.z, (BZGROUND613 ? Math.max(B.from.y, W.roofY) : B.from.y) - 1), z: home.z, a: home.a }; B.st = 'down'; B.k = 0; B.dur = 2.4;
    }
    if (B.st === 'up' || B.st === 'down') {
      B.k = Math.min(1, B.k + dt / B.dur);
      const k = B.k, e = k * k * (3 - 2 * k), F = B.from, T = B.to;
      // a rise off the ground, across above the parapet's height, and a short drop onto the place
      const lift = Math.sin(Math.PI * Math.min(1, k * 1.1)) * 1.6;
      const x = F.x + (T.x - F.x) * e, z = F.z + (T.z - F.z) * e, y = F.y + (T.y - F.y) * Math.min(1, e * 1.25) + lift;
      n.pinY = y; n.pos.set(x, y, z);
      const want = k < 0.85 ? Math.atan2(T.x - F.x, T.z - F.z) : T.a ?? n.angle;
      n.angle = n.angle + Math.atan2(Math.sin(want - n.angle), Math.cos(want - n.angle)) * Math.min(1, dt * 6);
      n.rig.fly = k < 0.93 ? 1 : (1 - k) / 0.07;
      if (k === 1) {
        n.rig.fly = 0; n.angle = n.targetAngle = T.a ?? n.angle;
        if (B.st === 'up') { B.st = 'roof'; B.t = 10 + Math.random() * 6; n.pinY = T.y; n.pos.y = T.y; g.audio.play('put', T); }
        else { B.st = 'ground'; B.t = 22 + Math.random() * 12; n.pinY = null; n.pos.y = T.y; }
      }
      if (!B.snd) { B.snd = true; g.audio.play('buzz', n.pos); }
      if (k === 1) B.snd = false;
      n.sync?.();
    }
  }
  // spoken to in the air: he hovers where he is until the talk ends (the beat goes on), then carries on
  bzHold(n, B) { n.pinY = n.pos.y; n.rig.fly = 0.6; }
  // a scene, a load, another room: back at his place on the ground
  bzHome() {
    const n = this.npc('zbee1'), W = this.L?.watch;
    this.bz = null;
    if (!n || !W) return;
    n.rig.fly = 0;
    if (n.pinY != null) { n.pinY = null; n.placeAt?.({ x: W.bzizz.x, z: W.bzizz.z, a: W.bzizz.a }); }
  }
  update(dt) {
    this.zlift.update(dt);
    this.mw.tick();
    this.applyHomes();
    this.story.chapters[this.idx('zeelich')]?.lift?.kellBread?.();   // (THE SECOND SHIFT, free play: Kell's loaf at the bakehouse: story/zeelift.js)
    if (!this.L) return;
    this.push();
    const g = this.game, L = this.L;
    if (!this.here() || g.state !== 'play') { if (this.bz && g.state !== 'pause' && g.state !== 'dialog') this.bzHome(); return; }
    this.stepBzizz(dt);
    // the flue breathes once the oven is hot; the moles' vent always does
    if (this.off && L.watch.crate !== 'falling') {
      this.puffT = (this.puffT || 0) - dt;
      if (this.puffT <= 0) { this.puffT = 0.55; const p = L.watch.flue; g.particles.burst(p.x, p.y + 0.15, p.z, '#f4ece4', 2, 0.5); }
    }
    this.ventT = (this.ventT || 0) - dt;
    if (this.ventT <= 0) { this.ventT = 0.9; const v = L.burrow.vent; g.particles.burst(v.x, v.y, v.z, '#f8f0f4', 1, 0.35); }
  }
}
