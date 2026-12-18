// LIFE-165 phase B, the Temple of Bù (docs/lba-maturity/LIFE-165.md: "Box Thirty-One", `buhall`, `bu_ship`, "### B2:
// the pad crawler"). Not a chapter: hooked onto phase A's instance (story/life165.js) as life165c.js is: its answer
// first, then ours. Its talk rides on phase A's giftFirst, the head of the director's talk (index.js talk), so Vera and
// Odo hear us before BU-70 and TEMPLE-163 answer them.
//   - "Box Thirty-One": Vera (BU-70's archivist, at her sorting table in the upper hall while the Project's crew works:
//     chapter 4, chapter 5 until Dallan's order) is a box short: 31, the deepest, rode off in the Project's service cart
//     when the floor shook, down the staff hoist (l165_bu1). After she has gone, her note on the table tells the same.
//     The hoist, its brake and the cart are TEMPLE-163 phase 2's "The Broken Cart" (story/temple163b.js: t163_bcStop the
//     brake, t163_bcUp the cart righted), read here and never set: the brake pulled knowing of the box is step 2
//     (l165_bu2: "that's how it went down"); the box lies in the pocket below, under the tipped cart, and comes out once
//     the cart is righted (l165_bu3: taken, warm). Back to Vera: she logs it and pays 10 kashes (l165_bu4 = 1). She has
//     gone: it goes on Odo's window as her note says, and her tin pays (l165_bu4 = 2). From then the box is on his
//     window, a stop on his tour, and his lines have it;
//   - B2, the pad crawler (`bu_ship`, chapter 5 on): the game's Crawler grown big in the warm dark under the craft's pad,
//     nested at the bridge's foot over the spanner the hall dropped there. Its pattern is the Crawler's own (it rears, a
//     ring spreads on the floor for 1 s, it slams, it is open for 1.3 s); its crest turns everything but a heavy blow
//     (a charged ball, the lightning, the sword's heavy strike): four of them break it; after the second it calls two
//     mites from under the pad (once). Leashed to the floor under the pad, the steel doors, the walkway and the ramp to
//     the hatch out of its reach. Lost: the game's Game Over → Retry, the crawler back on its nest. Beaten: l165_b_crawler,
//     the spanner free (phase A's thing, to Nell); from chapter 6 Odo comes down with a lamp to the bridge's foot.
// Flags (all new, all optional; an old save has none): l165_bu1 … l165_bu4, l165_b_crawler. A fight's progress is never
// saved. `?life165e=old` or `?life165=old`: none of this (src/game/life165.js L165E).
// Cost: the box and the lamp are made on their room's first visit; the crawler and its mites exist only while the ship
// hall is the scene in its window, and are taken out of the game's enemies when he leaves.
import * as THREE from 'three';
import { ChapterBase } from './base.js';
import { LIFE165E_ON } from '../life165.js';
import { Crawler, createEnemy } from '../enemies.js';
import { koGone } from '../death.js';
import { dampAngle } from '../../engine/math.js';
import { cellWorld } from '../temple161plan.js';
import { glowSprite } from '../interiors.js';
import { MAT, rbox, plane, cyl, canvasTex } from '../props.js';
import '../text/life165e.js';

export { LIFE165E_ON };
const PAY = 10;
const ID = 'l165e_crawler';
// ---- where (temple161plan.js cells; i east, j south)
// buhall: on the room's own furniture (temple161.js), from its own anchors: Odo's ticket counter (a cell in front of his
// spot, 1.1 m up; the box at its east end) and Vera's sorting table (R.table, 0.92 m up; the box beside the cores' tray).
// (x, z: metres from the anchor; the box lengthwise along the counter and the table)
const WINDOW = { dx: 0.55, dz: 0.9 * 0.8672, y: 1.1, ry: Math.PI / 2 + 0.06 }, TABLE = { dx: -0.2, dz: 0.32, y: 0.92, ry: Math.PI / 2 - 0.04 };
// bu_ship: the floor under the pad's south wall, from the bridge's foot east to the pillars (its middle row 27-40). The
// nest over the dropped spanner (life165data.js, cell 5.5, 27.5); the crawler's own ground; his ground (where it sees
// him); the mites' way out from under the pad; Odo and his lamp, later, at the bridge's foot
const NEST = [6.2, 29.3], LEASH = { i0: 4.6, i1: 16.8, j0: 28.3, j1: 39.4 }, FLOOR = { i0: 2.0, i1: 20.2, j0: 25.6, j1: 41.2 };
const BURROW = [[10.8, 27.8], [14.2, 27.8]];
const ODO = { c: [7.6, 30.4], a: -2.5 }, LAMP = [8.0, 31.1];   // (the lamp at his feet on the hall's side, clear of the BÙ plinth behind him)
const HATCH = [16.9, 18.5];
// B2's numbers (LIFE-165 "### B2"): the Crawler's own tell (1 s, quicker after the call), slam ring and opening (1.3 s);
// four heavy blows; the mites at two
const B2 = { blows: 4, call: 2, mites: 2, tell: [1.0, 0.8], open: 1.3, slamR: 3.2, scale: 2.6, see: 7.5, dy: 1.6 };
const PEOPLE = { l165_odo2: { of: 'bu_odo', room: 'bu_ship', at: ODO.c, a: ODO.a } };
const PI = Math.PI;

