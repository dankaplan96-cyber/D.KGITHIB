// probe (not a suite): STAIRS-1712 frame dump where a foot floats or passes into a tread. Automated runtime only (SwiftShader).
import { launch, open, menu } from './lib/boot.mjs';
const { browser, page } = await launch();
await open(page, '?nocine&stairs1712=new'); await menu(page, 'new');
const r = await page.evaluate(() => {
  const G = game, h = G.hero, Ph = G.physics, keys = G.input.keys, out = { flights: [] }, D = [];
  for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  P.settle();
  const all = new Set(); for (const l of Ph.grid.values()) for (const c of l) if (c.stair && c.enabled && c.type === 'box' && c.top > -5) all.add(c);
  const S = [...all], fl = [];
  for (const a of S) for (const b of S) { const d = Math.hypot(b.x - a.x, b.z - a.z), rise = b.top - a.top; if (d > 0.6 && d < 3 && rise > 0.45 && rise < 1.6 && rise / d > 0.3 && rise / d < 1.0) fl.push({ a, b, d, rise }); }
  fl.sort((p, q) => q.rise - p.rise);
  const used = [fl[0]];
  const ank = () => (h.rig._ankle ?? 0) * h.rig.root.scale.y;
  const fp = new h.rig.root.position.constructor();
  let fr = 0;
  const dbg = (k, s, e) => { if (D.length > 60) return; const F = h.rig._feet, st = F[s], gp = h.rig.footGround?.(fp.x, fp.z); D.push({ fr, k, s, e: +e.toFixed(3), on: st.on, stp: st.stepping, w: +st.w.toFixed(2), Fw: +F.w.toFixed(2), Py: +st.P.y.toFixed(3), fpy: +fp.y.toFixed(3), ank: +ank().toFixed(3), gnd: +Ph.groundAt(fp.x, fp.z, h.pos.y + 0.6).toFixed(3), fg: gp == null ? null : +gp.toFixed(3), hy: +h.pos.y.toFixed(3), ry: +h.rig.root.position.y.toFixed(3), og: h.onGround, a: h.rig.cur || h.rig.action || h.anim, drop: +(h.rig._dropS || 0).toFixed(3), reach: +(st.reach || 0).toFixed(2) }); };
  const walk = (x0, z0, x1, z1, tag) => {
      const g0 = Ph.groundAt(x0, z0, (tag === 'flat' ? h.pos.y + 1 : h.pos.y + 1.5));
      h.pos.set(x0, g0, z0); h.vy = 0; h.onGround = true; h.vel?.set?.(0, 0); h.visY = 0;
      h.angle = Math.atan2(x1 - x0, z1 - z0); G.step(0.3);
      const m = { tag, sunk: 0, float: 0, swing: 0, visLo: 0, visHi: 0, n: 0, steps: 0, y0: +h.pos.y.toFixed(2) };
      keys.add('ArrowUp');
      for (let i = 0; i < 420; i++) {
        h.angle = Math.atan2(x1 - h.pos.x, z1 - h.pos.z);
        const py = h.pos.y; G.step(1 / 60); fr++;
        if (Math.abs(h.pos.y - py) > 0.06) m.steps++;
        const F = h.rig._feet, vy = h.rig.root.position.y - h.pos.y;
        m.visLo = Math.min(m.visLo, vy); m.visHi = Math.max(m.visHi, vy);
        if (F && h.onGround) for (const s of ['L', 'R']) {
          (s === 'L' ? h.rig.j.legL : h.rig.j.legR).foot.getWorldPosition(fp);
          if (!F[s].on || F[s].stepping || F.w < 0.9 || F[s].w < 0.9) {   // (planted: fully down — a foot easing in over its 50 ms lands, a foot easing out lifts)
            // a swinging foot: how deep it passes into a tread
            if (F[s].on && !F[s].stepping) continue;   // (easing in or out of its plant: not a swing)
            const e2 = fp.y - ank() - Ph.groundAt(fp.x, fp.z, h.pos.y + 0.45);   // (the tread it is over, not one whose edge it passes beside)
            if (Math.abs(e2) < 1) { m.swing = Math.min(m.swing, e2); if (e2 < -0.05) dbg('swing', s, e2); } continue;
          }
          const sole = fp.y - ank(), gnd = Ph.groundAt(fp.x, fp.z, h.pos.y + 0.6), e = sole - gnd;
          if (Math.abs(e) > 1) continue;   // (off the edge of the tread map)
          m.sunk = Math.min(m.sunk, e); m.float = Math.max(m.float, e); m.n++; if (e > 0.06) dbg('float', s, e);
        }
        if (Math.hypot(x1 - h.pos.x, z1 - h.pos.z) < 0.3) break;
      }
      keys.delete('ArrowUp'); G.step(0.4);
      m.y1 = +h.pos.y.toFixed(2);
      for (const k of ['sunk', 'float', 'swing', 'visLo', 'visHi']) m[k] = +m[k].toFixed(3);
      return m;
    };
  for (const f of used) {
    const dx = (f.b.x - f.a.x) / f.d, dz = (f.b.z - f.a.z) / f.d;
    const x0 = f.a.x - dx * 1.6, z0 = f.a.z - dz * 1.6, x1 = f.b.x + dx * 1.6, z1 = f.b.z + dz * 1.6;
    h.pos.y = f.a.top;
    out.flights.push({ up: walk(x0, z0, x1, z1, 'up'), down: walk(x1, z1, x0, z0, 'down') });
  }
  return { out, D };
});
console.log('INFO', JSON.stringify(r.out));
for (const d of r.D) console.log('D', JSON.stringify(d));
await browser.close();
console.log('VERDICT: PASS (probe)');
