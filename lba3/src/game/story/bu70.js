// BU-70 (#70, P144b; docs/lba-maturity/BU-70.md): the Temple of Bù's upper hall and the old landing pad on Desert Island,
// twelve years on (the places: src/game/bu70.js). Not a chapter: the director (index.js) asks it beside the chapter in
// progress, as it asks offwall.js. Everything is behind ?bu70=new; without the switch this module has no people, no
// doors and no things, and only answers the hall's way out (a save made inside loads either way).
//
// From chapter 4 on (nothing here is on the main path; no main-path flag is read for a gate):
//   The upper hall (room 'buhall', in by its front in the ridge south of the dig): Odo, Port Ludo's old temple guide,
//     at his ticket window; Vera, the Project's core keeper, at her sorting table while the Project's crew works the
//     dig (chapter 4, chapter 5 until the order), then her note. The tour map, the chalk board, the stair that always
//     ended in rock. Once chapter 4 is behind us (the lower temple opened: c4_seals3) the stair is cleared from below and
//     leads down into the lower temple (temple.js R.up), and back up.
//   The old landing pad: Dunya dries dates on it and lives in the lean-to; her son Tobi wants the beacon lit, as it was
//     "when a ship was coming". The magic ball against its mast lights it; Dunya thanks him (a few kashes). Optional:
//     its only aftermath is the lamp, lit from then on, and what the three say about it.
// State (new flags only; an old save has none and finds the pad's lamp dark): bu70_ask (Tobi asked), bu70_lit (the
//   beacon lit), bu70_paid (Dunya's thanks given).
import { boxOf } from '../said2612.js';
import { t } from '../i18n.js';
import { whereOf } from '../journal613.js';   // (JOURNAL-613: where each section takes place)
import { ChapterBase } from './base.js';
import { BU70, BUT_DOOR } from '../bu70.js';
import { ROOMS161 } from '../rooms161.js';   // (ROOMS-161 step 2: the temple at LBA2's size, temple161.js)
import { T161_ROOMS, PARK_DOOR, spotOf } from '../temple161plan.js';
import { KIT2312 } from '../npckit179.js';   // (CHARROUND-2312: one hat on Odo's head, the body's own, in straw)
import { P170 } from '../park170.js';   // (PARK-170: Odo's line about the corner he tends)

export const BU70_PAY = 10;
const CAST = [
  { id: 'bu_odo', char: 'farmerA', colors: { tunic: '#b8603a', tunicTrim: '#f2d8a0', pants: '#6a5a4a', belt: '#4a3020', ...(KIT2312 ? { hat: '#e8cf7a' } : {}) }, kit: KIT2312 ? [] : ['strawHat'], color: '#f0c090' },
  { id: 'bu_vera', char: 'archivist', colors: { tunic: '#4a7a8a', tunicTrim: '#e8c070', pants: '#3a4a52' }, kit: ['roundSpecs', 'notebook'], color: '#a8d8e8' },
  { id: 'bu_dunya', char: 'lharWoman', colors: { tunic: '#c86a3a', tunicTrim: '#f2e2b0', belt: '#6a3a1a', pants: '#c86a3a' }, kit: ['strawHat'], color: '#ffb890' },
  { id: 'bu_tobi', char: 'desertkid', colors: { tunic: '#6a9ac8', tunicTrim: '#f2e2b0', belt: '#c86a3a', pants: '#8a6a4a' }, kit: [], color: '#b8e0ff' },
];
const IDS = CAST.map((c) => c.id);