// ---------------------------------------------------------------- the crawler: the game's Crawler, as B2
class PadCrawler extends Crawler {
  constructor(game, def, mod) {
    super(game, def);
    this.mod = mod; this.blows = 0; this.called = false; this.state = 'nest'; this.outT = 0; this.angle = def.angle ?? 0;
    const k = B2.scale / 2.1;
    this.rig.root.scale.setScalar(B2.scale); this.shadow.scale.multiplyScalar(k);
    this.radius = 0.9 * k; this.bodyR *= k; this.hitR = 1.2 * k; this.hitH = 2.0 * k; this.aimY = 0.9 * k; this.markY = 2.0 * k;
    this.slamR = B2.slamR; this.hp = this.maxHp = 99;
    // (its own crystals light it in the unlit hall: a soft glow over its crest, the tell's colour as it flares)
    this.glow = glowSprite('#7fe8ff', 0.45, 0.5); this.glow.position.set(0, 0.72, -0.15); this.rig.parts.body.add(this.glow);
  }
  heavy(poise) { return poise >= 3 && this.state !== 'slam'; }
  ballHit(ball, p) { const c = !!ball?.charged; this.damage(ball?.damage ?? 1, p, c ? 4 : 1); return c && this.alive && this.state !== 'slam' ? 'hit' : this.alive ? 'blocked' : 'hit'; }
  melee(D) { const ok = this.heavy(D?.poise ?? 1); this.damage(D?.dmg ?? 1, this.game.hero.pos, D?.poise ?? 1); return ok ? 'hit' : 'blocked'; }
  // a blow: only a heavy one (a charged ball, the lightning, the sword's heavy strike) staggers it and counts; the
  // rest glance off its crest. The fourth breaks it (the Crawler's own end: its crystals shatter, the knock-out)
  damage(n, from, poise = 1) {
    if (!this.alive) return;
    const g = this.game;
    if (this.state === 'nest') this.wake();
    if (!this.heavy(poise)) {
      this.rig.hitFlash(); g.audio.play('clang', this.pos);
      g.particles.burst(this.pos.x, this.pos.y + 1.4, this.pos.z, '#d8f6ff', 6, 2.5);
      this.mod.glance();
      return;
    }
    this.blows++; this.recentHitT = 2.5;
    if (this.blows >= B2.blows) { this.hp = 1; super.damage(1, from, 4); return; }
    this.rig.hitFlash(); this.hurtT = 0.9; this.coolT = Math.max(this.coolT, 1.0);
    if (this.state === 'windup') { this.ring.visible = false; g.combatDir?.done(this); }
    if (this.state !== 'nest' && this.state !== 'wake') { this.state = 'chase'; this.stateT = 0; }
    g.audio.play('break', this.pos); g.camRig.shake(0.25);
    g.particles.burst(this.pos.x, this.pos.y + 1.6, this.pos.z, '#bff8ff', 22, 5);
    if (from) { const a = Math.atan2(this.pos.x - from.x, this.pos.z - from.z); this.kb.set(Math.sin(a) * 4, Math.cos(a) * 4); }
    this.mod.blow(this);
    void n;
  }
  wake() { if (this.state !== 'nest' && this.state !== 'home') return; this.state = 'wake'; this.stateT = 0; this.game.audio.play('growl', this.pos); this.mod.woke(); }
  update(dt) {
    if (!this.alive || !this.present) return super.update(dt);
    const g = this.game, hero = g.hero, M = this.mod, DF = g.combatDir?.diff || { windup: 1, cool: 1 };
    if (this.shudder(dt)) return;   // (the singing fork: EQUIP-2b)
    this.hurtT = Math.max(0, this.hurtT - dt); this.coolT = Math.max(0, this.coolT - dt); this.recentHitT = Math.max(0, this.recentHitT - dt);
    this.stateT += dt;
    const d = this.distTo(hero), on = M.heroOn(this), ring = this.ring;
    let sp = 0, face = null;
    switch (this.state) {
      case 'nest':
        this.rig.play('crouch');
        if (on && d < B2.see && hero.visibility() > 0.2) this.wake();
        break;
      case 'wake':
        this.rig.play('windup'); face = this.angleTo(hero);
        if (this.stateT > 1.1) { this.state = 'chase'; this.stateT = 0; this.coolT = 0.5; }
        break;
      case 'chase':
        this.rig.play('walk');
        this.outT = on ? 0 : this.outT + dt;
        if (this.outT > 1.5) { this.state = 'home'; this.stateT = 0; g.combatDir?.done(this); break; }
        face = this.angleTo(hero); sp = d > 2.4 ? 1.6 : 0;
        if (on && d < this.slamR + 0.3 && this.coolT <= 0 && this.hurtT <= 0 && (g.combatDir?.canAttack(this) ?? true)) { this.state = 'windup'; this.stateT = 0; g.audio.play('zap', this.pos); }
        break;
      case 'windup': {
        this.rig.play('windup');
        const tell = B2.tell[this.called ? 1 : 0] * DF.windup, k = Math.min(1, this.stateT / tell);
        ring.visible = true; ring.position.set(this.pos.x, this.pos.y + 0.06, this.pos.z);
        ring.scale.setScalar(this.slamR * (0.3 + 0.7 * k)); ring.material.opacity = 0.25 + 0.5 * k;
        if (this.stateT > tell) { this.state = 'slam'; this.stateT = 0; this.slammed = false; }
        break;
      }
      case 'slam':
        this.rig.play('lunge');
        if (!this.slammed) {
          this.slammed = true; g.audio.play('slam', this.pos); g.camRig.shake(0.4);
          g.particles.burst(this.pos.x, this.pos.y + 0.2, this.pos.z, '#d8ccb0', 30, 5);
          if (d < this.slamR + hero.radius && hero.onGround && Math.abs(hero.pos.y - this.pos.y) < 1.2 && !hero.dead) hero.damage(2, this.pos, true);
        }
        ring.material.opacity *= 0.8;
        if (this.stateT > 0.25) { this.state = 'recover'; this.stateT = 0; ring.visible = false; g.combatDir?.done(this); }
        break;
      case 'recover':
        // (open: its crest low, the crystals dim and sparking; the moment for a heavy blow)
        this.rig.play('crouch');
        if (Math.random() < dt * 10) g.particles.burst(this.pos.x, this.pos.y + 1.3, this.pos.z, '#bff8ff', 1, 1.2);
        if (this.stateT > B2.open) { this.state = 'chase'; this.stateT = 0; this.coolT = 1.2 * DF.cool; }
        break;
      case 'home': {
        // (he left its floor: back to the nest, and down on it)
        this.rig.play('walk');
        const h = M.at(NEST), dx = h.x - this.pos.x, dz = h.z - this.pos.z;
        if (on && d < B2.see - 1.5 && this.stateT > 0.6) { this.state = 'chase'; this.stateT = 0; this.outT = 0; break; }
        if (Math.hypot(dx, dz) < 0.35) { this.state = 'nest'; this.stateT = 0; face = this.mod.nestFace; break; }
        face = Math.atan2(dx, dz); sp = 1.4;
        break;
      }
      default: this.state = 'chase';
    }
    if (this.hurtT > 0) { this.rig.play('crouch'); sp = 0; }
    if (face != null) this.angle = dampAngle(this.angle, face, 3, dt);
    if (sp) g.physics.move(this, Math.sin(this.angle) * sp * dt, Math.cos(this.angle) * sp * dt);
    this.applyKnockback(dt);
    M.leash(this);
    this.keepOffHero(dt);
    g.physics.fall(this, dt);
    this.rig.update(dt, sp * 0.5);
    this.glow.material.opacity = 0.35 + (this.state === 'windup' ? 0.45 : 0) + (this.hurtT > 0 ? 0.3 : 0);
    this.sync();
  }
}

