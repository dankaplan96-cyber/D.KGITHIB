// LIFE-165 phase B, the Water Office (docs/lba-maturity/LIFE-165.md, `office` item 4 and mini-boss B3): the quest
// "The Refund Form" and the meter drone. Not a chapter: the director (index.js) asks it beside phase A (life165.js).
//   - the claim: Gilbert's own refund claim (the Project's meter billed his hot well water as heat delivered); Mira
//     won't stamp it without a reading. The district meter in her hall reads normal ("Figures don't lie.");
//   - B3, the meter drone: a Project warden drone left to read the mains, in the mains room. The game's own Drone (its
//     aim line, its shot, clearShot), hp 3. It fires only where his ball could come back along the same line (a door
//     frame shields both ways). Its weak point is the cool-down after each shot: a ball or a blow lands
//     then (one per cool-down), and glances off at any other time. Leashed to the mains room, the corridor and the
//     museum hall's north half (OFFICE161 A, B1, B2, C's north half); it does not see Twinsen outside them, so Mira's
//     hall, the reception, the street door and Gilbert's counter stay out of the fight. No door shuts. A lost fight
//     is the game's own Game Over → Retry: the room's autosave at the street door, the drone back by the mains;
//   - its reading drum, dropped where it falls (on a later visit: by the mains), shows the mains billed as heat. Mira
//     stamps the claim and keeps the drum on her desk as EXHIBIT A; Gilbert pays 5 kashes, "an advance on my refund"
//     (the refund itself is still the epilogue's, ep_gilbert).
// Window: chapters 4–7 (dig … observatory). The office has no street door in those chapters otherwise; it is opened
// here (doors()). The drone exists only while the office is the scene in that window and is not beaten; gone from
// chapter 8. The hand-ins (Mira's stamp, Gilbert's kashes) still work after the window once the drum is in hand.
// Flags: only l165_of1 (the claim heard), l165_of2 (the meter read), l165_of3 (the drum taken), l165_of4 (1 stamped,
// 2 paid) and l165_b_drone (beaten). The fight's state is never saved. Nothing on the main path depends on any of it.
// `?life165=old` or `?life165b=old`: none of it (the door stays shut in chapters 4–7 as before).
import * as THREE from 'three';
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import { LIFE165_ON } from '../life165.js';
import { Drone } from '../enemies.js';
import { koGone } from '../death.js';
import { OFFICE161 } from '../rooms161b.js';
import { MAT, rbox, cyl, plane } from '../props.js';
import '../text/life165b.js';

export const LIFE165B = typeof location === 'undefined' || !/[?&]life165b=old\b/.test(location.search);
// FIGHT-1812 (PLAY-1812, the local agent's play: "the cool-down is a tiny white puff at 1080p; nothing teaches the rule
// before the first wasted throw"): the vent opens with a hiss and a ring of steam, then a thick plume with a blue-white
// core while it is open; the first vent of a visit says: now. ?fight1812=old as before
const F1812 = typeof location === 'undefined' || !/[?&]fight1812=old\b/.test(location.search);

const O = OFFICE161;
const ID = 'l165b_drone';
const PAY = 5;
// the arena (plan metres): the mains room, the corridor, the museum hall's north half (its middle: the leash)
const MID = (O.C[1] + O.C[3]) / 2;
const ARENA = [O.A, O.B1, O.B2, [O.C[0], O.C[1], O.C[2], MID]];
const HOME = [4.8, 5.2], PATROL = [[3.2, 4.2], [6.2, 4.2], [6.2, 6.4], [3.2, 6.4]];
const DRUM_AT = [4.4, 6.0];               // (the drum on a later visit: by the mains, on the floor)
const METER = [26.2, 27.6];               // (the district meter's plinth in Mira's hall)
const DESK = [21.6 + 0.55, 30.3 + 0.2];   // (Mira's desk: EXHIBIT A)
const BALL_R = 0.14;                      // (his ball's radius: actors.js)

