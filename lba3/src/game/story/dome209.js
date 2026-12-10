// DOME-209 (P209, the user 29.11: "the Dino-Fly's secret: a perch reached only by air; a small place to explore on the
// top, a secret and a prize"; built 7.12; docs/lba-maturity/DOME-209.md). Not a chapter: the director asks it beside the
// chapter, as it asks the flights. ON by default; ?dome209=old: nothing here answers and the islet is bare, as before.
//
// The way there   once he has flown (df_first), calling the Dino-Fly in the garden has Twinsen say once what he saw from
//                 the air (dome_seen); from then the garden's list has "the slate islet". A short hop (dinofly206.js
//                 hopFlight): the Dino-Fly sets him down in the chalk ring and flies home.
// The way back    E in the chalk ring calls the Dino-Fly: a hop to the garden. Always there while he stands on the top,
//                 whatever the story, the flags or the switches say (never stuck). A slide off the top's rim puts him
//                 back in the ring.
// The puzzle      three slate stones with a crystal each, ringed with one, two and three chalk rings: struck with the
//                 magic ball in that order they light and stay lit; a stone out of turn puts them all out. The third
//                 rolls the door's slab aside (the crystal heart behind it wakes) and unseals the coffer in the nook.
//                 No words say so; at the door Twinsen has one line.
// The prize       the coffer on the nook's shelf: PRIZE kashes, once.
// Flags (absent in older saves, which load as "not seen yet"): dome_seen, dome_door (the puzzle solved), dome_prize,
// dome_look (his line at the door said). The order struck so far is not saved: a load starts the three again.
import { DOME209 } from '../dome118.js';
import { buildDome209, DOME_ROOM } from '../dome209.js';
import { perch, hopFlight, DF206 } from '../dinofly206.js';
import '../text/dome209.js';

export const DOME_PRIZE = 60;
const TOP = { x: -160, z: -7, r: 19, y: 13.2 };   // (the islet's top: dome118's frame origin)

export class DomeService {
  constructor(story) { this.story = story; this.game = story.game; this.on = DOME209; this.seq = 0; this.anim = null; this.checked = false; this.back = 0; }
  get f() { return this.game.flags; }
  get D() { return this.game.world?.dome209 || null; }
  // he stands on the islet's top (outdoors on Citadel, within its rim, above its cliffs)
  onTop(low = 10.5) { const g = this.game, h = g.hero; return !g.room && !!h && Math.hypot(h.pos.x - TOP.x, h.pos.z - TOP.z) < TOP.r + 8 && h.pos.y > low; }
  near() { const g = this.game, h = g.hero; return !g.room && !!h && Math.hypot(h.pos.x - TOP.x, h.pos.z - TOP.z) < TOP.r + 14; }
  // the islet's perch, for the hop (the Dino-Fly on the ring's east side, leaving east over the sea)
  perch() { const D = this.D; return D ? { id: 'dome', region: 'citadel', spot: { x: D.landing.x + 1.9, z: D.landing.z - 0.9, a: Math.PI / 2 }, landing: D.landing, top: TOP.y + 6, view: { side: -1, dist: 9, up: 3.6 } } : null; }

  // ---------------------------------------------------------------- the garden's list (story/dinofly206.js asks)
  tell(from, then) {
    if (!this.on || !from?.garden || !this.f.df_first || this.f.dome_seen) return false;
    this.story.cur.chain([['hero', 'dome_tw_seen']], () => { this.f.dome_seen = true; this.game.save(false); then(); });
    return true;
  }
  dest(from) { return this.on && from?.garden && this.f.dome_seen && this.ready() ? { key: 'df_dome', id: 'dome', note: '' } : null; }
  ready() { const W = this.game.world; if (!this.D && W?.dome118) buildDome209(W, W.dome118.mesh.parent); if (this.D && !this.applied) this.apply(); return !!this.D; }
  fly() { const p = this.perch(); if (p) hopFlight(this.game, 'citadel', p, {}); }
  home() {
    const g = this.game, to = perch('citadel');
    if (g.inFight?.()) { g.hud.toast('df_busy'); return; }
    if (DF206 && hopFlight(g, 'dome', to, {})) return;
    // (the flights switched off: the plain scene change, so the top always has a way back)
    const h = g.hero, l = to.landing;
    if (!g.trans) g.startTransition(() => { h.pos.set(l.x, g.physics.groundAt(l.x, l.z), l.z); h.angle = l.a; h.resetMotion?.(); g.lastSafe = { x: l.x, z: l.z }; g.camRig?.snap?.(); g.save(false); }, null);
  }

  // out of the shrine: before its door on the top (or, with nothing built there, the garden)
  leave() {
    const g = this.game, W = g.world;
    if (this.on && !this.D && W?.dome118) this.ready();
    const to = this.on && this.D ? this.D.doorOut : perch('citadel').landing;
    g.exitRoom({ x: to.x, z: to.z, a: to.a }, true);
    const h = g.hero; h.pos.set(to.x, g.physics.groundAt(to.x, to.z, TOP.y + 6), to.z); h.prevPos?.copy(h.pos); h.angle = to.a; h.resetMotion?.(); g.lastSafe = { x: to.x, z: to.z }; g.camRig?.snap?.();
    g.save(false);
  }

  // ---------------------------------------------------------------- the saved state shown (once the top is built)
  apply() {
    const D = this.D, f = this.f; this.applied = true; this.seq = 0; this.anim = null;
    const open = !!f.dome_door;
    D.door.set(open ? 1 : 0); D.heart(open);
    for (const c of D.chimes) c.lit(open);
    D.coffer.open(f.dome_prize ? 1 : 0); D.coffer.sign(open && !f.dome_prize);
  }
  applyFlags() { if (this.D) this.apply(); }