// ---------------------------------------------------------------- the module
export class Life165E extends ChapterBase {
  constructor(story) {
    super(story);
    this.visit = 0; this._n = {}; this._hid = new Set(); this._props = {}; this.E = null; this.mites = []; this._bar = undefined; this._q = [];
    if (!LIFE165E_ON) return;
    // (phase A's hooks carry ours, as life165c.js's do: its own answer first, then ours. Under the switches nothing is
    //  chained. Our talk on its giftFirst, the head of the director's talk; the spanner's offer held while the nest is)
    const A = story.l165, me = this;
    const wrap = (name, fn) => { const own = A[name].bind(A); A[name] = (...a) => fn(own, ...a); };
    wrap('npcDefs', (own) => [...own(), ...me.npcDefs()]);
    wrap('place', (own, id) => (PEOPLE[id] ? me.place(id) : own(id)));
    wrap('giftFirst', (own, npc) => own(npc) || me.talkFirst(npc));
    wrap('interactables', (own, c, d) => { own(c, d); me.interactables(c, d); });
    wrap('interact', (own, it) => me.interact(it) || own(it));
    wrap('offered', (own, T) => own(T) && !(T.id === 'spanner' && me.nestHeld()));
    wrap('items', (own) => [...own(), ...me.items()]);
    wrap('update', (own, dt) => { own(dt); me.update(dt); });
    wrap('onEnterRoom', (own, id) => { own(id); me.onEnterRoom(id); });
    wrap('onExitRoom', (own, id) => { own(id); me.onExitRoom(id); });
    wrap('applyFlags', (own) => { own(); me.applyFlags(); });
  }
  get on() { return LIFE165E_ON; }
  get A() { return this.story.l165; }
  // TEMPLE-163 phase 2 (its hoist, brake and cart) and BU-70 (the hall's people)
  get T() { const S = this.story.t163?.side; return S?.on ? S : null; }
  get bu() { return this.story.bu; }
  ix(key) { return this.story.chapters.findIndex((c) => c.key === key); }
  from(key) { const i = this.ix(key); return i >= 0 && this.story.index >= i; }
  able() { const b = this.game.hero?.body; return !b || b === 'twinsen'; }
  rid() { return this.game.room?.id || null; }
  R(id) { return this.game.regions?.built?.(id) || null; }
  at(c, room = 'bu_ship') { return cellWorld(room, c[0], c[1]); }
  turn(id) { return (this._n[id] = (this._n[id] ?? -1) + 1); }
  near(id, r = 14) { const n = this.npc(id), h = this.game.hero.pos; return n?.present && Math.hypot(n.pos.x - h.x, n.pos.z - h.z) < r ? n : null; }
  // the quest offered: the Temple's upper hall open (chapter 4 on), and TEMPLE-163's hoist and cart there
  quest() { return this.on && !!this.T && !!this.bu?.open; }
  crew() { return !!this.bu?.crew?.(); }
  // (Odo's own talks come first: TEMPLE-163's first talk and ticket line, and phase 2's news of a way down)
  odoFree() {
    const t = this.story.t163, f = this.f;
    if (!t?.on) return true;
    if (!f.t163_odo || (f.t163_ticket && !f.t163_odoT)) return false;
    const S = this.T;
    return !(S && this.rid() === 'buhall' && !f.t163_lt0 && S.passage());
  }