// the meter drone: the game's warden drone, hit only in the cool-down after a shot (one hit each), three hits
class MeterDrone extends Drone {
  constructor(game, def) { super(game, def); this.openT = 0; }
  update(dt) {
    const was = this.state;
    super.update(dt);
    if (!this.alive || !this.present) { this.openT = 0; return; }
    if (was === 'windup' && this.state === 'chase' && this.rig.anim === 'fire') {
      this.openT = Math.max(0.6, this.coolT);   // (it fired: the cool-down opens)
      if (F1812) { const g = this.game, y = this.pos.y + this.hover + 0.3; g.audio.play('steam', this.pos); g.particles.burst(this.pos.x, y, this.pos.z, '#f4fbff', 22, 3.4); g.particles.burst(this.pos.x, y, this.pos.z, '#8fe0ff', 10, 2.2); this.def.onVent?.(); }
    } else this.openT = Math.max(0, this.openT - dt);
    // (its tell: it vents while it cools, the moment to hit it)
    if (F1812 && this.openT > 0) {
      const g = this.game, y = this.pos.y + this.hover + 0.35;
      if (Math.random() < dt * 30) g.particles.burst(this.pos.x, y, this.pos.z, '#f4fbff', 3, 2.0);
      if (Math.random() < dt * 14) g.particles.burst(this.pos.x, y - 0.1, this.pos.z, '#8fe0ff', 2, 1.2);
    } else if (this.openT > 0 && Math.random() < dt * 16) this.game.particles.burst(this.pos.x, this.pos.y + this.hover + 0.35, this.pos.z, '#eef2f4', 1, 1.4);
  }
  // (fair at the doorways: the game's clearShot asks only its bolt's thin line, so from the mains room it shot him in
  //  the corridor while his ball, 0.14 m round, from the same spot struck the door frame. It fires now only where his
  //  ball could come back along the same line: a frame that shields the drone shields him too)
  clearShot(hero) { return super.clearShot(hero) && this.lane(hero); }
  lane(hero) {
    const P = this.game.physics, ax = hero.pos.x, ay = hero.pos.y + 1.3, az = hero.pos.z, bx = this.pos.x, by = this.pos.y + this.hover, bz = this.pos.z;
    const d = Math.hypot(bx - ax, bz - az), a = 0.5, b = d - (this.hitR || 0.75);   // (from his hand, 0.5 m out, to its hull)
    if (b <= a) return true;
    const n = Math.ceil((b - a) / 0.1);
    for (let i = 0; i <= n; i++) {
      const t = (a + (b - a) * (i / n)) / d;
      if (P.solidAt(ax + (bx - ax) * t, az + (bz - az) * t, ay + (by - ay) * t, BALL_R)) return false;
    }
    return true;
  }
  ballHit(ball, p) { return this.struck(p); }
  melee() { return this.struck(this.game.hero.pos); }
  struck(p) {
    if (!this.alive) return 'hit';
    if (this.openT <= 0) {
      const g = this.game;
      this.rig.hitFlash(); g.audio.play('clang', this.pos);
      g.particles.burst(this.pos.x, this.pos.y + this.hover, this.pos.z, '#c8d4dc', 8, 3);
      this.def.onGlance?.();
      if (this.state === 'patrol' || this.state === 'search') this.alert(g.hero.pos);
      return 'blocked';
    }
    this.openT = 0;
    this.damage(1, p, 3);
    return 'hit';
  }
}