export class Bu70 extends ChapterBase {
  ix(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  at(key) { const i = this.ix(key); return i >= 0 && this.story.index >= i; }
  get open() { return BU70 && this.at('dig'); }
  // the stair between the hall and the lower temple: once chapter 4 is behind us and the lower temple was opened
  get down() { return this.open && this.story.index > this.ix('dig') && !!this.f.c4_seals3; }
  // (ROOMS-161 step 2) the steel doors between downstairs and the ship hall: open once the temple was opened from the dig
  // (the temple is only reachable after that; kept on the flag should the Hacienda's water way open later: ORDER-162)
  get steel() { return BU70 && !!this.f.c4_seals3; }
  get D() { return this.game.regions?.built?.('desert') || null; }
  get P() { return this.D?.bu70 || null; }
  built(id) { return this.game.regions?.built?.(id) || null; }
  able() { const b = this.game.hero.body; return !b || b === 'twinsen'; }
  ck() { return this.story.cur?.key; }
  // the Project's crew at work: chapter 4, chapter 5 until Dallan's order (storylife.js crew)
  crew() { const k = this.ck(); return k === 'dig' || (k === 'steam' && !this.f.c5_planned); }
  // Kesh's state (story/kesh.js lifePhase: dry · wet · steam · after · evac · net · home)
  phase() { return this.story.kesh?.open ? this.story.kesh.lifePhase() : null; }

  // ================================================================ the cast
  npcDefs() {
    if (!BU70) return [];
    return CAST.map((c, i) => ({ id: c.id, name: 'n_' + c.id, char: c.char, colors: c.colors, dress: 0, kit: c.kit, color: c.color, x: 0, z: -90 - i * 2, angle: 0 }));
  }
  place(id) {
    if (!IDS.includes(id)) return undefined;
    if (!this.open) return null;
    if (id === 'bu_odo' || id === 'bu_vera') {
      if (id === 'bu_vera' && !this.crew()) return null;
      const s = this.built('buhall')?.npcSpots?.[id.slice(3)];
      return s ? { x: s.x, z: s.z, a: s.a, anim: null, track: null } : null;
    }
    const s = this.P?.spots?.[id.slice(3)];
    return s ? { x: s.x, z: s.z, a: s.a, y: this.P.padY, anim: null, track: null } : null;
  }

  // ================================================================ the world from the flags
  decorate() { this.apply(); }
  regionBuilt() { this.apply(); }   // (the director refreshes the cast after it: main.js regionReady)
  applyFlags() { this.apply(); }
  apply() {
    const P = this.P;
    if (P && !this._targeted) { this._targeted = true; this.target(); }
    P?.setBeacon?.(!!this.f.bu70_lit);
    const d = this.down;
    this.built('buhall')?.down?.setOpen(d);
    this.built('butemple')?.up?.setOpen(d);
    this._down = d;
    const s = this.steel; this.built('butemple')?.steel?.setOpen(s); this.built('bu_ship')?.steel?.setOpen(s); this._steel = s;
    const o = ROOMS161 && this.open; P?.setParkOpen?.(o); this.D?.dp3?.setWellOpen?.(o); this._park = o;
  }
  update() {
    if (!BU70) return;
    if (this.down !== this._down || this.steel !== this._steel || (ROOMS161 && this.open) !== this._park) this.apply();   // (the chapter moved on while he was here)
  }
  // the beacon's mast as the ball's mark: struck anywhere from head height to the lamp (a tall cylinder, as Tali's bell)
  target() {
    const D = this.D, P = this.P, me = this, g = this.game, B = P.beacon;
    D.ballTargets.push({
      x: B.x, z: B.z, r: 0.6, material: 'machine', result: 'switch', bu70: true,
      get y() { return Math.max(B.y0, Math.min(B.y1, g.ball?.pos?.y ?? B.y1)); },
      get done() { return !me.open || !!me.f.bu70_lit || !me.able(); },
      onHit() { me.lit(); },
    });
  }
  lit() {
    const g = this.game, f = this.f;
    if (f.bu70_lit) return;
    f.bu70_lit = true;
    this.P?.setBeacon(true);
    g.audio.play('heal');
    g.hud.toast('bu70_toast_lit');
    const tobi = this.npc('bu_tobi');
    if (tobi?.present && Math.hypot(tobi.pos.x - g.hero.pos.x, tobi.pos.z - g.hero.pos.z) < 18) this.chain([['bu_tobi', f.bu70_ask ? 'bu_tb_lit' : 'bu_tb_lit_alone']], () => g.save(false));
    else g.save(false);
  }

  // ================================================================ doors: the hall's front (outdoors), its way out
  doors() {
    if (!this.open) return [];
    const P = this.P; if (!P?.door) return [];
    const out = [{ region: 'desert', x: P.door.x, z: P.door.z, r: BUT_DOOR.r, room: 'buhall' }];
    // (ROOMS-161 step 2: the way in from Temple-Park, and the park's well down into the shaft under it)
    // (DESERT-1812 D6: the low door under the stair is taken from the forecourt's floor only, not from the flights or the
    //  block's top over it: STUCK-218's rule)
    if (ROOMS161 && P.park) out.push({ region: 'desert', x: P.park.x, z: P.park.z, r: PARK_DOOR.r, room: 'buhall', spawn: spotOf('park'), ...(PARK_DOOR.out && P.parkY != null ? { y: P.parkY, yTol: 0.8 } : {}) });
    const wd = this.D?.dp3?.wellDoor; if (ROOMS161 && wd) out.push({ region: 'desert', x: wd.x, z: wd.z, r: wd.r, room: 'bu_well' });
    return out;
  }
  // (answered with or without the switch: a save made in the hall comes out before its front)
  exitTo(to) {
    if (to === 'bu161-park' || to === 'bu161-well') {   // (ROOMS-161 step 2: out by the park's door, up the well's rope)
      const o = this.game.rooms.desert.group.position, w = this.game.rooms.desert.dp3?.well;
      // (DESERT-1812 D6: LBA2's landing before the low door under the stair, PARK_DOOR.out; ?desert1812=old as before)
      const L = PARK_DOOR.out, park = L ? { room: 'desert', x: o.x + L.x, z: o.z + L.z, a: 0 } : { room: 'desert', x: o.x + PARK_DOOR.x, z: o.z + PARK_DOOR.z + 1.8, a: 0 };
      return to === 'bu161-well' && w ? { room: 'desert', x: w.x, z: w.z + 0.5, a: 0 } : park;
    }
    if (to !== 'bu70-out') return null;
    // (as dig.js's bu-out: read through game.rooms, so a load in a chapter that does not build the island has it built
    //  behind the exit's black first: main.js checkDoors probe)
    const o = this.game.rooms.desert.group.position;
    return { room: 'desert', x: o.x + BUT_DOOR.x, z: o.z + BUT_DOOR.z - 1.4, a: Math.PI };
  }

  // ================================================================ reads in the hall
  interactables(consider, dist) {
    const g = this.game;
    if (!this.open || !(g.room?.id === 'buhall' || (ROOMS161 && T161_ROOMS.includes(g.room?.id))) || !this.able()) return;
    for (const r of g.room.reads || []) {
      if (r.id === 'bu_table' && this.crew()) continue;   // (her note, only once she has gone)
      if (r.y != null && Math.abs(g.hero.pos.y - r.y) > 1.2) continue;   // (ROOMS-161: a read on another of the temple's levels)
      consider(dist(r.x, r.z), r.r, { kind: 'bu70_read', id: r.id, x: r.x, z: r.z, label: 'p_read' });
    }
  }
  interact(it) {
    if (it?.kind !== 'bu70_read') return false;
    const g = this.game;
    g.audio.play('paper');
    const key = it.id === 'bu_stair' ? (this.down ? 'bu_stair_open' : 'bu_stair') : it.id === 'bu161_steel' && this.steel ? 'bu161_steel_open' : this.story.t163?.halls?.readKey(it.id) ?? it.id;   // (TEMPLEHALLS-2212: its boards say what is true now)
    g.say(boxOf(key), [t(key)]);
    return true;
  }

  // ================================================================ the people
  talkFirst(npc) {
    const id = npc?.def?.id, g = this.game, f = this.f;
    if (!IDS.includes(id) || !this.able()) return false;
    const c = (lines, done) => { npc.engage?.(); this.chain(lines.map((l) => (Array.isArray(l) ? l : [id, l])), () => { npc.release?.(); done?.(); }); return true; };
    const cyc = (list) => { const k = '_c' + id, n = (this[k] = ((this[k] ?? -1) + 1)); return list[n % list.length]; };
    const p = this.phase();
    switch (id) {
      case 'bu_odo': {
        if (p === 'evac') return c(['bu_od_evac']);
        if (p === 'home') return c(['bu_od_home']);
        if (p === 'net') return c(['bu_od_net']);
        // (PARK-170: his corner of the park, after his tours' end; ?park170=old as before)
        const out = P170 ? ['bu_od_0', 'bu_od_1', 'bu_od_sweep', 'bu_od_2'] : ['bu_od_0', 'bu_od_1', 'bu_od_2'];
        if (this.down) out.push('bu_od_open');
        if (f.bu70_lit) out.push('bu_od_beacon');
        if (p === 'steam' && this.crew()) return c([cyc(['bu_od_steam', ...out])]);   // (Vera's warm cores: while she is here)
        return c([cyc(out)]);
      }
      case 'bu_vera': {
        if (this.ck() === 'steam') return c([cyc(['bu_vr_steam', 'bu_vr_0'])]);
        return c([cyc(['bu_vr_0', 'bu_vr_1', 'bu_vr_2'])]);
      }
      case 'bu_tobi': {
        if (f.bu70_lit) return c([cyc(['bu_tb_after', 'bu_tb_after2'])]);
        if (!f.bu70_ask) return c(['bu_tb_ask1', 'bu_tb_ask2'], () => { f.bu70_ask = true; g.save(false); });
        return c([cyc(['bu_tb_wait', 'bu_tb_hint'])]);
      }
      case 'bu_dunya': {
        if (f.bu70_lit && !f.bu70_paid) return c(['bu_du_thanks1', 'bu_du_thanks2'], () => {
          f.bu70_paid = true;
          const h = g.hero; h.coins += BU70_PAY; g.audio.play('coin'); g.hud.toast('bu70_toast_paid', { n: BU70_PAY }); g.hud.stats?.(h);
          g.save(false);
        });
        if (p === 'evac') return c(['bu_du_evac']);
        if (p === 'home') return c([f.bu70_lit ? 'bu_du_home_lit' : 'bu_du_home']);
        if (p === 'steam') return c([cyc(['bu_du_steam', 'bu_du_0'])]);
        return c([cyc(f.bu70_lit ? ['bu_du_lit', 'bu_du_0', 'bu_du_1'] : ['bu_du_0', 'bu_du_1', 'bu_du_2'])]);
      }
    }
    return false;
  }

  // ================================================================ the journal
  journal() {
    const f = this.f;
    if (!BU70 || !(f.bu70_ask || f.bu70_lit)) return [];
    return [{ where: whereOf('desert'), title: t('bu70_j_title'), lines: [{ key: 'bu70_j_1', done: !!f.bu70_lit }, ...(f.bu70_lit ? [{ key: 'bu70_j_2', done: !!f.bu70_paid }] : [])] }];
  }
}