  // ================================================================ talk (after phase A's gifts; the chapter's own talk first)
  talkFirst(npc) {
    if (!this.on || !this.able()) return false;
    const id = npc?.def?.id, f = this.f, g = this.game, save = () => g.save(false);
    const say = (lines, then) => { if (this.ownFirst(npc)) return true; npc.engage?.(); this.chain(lines, () => { npc.release?.(); then?.(); }); return true; };
    if (id === 'l165_odo2') return this.odoShip(npc);
    if (id === 'bu_vera' && this.rid() === 'buhall' && this.crew() && this.quest()) {
      // the box brought back: logged, paid (it stays on her table while she is here)
      if (f.l165_bu3 && !f.l165_bu4) {
        const pre = f.l165_bu1 ? [] : [['bu_vera', 'l165e_ve_found0']];
        return say([...pre, ['hero', 'l165e_tw_give'], ['bu_vera', 'l165e_ve_log'], ['bu_vera', 'l165e_ve_pay']], () => { f.l165_bu1 = true; this.step2(); f.l165_bu4 = 1; this.A.coins(PAY); this.showProps(); save(); });
      }
      if (!f.l165_bu1) return say([['bu_vera', 'l165e_ve_31'], ['hero', 'l165e_tw_where'], ['bu_vera', 'l165e_ve_hoist']], () => { f.l165_bu1 = true; this.step2(); save(); });
      if (!f.l165_bu4 && this.turn(id) % 2 === 0) return say([['bu_vera', 'l165e_ve_remind']]);
      if (f.l165_bu4 && this.turn(id) % 2 === 0) return say([['bu_vera', 'l165e_ve_after']]);
      return false;
    }
    if (id === 'bu_odo' && this.rid() === 'buhall' && f.l165_bu4 && !this.crew() && this.odoFree() && this.turn(id) % 2 === 0) {
      const p = this.bu?.phase?.();
      return say([['bu_odo', p === 'net' ? 'l165e_od_net' : p === 'home' ? 'l165e_od_home' : 'l165e_od_stop']]);
    }
    return false;
  }
  // Odo at the bridge's foot (after B2, chapter 6 on)
  odoShip(npc) {
    const f = this.f, list = ['l165e_od_ship1', 'l165e_od_ship2', 'l165e_od_hatch'];
    if (f.l165_cactus === 2) list.push('l165e_od_flower');
    const key = list[this.turn('l165_odo2') % list.length];
    if (this.ownFirst(npc)) return true;
    npc.engage?.(); this.chain([['l165_odo2', key]], () => npc.release?.());
    return true;
  }
  // step 2 (the brake): heard of the box, and the brake pulled, in either order
  step2() { const f = this.f; if (f.l165_bu1 && f.t163_bcStop && !f.l165_bu2) f.l165_bu2 = true; }

