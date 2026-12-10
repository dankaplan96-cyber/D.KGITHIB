// PERF-284 item 1: the far pools (lightlamps.js) while the sky holds a state and while it blends, and the far pools' drawn
// area. One headless browser, SERVE=1, one page load a process (QUERY=perf284pool=old: the escape's side). Automated
// runtime only (SwiftShader): bytes, sums, calls and pixel counts are exact; no time is claimed.
// Per place (Citadel's square on the benchmark's street walk, Zeelich's busiest spot walking a 3 m square) and per sky
// (SKIES: `dusk` pinned, or a day phase to run the sky from at the game's own rate, weather on: 0.82 sunset → dusk,
// 0.895 dusk → night, 0.955 night → dawn), FRAMES drawn frames walking, then FRAMES standing:
//   - the far pools' bytes sent a frame (the two lattice attributes and the index), whole sums, partial sums, calls;
//   - the lamps by kind (LAMP-252 markers / a builder's street lamp / a builder's own light: a fire, a crystal);
//   - the far pools' drawn area: pixels its triangles cover (depth-passing; the frame doubled where it draws), pixels
//     they change (skipped against drawn), as % of the screen;
//   - with the change on (default; PIX=0 not): at PIXN frames of the run, the same simulated frame drawn with the change and
//     with the old path (the runtime switch the escape sets, `__lamps272.mode284`), pixels compared (differing pixels,
//     largest channel step), and the lattice × the uniform compared, float for float, with the old whole sum.
//   SERVE=1 [PLACES=square,zeelich] [SKIES=dusk,0.82,0.895,0.955] [FRAMES=120] [QUERY=perf284pool=old] node tools/perf284-pool.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const PIX = !/perf284pool=old/.test(process.env.QUERY || '') && process.env.PIX !== '0';
const E = process.env, FRAMES = +(E.FRAMES || 60), PIXN = +(E.PIXN || 3), WARM = +(E.WARM || 60);
const PLACES = (E.PLACES || 'square,zeelich').split(','), SKIES = (E.SKIES || 'dusk,0.82,0.895,0.955').split(',');
const W = +(E.W || 320), H = +(E.H || 180);
const load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
const { browser, page } = await launch({ width: W, height: H });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'medium', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine&weather=1' + (E.QUERY ? '&' + E.QUERY : ''));
console.log(`PERF284 pool · medium · ${W}x${H} DPR 1 · query ${E.QUERY || '(none)'} · load ${load()}`);
await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
await ev(() => {
  const G = game, gl = G.renderer.renderer.getContext();
  window.__up = { n: 0, b: 0, fn: 0, fb: 0, ib: 0, in: 0 };
  for (const fn of ['bufferData', 'bufferSubData']) {
    const g = gl[fn];
    gl[fn] = function (...a) {
      const U = window.__up, F = window.__farF; U.n++;
      for (const x of a) if (x && typeof x === 'object' && 'byteLength' in x) {
        const b = fn === 'bufferSubData' && a.length >= 5 ? a[4] * x.BYTES_PER_ELEMENT : x.byteLength; U.b += b;
        if (F && (x === F.fa.array || x === F.na.array)) { U.fn++; U.fb += b; }
        if (F && F.mesh.geometry.index && x === F.mesh.geometry.index.array) { U.in++; U.ib += b; }
        break;
      }
      return g.apply(this, a);
    };
  }
});
const setups = {
  square: `const r = G.bench.routes().find((x) => x.id === 'street'); G.bench.setCamera('follow'); r.setup(); G.bench.camera(); window.__route = r;`,
  zeelich: `
    G.enterRoom('zeelich', null, true, true);
    const h = G.hero, Ls = G.npcs.filter((n) => n.present !== false && n.pos && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 600);
    let best = null, bn = -1; for (const a of Ls) { let c = 0; for (const b of Ls) if (Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 15) c++; if (c > bn) { bn = c; best = a; } }
    if (best) { h.pos.set(best.pos.x + 2.5, 0, best.pos.z); h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z, best.pos.y + 2); }
    G.bench.setCamera('follow'); G.bench.camera();
    let w = null; window.__route = { drive: (t, dt) => { const p0 = (w ??= { x: h.pos.x, z: h.pos.z, y: h.pos.y }); const k = (t * 0.4) % 4, i = Math.floor(k), f = k - i, C = [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]], a = C[i], b = C[(i + 1) % 4];
      h.pos.set(p0.x + a[0] + (b[0] - a[0]) * f, 0, p0.z + a[1] + (b[1] - a[1]) * f); h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z, p0.y + 2); h.angle = Math.atan2(b[0] - a[0], b[1] - a[1]); h.vel.set(0, 0); G.doorCool = Math.max(G.doorCool || 0, 0.5); } };`,
};
const OUT = [];
for (const place of PLACES) {
  await ev(({ code }) => { const G = game; G.state = 'play'; (0, eval)(`(() => { const G = game; ${code} })()`); if (G.state !== 'play' && !G.cine) G.state = 'play'; window.__t = 0; }, { code: setups[place] });
  for (const sky of SKIES) {
    while (+load().split(' ')[0] > 11) { console.log('load', load(), '— waiting'); await new Promise((r) => setTimeout(r, 20000)); }
    const r = await ev(({ sky, FRAMES, PIXN, W, H, WARM, PIX }) => {
      const G = game, planet = G.room?.id === 'zeelich' || G.world?.id === 'zeelich' ? 'zeelich' : 'twinsun';
      if (sky === 'dusk') window.__ls.sky.pin('dusk');
      else { window.__ls.sky.pin(null); for (const p of ['twinsun', 'zeelich']) { try { G.weather.force('clear', 0, p); G.weather.setPhase(+sky, p); } catch { /* */ } } }
      const drive = (move) => { if (move) { window.__t += 1 / 60; window.__route.drive?.(window.__t, 1 / 60); } };
      for (let i = 0; i < WARM; i++) { drive(true); G.frame(1 / 60, true); }
      const A = window.__lamps272.area(G), F = (window.__farF = A?.far);
      if (!F) return { sky, far: null };
      const kinds = { marker: 0, builder: 0, own: 0 }; for (const s of A.sites) kinds[s.mk.userData.lamp252 ? 'marker' : s.own ? 'own' : 'builder']++;
      const U = window.__up, R = G.renderer.renderer, gl = R.getContext(), w = R.domElement.width, h = R.domElement.height;
      const M284 = window.__lamps272.mode284;   // (the change's runtime switch; absent before PERF-284)
      const out = { sky, planet, state0: window.__ls.sky.state, phase0: +(G.weather.P?.[planet]?.phase ?? NaN).toFixed(4), gain0: +G.lightPool.gain.toFixed(4), kinds, lattice: { verts: F.mesh.geometry.attributes.position.count, tris: (F.tri?.length ?? F.mesh.geometry.index.count) / 3, attrKB: +(F.fa.array.byteLength * 2 / 1024).toFixed(1) } };
      const grab = () => { G.renderer.render(); const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
      const diff = (a, b) => { let n = 0, mx = 0; for (let i = 0; i < w * h; i++) { const o = i * 4; const d = Math.max(Math.abs(a[o] - b[o]), Math.abs(a[o + 1] - b[o + 1]), Math.abs(a[o + 2] - b[o + 2])); if (d) { n++; if (d > mx) mx = d; } } return { n, mx }; };
      const pix = [];
      for (const [what, move] of [['walking', true], ['standing', false]]) {
        let v0 = F.fa.version, w0 = F.whole ?? 0, s0 = F.sums ?? 0, c0 = F.cull ?? 0; U.n = 0; U.b = 0; U.fn = 0; U.fb = 0; U.ib = 0; U.in = 0; let shown = 0;
        for (let i = 0; i < FRAMES; i++) {
          drive(move); G.frame(1 / 60, true); if (F.mesh.visible) shown++;
          // (the same simulated frame drawn the new way and the old way; then back)
          if (M284 && PIX && move && PIXN && i % Math.floor(FRAMES / PIXN) === Math.floor(FRAMES / PIXN) - 1 && F.mesh.visible) {
            const keep = { ...U }, k0 = [F.fa.version, F.whole ?? 0, F.sums ?? 0, F.cull ?? 0];
            // (both lattices made from this frame's shares: the switch makes the lattice again from the lamps as they are now)
            M284(G, true); const a = grab(), fa = F.fa.array.slice(), na = F.na.array.slice(), g = F.g ?? 1, nd = F.mesh.geometry.drawRange.count;
            M284(G, false); const b = grab(), fo = F.fa.array.slice(), no = F.na.array.slice();
            M284(G, true); const c = grab();
            // (each float the shader gets, lattice × lsFarG, against the old lattice: the largest step relative to the value,
            //  among values over the shader's discard level 1e-4, and the largest absolute step)
            let rel = 0, abs = 0, ymax = 0;
            for (const [X, Y] of [[fa, fo], [na, no]]) for (let j = 0; j < X.length; j++) { const x = Math.fround(X[j] * g), y = Y[j], e = Math.abs(x - y); if (y > ymax) ymax = y; if (e > abs) abs = e; if (Math.abs(y) > 1e-4 && e / Math.abs(y) > rel) rel = e / Math.abs(y); }
            const d = diff(a, b), d2 = diff(a, c);
            pix.push({ frame: i, state: window.__ls.sky.state, g: +g.toFixed(5), drawnTris: nd / 3, pixelsDiffering: d.n, maxChannelStep: d.mx, pctDiffering: +(100 * d.n / (w * h)).toFixed(3), floatRelMax: +rel.toExponential(2), floatAbsMax: +abs.toExponential(2), floatMax: +ymax.toFixed(3), backAgain: d2.n });
            Object.assign(U, keep);
            // (the check's own sums and sends not counted)
            v0 += F.fa.version - k0[0]; w0 += (F.whole ?? 0) - k0[1]; s0 += (F.sums ?? 0) - k0[2]; c0 += (F.cull ?? 0) - k0[3];
          }
        }
        out[what] = { frames: FRAMES, shown, attrSends: F.fa.version - v0, wholeSums: (F.whole ?? 0) - w0, sums: (F.sums ?? 0) - s0, culls: (F.cull ?? 0) - c0, farKBperFrame: +((U.fb + U.ib) / 1024 / FRAMES).toFixed(2), attrKBperFrame: +(U.fb / 1024 / FRAMES).toFixed(2), indexKBperFrame: +(U.ib / 1024 / FRAMES).toFixed(2), farCallsPerFrame: +((U.fn + U.in) / FRAMES).toFixed(2), allKBperFrame: +(U.b / 1024 / FRAMES).toFixed(1) };
      }
      out.state1 = window.__ls.sky.state; out.phase1 = +(G.weather.P?.[planet]?.phase ?? NaN).toFixed(4); out.gain1 = +G.lightPool.gain.toFixed(4);
      if (pix.length) out.pixels = pix;
      // the far pools' drawn area this frame: covered (depth-passing, its triangles as drawn now) and changed
      if (F.mesh.visible) {
        const M = F.mesh, m0 = M.material, base = grab();
        M.visible = false; const off = grab(); M.visible = true;
        const one = m0.clone(); one.uniforms = m0.uniforms; one.fragmentShader = m0.fragmentShader.replace(/void main\(\) \{[\s\S]*$/, 'void main() { gl_FragColor = vec4( 1.0 ); }'); one.needsUpdate = true;
        M.material = one; const cov = grab(); M.material = m0; one.dispose();
        out.area = { coveredPct: +(100 * diff(cov, off).n / (w * h)).toFixed(1), changedPct: +(100 * diff(base, off).n / (w * h)).toFixed(1), drawnTris: Math.round((Math.min(M.geometry.drawRange.count, M.geometry.index.count)) / 3) };
      }
      return out;
    }, { sky, FRAMES, PIXN, W, H, WARM, PIX });
    console.log(`POOL ${place} ${sky} · load ${load()}`, JSON.stringify(r));
    OUT.push({ place, ...r });
  }
}
if (E.OUT) fs.writeFileSync(E.OUT, JSON.stringify(OUT, null, 1));
await browser.close();
