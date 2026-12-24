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
const CUT = 0.05;

export class CoreClose {
  constructor(ch) { this.ch = ch; this.game = ch.game; this.beat = null; }
  // (the room's half that has the shell over it: x + z < 0; the other half is cut away for the arena's view, so a lens looks
  //  toward the shell where it can)
  open(secs = 0.9) {
    if (!CORECLOSE || this.game.room?.id !== 'c3core') return null;
    if (!this.beat?.active) this.beat = revealBeat(this.game, { room: 'c3core', in: secs });
    return this.beat;
  }
  close(secs = 1.1) { this.beat?.release(secs); this.beat = null; }
  head(a) { const h = a?.rig?.j?.head; return h ? h.getWorldPosition(V()) : V(a.pos.x, a.pos.y + 1.4, a.pos.z); }
  // beside the face, on the side of it that has the shell behind; chosen once a shot (it follows a head that moves a little)
  face(a, { dist = 2.5, fov = 34, up = 0.12, turn = null } = {}) {
    let sel = null;
    return () => {
      const H = this.head(a);
      if (!sel) {
        const yaw = turn ?? a.angle ?? 0; let best = Infinity;
        for (const off of [0.45, -0.45, 0.7, -0.7, 0.95, -0.95, 1.2, -1.2]) for (const d of [dist, dist - 0.4]) {
          const x = Math.sin(yaw + off), z = Math.cos(yaw + off);
          let ok = true;
          for (let k = 0.7; k <= d + 0.01 && ok; k += 0.3) ok = !solidAt(this.game, H.x + x * k, H.y + up, H.z + z * k, 0.3);
          const cost = (ok ? 0 : 5) - 0.7 * ((x + z) / Math.SQRT2) + 0.45 * Math.abs(off) + (dist - d);
          if (cost < best) { best = cost; sel = { x, z, d }; }
        }
        this.lastCost = best;
      }
      // (aimed under the chin: the words cover the bottom of the picture)
      return { pos: V(H.x + sel.x * sel.d, H.y + up, H.z + sel.z * sel.d), look: V(H.x, H.y - 0.22, H.z), fov };
    };
  }
  pair(a, b, o = {}) {
    const memo = {};
    return ({ t }) => { const A = this.head(a), B = this.head(b); return twoShot({ x: A.x, y: A.y - 0.25, z: A.z }, { x: B.x, y: B.y - 0.25, z: B.z }, { ok: (x, y, z) => !solidAt(this.game, x, y, z, 0.35), prefer: { x: 1, z: 1 }, height: 0.55, drop: 0.3, fov: 38, memo, t, ...o }); };
  }
  // his platform from the arena, he and the coil over the console in it
  platform() {
    const C = this.ch.R.c3core, p = C.npcSpots.vesk, y = (C.floorY ?? 0) + 2.3, a = p.a;
    const x = Math.sin(a + 0.55), z = Math.cos(a + 0.55);
    return () => ({ pos: V(p.x + x * 6.2, y + 0.5, p.z + z * 6.2), look: V(p.x, y - 0.2, p.z), fov: 42 });
  }
  // a line's picture: whose face; nothing for a voice on the radio or the narrator (the picture before it stays)
  who(id) { return id === 'hero' ? this.game.hero : id === 'vesk' ? this.ch.npc('vesk') : null; }
  line(id, o) { const a = this.who(id), b = a && this.open(); if (b) b.show(this.face(a, o), b.fn ? CUT : 0.9); }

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