  // ================================================================ things
  interactables(consider, dist) {
    const g = this.game, f = this.f, h = g.hero;
    if (!this.on || !this.able() || g.state !== 'play') return;
    const S = this.T, rid = this.rid();
    // the box in the pocket below the hoist, once the cart is off it
    if (rid === 'butemple' && S && this.quest() && S.open() && f.t163_bcUp && !f.l165_bu3 && !S.haul && !S.rt && !this.story.t163?.ride) {
      const b = this._props.butemple?.box; if (b && Math.abs(h.pos.y - b.wy) < 1.6) consider(dist(b.wx, b.wz), 1.15, { kind: 'l165e', what: 'box', x: b.wx, z: b.wz, label: 'p_l165e_box' });
    }
  }
  interact(it) {
    if (!this.on) return false;
    const g = this.game, f = this.f, h = g.hero;
    // (Vera's note on her sorting table, once she has gone: its P.S.; the box handed in there. Not while TEMPLE-163b has
    //  her shut in the catacombs: then the table reads as BU-70 has it, and the P.S. waits until she is out)
    if (it?.kind === 'bu70_read' && it.id === 'bu_table' && this.quest() && !this.crew() && this.able() && !this.T?.missing?.()) return this.note();
    if (it?.kind !== 'l165e') return false;
    if (it.what === 'box') {
      h.act?.('pickup', 0.8, null, 0.4); g.audio.play('put');
      const knew = !!f.l165_bu1; f.l165_bu3 = true; this.showProps(); g.save(false);
      this.chain([['hero', knew ? 'l165e_tw_box' : 'l165e_tw_box0']]);
      return true;
    }
    return false;
  }
  // her note, as BU-70 has it, and under it the P.S. for Twinsen
  note() {
    const g = this.game, f = this.f, t0 = [['narrator', 'bu_table']];
    g.audio.play('paper');
    const done = () => { this.step2(); this.showProps(); g.save(false); };
    if (f.l165_bu4) { this.chain([...t0, ['narrator', 'l165e_note_stays']], done); return true; }
    if (f.l165_bu3) {
      const odo = this.near('bu_odo', 16);
      this.chain([...t0, ['narrator', 'l165e_note_ps'], ['hero', 'l165e_tw_window'], ...(odo ? [['bu_odo', 'l165e_od_box']] : [])], () => { f.l165_bu1 = true; f.l165_bu4 = 2; this.A.coins(PAY); done(); });
      return true;
    }
    const first = !f.l165_bu1;
    this.chain([...t0, ['narrator', 'l165e_note_ps'], ...(first ? [['hero', 'l165e_tw_note']] : [])], () => { f.l165_bu1 = true; done(); });
    return true;
  }
  items() {
    const f = this.f;
    return this.on && f.l165_bu3 && !f.l165_bu4 ? [{ id: 'l165_box31', icon: 'part' }] : [];
  }

  // ================================================================ the brake, seen (step 2)
  brakeWatch() {
    const g = this.game, f = this.f, S = this.T, stop = !!f.t163_bcStop;
    if (this._stop0 === false && stop && f.l165_bu1 && !f.l165_bu2 && this.rid() === 'buhall') this._brakeLine = { up: !!f.t163_bcUp };
    this._stop0 = stop;
    if (!this._brakeLine) { this.step2(); return; }
    if (g.state !== 'play' || g.trans || S?.haul || S?.rt || this._said()) return;
    const L = this._brakeLine; this._brakeLine = null;
    this.step2();
    const key = L.up ? 'l165e_tw_brake_empty' : this.bu?.down ? 'l165e_tw_brake' : 'l165e_tw_brake_shut';
    this.chain([['hero', key]], () => g.save(false));
  }
  // (a line of the chapter's or the hoist's still on screen)
  _said() { return this.game.state === 'dialog'; }

