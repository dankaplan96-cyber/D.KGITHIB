// TEMPLEHALLS-2212 (row 441, `?templehalls=old`), the story's half: templehalls2212.js builds the rooms and says why.
// The ball run on the east floor: two stone balls roll their lanes by turns, a rumble and a glow in the ring before each;
// one blow, then time to get clear; never while the cart rides, someone talks, a tour walks or the game is held. The lever
// on the platform holds them for good and lifts the bar off the keepers' chest beside it (a clover leaf and kashes, once;
// nothing on the way needs it). And the stair between the floors: its maps say where it leads and why it is shut, he
// says it himself the first time he stands by the rubble, and the first time he goes through.
// Flags: t441_seen, t441_held, t441_chest, t441_shut, t441_through.
import { ChapterBase } from './base.js';
import '../text/templehalls2212.js';
import { THALLS, RUN } from '../templehalls2212.js';

const ROLL = { v: 3.4, every: 4.4, tell: 0.9, near: 17, hit: 0.42, over: 0.95, rest: 2.4, pay: 30 };

export class TempleHalls extends ChapterBase {
  constructor(t163) { super(t163.story); this.t = t163; this.time = 0; this.rest = 0; this.last = null; }
  get on() { return THALLS && this.t.on; }
  get T() { return this.on ? this.t.R('butemple')?.t2212 || null : null; }
  up() { return !!this.t.R('butemple')?.up?.open; }

  apply() {
    const T = this.T; if (!T) return;
    T.setHeld(!!this.f.t441_held); T.setTaken(!!this.f.t441_chest);
    for (const l of T.lanes) { l.glow.material.opacity = 0; if (this.f.t441_held) this.park(l); }
  }
  // held: each ball stands in its lane's mouth, out of the way
  park(l) { l.g.visible = true; l.g.position.x = l.x0 - this.t.T.cx + RUN.r * 0.35; }

  // the balls may hurt him: he is on his feet in play, and nothing else has the floor
  free() {
    const g = this.game, t = this.t;
    return g.state === 'play' && !g.trans && !t.ride && !t.side?.tour && !this.f.t441_held && t.able() && !g.hero.dead;
  }
  update(dt) {
    const T = this.T, h = this.game.hero;
    if (!T || !this.t.here('butemple')) return;
    this.stair();
    if (this.f.t441_held) return;
    const low = this.t.zone() === 'low', c = T.lanes[0], d = Math.hypot(h.pos.x - (c.x0 + c.x1) / 2, h.pos.z - (c.z + T.lanes[1].z) / 2);
    if (!low || d > ROLL.near) { for (const l of T.lanes) { l.g.visible = false; l.glow.material.opacity = 0; } this.time = 0; return; }
    if (!this.free()) return;   // (everything stands still while he talks or reads)
    this.time += dt; this.rest = Math.max(0, this.rest - dt);
    const L = c.x1 - c.x0, run = L / ROLL.v;
    T.lanes.forEach((l, n) => {
      const p = (this.time + n * ROLL.every / 2) % ROLL.every, q = p - ROLL.tell, was = l.q; l.q = q;
      l.glow.material.opacity = q < 0 ? 0.85 * (p / ROLL.tell) : Math.max(0, 0.85 - q * 3);
      if (q >= 0 && (was == null || was < 0)) this.game.audio.play('rumble', { x: l.x0, y: T.y + 0.5, z: l.z });
      l.g.visible = q >= 0 && q < run + 0.15;
      if (!l.g.visible) return;
      const s = Math.min(L + 0.4, q * ROLL.v), x = l.x0 + s;
      l.g.position.x = x - this.t.T.cx; l.roll.rotation.z = -s / RUN.r;
      const r = RUN.r + ROLL.hit;
      if (!this.rest && h.pos.y - l.y < ROLL.over && h.pos.y - l.y > -0.5 && Math.hypot(h.pos.x - x, h.pos.z - l.z) < r) {
        this.rest = ROLL.rest; h.damage(1, { x, y: l.y, z: l.z });
        this.game.audio.play('hitStone', { x, y: l.y + 0.5, z: l.z });
      }
    });
    if (!this.f.t441_seen && this.free() && d < 9 && this.time > ROLL.tell + 0.5) { this.f.t441_seen = true; this.chain([['hero', 't441_tw_run']], () => this.game.save(false)); }
  }
  // by the rubble at the stair's foot, the first time
  stair() {
    const f = this.f, s = this.T.stair, h = this.game.hero;
    if (f.t441_shut || this.up() || !this.free2() || Math.hypot(h.pos.x - s.x, h.pos.z - s.z) > 3) return;
    f.t441_shut = true; this.chain([['hero', 't441_tw_shut']], () => this.game.save(false));
  }
  free2() { const g = this.game; return g.state === 'play' && !g.trans && !this.t.ride && this.t.able() && !g.inFight?.(); }
  onEnterRoom(id) {
    const from = this.last, f = this.f; this.last = id; this.time = 0;
    if (!this.on || f.t441_through || !this.up() || !((from === 'butemple' && id === 'buhall') || (from === 'buhall' && id === 'butemple'))) return;
    f.t441_through = true;
    this.t.later(1.2, () => { if (this.free2()) this.chain([['hero', id === 'buhall' ? 't441_tw_up' : 't441_tw_down']], () => this.game.save(false)); });
  }

  interactables(near) {
    const T = this.T; if (!T) return;
    if (!this.f.t441_held) near(T.lever, 1.4, { kind: 't163', what: 'runLever', label: 't441_p_lever' });
    if (!this.f.t441_chest) near(T.chest, 1.35, { kind: 't163', what: 'runChest', label: this.f.t441_held ? 't441_p_open' : 't163_p_look' });
  }
  interact(it) {
    const g = this.game, f = this.f, h = g.hero, T = this.T;
    if (!T) return false;
    if (it.what === 'runLever') {
      if (f.t441_held) return true;
      f.t441_held = true; h.act?.('pickup', 0.6, null, 0.3); g.audio.play('slam', { x: T.lever.x, y: T.lever.y + 1, z: T.lever.z }); g.camRig?.shake?.(0.06);
      this.apply(); g.hud.toast('t441_toast_held'); g.save(false);
      return true;
    }
    if (it.what === 'runChest') {
      if (f.t441_chest) return true;
      if (!f.t441_held) { this.chain([['hero', 't441_tw_barred']]); return true; }
      f.t441_chest = true; h.act?.('pickup', 0.8, null, 0.4); g.audio.play('rummage'); this.apply();
      this.giveClover(); h.coins += ROLL.pay; g.audio.play('coin'); g.hud.toast('t441_toast_chest', { n: ROLL.pay }); g.hud.stats?.(h); g.save(false);
      return true;
    }
    return false;
  }
  // the boards (story/bu70.js reads them): what is true now
  readKey(id) { return id === 't441_run' && this.f.t441_held ? 't441_run_held' : id === 't441_floors' && this.up() ? 't441_floors_open' : id; }
}
