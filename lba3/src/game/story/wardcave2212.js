// WARDCAVE-2212 (row 435): the islet's cave, its jets' rule, its valve and the ward-stone (the room: ../wardcave2212.js).
// Not a chapter: the director (index.js) asks it beside the others. Optional, never an objective.
//   - the jets blow until the valve beyond them is turned (f.wc_shut, for good). While they blow, only Protection takes him
//     through: without it the throat is shut to him, he is thrown back, one life point at most, never below 1, and says
//     what it would take. No timing gets him past. The ward ending while he is in the throat: out by the nearer side.
//   - the stone (f.wc_stone): his Protection lasts 20 s, not 15 (gadgets.js castProtect); taken before he has the spell,
//     it counts once he has.
import { t } from '../i18n.js';
import { ChapterBase } from './base.js';
import { WARDCAVE2212, WC } from '../wardcave2212.js';

const DOOR = { x: 117.55, z: -120.8, r: 0.75 }, OUT = { x: 115.6, z: -120.8, a: -Math.PI / 2 };   // Desert-local metres

export class WardCave extends ChapterBase {
  get here() { return this.game.room?.id === WC.id; }
  able() { const b = this.game.hero?.body; return !b || b === 'twinsen'; }
  doors() {
    const D = this.game.regions?.built?.('desert'); if (!WARDCAVE2212 || !D?.group || !this.able()) return [];
    const o = D.group.position; return [{ region: 'desert', x: o.x + DOOR.x, z: o.z + DOOR.z, r: DOOR.r, room: WC.id, y: -0.6, yTol: 1.2 }];
  }
  exitTo(to) { if (to !== 'wardcave-out') return null; const o = this.game.rooms.desert.group.position; return { room: 'desert', x: o.x + OUT.x, z: o.z + OUT.z, a: OUT.a }; }
  onEnterRoom(id) { this.told = false; this.expel = 0; this.hitT = 0; this.stung = false; if (id === WC.id) this.show(); }
  applyFlags() { if (this.here) this.show(); }
  show() { const Q = this.game.room?.wc; if (!Q) return; const shut = !!this.f.wc_shut; Q.jets.visible = !shut; Q.jets.scale.set(1, 1, 1); Q.wall.enabled = !shut; Q.stone.visible = !this.f.wc_stone; if (shut) Q.wheel.rotation.z = 2.6; }
  interactables(consider, dist) {
    if (!this.here || !this.able()) return;
    const A = this.game.room.wc.at, f = this.f, add = (id, label) => consider(dist(A[id].x, A[id].z), A[id].r, { kind: 'wardcave', id, x: A[id].x, z: A[id].z, label });
    add('saw', 'p_look'); if (!f.wc_stone) add('stone', 'p_take');
    if (!f.wc_shut) { add('valve', 'p_valve'); if (!this.game.gadgets?.warded && this.game.hero.pos.z > this.game.room.wc.z1) add('jets', 'p_look'); }
  }
  interact(it) {
    if (it?.kind !== 'wardcave') return false;
    const g = this.game, f = this.f, h = g.hero;
    if (it.id === 'saw' || it.id === 'jets') { g.say('n_hero', [t(it.id === 'saw' ? 'wc_saw' : 'wc_jets')], null, h); return true; }
    if (it.id === 'valve') { if (f.wc_shut) return true; f.wc_shut = true; this.turn = 1.3; h.act?.('use', 0.8); g.audio.play('valve'); g.save(false); return true; }
    if (it.id === 'stone') {
      if (f.wc_stone) return true;
      h.act?.('pickup', 0.8, null, 0.4); f.wc_stone = true; g.room.wc.stone.visible = false; g.audio.play('put');
      const p = g.room.wc.at.stone; g.particles.burst(p.x, h.pos.y + 1.2, p.z - 0.75, '#bfe9ff', 22, 2.4); g.save(false);
      g.say('n_hero', [t('wc_stone')], () => g.hud.toast('wc_toast', null, 4200), h);
      return true;
    }
    return false;
  }
  // thrown back by the water: at most one life point, never the last
  // (once for each time he comes up to them: pressing on against the water only pushes him; again after he has stood 2 m off)
  hit(out) {
    const g = this.game, h = g.hero, was = h.hp, first = !this.stung; this.stung = true;
    if (first && !(h.invuln > 0) && was > 1) { const d = (g.combatDir?.diff?.dmg ?? 1) * (g.gadgets?.warded ? 0.5 : 1), n = Math.min(1, was - 1); h.damage(n / Math.max(0.01, d), null); if (!h.dead) h.hp = Math.max(h.hp, was - 1, 1); }
    h.kb.set(0, out * 7); g.audio.play('ballSplash', h.pos); g.particles.burst(h.pos.x, h.pos.y + 1, h.pos.z, '#e6fbff', 18, 3);
    this.hitT = 1.2;
  }
  update(dt) {
    if (!this.here) return;
    const g = this.game, Q = g.room.wc, h = g.hero, p = h.pos;
    if (this.turn > 0) { this.turn -= dt; const k = Math.max(0, this.turn / 1.3); Q.wheel.rotation.z = 2.6 * (1 - k); Q.jets.visible = k > 0; Q.jets.position.y = -0.35 * (1 - k); if (k <= 0) { this.turn = 0; g.audio.play('tDry'); } }
    const warded = !!g.gadgets?.warded;
    if (this.f.wc_shut) { Q.wall.enabled = false; return; }
    // the spray where the streams strike the far rock, and on his ward as he goes through
    if ((this.sprayT = (this.sprayT || 0) - dt) <= 0) { this.sprayT = 0.09; g.particles.burst(Q.spray.x, Q.spray.y + 0.6 + Math.random() * 0.6, Q.z0 + 0.3 + Math.random() * 0.8, '#eefcff', 2, 1.5); }
    if ((this.hissT = (this.hissT || 0) - dt) <= 0) { this.hissT = 2.6; g.audio.play('trickle', Q.spray); }
    if (g.state !== 'play' || g.trans || h.dead) return;
    this.hitT = Math.max(0, this.hitT - dt);
    if (this.stung && (p.z > Q.z1 + 2 || p.z < Q.z0 - 1.6)) this.stung = false;
    const inX = p.x > Q.x0 - 0.2 && p.x < Q.x1 + 0.2, inside = inX && p.z > Q.z0 - 0.3 && p.z < Q.z1 + 0.3;
    if (warded) { Q.wall.enabled = false; this.expel = 0; if (inside && Math.random() < dt * 22) g.particles.burst(p.x - 0.5, p.y + 0.7 + Math.random() * 0.7, p.z, '#dff6ff', 3, 2.6); return; }
    if (inside && !Q.wall.enabled) {   // (the ward ended in here)
      if (!this.expel) { this.expel = p.z > Q.zMid ? 1 : -1; this.hit(this.expel); }
      g.physics.move(h, 0, this.expel * 6 * dt);
      return;
    }
    Q.wall.enabled = true; this.expel = 0;
    // pressed against the streams
    const R = (h.radius || 0.4) + 0.12, south = Math.abs(p.z - Q.z1) < R + 0.05 && p.z > Q.z1 - 0.1, north = Math.abs(p.z - Q.z0) < R + 0.05 && p.z < Q.z0 + 0.1;
    if (inX && (south || north) && this.hitT <= 0) { this.hit(south ? 1 : -1); if (!this.told) { this.told = true; this.sayT = 0.55; } }
    if (this.sayT > 0 && (this.sayT -= dt) <= 0) g.say('n_hero', [t('wc_jets')], null, h);
  }
}