  // ================================================================ B2: the pad crawler
  live() { return this.on && this.rid() === 'bu_ship' && this.from('steam') && !this.f.l165_b_crawler && this.able(); }
  nestHeld() { return this.on && this.from('steam') && !this.f.l165_b_crawler; }
  get nestFace() { return -2.6; }
  cellOf(p) { const o = this.at([0, 0]); const CELL = this.at([1, 0]).x - o.x; return [(p.x - o.x) / CELL, (p.z - o.z) / CELL]; }
  // Twinsen on its floor, at its level (not on the pad above, not on the walkway past the pillars)
  heroOn(E) {
    const h = this.game.hero; if (h.dead) return false;
    const [i, j] = this.cellOf(h.pos);
    return i > FLOOR.i0 && i < FLOOR.i1 && j > FLOOR.j0 && j < FLOOR.j1 && Math.abs(h.pos.y - (E?.pos.y ?? h.pos.y)) < B2.dy;
  }
  // its ground: whatever moved it (a walk, a knock-back), it stays on the floor under the pad
  leash(E) {
    const a = this.at([LEASH.i0, LEASH.j0]), b = this.at([LEASH.i1, LEASH.j1]);
    const x = Math.min(b.x, Math.max(a.x, E.pos.x)), z = Math.min(b.z, Math.max(a.z, E.pos.z));
    if (x !== E.pos.x || z !== E.pos.z) { E.pos.x = x; E.pos.z = z; E.kb?.set?.(0, 0); }
  }
  spawn() {
    const g = this.game;
    if (this.E || !this.live()) return;
    if (g.killed?.includes(ID)) { this.win(true); return; }   // (beaten, and the flag not yet saved: kept as beaten)
    const w = this.at(NEST);
    const E = new PadCrawler(g, { id: ID, kind: 'crawler', x: w.x, z: w.z, group: 'l165e', angle: this.nestFace }, this);
    g.enemies.push(E); this.E = E;
    this._fight = { t: 0, told: false, hint: 0 };
  }
  remove() {
    const g = this.game, E = this.E;
    this.clearMites();
    if (E) {
      E.setPresent(false); g.combatDir?.done?.(E); koGone(E); E.glow?.parent?.remove(E.glow);
      const i = g.enemies.indexOf(E); if (i >= 0) g.enemies.splice(i, 1);
    }
    this.E = null; this.bar(null);
  }
  woke() {
    const F = this._fight; if (!F || F.told) return;
    F.told = true;
    if (this._wokeSaid !== this.visit) { this._wokeSaid = this.visit; this.chain([['hero', 'l165e_tw_crawler']]); }
  }
  glance() { if (this._toldShell !== this.visit) { this._toldShell = this.visit; this.game.hud.toast('l165e_toast_shell'); } }
  blow(E) {
    const g = this.game; if (this._fight) this._fight.hint = 0;
    if (E.blows >= B2.call && !E.called) {
      E.called = true;
      E.rig.parts.crystal.emissive.set('#ff9a4a'); E.glow.material.color.set('#ffb070');
      this.spawnMites(B2.mites);
      const h = g.hero.pos; g.phaseHearts?.('l165e-heart', h.x, h.y + 1.0, h.z, null);
    }
  }
  // beaten: the flag (the only thing kept of the fight), the spanner free
  win(silent) {
    const g = this.game, f = this.f;
    f.l165_b_crawler = true;
    g.killed = (g.killed || []).filter((k) => k !== ID && !k.startsWith('l165e_mite'));
    for (const m of this.mites) if (m.e?.alive) g.particles.burst(m.e.pos.x, m.e.pos.y + 0.3, m.e.pos.z, '#bfae95', 8, 1.6);
    this.clearMites();
    this.bar(null);
    g.save(false);
    if (!silent) this.chain([['hero', 'l165e_tw_won']]);
  }
  // the mites (the game's own Mite) out from under the pad. Not saved: a load starts the fight without them
  spawnMites(n) { for (let i = 0; i < n; i++) { const c = BURROW[i % BURROW.length]; this.mites.push({ pending: 0.5 + i * 0.6, p: this.at(c), id: 'l165e_mite' + (this._mn = (this._mn || 0) + 1) }); } }
  mitesStep(dt) {
    const g = this.game;
    for (const m of this.mites) {
      if (m.e || (m.pending -= dt) > 0) continue;
      const e = createEnemy(g, { id: m.id, kind: 'mite', x: m.p.x, z: m.p.z, group: 'l165e', hp: 2 });
      e.state = 'chase'; e.angle = Math.atan2(g.hero.pos.x - e.pos.x, g.hero.pos.z - e.pos.z); m.e = e;
      g.enemies.push(e);
      g.particles.burst(e.pos.x, e.pos.y + 0.3, e.pos.z, '#bfae95', 10, 2); g.audio.play('alert', e.pos);
    }
    // (their kills are the fight's, not the world's: never kept in the save's list of the beaten)
    if (g.killed?.some((k) => k.startsWith('l165e_mite'))) g.killed = g.killed.filter((k) => !k.startsWith('l165e_mite'));
  }
  clearMites() {
    const g = this.game;
    for (const m of this.mites) {
      const e = m.e; if (!e) continue;
      const i = g.enemies.indexOf(e); if (i >= 0) g.enemies.splice(i, 1);
      e.rig.root.removeFromParent(); e.shadow?.removeFromParent(); g.combatDir?.done?.(e);
    }
    this.mites = [];
    if (g.killed?.some((k) => k.startsWith('l165e_mite'))) g.killed = g.killed.filter((k) => !k.startsWith('l165e_mite'));
  }
  bar(v) { if (v === this._bar) return; this._bar = v; this.game.hud.boss?.(v, 'l165e_boss_name'); }
  fightOn() { const E = this.E, g = this.game; return !!E && E.alive && E.present && !['nest', 'home'].includes(E.state) && g.state === 'play' && !g.trans; }
  // the way told again while he struggles: half a minute of fighting with no heavy blow
  hints(dt) {
    const g = this.game, F = this._fight;
    if (!F || !this.fightOn() || g.hero.dead) return;
    if ((F.hint += dt) > 30) { F.hint = -60; g.hud.toast('l165e_hint_heavy', { attack: g.hud.kref?.('attack') ?? 'F' }, 7000); }
  }

