// CORECLOSE-2412 (row 529; GAMECRITIC-2312.md X1; the owner 24.12: "scenes in rooms closer to the faces, a sample first"):
// the whole last meeting with Vesk was seen from above the dome, he and Twinsen twenty pixels tall for 24 lines. Now the
// lines that carry it are taken from beside the one who speaks, as Sendell's chamber does it (revealcam.js: a beat over the
// same talk; lines, flags and saves are as they were), and the arena's own view is back whenever the player has to act:
//   the meeting       Vesk, Twinsen, Vesk; the view opens on "Guardian."
//   the overload      Vesk, Twinsen, Vesk; open on "full overload!"
//   the third hit     his platform as the coil bursts, his face, Twinsen's; his choice; pulled clear, the two side by side
//   the last act      his answer to Irsa, the walk to his lock and the key; the guard and him
// Off with ?nocine and in the tests' fixed stepping, as every beat. ?coreclose=old: as before.
import * as THREE from 'three';
import { revealBeat, solidAt, twoShot } from './revealcam.js';

export const CORECLOSE = typeof location === 'undefined' || !/[?&]coreclose=old\b/.test(location.search);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const CUT = 0.05, VOID = new THREE.Color('#1a1030');

export class CoreClose {
  constructor(ch) { this.ch = ch; this.game = ch.game; this.beat = null; }
  // (the room's half that has the shell over it: x + z < 0; the other half is cut away for the arena's view, so a lens looks
  //  toward the shell where it can)
  open(secs = 0.9) {
    if (!CORECLOSE || this.game.room?.id !== 'c3core') return null;
    if (!this.beat?.active) {
      const b = (this.beat = revealBeat(this.game, { room: 'c3core', in: secs })), sc = this.game.scene;
      // (past the cut rim there is nothing: from down here a dark violet, the cave's, and not black; back with the view)
      if (b && sc) { const was = sc.background, end = b.end; sc.background = VOID; b.end = function () { if (b.on && sc.background === VOID) sc.background = was; end.call(b); }; }
    }
    return this.beat;
  }
  close(secs = 1.1) { this.beat?.release(secs); this.beat = null; }
  head(a) { const h = a?.rig?.j?.head; return h ? h.getWorldPosition(V()) : V(a.pos.x, a.pos.y + 1.4, a.pos.z); }
  // is somebody standing between the lens and `a` (or in the lens' face)? (Twinsen, the guard: not the two in the picture)
  crowd(x, z, at, but) {
    const g = this.game, all = [g.hero, this.ch.npc('vesk'), this.ch.npc('dp_guard')];
    return all.some((o) => {
      if (!o || but.includes(o) || (o !== g.hero && !o.present)) return false;
      const dx = at.x - x, dz = at.z - z, l = Math.hypot(dx, dz) || 1, k = Math.max(0, Math.min(l, ((o.pos.x - x) * dx + (o.pos.z - z) * dz) / l));
      return k < l - 0.3 && Math.hypot(x + (dx / l) * k - o.pos.x, z + (dz / l) * k - o.pos.z) < 0.6;
    });
  }
  // beside the face, on the side of it that has the shell behind; chosen once a shot (it follows a head that moves a little)
  face(a, { dist = 2.5, fov = 34, up = 0.12, off: only = null } = {}) {
    let sel = null;
    return () => {
      const H = this.head(a);
      if (!sel) {
        const yaw = a.angle ?? 0; let best = Infinity;
        for (const off of only != null ? [only] : [0.45, -0.45, 0.7, -0.7, 0.95, -0.95, 1.2, -1.2]) for (const d of [dist, dist - 0.4]) {
          const x = Math.sin(yaw + off), z = Math.cos(yaw + off);
          let ok = true;
          for (let k = 0.7; k <= d + 0.01 && ok; k += 0.3) ok = !solidAt(this.game, H.x + x * k, H.y + up, H.z + z * k, 0.3);
          if (ok && this.crowd(H.x + x * d, H.z + z * d, H, [a])) ok = false;
          const cost = (ok ? 0 : 5) - 0.7 * ((x + z) / Math.SQRT2) + 0.45 * Math.abs(off) + (dist - d);
          if (cost < best) { best = cost; sel = { x, z, d }; }
        }
      }
      // (aimed under the chin: the words cover the bottom of the picture)
      return { pos: V(H.x + sel.x * sel.d, H.y + up, H.z + sel.z * sel.d), look: V(H.x, H.y - 0.22, H.z), fov };
    };
  }
  pair(a, b, o = {}) {
    const memo = {};
    return ({ t }) => { const A = this.head(a), B = this.head(b); return twoShot({ x: A.x, y: A.y - 0.25, z: A.z }, { x: B.x, y: B.y - 0.25, z: B.z }, { ok: (x, y, z) => !solidAt(this.game, x, y, z, 0.35) && !this.crowd(x, z, a.pos, [a, b]) && !this.crowd(x, z, b.pos, [a, b]), prefer: { x: 1, z: 1 }, height: 0.55, drop: 0.3, fov: 38, memo, t, ...o }); };
  }
  // his platform as the coil goes: the console, the rail he is thrown against, Twinsen and the arch behind them
  platform() {
    const C = this.ch.R.c3core, [x, , z] = this.ch.fx.W(-1.5, 0, 1.4), y = (C.floorY ?? 0) + 1.6, k = 0.35, az = -Math.PI / 6;
    const L = V(x + (C.console.x - x) * k, y + 0.45, z + (C.console.z - z) * k);
    return () => ({ pos: V(L.x + Math.sin(az) * 5.6, y + 1.7, L.z + Math.cos(az) * 5.6), look: L, fov: 38 });
  }
  // Vesk: at his console with the lit screens beside him; thrown down, from under his bent head
  shot(a, o) {
    if (a === this.game.hero || o) return this.face(a, o);
    if (a.rig?.ko) return this.face(a, { dist: 2.3, up: -0.15, off: 0.5 });
    const s = this.ch.R.c3core.npcSpots.vesk;
    return this.face(a, !this.game.flags.c3_turned && Math.hypot(a.pos.x - s.x, a.pos.z - s.z) < 0.6 ? { dist: 2.3, up: 0.3, off: 0.62 } : {});
  }
  // a line's picture: whose face; nothing for a voice on the radio or the narrator (the picture before it stays)
  who(id) { return id === 'hero' ? this.game.hero : id === 'vesk' ? this.ch.npc('vesk') : null; }
  line(id, o) { const a = this.who(id), b = a && this.open(); if (b) b.show(this.shot(a, o), b.fn ? CUT : 0.9); }

