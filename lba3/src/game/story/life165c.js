// LIFE-165 phase B, the School of Magic's chain "The New Examiner" and mini-boss B4, the examiner
// (docs/lba-maturity/LIFE-165.md: `schoolfoyer`, `school`, `schoolpractice`, "### B4: the examiner"). Chapter 5 on.
//   link 1 "The Crate in the Hall" (schoolfoyer): the Project's surplus crate by the way in; Teb says where it goes; three
//     shoves take it round the basin to beside the practice room's door (never into the door's way). Teb follows to watch.
//   link 2 "The Star Chest" (school): Hougo wants a pearl for its heart; the star chest's sandy latch gives to a kick or a
//     ball on it; Hougo takes one pearl and tops up Twinsen's magic.
//   link 3 "The Examiner" (schoolpractice): the bell on the examiner's table wakes the sentry by it. B4: the Sentry's own
//     pattern (shield, red eye 0.7 s, bash, shield down 1.1 s), its back the weak point (a ball banked off the brass
//     plates, a hit in the opening, the lightning), every third bash wider, four hits. At one heart: "TIME", no Game
//     Over, Hougo puts him back to full; ring again any time. Passed: Hougo's "Passed. Again.", the foyer's board gets its
//     second star and AGAIN; from chapter 6 the pupil throws wooden balls at it between lessons.
// Not a chapter. Hooked as phase A's continuation: the director (index.js) makes it beside phase A, and it chains its
// people, talk, things, update and room hooks onto phase A's instance (story/life165.js, whose own behaviour is
// unchanged: its answer first, then ours). The dais's star, the door's lever and the clay targets stay the target
// puzzle's (desertpolish1.js): nothing here touches them.
// Flags (all new, all optional; an old save has none): l165_smc (the crate's shoves, 0-2), l165_sm1, l165_sm2, l165_sm3,
// l165_b_examiner. A fight's progress is never saved: a load puts the examiner back on its step.
// `?life165c=old`, `?life165=old` or `?rooms161=old`: none of this.
// Cost: the crate, the bell, the board's chalk and the chest's latch are made the first time their room is entered; the
// examiner exists only while its room is the scene, and is in the game's enemies only while its fight is on.
import * as THREE from 'three';
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import { LIFE165_ON } from '../life165.js';
import { Sentry } from '../enemies.js';
import { angleDiff, dampAngle } from '../../engine/math.js';
import { MAT, rbox, cyl, sphere, plane, lathe, canvasTex } from '../props.js';
import { R161E, foyer1912 } from '../rooms161e.js';
import { PRACTICE161 } from '../rooms161d.js';
import { stepWalk } from './zeelift.js';
import { boxOf } from '../said2612.js';   // (SPOKEN-2612: whose words a reading box holds)
import '../text/life165c.js';

export const L165C = typeof location === 'undefined' || !/[?&]life165c=old\b/.test(location.search);
export const L165C_ON = LIFE165_ON && L165C;
// FIGHT-1812 (PLAY-1812, the local agent's play: "front throws are blocked silently; the red eye and the opening are too
// small to read; nothing points to the brass plates"): a ball on its shield clangs and sparks, and the first one says
// how to get round it; the red eye glows hot through its tell; the opening flashes; the plates glint after a block.
// ?fight1812=old as before
const F1812 = typeof location === 'undefined' || !/[?&]fight1812=old\b/.test(location.search);
// FIGHT-1812c (PLAY-1812b: "the fight happens in the corner by the desk; Twinsen is partly under the wall, Teb crowds
// the frame"): the bell sends the examiner off its step down to the dais's star, the open middle, and its ring is the
// middle (RING1812: the desk's step and the pupils' bench out of it, the star in it; its north edge 1.8 m short of the
// bell, so one who rings and stays there is still in reach of its bash, no safe corner by the desk); Teb
// steps back to the west wall while it is on (TEBSIDE), and back to the bench after. Under ?fight1812=old as before

const PI = Math.PI;
// ---- where (each room's own metres from its centre; rooms161e.js / rooms161d.js)
// the crate: by the way in, then round the north of the basin (-1.6, 7.6) and on to beside the practice room's door
// (the west wall, z 1.8, 1.6 m wide): its last spot south of the door, 0.85 m off the door's edge, 1.65 m from where
// one comes in; against the waiting bench (a 8 cm gap: closed, STUCK-320)
// (SCHOOL-1912: the hall at S28's depth, rooms161e.js foyer1912: the way in's end of the hall 1.2 m nearer the middle,
//  the crate's way with it; S28 has no door in the west wall, so its last spot is against the waiting bench there)
const CRATE = { path: [[0.0, 6.4], [-2.2, 5.6], [-5.0, 4.6], [-7.9, 3.9]].map(([x, z]) => foyer1912(x, z)), hw: 0.45, h: 0.9, slide: 1.1 };
// the people: Teb on the waiting bench by the satchels, Tabata by the practice room's door, Teb in the practice room by
// the pupils' bench (indoor selves of the study hall's sc_in2 and tabata: storylife.js SCHOOL_ROOM)
const PEOPLE = {
  l165_teb: { of: 'sc_in2', room: 'schoolfoyer', at: foyer1912(-7.75, -1.6), a: PI / 2 },
  l165_teb2: { of: 'sc_in2', room: 'schoolpractice', at: [-2.2, -5.95], a: 0 },
  l165_tabata: { of: 'tabata', room: 'schoolfoyer', at: foyer1912(-6.8, 0.3), a: PI / 2 },
};
// the graduates' board (rooms161e.js: 2.8 × 1.75 m, its face 0.12 m off the back wall, 2 m over the raised floor: 2.8 m up;
// S28-HEIGHTS-2012: 3.73 m)
const FZ = R161E.schoolfoyer, BOARD = { x: FZ.board.x, y: FZ.PH + 2.0, z: -FZ.D / 2 + 0.12 + 0.013, w: 2.8, h: 1.75 };
// the star chest on the hall's dais (rooms161e.js buildSchool161: cell (55.5, 3) + 0.33, the dais 1.2 m up)
const SS = R161E.school.s, CHEST = { x: (55.5 - 22) * SS - 41 * SS / 2, z: (3 - 3) * SS - 39 * SS / 2 + 0.33, y: 1.2 };
// the practice room (rooms161d.js PRACTICE161): the bell on the examiner's desk (on its step, the desk's top 0.98 m up);
// the sentry's step beside the table's step (the step holds the desk and its chair), facing the room; its ring for the
// fight: inside the eight posts, off the dais's top step (the star one throws from), clear of the door's side (x < 4.6)
const PR = PRACTICE161;
const BELL = { x: 0.82, y: 0.982, z: -6.45, reach: [0.82, -6.0], r: 1.5 };
const HOME = { x: 2.85, z: -5.85, a: 0 };
const RING = { x0: -4.6, x1: 4.6, z0: -5.3, z1: 4.3 }, STAR = { x0: PR.inner.x0 - 0.45, x1: PR.inner.x1 + 0.45, z0: PR.inner.z0 - 0.45, z1: PR.inner.z1 + 0.45 };
const HOURGLASS = { x: PR.LX + 0.5, y: 1.5, z: -0.1 };
const RING1812 = { x0: -4.6, x1: 4.6, z0: -4.2, z1: 4.3 }, MARK1812 = { x: PR.mark.x, z: PR.mark.z }, TEBSIDE = { x: -5.5, z: -4.8 };
// B4's numbers (LIFE-165 "### B4"): four hits; every third bash wider (a longer tell, a bigger arc); "one heart" is a heart
// pickup's worth of life (main.js: a heart gives 3): at or under it, TIME
const B4 = { hits: 4, tell: 0.7, wideTell: 1.6, reach: 1.5, arc: 0.9, wideReach: 2.1, wideArc: 1.5, heart: 3, dmg: 2 };

