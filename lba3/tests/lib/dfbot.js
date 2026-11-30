// DINOFLY-206 (tests/dinofly206.mjs): a player's hands on the Dino-Fly's flight, in the page. Each step it holds the
// arrow keys a player would (the game's own input set, G.input.keys: ArrowLeft/Right steer, ArrowUp beats the wings and
// climbs, ArrowDown dives; the arrows are the movement keys in both key schemes) to fly through the next cloud flower
// ahead, or straight on toward the circle when none is left. It never moves the Dino-Fly or sets a flag.
//   DFB.fly({ maxT, mode })  steps the game until the flight's played part ends; mode 'flowers' (default), 'climb' (hold
//                            ArrowUp the whole way: the bar runs empty), 'none' (hands off). Returns its record.
(() => {
  const G = window.game, K = G.input.keys;
  const KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  const set = (code, on) => { if (on) K.add(code); else K.delete(code); };
  const wrap = (a) => a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
  window.DFB = {
    release() { for (const k of KEYS) K.delete(k); },
    fly({ maxT = 240, mode = 'flowers', dt = 1 / 30, until = null } = {}) {
      const out = { steps: 0, keys: { ArrowLeft: 0, ArrowRight: 0, ArrowUp: 0, ArrowDown: 0 }, minAlt: Infinity, alts: [] };
      for (let k = 0; k < maxT / dt; k++) {
        const c = G.cine;
        if (!c?.flight || c.state !== 'run' || c.rec.phase === 'out') break;
        if (until && until(c)) break;
        const S = c.S, R = c.rec;
        let L = false, Rt = false, U = false, D = false;
        if (R.phase === 'sky' && mode !== 'none' && c.sky) {
          const sky = c.sky, lx = S.pos.x - sky.ox, lz = S.pos.z - sky.oz;
          if (mode === 'climb') U = true;
          else {
            const f = sky.flowers.find((q) => !q.caught && q.x > lx + 3);
            const tx = f ? f.x : sky.dest.x, tz = f ? f.z : sky.dest.z, ty = f ? f.y : 20;
            const want = Math.atan2(tx - lx, tz - lz), err = wrap(want - S.yaw);
            if (err > 0.04) L = true; else if (err < -0.04) Rt = true;   // (left turns raise the heading)
            const dy = ty - S.pos.y, dist = Math.hypot(tx - lx, tz - lz), need = dy - S.vy * Math.min(1.5, dist / Math.max(8, S.v));
            if (need > 0.8 && S.s > 0.02) U = true; else if (need < -1.5) D = true;
          }
        }
        set('ArrowLeft', L); set('ArrowRight', Rt); set('ArrowUp', U); set('ArrowDown', D);
        if (L) out.keys.ArrowLeft++; if (Rt) out.keys.ArrowRight++; if (U) out.keys.ArrowUp++; if (D) out.keys.ArrowDown++;
        G.frame(dt, false); out.steps++;
        if (c.rec.phase === 'sky') { out.minAlt = Math.min(out.minAlt, S.pos.y); if (out.steps % 30 === 0) out.alts.push(+S.pos.y.toFixed(1)); }
      }
      this.release();
      return out;
    },
  };
})();