  // the chain's onLine: faces up to line `until` (then the arena's view)
  faces(until) { return (i, id, key) => { if (key === until) this.close(); else if (id === 'hero' || id === 'vesk') this.line(id); }; }
  // his walk to the lock, from the deck: the lens stands, he crosses it
  walk(v, to) {
    const b = this.open(); if (!b) return;
    const a = to.a + Math.PI, x = to.x + Math.sin(a) * 1.2, z = to.z + Math.cos(a) * 1.2, y = v.pos.y;
    const from = { x: v.pos.x, z: v.pos.z }, m = { x: (from.x + x) / 2, z: (from.z + z) / 2 }, s = this.ch.R.c3core.npcSpots.vesk.a + 0.35;
    b.show(() => ({ pos: V(m.x + Math.sin(s) * 5.2, y + 1.3, m.z + Math.cos(s) * 5.2), look: V((m.x + v.pos.x) / 2, y + 0.7, (m.z + v.pos.z) / 2), fov: 38 }), 0.8);
  }
  two(a, b) { if (!a || !b) return; const B = this.open(); if (B) B.show(this.pair(a, b), B.fn ? CUT : 0.9); }
  // CHOICE-2412: the choice's two pictures. Pulled clear: Twinsen by him, his hands out to him. Left: Vesk alone against the
  // rail, Twinsen's back going to the arch
  choiceShots() {
    const g = this.game, C = this.ch.R.c3core, s = C?.looks?.[0], v = this.ch.npc('vesk'), h = g.hero, E = C?.spawn;
    if (g.room?.id !== 'c3core' || !s || !E || !v?.present) return null;
    const stand = (x, z, a, pose) => {
      const was = { p: h.pos.clone(), a: h.angle, rp: h.rig.root.position.clone(), ry: h.rig.root.rotation.y }, y = g.physics.groundAt(x, z), clip = h.rig.anim;
      h.pos.set(x, y, z); h.angle = a; h.rig.root.position.set(x, y, z); h.rig.root.rotation.y = a;
      if (pose) { h.rig.play(pose); h.rig.update?.(0.45, 0); }
      h.rig.root.updateMatrixWorld(true);
      return () => { h.pos.copy(was.p); h.angle = was.a; h.rig.root.position.copy(was.rp); h.rig.root.rotation.y = was.ry; if (pose) { h.rig.play(clip || 'idle'); h.rig.update?.(0.45, 0); } h.rig.root.updateMatrixWorld(true); };
    };
    const S = () => { const H = this.head(v); return { H, fx: Math.sin(v.angle), fz: Math.cos(v.angle) }; };
    return {
      help: () => {
        const { H, fx, fz } = S(), x = H.x + fx * 0.55 + fz * 0.75, z = H.z + fz * 0.55 - fx * 0.75, undo = stand(x, z, Math.atan2(v.pos.x - x, v.pos.z - z), 'tinker');
        const a = v.angle - 0.35;
        return { pos: V(H.x + Math.sin(a) * 3.4, H.y + 0.45, H.z + Math.cos(a) * 3.4), look: V((H.x + x) / 2, H.y + 0.05, (H.z + z) / 2), fov: 34, undo };
      },
      leave: () => {
        const { H } = S(), k = 0.62, x = H.x + (E.x - H.x) * k, z = H.z + (E.z - H.z) * k, undo = stand(x, z, Math.atan2(E.x - H.x, E.z - H.z), 'walk');
        // (from his other side of Vesk, in line with the arch: him near, the back going)
        const dx = H.x - E.x, dz = H.z - E.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
        return { pos: V(H.x + ux * 2.9 + uz * 0.9, H.y + 0.35, H.z + uz * 2.9 - ux * 0.9), look: V(H.x - ux * 1.2, H.y + 0.1, H.z - uz * 1.2), fov: 36, undo };
      },
    };
  }
  // Twinsen by him for the choice's answer: at the foot of his platform (behind a short dark: the way there is not seen)
  beside(then) {
    const g = this.game, C = this.ch.R.c3core, s = C?.looks?.[0], v = this.ch.npc('vesk');
    if (!this.beat?.active || !s || !v) { then(); return; }
    g.startTransition(() => {
      const h = g.hero, y = g.physics.groundAt(s.x, s.z);
      h.pos.set(s.x, y, s.z); h.angle = Math.atan2(v.pos.x - s.x, v.pos.z - s.z); h.vel?.set?.(0, 0); g.lastSafe = { x: s.x, z: s.z };
      this.beat?.show(this.pair(h, v, { dist: 4.6 }), CUT);
    }, null, then);
  }
}