// ---------------------------------------------------------------- the examiner: the Sentry, as B4
class Examiner extends Sentry {
  constructor(game, def, mod) {
    super(game, def);
    this.mod = mod; this.on = false; this.hits = 0; this.bashes = 0; this.wide = false;
    this.state = 'rest'; this.hp = this.maxHp = B4.hits; this.home = { x: def.x, z: def.z, a: def.angle ?? 0 }; this.look = null;
  }
  guarding() { return this.on && (this.state === 'chase' || this.state === 'windup' || this.state === 'wake' || this.state === 'enter'); }
  // (a ball's way in, not where Twinsen stands: a ball banked off a plate comes at its back. The arsenal's and the
  //  lightning's hits carry no velocity: from Twinsen, as the Sentry's own)
  ballHit(ball, p) {
    if (!this.on || this.state === 'enter') { this.rig.hitFlash(); return 'blocked'; }   // (FIGHT-1812c: on its way to the star the test has not begun)
    const v = ball?.vel, from = v && Math.hypot(v.x, v.z) > 0.5 ? { x: p.x - v.x, z: p.z - v.z } : this.game.hero.pos;
    if (this.facesShield(from)) {
      if (ball?.charged) { this.breakGuard(); this.damage(1, p); return 'hit'; }
      this.blocked(p); return 'blocked';
    }
    this.damage(1, p); return 'hit';
  }
  pulse(C) { if (this.on && this.state !== 'enter') super.pulse(C); }
  melee(D, h) { if (this.state === 'enter') { this.rig.hitFlash(); return 'blocked'; } return super.melee(D, h); }
  forkRing() { return this.state !== 'enter' && super.forkRing(); }
  yank() { return this.state !== 'enter' && super.yank(); }
  blocked(p) {
    super.blocked(p);
    if (!F1812 || !this.on) return;
    const g = this.game, a = this.angle, x = this.pos.x + Math.sin(a) * 0.6, z = this.pos.z + Math.cos(a) * 0.6;
    g.audio.play('clang', this.pos); g.particles.burst(x, this.pos.y + 1.0, z, '#ffe8a0', 12, 3);
    // (the brass plates catch the light: a way round the shield)
    for (const b of g.room?.bankPlates || []) { g.particles.burst(b.x, b.y, b.z, '#ffd75a', 16, 2.2); g.particles.burst(b.x, b.y + 0.35, b.z, '#ffffff', 6, 1.4); }   // (PLAY-1812b: not seen at 6: brighter, larger)
    if (!this.mod._shieldTold) { this.mod._shieldTold = true; g.hud.toast('l165c_toast_shield', null, 6500); }
  }
  // one hit, whatever it was: four of them and the test is passed (never a death, never a knock-out)
  damage(n, from) {
    if (!this.on) return;
    this.hits++; this.rig.hitFlash(); this.recentHitT = 2.5; this.hurtT = 0.2;
    if (from) { const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z); this.kb.set(Math.sin(a) * 3, Math.cos(a) * 3); }
    if (this.rung && this.state === 'open') { this.rung = false; this.openFor = 0; this.state = 'chase'; this.stateT = 0; this.coolT = Math.max(this.coolT, 0.6); }
    this.mod.onHit(this);
    void n;
  }
  // its ring: a move that takes it further out of it (past the posts, onto the dais's star, toward the door) is undone
  gap(x, z) {
    const c = this.mod.c, lx = x - c.x, lz = z - c.z;
    if (F1812) return Math.max(RING1812.x0 - lx, lx - RING1812.x1, RING1812.z0 - lz, lz - RING1812.z1, 0);   // (FIGHT-1812c: the middle, the star in it)
    const out = Math.max(RING.x0 - lx, lx - RING.x1, RING.z0 - lz, lz - RING.z1, 0);
    const inStar = Math.min(lx - STAR.x0, STAR.x1 - lx, lz - STAR.z0, STAR.z1 - lz);
    return out + Math.max(0, inStar);
  }
  update(dt) {
    const g = this.game, hero = g.hero, P = g.physics, DF = g.combatDir?.diff || { windup: 1, cool: 1 };
    this.stateT += dt; this.coolT = Math.max(0, this.coolT - dt); this.recentHitT = Math.max(0, this.recentHitT - dt); this.hurtT = Math.max(0, this.hurtT - dt);
    const d = this.distTo(hero), ox = this.pos.x, oz = this.pos.z;
    let sp = 0, face = null;
    switch (this.state) {
      case 'rest': this.rig.play('idle'); face = this.look ?? this.home.a; break;
      case 'stop': this.rig.play('idle'); break;
      case 'wake':
        this.rig.play('windup'); face = this.angleTo(hero);
        if (this.stateT > 0.9) { this.state = F1812 ? 'enter' : 'chase'; this.stateT = 0; this.coolT = 0.4; }
        break;
      case 'enter': {
        // FIGHT-1812c: off its step, down to the star in the middle of the room, its shield up; there (or after 7 s) the
        // fight proper. Stuck on the way, it steps round as on its way home
        const m = this.mod.W('schoolpractice', MARK1812.x, MARK1812.z), dx = m ? m.x - this.pos.x : 0, dz = m ? m.z - this.pos.z : 0;
        this.rig.play('walk');
        if (!m || Math.hypot(dx, dz) < 0.35 || this.stateT > 7) { this.state = 'chase'; this.stateT = 0; this.coolT = 0.6; face = this.angleTo(hero); break; }
        face = Math.atan2(dx, dz); sp = 1.7;
        if (this.stuckT > 0.6 && !(this.detourT > 0)) { this.detourT = 0.9; this.detourS = -(this.detourS || -1); }
        if (this.detourT > 0) { this.detourT -= dt; face += 1.35 * this.detourS; this.angle = face; }
        break;
      }
      case 'chase':
        face = this.angleTo(hero); this.rig.play('walk');
        sp = d > 1.9 ? 1.7 : 0;
        // (PLAY-1812b: held at its ring's edge with him just out of reach it stood still for 45 s and more, like a hang; stuck
        // 1.2 s with him within 4.5 m, it swings the wide bash from where it is, and stands open after it as always)
        if (((d < 2.4) || (F1812 && this.stuckT > 1.2 && d < 4.5)) && this.coolT <= 0 && this.stateT > 0.4 && (g.combatDir?.canAttack(this) ?? true)) {
          if (F1812 && d >= 2.4) this.bashes += (5 - (this.bashes % 3)) % 3;   // (the next one, below, is the wide bash)
          this.stuckT = 0;
          this.state = 'windup'; this.stateT = 0; this.bashes++; this.wide = this.bashes % 3 === 0;
          g.audio.play(this.wide ? 'grind' : 'alert', this.pos);
          if (this.wide) g.particles.burst(this.pos.x, this.pos.y + 1.0, this.pos.z, '#d8c090', 14, 1.6);   // (the sand in its joints)
        }
        break;
      case 'windup':
        face = this.angleTo(hero); this.rig.play('windup');
        if (F1812 && this.on && Math.random() < dt * 22) { const a = this.angle; g.particles.burst(this.pos.x + Math.sin(a) * 0.35, this.pos.y + 1.55, this.pos.z + Math.cos(a) * 0.35, '#ff2a12', 2, 0.6); }   // (the red eye, hot)
        if (this.wide && Math.random() < dt * 12) g.particles.burst(this.pos.x, this.pos.y + 0.9, this.pos.z, '#d8c090', 2, 1.2);
        if (this.stateT > B4.tell * (this.wide ? B4.wideTell : 1) * DF.windup) { this.state = 'bash'; this.stateT = 0; this.hitDone = false; }
        break;
      case 'bash': {
        this.rig.play('bash'); sp = this.wide ? 4.8 : 4.2;
        const R = this.wide ? B4.wideReach : B4.reach, A = this.wide ? B4.wideArc : B4.arc;
        if (!this.hitDone && d < R && Math.abs(this.pos.y - hero.pos.y) < 1.6 && Math.abs(angleDiff(this.angle, this.angleTo(hero))) < A) { this.hitDone = true; this.mod.bashHit(this); g.audio.play('clang', this.pos); }
        if (this.wide && this.stateT < dt * 1.5) for (let i = -2; i <= 2; i++) { const a = this.angle + i * 0.35; g.particles.burst(this.pos.x + Math.sin(a) * 1.6, this.pos.y + 0.2, this.pos.z + Math.cos(a) * 1.6, '#d8c090', 3, 1.4); }
        if (this.stateT > (this.wide ? 0.36 : 0.28)) {
          this.state = 'open'; this.stateT = 0; g.combatDir?.done(this);
          if (F1812 && this.on) { g.audio.play('steam', this.pos); g.particles.burst(this.pos.x, this.pos.y + 1.3, this.pos.z, '#fff4c0', 18, 2.6); }   // (its shield down: now)
        }
        break;
      }
      case 'open':
        this.rig.play('open');
        if (Math.random() < dt * (F1812 && this.on ? 18 : 6)) g.particles.burst(this.pos.x, this.pos.y + 1.5, this.pos.z, F1812 && this.on ? '#fff4c0' : '#e8e8e8', F1812 && this.on ? 2 : 1, 1);
        if (this.stateT > (this.openFor || 1.1)) { this.state = 'chase'; this.stateT = 0; this.coolT = 1.4 * DF.cool; this.openFor = 0; this.rung = false; }
        break;
      case 'stagger':
        this.rig.play('stagger');
        if (this.stateT > 1.3) { this.state = 'chase'; this.stateT = 0; this.coolT = 0.8; }
        break;
      case 'stunned':
        this.rig.play('stunned');
        if (Math.random() < dt * 8) g.particles.burst(this.pos.x, this.pos.y + 1.5, this.pos.z, '#bff4ff', 2, 2);
        if (this.stateT > this.stunT) { this.state = 'chase'; this.stateT = 0; this.coolT = 0.6; }
        break;
      case 'home': {
        // after the fight it walks back to its step
        const dx = this.home.x - this.pos.x, dz = this.home.z - this.pos.z;
        this.rig.play('walk');
        if (Math.hypot(dx, dz) < 0.3) { this.state = 'rest'; this.stateT = 0; this.pos.x = this.home.x; this.pos.z = this.home.z; this.mod.atHome(this); }
        else {
          face = Math.atan2(dx, dz); sp = 1.5;
          // (PLAY-1812b: caught on Hougo's desk at (−3.4, −3.2) it walked on the spot: stuck, it steps round it, turned
          // aside 0.9 s (the other side the next time); still not home after 9 s, it is put on its step)
          if (F1812) {
            if (this.stuckT > 0.6 && !(this.detourT > 0)) { this.detourT = 0.9; this.detourS = -(this.detourS || -1); }
            if (this.detourT > 0) { this.detourT -= dt; face += 1.35 * this.detourS; this.angle = face; }
            if (this.stateT > 9) { this.pos.x = this.home.x; this.pos.z = this.home.z; }
          }
        }
        break;
      }
    }
    if (face != null) this.angle = dampAngle(this.angle, face, this.state === 'bash' ? 1 : 3.5, dt);
    // (on its step it stands: its own collider is there, which a fall or a push would read as a solid to leave)
    if (this.state === 'rest') { this.rig.update(dt, 0); this.sync(); return; }
    if (sp) P.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
    this.applyKnockback(dt);
    if (this.on && this.state !== 'enter') { const g0 = this.gap(ox, oz), g1 = this.gap(this.pos.x, this.pos.z); if (g1 > 1e-3 && g1 > g0 - 1e-4) { this.pos.x = ox; this.pos.z = oz; } }
    // (PLAY-1812b: the plates read as easels: through the fight one of them catches the light now and then, a gold glint)
    if (F1812 && this.on && Math.random() < dt * 0.6) { const L = g.room?.bankPlates || []; const b = L[Math.floor(Math.random() * L.length)]; if (b) g.particles.burst(b.x, b.y, b.z, '#ffd75a', 7, 1.4); }
    if (F1812) this.stuckT = (this.state === 'chase' || this.state === 'home' || this.state === 'enter') && sp > 0 && Math.hypot(this.pos.x - ox, this.pos.z - oz) < sp * dt * 0.3 ? (this.stuckT || 0) + dt : 0;
    if (this.state !== 'rest') this.keepOffHero(dt);
    P.fall(this, dt);
    this.rig.update(dt, sp);
    this.sync();
  }
}