  update(dt) {
    const g = this.game, h = g.hero;
    if (!this.on) {
      // (?dome209=old with a save made on the top: there is no way down there, so he is brought to the garden once)
      if (!this.checked && h && !g.trans) { this.checked = true; if (this.onTop()) { const l = perch('citadel').landing; h.pos.set(l.x, g.physics.groundAt(l.x, l.z), l.z); h.angle = l.a; h.resetMotion?.(); g.lastSafe = { x: l.x, z: l.z }; g.camRig?.snap?.(); } }
      return;
    }
    if (!this.near()) return;
    if (!this.ready()) return;
    const D = this.D;
    // off the rim (a slide down the islet's side): back into the ring
    if (!this.onTop() && this.onTop(-50) && !g.trans && !g.cine) {
      this.back += dt;
      if (this.back > 0.6) { this.back = 0; const l = D.landing; g.startTransition(() => { h.pos.set(l.x, g.physics.groundAt(l.x, l.z, TOP.y + 6), l.z); h.angle = l.a; h.resetMotion?.(); g.lastSafe = { x: l.x, z: l.z }; g.camRig?.snap?.(); }, null); }
    } else this.back = 0;
    const a = this.anim;
    if (a) {
      a.t += dt;
      const k = Math.min(1, a.t / 2.4), e = k * k * (3 - 2 * k);
      D.door.set(e); D.coffer.sign(k > 0.5);
      if (k >= 1) { this.anim = null; D.heart(true); }
    }
  }

  // ---------------------------------------------------------------- the magic ball on the chime stones
  aim() { if (!this.on || this.f.dome_door || !this.D || !this.onTop()) return NONE; return this.D.chimes.filter((c) => !c.on); }
  ballHit(p) {
    if (!this.on || this.f.dome_door || !this.D || !this.near()) return false;
    const D = this.D, g = this.game;
    const c = D.chimes.find((c) => Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) < c.r);
    if (!c) return false;
    if (c.on) return true;
    if (c.n === this.seq + 1) {
      this.seq = c.n; c.lit(true); g.audio.play('shard');
      if (this.seq === D.chimes.length) this.solve();
    } else {
      this.seq = 0; for (const o of D.chimes) o.lit(false); g.audio.play('clunk');
    }
    return true;
  }
  solve() {
    const g = this.game;
    this.f.dome_door = true; this.anim = { t: 0 };
    g.audio.play('rumble'); g.camRig?.shake?.(0.12);
    g.save(false);
  }

  // ---------------------------------------------------------------- E on the top
  interactables(consider, dist) {
    const R = this.game.room;
    if (R?.id === DOME_ROOM) {   // (inside: the way out whatever the switch says; the heart)
      consider(dist(R.door.x, R.door.z), 1.2, { kind: 'domeOut', label: 'dome_p_out' });
      if (this.on) consider(dist(R.heart.x, R.heart.z), 1.6, { kind: 'domeHeart', label: 'dome_p_touch' });
      return;
    }
    if (!this.near()) return;
    if (!this.on) return;
    if (!this.ready() || !this.onTop()) return;
    const D = this.D, f = this.f;
    consider(dist(D.landing.x, D.landing.z), 2.2, { kind: 'domePerch', label: 'p_dfcall' });
    if (!f.dome_door && !f.dome_look) consider(dist(D.doorAt.x, D.doorAt.z), 1.5, { kind: 'domeDoor', label: 'p_look' });
    if (f.dome_door && !this.anim) consider(dist(D.doorAt.x, D.doorAt.z), 1.5, { kind: 'domeIn', label: 'p_enter' });
    if (!f.dome_prize) consider(dist(D.coffer.x, D.coffer.z), 1.3, { kind: 'domeCoffer', label: 'p_open' });
  }
  interact(it) {
    const g = this.game, f = this.f, D = this.D;
    if (it.kind === 'domePerch') { this.home(); return true; }
    if (it.kind === 'domeIn') { if (!g.trans) { g.audio.play('door'); g.startTransition(() => { g.enterRoom(DOME_ROOM, null, true); g.save(false); }, [DOME_ROOM]); } return true; }
    if (it.kind === 'domeOut') { if (!g.trans) { g.audio.play('door'); g.startTransition(() => this.leave(), null); } return true; }
    if (it.kind === 'domeHeart') {
      const h = g.hero;
      if (h.hp < h.maxHp || h.mp < h.mpMax) { h.hp = h.maxHp; h.mp = h.mpMax; g.audio.play('heal'); g.hud.stats?.(h); } else g.audio.play('shard');
      return true;
    }
    if (it.kind === 'domeDoor') { f.dome_look = true; this.story.cur.chain([['hero', 'dome_tw_door']], () => g.save(false)); return true; }
    if (it.kind === 'domeCoffer') {
      if (!f.dome_door) { g.audio.play('clunk'); return true; }   // (sealed: the same crystal sign as the door's, dark)
      f.dome_prize = true; D.coffer.open(1); D.coffer.sign(false);
      g.hero.coins += DOME_PRIZE; g.audio.play('chest'); g.audio.play('coin'); g.hud.toast('dome_prize', { k: DOME_PRIZE }); g.hud.stats?.(g.hero);
      g.save(false);
      return true;
    }
    return false;
  }
}
const NONE = [];