  // ================================================================ the people (phase A's indoor selves' rule, as life165c.js)
  open(id) { return id === 'l165_odo2' && this.on && this.from('pass') && !!this.f.l165_b_crawler; }
  away(o) { const c = this.game.room?.center; return !!c && !o.talking && Math.hypot(o.pos.x - c.x, o.pos.z - c.z) > 30; }
  spotFor(id) {
    const P = PEOPLE[id], g = this.game;
    if (!P || g.room?.id !== P.room || !this.open(id)) return null;
    const o = this.npc(P.of); if (!o || (o.present && !this.away(o))) return null;
    const w = this.at(P.at, P.room);
    return this.A.clear({ x: w.x, z: w.z, a: P.a, anim: null, track: null });
  }
  npcDefs() {
    if (!this.on) return [];
    const out = [], g = this.game;
    for (const [id, P] of Object.entries(PEOPLE)) {
      const o = g.npcs?.find((n) => n.def.id === P.of)?.def; if (!o) continue;
      const w = this.R(P.room) ? this.at(P.at, P.room) : null, at = w ? { x: w.x, z: w.z, angle: P.a } : { x: 0, z: 0, angle: 0, pending: true };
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
    this.showProps();
  }
  giveBack() { for (const o of this._hid) if (!o.present) o.setPresent(true); this._hid.clear(); }

  // ================================================================ the director's hooks (through phase A's)
  onEnterRoom(id) {
    this.remove();
    if (!this.on) return;
    this.visit++;
    const prev = this._room; this._room = id;
    this._stop0 = !!this.f.t163_bcStop; this._brakeLine = null;
    this.props(id);
    this.recast();
    if (id === 'bu_ship') {
      this.spawn();
      // (Odo, as Twinsen comes back out of the craft's hatch)
      if (prev === 'bu_craft' && this.npc('l165_odo2')?.present) this._hatchT = 1.0;
    }
  }
  onExitRoom() { this.remove(); this.giveBack(); for (const n of this.game.npcs || []) if (PEOPLE[n.def.id]) n.setPresent(false); }
  applyFlags() {
    if (!this.on) return;
    if (!this.live()) this.remove(); else if (!this.E) this.spawn();
    const rid = this.rid(); if (rid) { this.props(rid); this.showProps(); }
  }
  update(dt = 1 / 60) {
    if (!this.on) return;
    const g = this.game;
    if (this.rid() === 'buhall' || this.f.l165_bu1) this.brakeWatch();
    if (this._hatchT > 0 && g.state === 'play' && !g.trans && (this._hatchT -= dt) <= 0) { const o = this.npc('l165_odo2'); if (o?.present) this.chain([['l165_odo2', 'l165e_od_hatch']]); }
    if (this._props.butemple?.box?.g.visible && this.rid() === 'butemple' && Math.random() < dt * 1.5) { const b = this._props.butemple.box; g.particles.burst(b.wx, b.wy + 0.35, b.wz, '#f2e6d8', 1, 0.35); }   // (its warmth, a faint shimmer)
    const E = this.E;
    if (!E) return;
    // (broken: the knock-out plays on; the body goes when he leaves the hall)
    if (!E.alive) { if (E.glow) E.glow.visible = false; if (!this.f.l165_b_crawler) this.win(false); return; }
    if (!this.live()) { this.remove(); return; }
    if (g.state === 'play' && !g.trans) { this.mitesStep(dt); this.hints(dt); }
    this.bar(this.fightOn() ? Math.max(0, B2.blows - E.blows) / B2.blows : null);
  }

  // ================================================================ the props (made on their room's first visit)
  props(rid) {
    const g = this.game, R = this.R(rid);
    if (!R?.group || this._props[rid]?._g === R.group) return;
    const G = R.group, gp = G.position, ph = g.physics, P = (this._props[rid] = { _g: G });
    const put = (o, w, y) => { o.position.set(w.x - gp.x, y - gp.y, w.z - gp.z); G.add(o); return o; };
    const floor = (w, from = 30) => { const y = ph?.groundAt?.(w.x, w.z, from); return Number.isFinite(y) ? y : gp.y; };
    if (rid === 'butemple' && R.t163b) {
      // box 31: under the tipped service cart, the cart's south side (seen once it is righted)
      const D = R.t163b, w = { x: D.tipW.x - 0.25, z: D.tipW.z + 0.62 }, y = D.yT + (gp.y || 0);
      const o = coreBox(); o.rotation.y = 0.35; put(o, w, y);
      P.box = { g: o, wx: w.x, wz: w.z, wy: y };
    }
    if (rid === 'buhall') {
      // (the hall's floor under each, from above: the store below it is another floor; the tops are no ground of their own)
      const base = R.npcSpots?.odo;
      const mk = (at, spot) => { if (!at) return null; const w = { x: at.x + spot.dx, z: at.z + spot.dz }, o = coreBox(); o.rotation.y = spot.ry; return put(o, w, floor(w, gp.y + 30) + spot.y); };
      P.window = mk(base, WINDOW); P.table = mk(R.table, TABLE);
    }
    if (rid === 'bu_ship') {
      // Odo's lamp at his feet (a glow, no light of its own: the hall's lamps are the hall's)
      const w = this.at(LAMP), o = new THREE.Group(); o.name = 'l165e_lamp';
      const iron = MAT.iron();
      o.add(mesh(cyl(0.09, 0.11, 0.05, 10), iron, 0, 0.025, 0), mesh(cyl(0.07, 0.07, 0.2, 10), MAT.glass('#ffe2a8', 0.45), 0, 0.15, 0), mesh(cyl(0.1, 0.07, 0.05, 10), iron, 0, 0.27, 0), mesh(cyl(0.008, 0.008, 0.12, 4), iron, 0, 0.35, 0));
      const s = glowSprite('#ffcf80', 0.9, 0.7); s.position.y = 0.15; o.add(s);
      put(o, w, floor(w, 6)); P.lamp = o;
    }
    this.showProps();
  }
  showProps() {
    const f = this.f, P = this._props, on = this.on;
    if (P.butemple?.box) P.butemple.box.g.visible = on && !!this.T && !f.l165_bu3;
    const crew = this.crew();
    if (P.buhall?.window) P.buhall.window.visible = on && !!f.l165_bu4 && !crew;
    if (P.buhall?.table) P.buhall.table.visible = on && !!f.l165_bu4 && crew;
    if (P.bu_ship?.lamp) P.bu_ship.lamp.visible = on && !!this.npc('l165_odo2')?.present;
  }
}

// ---------------------------------------------------------------- box 31: one of the Project's core boxes (the racks'
// honey planks, the cores in it), its number stencilled on its end
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
let LID = null;
function coreBox() {
  const o = new THREE.Group(); o.name = 'l165e_box31';
  o.add(mesh(rbox(0.36, 0.2, 0.86, 0.015), MAT.planks('honey'), 0, 0.1, 0));
  for (let c = 0; c < 2; c++) { const r = mesh(cyl(0.05, 0.05, 0.78, 7), MAT.stone('grey', 1), -0.08 + c * 0.16, 0.2, 0); r.rotation.x = PI / 2; o.add(r); }
  LID ||= MAT.map(canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#c8a46a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2018'; x.font = 'bold 44px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('31', w / 2, h / 2 + 2); }), 0.9);
  o.add(mesh(plane(0.3, 0.15), LID, 0, 0.1, 0.432));   // (on its end, as the racks' boxes face the aisle)
  return o;
}