// ---------------------------------------------------------------- the chain
export class Life165C extends ChapterBase {
  constructor(story) {
    super(story);
    this._props = {}; this._hid = new Set(); this._n = {}; this.E = null; this.fight = null; this.slide = null; this.toss = null;
    if (!L165C_ON) return;
    // (phase A's hooks carry ours: its own answer first, then ours. Under the switches nothing is chained)
    const A = story.l165, me = this;
    const wrap = (name, fn) => { const own = A[name].bind(A); A[name] = (...a) => fn(own, ...a); };
    wrap('npcDefs', (own) => [...own(), ...me.npcDefs()]);
    wrap('place', (own, id) => (PEOPLE[id] ? me.place(id) : own(id)));
    wrap('talkFirst', (own, npc) => own(npc) || me.talkFirst(npc));
    wrap('interactables', (own, c, d) => { own(c, d); me.interactables(c, d); });
    wrap('interact', (own, it) => me.interact(it) || own(it));
    wrap('update', (own, dt) => { own(dt); me.update(dt); });
    wrap('onEnterRoom', (own, id) => { own(id); me.onEnterRoom(id); });
    wrap('onExitRoom', (own, id) => { own(id); me.onExitRoom(id); });
    wrap('applyFlags', (own) => { own(); me.applyFlags(); });
  }
  get on() { return L165C_ON; }
  get A() { return this.story.l165; }
  ix(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  from(key) { const i = this.ix(key); return i >= 0 && this.story.index >= i; }
  get live() { return this.on && this.from('steam'); }   // (chapter 5 on)
  able() { const b = this.game.hero?.body; return !b || b === 'twinsen'; }
  rid() { return this.game.room?.id || null; }
  get c() { return this.game.room?.center || { x: 0, z: 0 }; }
  W(room, x, z) { const R = this.game.regions?.built?.(room), c = R && (R.center || R.group?.position); return c ? { x: c.x + x, z: c.z + z } : null; }
  turn(id) { return (this._n[id] = (this._n[id] ?? -1) + 1); }
  legs() { const f = this.f; return f.l165_sm1 ? 3 : Math.max(0, Math.min(2, f.l165_smc | 0)); }

  // ---------------------------------------------------------------- the people (phase A's indoor selves' rule)
  open(id) {
    const f = this.f;
    if (!this.live) return false;
    if (id === 'l165_teb') return !f.l165_sm1 || !!f.l165_sm3 || this._followed;   // (before the crate, after the test; the shove's room keeps him till he leaves)
    if (id === 'l165_teb2') return !!f.l165_sm1 && !f.l165_sm3;
    return true;
  }
  // (the original in another room's scene and in no conversation: borrowed while his indoor self is here; the School's
  //  three rooms stand 60 m apart, so "another room" is anything 30 m off this room's centre)
  away(o) { const c = this.game.room?.center; return !!c && !o.talking && Math.hypot(o.pos.x - c.x, o.pos.z - c.z) > 30; }
  spotFor(id) {
    const P = PEOPLE[id], g = this.game;
    if (!P || g.room?.id !== P.room || !this.open(id)) return null;
    const o = this.npc(P.of); if (!o || (o.present && !this.away(o))) return null;
    const w = this.W(P.room, P.at[0], P.at[1]);
    return w ? this.A.clear({ x: w.x, z: w.z, a: P.a, anim: null, track: null }) : null;
  }
  npcDefs() {
    if (!this.on) return [];
    const out = [], g = this.game;
    for (const [id, P] of Object.entries(PEOPLE)) {
      const o = g.npcs?.find((n) => n.def.id === P.of)?.def; if (!o) continue;
      const w = this.W(P.room, P.at[0], P.at[1]), at = w ? { x: w.x, z: w.z, angle: P.a } : { x: 0, z: 0, angle: 0, pending: true };
      out.push({ id, name: o.name || 'n_' + P.of, char: o.char, color: o.color, dress: 0, dressOf: P.of, ...(o.look ? { look: o.look } : {}), ...(o.colors ? { colors: o.colors } : {}), ...(o.kit ? { kit: o.kit } : {}), ...(o.tint ? { tint: o.tint } : {}), ...at });
    }
    return out;
  }
  place(id) { return this.spotFor(id); }
  recast() {
    const g = this.game;
    if (!g.npcs) return;
    this.giveBack();
    if (Object.keys(PEOPLE).some((id) => !g.npcs.some((n) => n.def.id === id) && g.npcs.some((n) => n.def.id === PEOPLE[id].of))) g.addActors?.();
    for (const n of g.npcs) {
      const P = PEOPLE[n.def.id]; if (!P) continue;
      const s = this.spotFor(n.def.id);
      n.setPresent(!!s); n.placed = s;
      if (s) { n.placeAt(s); const o = this.npc(P.of); if (o?.present) { o.setPresent(false); this._hid.add(o); } }
    }
  }
  giveBack() { for (const o of this._hid) if (!o.present) o.setPresent(true); this._hid.clear(); }

  // ---------------------------------------------------------------- talk (after phase A's; the chapter's own talk first)
  near(id, r = 14) { const n = this.npc(id), h = this.game.hero.pos; return n?.present && Math.hypot(n.pos.x - h.x, n.pos.z - h.z) < r ? n : null; }
  talkFirst(npc) {
    if (!this.live || !this.able()) return false;
    const id = npc?.def?.id, f = this.f, g = this.game, h = g.hero;
    if (id === 'l165_teb') {
      if (f.l165_sm3) return this.A.say1(npc, 'l165c_teb_after', null);
      if (f.l165_sm1) return this.A.say1(npc, 'l165c_teb_follow', null);
      return this.A.say1(npc, this.turn(id) % 2 ? 'l165c_teb_crate' : 'l165c_teb_0', null);
    }
    if (id === 'l165_teb2') return this.A.say1(npc, 'l165c_teb2_0', null);
    if (id === 'l165_tabata') return this.A.say1(npc, 'l165c_tabata_0', null);
    // Hougo: the star chest, while the examiner has no heart; never over the pearl of chapter 4, the magic level he
    // hands on (magic.js) or the chapter's own talk; every other talk, his own between
    if (id === 'magus' && f.l165_sm1 && !f.l165_sm2) {
      const arms = h.arms || {};
      if ((!f.a_pearl && !arms.lightning) || (f.ml_2 && !f.ml_hougo) || this.ownFirst(npc)) return false;
      if (this.turn(id) % 2 === 0) { this.chain([['magus', 'l165c_hougo_chest']]); return true; }
      return false;
    }
    // Ker'aooc (chapter 5, 8 on: she is north in 6-7), while the examiner is new: every other talk, her heal with it
    if (id === 'keraooc' && f.l165_sm1 && !f.l165_sm3 && (!this.from('pass') || this.from('evacuation'))) {
      if (this.ownFirst(npc) || this.turn(id) % 2) return false;
      if (h.hp < h.maxHp) { h.hp = h.maxHp; g.audio.play('heal'); g.hud.stats?.(h); }
      this.chain([['keraooc', 'l165c_ker_0']]);
      return true;
    }
    return false;
  }
  // (a line under a name, with no body: Hougo "from the door")
  voice(id, key, done) { this.game.say('n_' + id, [t(key)], done); return true; }
  look(keys, done) { this.game.say(boxOf(keys), keys.map((k) => t(k)), done, boxOf(keys) ? this.game.hero : null); return true; }

  // ---------------------------------------------------------------- the things
  crateAt(i = this.legs()) { const [x, z] = CRATE.path[Math.min(3, i)]; return this.W('schoolfoyer', x, z); }
  interactables(consider, dist) {
    if (!this.live || !this.able() || this.slide) return;
    const g = this.game, rid = this.rid(), f = this.f, h = g.hero.pos;
    if (rid === 'schoolfoyer') {
      const i = this.legs(), p = this.crateAt(i); if (!p) return;
      if (i >= 3) { consider(dist(p.x, p.z), 1.6, { kind: 'l165c', id: 'crate', label: 'p_read' }); return; }
      // (shoved from behind or beside it, never toward himself: the crate slides away from him)
      const q = this.crateAt(i + 1), dx = q.x - p.x, dz = q.z - p.z, L = Math.hypot(dx, dz);
      const along = ((h.x - p.x) * dx + (h.z - p.z) * dz) / L;
      if (along <= -0.2) consider(dist(p.x, p.z), 1.7, { kind: 'l165c', id: 'crate', label: 'p_shove' });
    }
    if (rid === 'school' && f.l165_sm1) {
      const p = this.W('school', CHEST.x, CHEST.z + 0.85);
      if (p && h.y > CHEST.y - 0.4) consider(dist(p.x, p.z), 1.3, { kind: 'l165c', id: 'chest', label: f.l165_sm2 ? 'p_look' : 'p_l165_kick' });
    }
    if (rid === 'schoolpractice' && f.l165_sm1 && this.E && !this.fight && this.E.state === 'rest') {
      const p = this.W('schoolpractice', BELL.reach[0], BELL.reach[1]);
      if (p) consider(dist(p.x, p.z), BELL.r, { kind: 'l165c', id: 'bell', label: 'p_l165c_ring' });
    }
  }
  interact(it) {
    if (!this.on) return false;
    const g = this.game, f = this.f;
    // (the graduates' board, once the examiner is passed: its own line, then the new chalk)
    if (it?.kind === 'dp1_read' && it.id === 'dp1_board' && this.live && f.l165_sm3) { g.audio.play('paper'); return this.look(['dp1_board', 'l165c_board_again']); }
    if (it?.kind !== 'l165c' || !this.live) return false;
    const h = g.hero;
    switch (it.id) {
      case 'crate': {
        const i = this.legs();
        if (i >= 3) { g.audio.play('paper'); return this.look(['l165c_crate_note']); }
        const p = this.crateAt(i), q = this.crateAt(i + 1);
        h.actAt?.(p.x, p.z, 'use', 0.5);
        g.audio.play('thump', p);
        this.slide = { from: p, to: q, i: i + 1, t: 0 };
        if (i === 0 && !this._read) { this._read = true; return this.look(['l165c_crate_stencil']); }
        return true;
      }
      case 'chest':
        if (f.l165_sm2) return this.look(['l165c_chest_after']);
        h.actAt?.(this.W('school', CHEST.x, CHEST.z).x, this.W('school', CHEST.x, CHEST.z).z, 'use', 0.5);
        this.openChest('kick');
        return true;
      case 'bell': this.ring(); return true;
    }
    return false;
  }
  // link 2: the sand out of the latch, the pearl taken, his magic topped up
  openChest(by) {
    const g = this.game, f = this.f, h = g.hero;
    if (f.l165_sm2) return;
    f.l165_sm2 = true;
    const w = this.W('school', CHEST.x, CHEST.z);
    g.audio.play('thump', w); g.audio.play('chest', w);
    if (w) g.particles.burst(w.x, CHEST.y + 0.5, w.z + 0.3, '#d8c090', 24, 2.4);
    const lines = [['hero', by === 'ball' ? 'l165c_chest_ball' : 'l165c_chest_kick']];
    const done = () => { h.mp = h.mpMax; g.audio.play('heal'); g.hud.toast('l165c_toast_magic'); g.hud.stats?.(h); g.save(false); };
    if (this.near('magus')) this.chain([...lines, ['magus', 'l165c_hougo_pearl'], ['magus', 'l165c_hougo_magic']], done);
    else this.chain(lines, () => this.voice('magus', 'l165c_hougo_pearl', () => this.voice('magus', 'l165c_hougo_magic', done)));
  }
  // link 3: the bell. Without its heart the sentry does not stir; with it, the test
  ring() {
    const g = this.game, f = this.f, E = this.E;
    g.audio.play('tRing', this.W('schoolpractice', BELL.x, BELL.z));
    g.hero.actAt?.(this.W('schoolpractice', BELL.x, BELL.z).x, this.W('schoolpractice', BELL.x, BELL.z).z, 'use', 0.4);
    if (!E || this.fight) return;
    if (!f.l165_sm2) { this.look(['l165c_bell_cold']); return; }
    this.fight = { hurt: false };
    E.on = true; E.hits = 0; E.bashes = 0; E.wide = false; E.state = 'wake'; E.stateT = 0; E.coolT = 0; E.look = null;
    if (this.col) this.col.enabled = false;
    if (!g.enemies.includes(E)) g.enemies.push(E);
    g.audio.play('alert', E.pos);
    g.hud.boss?.(1, 'l165c_b4_name');
    this.aside(true);
  }
  // FIGHT-1812c: Teb (on the pupils' bench, by the examiner's table) steps back to the west wall while the test is on,
  // facing the middle, and back to his place after it. A load or a door puts him on his place (recast)
  aside(on) {
    const g = this.game, n = this.npc('l165_teb2');
    if (!F1812 || !n?.present || g.room?.id !== 'schoolpractice') return;
    const P = PEOPLE.l165_teb2, to = this.W('schoolpractice', ...(on ? [TEBSIDE.x, TEBSIDE.z] : P.at));
    if (!to) return;
    const c = this.c, a = on ? Math.atan2(c.x - to.x, c.z - to.z) : P.a;
    n.controlled = true; n.talking = false; n.listenTo = null;
    this.tebWalk = { n, pts: [{ x: to.x, z: to.z, a }], spd: 1.2, pts0a: a };
  }
  asideStop() { const W = this.tebWalk; this.tebWalk = null; if (W) W.n.controlled = false; }
  // its bash: never under one life point (so never a death and never a clover spent: the test stops at one heart)
  bashHit(E) {
    const g = this.game, h = g.hero, k = (g.combatDir?.diff?.dmg ?? 1) * (g.gadgets?.damageK?.() ?? 1);
    const n = Math.min(B4.dmg, (h.hp - 1) / Math.max(k, 1e-3));
    if (n > 0.01) h.damage(n, E.pos, true);
    if (this.fight) this.fight.hurt = true;
  }
  onHit(E) {
    const g = this.game;
    g.hud.boss?.(Math.max(0, (B4.hits - E.hits) / B4.hits), 'l165c_b4_name');
    if (E.hits >= B4.hits) this.end('passed');
  }
  // the fight over: out of the enemies, the bar down; TIME (Hougo puts him back to full) or passed (the chain's end)
  end(how) {
    const g = this.game, f = this.f, h = g.hero, E = this.E;
    this.fight = null;
    if (E) { E.on = false; E.state = 'stop'; E.stateT = 0; const i = g.enemies.indexOf(E); if (i >= 0) g.enemies.splice(i, 1); g.combatDir?.done?.(E); }
    g.hud.boss?.(null, 'l165c_b4_name');
    this.aside(false);
    const back = () => { if (this.E === E && E) { E.state = 'home'; E.stateT = 0; } };
    if (how === 'time') {
      g.audio.play('tRing'); g.hud.toast('l165c_time');
      const w = this.W('schoolpractice', HOURGLASS.x, HOURGLASS.z); if (w) g.particles.burst(w.x, HOURGLASS.y, w.z, '#e8c890', 18, 1.4);   // (the hourglass turns)
      this.voice('magus', 'l165c_hougo_time', () => { h.hp = h.maxHp; g.audio.play('heal'); g.hud.stats?.(h); back(); });
      return;
    }
    const first = !f.l165_sm3;
    f.l165_sm3 = true; f.l165_b_examiner = true;
    g.audio.play('victory');
    if (E) g.particles.burst(E.pos.x, E.pos.y + 1.5, E.pos.z, '#e8e8e8', 16, 1.6);
    this.voice('magus', 'l165c_hougo_passed', () => {
      if (first) { h.mp = h.mpMax; g.audio.play('heal'); g.hud.toast('l165c_toast_magic'); g.hud.stats?.(h); }
      this.showProps(); back(); g.save(false);
    });
  }
  atHome() { this.colOn(); }
  colOn() { const E = this.E, h = this.game.hero; if (this.col && E && !this.fight && Math.hypot(h.pos.x - E.pos.x, h.pos.z - E.pos.z) > 1.3) this.col.enabled = true; }

  // ---------------------------------------------------------------- the examiner in its room
  want() { return this.live && this.rid() === 'schoolpractice' && !!this.f.l165_sm1; }
  makeE() {
    const g = this.game, w = this.W('schoolpractice', HOME.x, HOME.z); if (!w) return;
    const E = new Examiner(g, { id: 'l165_examiner', kind: 'sentry', x: w.x, z: w.z, angle: HOME.a, group: 'l165_exam' }, this);
    E.angle = HOME.a; E.sync();
    this.E = E;
    this.col = g.physics.add({ type: 'cyl', x: w.x, z: w.z, r: 0.55, top: 1.9, noStand: true });
    this.col.enabled = Math.hypot(g.hero.pos.x - w.x, g.hero.pos.z - w.z) > 1.3;
  }
  dropE() {
    const g = this.game, E = this.E;
    if (this.fight || g.enemies?.includes(E)) g.hud.boss?.(null, 'l165c_b4_name');
    this.fight = null;
    if (E) { const i = g.enemies.indexOf(E); if (i >= 0) g.enemies.splice(i, 1); g.combatDir?.done?.(E); E.rig.root.removeFromParent(); E.shadow?.removeFromParent(); }
    if (this.col) g.physics.remove(this.col);
    this.E = null; this.col = null;
    if (this.toss) { this.toss.m.visible = false; this.toss = null; }
    this.asideStop();
  }

  // ---------------------------------------------------------------- every frame (phase A's update, then ours)
  update(dt = 1 / 60) {
    if (!this.on) return;
    const g = this.game, rid = this.rid();
    if (this.want() !== !!this.E) { if (this.E) this.dropE(); else this.makeE(); }
    if (g.state !== 'play') return;
    if (this.slide) this.slideStep(dt);
    if (this.tebWalk && stepWalk(g, this.tebWalk, dt)) { const W = this.tebWalk; this.tebWalk = null; W.n.controlled = false; W.n.targetAngle = W.pts0a; }   // (there: his own update again, facing that way)
    if (rid === 'school' && this.latch) this.latch.done = !(this.live && this.f.l165_sm1 && !this.f.l165_sm2);
    const E = this.E; if (!E) return;
    if (!g.enemies.includes(E)) E.update(dt);   // (resting or walking back: ours to move; in the fight the game's)
    const h = g.hero;
    if (this.fight && this.fight.hurt && h.hp <= B4.heart && !h.dead) this.end('time');
    if (E.state === 'rest' && this.col && !this.col.enabled) this.colOn();
    this.pupils(dt);
  }
  slideStep(dt) {
    const S = this.slide, g = this.game, k = Math.min(1, (S.t += dt) / CRATE.slide), e = k * k * (3 - 2 * k);
    const x = S.from.x + (S.to.x - S.from.x) * e, z = S.from.z + (S.to.z - S.from.z) * e;
    this.moveCrate(x, z);
    if (k < 1) return;
    this.slide = null;
    const f = this.f;
    if (S.i >= 3) {
      f.l165_sm1 = true; delete f.l165_smc; g.audio.play('clunk', S.to);
      this.showProps(); g.save(false);
      const teb = this.near('l165_teb', 16);
      if (teb) { this._followed = true; this.A.say1(teb, 'l165c_teb_follow', null); }
    } else { f.l165_smc = S.i; g.save(false); }
  }
  moveCrate(x, z) {
    const P = this._props.schoolfoyer, R = this.game.room; if (!P?.crate || R?.id !== 'schoolfoyer') return;
    const gp = R.group.position; P.crate.position.set(x - gp.x, 0, z - gp.z);
    if (P.crateCol) { P.crateCol.x = x; P.crateCol.z = z; this.game.physics.update(P.crateCol); }
  }
  // from chapter 6 on, once passed: the examiner stays; the practice room's pupil throws a wooden ball at it between his
  // turns at the line (one pupil, a looped round), and it takes each on its shield
  pupils(dt) {
    const E = this.E, g = this.game, f = this.f, R = g.room;
    const T = this.toss;
    if (T) {
      T.t += dt; const k = Math.min(1, T.t / T.dur);
      T.m.position.set(T.a.x + (T.b.x - T.a.x) * k, T.a.y + (T.b.y - T.a.y) * k + 2.2 * k * (1 - k) * 2, T.a.z + (T.b.z - T.a.z) * k);
      if (k >= 1) { T.m.visible = false; this.toss = null; E.rig.hitFlash(); g.audio.play('hitWood', E.pos); g.particles.burst(E.pos.x, E.pos.y + 1.2, E.pos.z, '#c8904a', 5, 1.2); }
      return;
    }
    if (!f.l165_sm3 || !this.from('pass') || this.fight || E.state !== 'rest' || !R) { E.look = null; return; }
    const tk = this.npc('pl_pupil'), at = this.W('schoolpractice', PR.wait.x, PR.wait.z);
    if (!tk?.present || !at || Math.hypot(tk.pos.x - at.x, tk.pos.z - at.z) > 0.9) { E.look = null; return; }
    E.look = Math.atan2(tk.pos.x - E.pos.x, tk.pos.z - E.pos.z);
    this._thT = (this._thT ?? 2) - dt;
    if (this._thT > 0) return;
    this._thT = 4.5;
    const m = this._props.schoolpractice?.ball; if (!m) return;
    const gp = R.group.position;
    this.toss = { m, t: 0, dur: 1.0, a: { x: tk.pos.x - gp.x, y: tk.pos.y + 1.3, z: tk.pos.z - gp.z }, b: { x: E.pos.x - gp.x + Math.sin(E.angle) * 0.6, y: E.pos.y + 1.2, z: E.pos.z - gp.z + Math.cos(E.angle) * 0.6 } };
    m.visible = true;
    g.audio.play('swing', tk.pos);
  }

  // ---------------------------------------------------------------- rooms
  onEnterRoom(id) {
    if (!this.on) return;
    this._followed = false; this._n = {};
    if (this.slide) { this.slide = null; }
    this.props(id); this.showProps();
    this.recast();
  }
  onExitRoom() {
    if (!this.on) return;
    if (this.slide) { const S = this.slide; this.slide = null; if (S.i >= 3) this.f.l165_sm1 = true; else this.f.l165_smc = S.i; }   // (left mid-shove: it got there)
    this._followed = false; this.giveBack();
    for (const n of this.game.npcs || []) if (PEOPLE[n.def.id]) n.setPresent(false);
    if (this.E) this.dropE();
  }
  applyFlags() {
    if (!this.on) return;
    this.slide = null; if (this.E) this.dropE();   // (a load: the examiner back on its step, the fight not saved)
    if (this.game.room) { this.props(this.game.room.id); this.showProps(); }
  }
  // the small pieces, made the first time their room is entered
  props(rid) {
    const g = this.game, R = g.room?.id === rid ? g.room : null;
    if (!R?.group || this._props[rid]?._g === R.group) return;
    const P = (this._props[rid] = { _g: R.group }), G = R.group;
    const m = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(geo, mat); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); me.castShadow = true; return me; };
    if (rid === 'schoolfoyer') {
      // the Project's crate: planked, banded, the stencil on two faces
      const o = new THREE.Group(); o.name = 'l165c_crate';
      const wood = MAT.wood('honey'), dark = MAT.wood('dark'), H = CRATE.h, S = CRATE.hw * 2;
      o.add(m(rbox(S - 0.04, H - 0.04, S - 0.04, 0.02), wood, 0, H / 2, 0));
      for (const y of [0.12, H - 0.12]) for (const [w, d] of [[S + 0.01, 0.08], [0.08, S + 0.01]]) for (const s of [-1, 1]) o.add(m(rbox(w, 0.1, d, 0.01), dark, w > d ? 0 : s * (S / 2 - 0.035), y, w > d ? s * (S / 2 - 0.035) : 0));
      const sten = MAT.map(canvasTex(256, 256, (x, W) => {
        x.clearRect(0, 0, W, W); x.fillStyle = 'rgba(40,30,24,0.85)'; x.textAlign = 'center'; x.font = 'bold 30px sans-serif';
        x.fillText('SUNBRIDGE', W / 2, 70); x.fillText('PROJECT', W / 2, 104); x.font = 'bold 22px sans-serif'; x.fillText('SURPLUS · SENTRY', W / 2, 150);
        x.font = '18px sans-serif'; x.fillText('(SAND IN THE JOINTS)', W / 2, 182); x.strokeStyle = 'rgba(40,30,24,0.8)'; x.lineWidth = 4; x.strokeRect(22, 34, W - 44, 172);
      }), 0.9, { transparent: true });
      for (const ry of [0, PI / 2, PI, -PI / 2]) o.add(m(plane(S - 0.16, S - 0.16), sten, Math.sin(ry) * (S / 2 - 0.005), H / 2, Math.cos(ry) * (S / 2 - 0.005), 0, ry, 0));
      const note = m(rbox(0.26, 0.01, 0.2, 0.003), MAT.paint('#efe2c0', 0.9), 0.05, H + 0.005, -0.05, 0, 0.3, 0); note.name = 'l165c_note'; o.add(note); P.note = note;
      G.add(o); P.crate = o;
      const p = this.crateAt(), c = R.center;
      P.crateCol = g.physics.add({ type: 'box', x: p?.x ?? c.x, z: p?.z ?? c.z, hw: CRATE.hw, hd: CRATE.hw, rot: 0, top: CRATE.h, noStand: true });
      R.colliders.push(P.crateCol);
      // the board's new chalk: a second star by TWINSEN's, and AGAIN under the two (schoolrooms.js boardTex's frame)
      const chalk = MAT.map(canvasTex(512, 320, (x) => {
        x.clearRect(0, 0, 512, 320); x.strokeStyle = '#f4f4f0'; x.lineWidth = 2; x.beginPath();
        for (let i = 0; i <= 5; i++) { const a = -PI / 2 + i * PI * 4 / 5; x.lineTo(484 + Math.cos(a) * 9, 182 + Math.sin(a) * 9); }
        x.stroke(); x.fillStyle = '#f4f4f0'; x.font = 'bold 15px serif'; x.textAlign = 'center'; x.fillText('AGAIN', 469, 210);
      }), 0.85, { transparent: true, depthWrite: false });
      const b = m(plane(BOARD.w, BOARD.h), chalk, BOARD.x, BOARD.y, BOARD.z); b.castShadow = false; b.name = 'l165c_again'; G.add(b); P.again = b;
    }
    if (rid === 'school') {
      // the star chest's latch: the ball knocks the sand out of it (R.ballTargets; offered only while link 2 is open)
      const w = this.W('school', CHEST.x, CHEST.z);
      if (w) { const L = { x: w.x, y: CHEST.y + 0.42, z: w.z + 0.34, r: 0.45, material: 'wood', result: 'switch', done: true, onHit: () => { if (!L.done) { L.done = true; this.openChest('ball'); } } }; R.ballTargets.push(L); this.latch = L; }
    }
    if (rid === 'schoolpractice') {
      // the examiner's bell on the desk; the pupils' wooden ball (thrown from chapter 6 on)
      const bell = new THREE.Group(); bell.name = 'l165c_bell'; bell.position.set(BELL.x, BELL.y, BELL.z);
      const br = MAT.brass();
      bell.add(m(lathe([[0.001, 0], [0.06, 0], [0.062, 0.014], [0.001, 0.014]], 12), MAT.wood('dark')));
      bell.add(m(lathe([[0.001, 0.014], [0.055, 0.016], [0.053, 0.034], [0.04, 0.058], [0.02, 0.07], [0.001, 0.072]], 14), br));
      bell.add(m(cyl(0.007, 0.007, 0.03, 6), br, 0, 0.085, 0), m(sphere(0.013, 8, 6), br, 0, 0.102, 0));
      G.add(bell); P.bell = bell;
      const ball = m(sphere(0.07, 8, 6), MAT.wood('honey')); ball.visible = false; ball.name = 'l165c_ball'; G.add(ball); P.ball = ball;
      // (BANK-1812: the five brass plates' faces, rooms161d.js R.bankPlates, offered to the aim while the fight is on: a
      //  throw squarely at one goes to it, not to the examiner by the line, and comes off it as off a mirror. Never hit
      //  themselves: no onHit)
      for (const b of R.bankPlates || []) { const mod = this; R.ballTargets.push({ x: b.x, y: b.y, z: b.z, bank: true, get done() { return !mod.fight; } }); }
    }
  }
  showProps() {
    const f = this.f, live = this.live;
    const F = this._props.schoolfoyer;
    if (F) {
      if (F.crate) F.crate.visible = live;
      if (F.crateCol) F.crateCol.enabled = live;
      if (live && !this.slide) { const p = this.crateAt(); if (p) this.moveCrate(p.x, p.z); }
      if (F.note) F.note.visible = live && !!f.l165_sm1;
      if (F.again) F.again.visible = live && !!f.l165_sm3;
    }
    const Pr = this._props.schoolpractice;
    if (Pr?.bell) Pr.bell.visible = live;
    if (this.latch) this.latch.done = !(live && f.l165_sm1 && !f.l165_sm2);
  }
}
