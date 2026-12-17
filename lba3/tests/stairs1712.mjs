// STAIRS-1712 (the owner, 17.12, a photo of Twinsen on an outdoor Citadel stair: "going up and down stairs there are distortions"):
// walks Twinsen up and down outdoor stone flights on Citadel and measures, frame by frame, where his drawn soles stand against
// the tread under each of them while that foot is planted (sunk into the step = below 0, floating = above 0), and how far the
// drawn body is from where he stands (visY). Then the same with ?stairs1712=old for comparison.
// Automated runtime only (SwiftShader). SERVE=1 node tests/stairs1712.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const Q = process.env.QUERY || '';
const run = async (extra) => {
  const { browser, page, errs } = await launch();
  await open(page, '?nocine' + (Q ? '&' + Q.replace(/^[?&]/, '') : '') + extra); await menu(page, 'new');
  const r = await page.evaluate(() => {
    const G = game, h = G.hero, Ph = G.physics, keys = G.input.keys, out = { flights: [] };
    for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    P.settle();
    // outdoor stair treads, every one once
    const all = new Set(); for (const l of Ph.grid.values()) for (const c of l) if (c.stair && c.enabled && c.type === 'box' && c.top > -5) all.add(c);
    const S = [...all];
    // a flight: a tread with another 0.45-1.6 m higher within 3 m (the same flight), walked from below the low one to past the high one
    const fl = [];
    for (const a of S) for (const b of S) {
      const d = Math.hypot(b.x - a.x, b.z - a.z), rise = b.top - a.top;
      if (d > 0.6 && d < 3 && rise > 0.45 && rise < 1.6 && rise / d > 0.3 && rise / d < 1.0) fl.push({ a, b, d, rise });
    }
    fl.sort((p, q) => q.rise - p.rise);
    const used = [];
    for (const f of fl) { if (used.some((u) => Math.hypot(u.a.x - f.a.x, u.a.z - f.a.z) < 8)) continue; used.push(f); if (used.length >= 3) break; }
    const ank = () => (h.rig._ankle ?? 0) * h.rig.root.scale.y;
    const fp = new h.rig.root.position.constructor();
    const walk = (x0, z0, x1, z1, tag) => {
      const g0 = Ph.groundAt(x0, z0, (tag === 'flat' ? h.pos.y + 1 : h.pos.y + 1.5));
      h.pos.set(x0, g0, z0); h.vy = 0; h.onGround = true; h.vel?.set?.(0, 0); h.visY = 0;
      h.angle = Math.atan2(x1 - x0, z1 - z0); G.step(0.3);
      const m = { tag, sunk: 0, float: 0, swing: 0, visLo: 0, visHi: 0, n: 0, steps: 0, y0: +h.pos.y.toFixed(2) };
      keys.add('ArrowUp');
      for (let i = 0; i < 420; i++) {
        h.angle = Math.atan2(x1 - h.pos.x, z1 - h.pos.z);
        const py = h.pos.y; G.step(1 / 60);
        if (Math.abs(h.pos.y - py) > 0.06) m.steps++;
        const F = h.rig._feet, vy = h.rig.root.position.y - h.pos.y;
        m.visLo = Math.min(m.visLo, vy); m.visHi = Math.max(m.visHi, vy);
        if (F && h.onGround) for (const s of ['L', 'R']) {
          (s === 'L' ? h.rig.j.legL : h.rig.j.legR).foot.getWorldPosition(fp);
          if (!F[s].on || F[s].stepping || F.w < 0.9 || F[s].w < 0.9) {   // (planted: fully down — a foot easing in over its 50 ms lands, a foot easing out lifts)
            // a swinging foot: how deep it passes into a tread
            if (F[s].on && !F[s].stepping) continue;   // (easing in or out of its plant: not a swing)
            const e2 = fp.y - ank() - Ph.groundAt(fp.x, fp.z, h.pos.y + 0.45);   // (the tread it is over, not one whose edge it passes beside)
            if (Math.abs(e2) < 1) m.swing = Math.min(m.swing, e2); continue;
          }
          const sole = fp.y - ank(), gnd = Ph.groundAt(fp.x, fp.z, h.pos.y + 0.6), e = sole - gnd;
          if (Math.abs(e) > 1) continue;   // (off the edge of the tread map)
          m.sunk = Math.min(m.sunk, e); m.float = Math.max(m.float, e); m.n++;
        }
        if (Math.hypot(x1 - h.pos.x, z1 - h.pos.z) < 0.3) break;
      }
      keys.delete('ArrowUp'); G.step(0.4);
      m.y1 = +h.pos.y.toFixed(2);
      for (const k of ['sunk', 'float', 'swing', 'visLo', 'visHi']) m[k] = +m[k].toFixed(3);
      return m;
    };
    // a control: the same walk on flat ground (the measure itself must read ~0 there)
    { const x = h.pos.x, z = h.pos.z; out.flat = walk(x, z, x + 6, z, 'flat'); }
    for (const f of used) {
      const dx = (f.b.x - f.a.x) / f.d, dz = (f.b.z - f.a.z) / f.d;
      const x0 = f.a.x - dx * 1.6, z0 = f.a.z - dz * 1.6, x1 = f.b.x + dx * 1.6, z1 = f.b.z + dz * 1.6;
      const at = [+f.a.x.toFixed(1), +f.a.z.toFixed(1)];
      h.pos.y = f.a.top;
      out.flights.push({ at, up: walk(x0, z0, x1, z1, 'up'), down: walk(x1, z1, x0, z0, 'down') });
    }
    out.found = S.length;
    return out;
  });
  await browser.close();
  return { r, errs };
};
const { check, done } = checker({ info: 'always' });
const NEW = await run('&stairs1712=new');
console.log('INFO new', JSON.stringify(NEW.r));
const OLD = await run('&stairs1712=old');
console.log('INFO old', JSON.stringify(OLD.r));
const worst = (R) => { let s = 0, f = 0, v = 0, sw = 0; for (const F of R.flights || []) for (const w of [F.up, F.down]) { s = Math.min(s, w.sunk); f = Math.max(f, w.float); sw = Math.min(sw, w.swing); v = Math.max(v, -w.visLo, w.visHi); } return { s, f, sw, v }; };
const wn = worst(NEW.r), wo = worst(OLD.r);
console.log('INFO worst new', JSON.stringify(wn), 'old', JSON.stringify(wo));
check('outdoor stair flights found on Citadel', (NEW.r.flights || []).length >= 1, NEW.r.found);
check('each walk climbed or came down the flight', (NEW.r.flights || []).every((F) => F.up.y1 - F.up.y0 > 0.3 && F.down.y0 - F.down.y1 > 0.3), NEW.r.flights);
check('a planted sole never sinks more than 4 cm into the tread under it', wn.s > -0.04, wn);
check('a planted sole never floats more than 6 cm above the tread under it', wn.f < 0.06, wn);
check('a swinging foot never passes more than 5 cm into a tread', wn.sw > -0.05, wn);
check('no page errors', NEW.errs.length === 0 && OLD.errs.length === 0, [...NEW.errs, ...OLD.errs].slice(0, 5));
const fails = done();
process.exit(fails ? 1 : 0);