export class Life165B extends ChapterBase {
  constructor(story) { super(story); this.drone = null; this.visit = 0; this._props = null; this._n = {}; this._bar = undefined; }
  get on() { return LIFE165_ON && LIFE165B; }
  ix(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  // chapters 4–7: dig … observatory
  win() { const a = this.ix('dig'), b = this.ix('observatory'), i = this.story.index; return a >= 0 && b >= 0 && i >= a && i <= b; }
  // (the hand-ins: from chapter 4 on, not in the epilogue's own chapter)
  later() { const a = this.ix('dig'); return a >= 0 && this.story.index >= a && this.story.cur?.key !== 'home'; }
  able() { const b = this.game.hero?.body; return !b || b === 'twinsen'; }
  here() { return this.game.room?.id === 'office' && !!this.game.room.center; }
  W(px, pz) { const c = this.game.room.center; return { x: c.x + px - O.OX, z: c.z + pz - O.OZ }; }
  P(x, z) { const c = this.game.room.center; return [x - c.x + O.OX, z - c.z + O.OZ]; }
  inArena(p, m = 0) { if (!this.here()) return false; const [x, z] = this.P(p.x, p.z); return ARENA.some((r) => x > r[0] + m && x < r[2] - m && z > r[1] + m && z < r[3] - m); }
  turn(id) { return (this._n[id] = (this._n[id] ?? -1) + 1); }
  near(id) { const n = this.npc(id), h = this.game.hero.pos; return n?.present && Math.hypot(n.pos.x - h.x, n.pos.z - h.z) < 14 ? n : null; }
  // ---------------------------------------------------------------- the door (chapters 4–7 only)
  doors() {
    const g = this.game, o = g.world?.houses?.find((h) => h.id === 'water');
    if (!this.on || !this.win() || !o?.door || !g.regions?.has('office')) return [];
    return [{ house: 'water', x: o.door.x, z: o.door.z, r: 0.9, room: 'office' }];
  }
  // ---------------------------------------------------------------- the drone
  wanted() { return this.on && this.here() && this.win(); }
  spawn() {
    const g = this.game, f = this.f;
    if (this.drone || f.l165_b_drone) return;
    if (g.killed?.includes(ID)) { this.beaten(true); return; }   // (beaten, and the flag not yet saved: kept as beaten)
    const h = this.W(...HOME);
    const def = { id: ID, kind: 'drone', x: h.x, z: h.z, hp: 3, group: 'l165b', patrol: PATROL.map(([px, pz]) => { const w = this.W(px, pz); return [w.x, w.z]; }),
      calm: () => !this.inArena(g.hero.pos), onGlance: () => { if (this._told !== this.visit) { this._told = this.visit; g.hud.toast('l165b_toast_cool'); } },
      onVent: () => { if (this._vent !== this.visit) { this._vent = this.visit; this._told = this.visit; g.hud.toast('l165b_toast_vent', null, 4500); } } };
    const e = new MeterDrone(g, def);
    g.enemies.push(e);
    this.drone = e;
  }
  remove() {
    const e = this.drone; if (!e) return;
    const g = this.game;
    e.setPresent(false); g.combatDir?.done?.(e); koGone(e);
    if (e._nm?.spr) { e._nm.spr.visible = false; e._nm.spr.parent?.remove(e._nm.spr); }
    const i = g.enemies.indexOf(e); if (i >= 0) g.enemies.splice(i, 1);
    this.drone = null; this.bar(null);
  }
  // beaten: the flag (the only thing saved of the fight), the drum where it fell
  beaten(silent) {
    const g = this.game, f = this.f, e = this.drone;
    f.l165_b_drone = true;
    g.killed = (g.killed || []).filter((k) => k !== ID);
    if (e && !silent) this._drumAt = this.clampXZ(e.pos.x, e.pos.z, 0.6);
    this.showProps();
    g.save(false);
  }
  // the nearest point of the arena (world), m in from its edges
  clampXZ(x, z, m) {
    const [px, pz] = this.P(x, z);
    let best = null;
    for (const r of ARENA) {
      const cx = Math.min(r[2] - m, Math.max(r[0] + m, px)), cz = Math.min(r[3] - m, Math.max(r[1] + m, pz)), d = Math.hypot(cx - px, cz - pz);
      if (!best || d < best.d) best = { d, cx, cz };
    }
    return this.W(best.cx, best.cz);
  }
  // (the walls keep it to the three rooms; its one open edge is the museum hall's middle line, held 0.45 m short.
  //  Anything else outside them, a knock-back through a doorway's jamb: the nearest point inside)
  leash() {
    const e = this.drone; if (!e?.alive) return;
    if (this.inArena(e.pos, 0)) {
      const [px, pz] = this.P(e.pos.x, e.pos.z), C = O.C;
      if (px > C[0] && px < C[2] && pz > C[1] && pz > MID - 0.45) { const w = this.W(px, MID - 0.45); e.pos.z = w.z; e.kb?.set?.(0, 0); }
      return;
    }
    const w = this.clampXZ(e.pos.x, e.pos.z, 0.45);
    e.pos.x = w.x; e.pos.z = w.z; e.kb?.set?.(0, 0);
  }
  // the boss bar while the fight is on (the game's own)
  bar(v) { if (v === this._bar) return; this._bar = v; this.game.hud.boss?.(v, 'l165b_boss_name'); }
  fightOn() { const e = this.drone, g = this.game; return !!e && e.alive && e.present && g.state === 'play' && !g.trans && ['alerted', 'chase', 'windup', 'stunned'].includes(e.state); }
  // ---------------------------------------------------------------- the director's hooks
  onEnterRoom(id) {
    this.remove();
    if (!this.on) return;
    this.visit++;
    if (id !== 'office') return;
    this._drumAt = null;
    this.props();
    this.showProps();
    if (this.wanted()) this.spawn();
  }
  onExitRoom() { this.remove(); }
  applyFlags() { if (!this.wanted()) this.remove(); if (this.here()) { this.props(); this.showProps(); } }
  update(dt) {
    if (!this.drone) return;
    if (!this.wanted()) { this.remove(); return; }
    const e = this.drone;
    if (!e.alive && !this.f.l165_b_drone) this.beaten(false);
    this.leash(dt);
    this.bar(this.fightOn() ? Math.max(0, e.hp) / e.maxHp : null);
  }
  // ---------------------------------------------------------------- talk (asked first, after the chapter's own pending talk)
  talkFirst(npc) {
    if (!this.on || !this.able()) return false;
    const id = npc?.def?.id, f = this.f, g = this.game;
    if (id !== 'gilbert' && id !== 'mira') return false;
    const save = () => g.save(false);
    if (id === 'gilbert') {
      if (f.l165_of4 === 1 && this.later()) {
        if (this.ownFirst(npc)) return true;
        this.chain([['hero', 'l165b_tw_stamped'], ['gilbert', 'l165b_gil_pay']], () => { f.l165_of4 = 2; this.story.l165.coins(PAY); save(); });
        return true;
      }
      if (!this.win()) return false;
      if (!f.l165_of1) {
        if (this.ownFirst(npc)) return true;
        const have = f.l165_of3 ? [['hero', 'l165b_tw_have'], ['gilbert', 'l165b_gil_go']] : [['hero', 'l165b_tw_claim']];
        this.chain([['gilbert', 'l165b_gil_claim1'], ['gilbert', 'l165b_gil_claim2'], ...have], () => { f.l165_of1 = true; save(); });
        return true;
      }
      if (!f.l165_of4 && this.turn(id) % 2 === 0) { if (this.ownFirst(npc)) return true; this.chain([['gilbert', f.l165_of3 ? 'l165b_gil_go' : 'l165b_gil_wait']]); return true; }
      return false;
    }
    // Mira
    if (f.l165_of3 && !f.l165_of4 && this.later()) {
      if (this.ownFirst(npc)) return true;
      if (!f.l165_of1) { if (this.turn(id) % 2) return false; this.chain([['mira', 'l165b_mira_noclaim']]); return true; }
      this.chain([['hero', 'l165b_tw_drum'], ['mira', 'l165b_mira_stamp1'], ['mira', 'l165b_mira_stamp2'], ['narrator', 'l165b_exhibit']], () => { f.l165_of4 = 1; g.audio.play('thump'); this.showProps(); save(); });
      return true;
    }
    if (this.win() && f.l165_of1 && !f.l165_of3 && !f.l165_of4 && this.turn(id) % 2 === 0) { if (this.ownFirst(npc)) return true; this.chain([['mira', f.l165_of2 ? 'l165b_mira_mains' : 'l165b_mira_noread']]); return true; }
    return false;
  }
  // ---------------------------------------------------------------- the things: the district meter, the drum
  thingsHere() {
    if (!this.on || !this.here()) return [];
    const f = this.f, out = [];
    if (this.win() && f.l165_of1 && !f.l165_of4) { const w = this.W(...METER); out.push({ id: 'meter', x: w.x, z: w.z, r: 1.25, label: 'p_look' }); }
    const d = this.drumAt();
    if (d) out.push({ id: 'drum', x: d.x, z: d.z, r: 1.1, label: 'p_take' });
    return out;
  }
  drumAt() { const f = this.f; return this.on && this.here() && f.l165_b_drone && !f.l165_of3 && this.later() ? (this._drumAt || this.W(...DRUM_AT)) : null; }
  interactables(consider, dist) {
    if (!this.on || !this.able()) return;
    for (const T of this.thingsHere()) consider(dist(T.x, T.z), T.r, { kind: 'l165b', id: T.id, x: T.x, z: T.z, label: T.label });
  }
  look(keys, done) { this.game.say('n_hero', keys.map((k) => t(k)), done, this.game.hero); return true; }
  interact(it) {
    if (!this.on || it?.kind !== 'l165b') return false;
    const g = this.game, f = this.f, h = g.hero, save = () => g.save(false);
    if (it.id === 'meter') {
      g.audio.play('clunk');
      if (f.l165_of2) return this.look(['l165b_meter_again']);
      f.l165_of2 = true;
      if (this.near('mira')) { this.chain([['narrator', 'l165b_meter'], ['mira', 'l165b_mira_figures']], save); return true; }
      return this.look(['l165b_meter_alone'], save);
    }
    if (it.id === 'drum') {
      h.act?.('pickup', 0.8, null, 0.4); g.audio.play('put');
      f.l165_of3 = true; this.showProps(); save();
      return this.look(['l165b_drum_take']);
    }
    return false;
  }
  items() {
    if (!this.on) return [];
    const f = this.f;
    return f.l165_of3 && !f.l165_of4 ? [{ id: 'l165b_drum', icon: 'part' }] : [];
  }
  // ---------------------------------------------------------------- the props: the drum on the floor, EXHIBIT A on Mira's desk
  drumMesh() {
    const o = new THREE.Group(), br = MAT.brass(), tape = MAT.flat('#efe6cc', 0.9);
    const m = (geo, mat, x, y, z, rz = 0) => { const me = new THREE.Mesh(geo, mat); me.position.set(x, y, z); me.rotation.z = rz; me.castShadow = true; o.add(me); };
    m(cyl(0.09, 0.09, 0.16, 14), tape, 0, 0, 0, Math.PI / 2);
    m(cyl(0.1, 0.1, 0.02, 14), br, -0.09, 0, 0, Math.PI / 2);
    m(cyl(0.1, 0.1, 0.02, 14), br, 0.09, 0, 0, Math.PI / 2);
    m(cyl(0.015, 0.015, 0.26, 6), MAT.iron(), 0, 0, 0, Math.PI / 2);
    m(rbox(0.12, 0.003, 0.2, 0.001), tape, 0, -0.088, 0.12);
    return o;
  }
  props() {
    const R = this.game.room;
    if (!R?.group || this._props?._g === R.group) return;
    const G = R.group, gp = G.position, P = (this._props = { _g: R.group });
    const floor = this.drumMesh(); floor.name = 'l165b_drum'; floor.position.y = 0.1; floor.visible = false; G.add(floor); P.drum = floor;
    const ex = this.drumMesh(); ex.name = 'l165b_exhibit';
    const w = this.W(...DESK); ex.position.set(w.x - gp.x, 0.78 + 0.1, w.z - gp.z); ex.rotation.y = 0.4;
    const tag = new THREE.Mesh(plane(0.12, 0.06), MAT.flat('#f6f0dc', 0.9)); tag.position.set(0, 0.03, 0.105); tag.rotation.x = -0.35; ex.add(tag);
    const ink = new THREE.Mesh(plane(0.08, 0.012), MAT.flat('#7a2a22', 0.9)); ink.position.set(0, 0.031, 0.107); ink.rotation.x = -0.35; ex.add(ink);
    ex.visible = false; G.add(ex); P.exhibit = ex;
  }
  showProps() {
    const P = this._props, R = this.game.room; if (!P || P._g !== R?.group) return;
    const d = this.drumAt();
    P.drum.visible = !!d;
    if (d) { const gp = R.group.position, y = this.game.physics?.groundAt?.(d.x, d.z, 5); P.drum.position.set(d.x - gp.x, (Number.isFinite(y) ? y - gp.y : 0) + 0.1, d.z - gp.z); }
    P.exhibit.visible = this.on && (this.f.l165_of4 || 0) >= 1;
  }
}
