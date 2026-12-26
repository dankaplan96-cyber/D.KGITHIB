// PERF-RESEARCH-613 §12: Citadel's two lifts built with the town, before its draw and shadow batches (src/game/lifts69.js
// LIFT613; `?perf613lift=old`: built on his first frame outdoors, after the batches, as before). High, the Follow camera,
// the game's clock stepped by hand. Three boots, old / new / old, the same views and frames in each:
//   - main-pass and shadow-pass draws at four views (the plateau and the street at their worst headings of
//     draws-up-top, the harbour lift from its foot, then again with its deck ridden up: its shadow must follow);
//   - the picture across boots, for information: the new boot against the first old one, the two old boots against
//     each other (the people hidden; Twinsen and the water still differ between boots);
//   - the parts that move stay out of the batches (deck, wheel, rope, gates, handles); the fixed frame is in, the bell too unless it is alone of its kind in its cell;
//   - in the new boot, the same frozen frame drawn with the batches as they are and with every part of the lifts kept
//     out of them (as the old build drew them), the batches rebuilt in between (as tests/perf613-na.mjs): pixel for pixel;
//   - no mesh of the lifts that the old build drew in the main pass or cast a shadow from is missing in the new one
//     (drawn: itself or by its batch; casting: itself or by its shadow batch) (the distance detail leaves them alone: shadowcull.js fullDetail);
//   - the lifts stand where they stood (landings, levers, wheel, bell, gates, deck, colliders, every mesh's vertices:
//     new against old);
//   - a ride still works (the harbour deck up and down again, its parts out of the batches all the way).
// Automated runtime only (SwiftShader): counts and pixels, no times.
//   SERVE=1 node tests/perf613-lift.mjs          (Q=balanced: the same at Balanced, the static shadow cache's preset)
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const VIEWS = [['the plateau', -46, -57, 0], ['the street', -42, 2, 7], ['the harbour lift', -73.6, 14.5, 0], ['the harbour lift, its deck up', -73.6, 14.5, 0, true]];
const QUAL = process.env.Q || 'high';   // (Q=balanced: the static shadow cache's preset)
async function run(query) {
  const { browser, context, page } = await launch({ width: 640, height: 360 });
  await context.addInitScript((QUAL) => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: QUAL, qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch { /* */ } }, QUAL);
  const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await open(page, '?nocine' + query);
  const atLoad = await page.evaluate(() => game.story.l69.list.length);
  await page.evaluate(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
  await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  const out = { atLoad, views: [] };
  for (const [name, x, z, k, up] of VIEWS) {
    out.views.push(await page.evaluate(({ name, x, z, k, up }) => {
      const G = game, RD = G.renderer.renderer, gl = RD.getContext(), h = G.hero, a = (k * Math.PI) / 4;
      if (up) {   // (the harbour deck ridden to the promenade, its gates toggled: its shadow and the gates' must follow)
        const L = G.story.l69.lift('harbour'); L.go(1); for (let f = 0; f < 900 && L.move; f++) { L.step(1 / 60); G.frame(1 / 60, f % 4 === 0); }
      }
      G.exitRoom({ x, z, a: 0 }, true, true); G.bench.setCamera('follow'); G.bench.camera(); G.state = 'play';
      h.angle = a; h.vel.set(0, 0); G.camRig.yaw = a + Math.PI; G.camRig.snap?.();
      for (let i = 0; i < 60; i++) { h.angle = a; G.doorCool = 1; G.frame(1 / 60, i % 4 === 0 || i > 50); }
      let M = 0, S = 0; const f = RD.renderBufferDirect, seen = new Set();
      RD.renderBufferDirect = function (c, scene, geo, mat, obj) { if (scene !== null) { if (c.isOrthographicCamera) S++; else { M++; seen.add(obj); } } return f.apply(this, arguments); };
      for (let i = 0; i < 4; i++) { h.angle = a; G.frame(1 / 60, true); }
      RD.renderBufferDirect = f;
      // each mesh of the lifts: drawn in the main pass (itself, or by the draw batch it is in), and casting (itself, or
      // through the shadow batch it is in)
      const A = G.shadowCull?.areas.get(G.world.root), inShadowBatch = new Set((A?.members || []).map((C) => C.o)), parts = [];
      for (const L of G.story.l69.list.filter((L) => L.area === null)) for (const o of L.objs || []) o.traverse((m) => { if (m.isMesh) parts.push((seen.has(m) || m.userData.drawBatched || m.userData.farBatched ? 'd' : '-') + (m.castShadow || inShadowBatch.has(m) ? 'c' : '-')); });
      // the shot: the same frame, the people out of it
      const hid = []; for (const p of [...G.npcs, ...G.enemies]) { const r = p.rig?.root; if (r?.visible) { r.visible = false; hid.push(r); } }
      const w = gl.drawingBufferWidth, hh = gl.drawingBufferHeight, px = new Uint8Array(w * hh * 4);
      for (let i = 0; i < 3; i++) G.renderer.render();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, hh, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (const r of hid) r.visible = true;
      let b = ''; for (let i = 0; i < px.length; i += 0x8000) b += String.fromCharCode.apply(null, px.subarray(i, i + 0x8000));
      return { name, M: M / 4, S: S / 4, px: btoa(b), w, h: hh, parts: parts.join(' ') };
    }, { name, x, z, k, up }));
  }
  // the picture in one boot, the same frozen frame (as tests/perf613-na.mjs): the batches rebuilt as they are (new), with
  // every part of Citadel's lifts kept out of them (as the old build drew them), and as they are again
  if (!query) {
    out.same = [];
    for (const [name, x, z, k] of VIEWS.filter((v) => !v[4])) {
      out.same.push(await page.evaluate(({ name, x, z, k }) => {
        const G = game, RD = G.renderer.renderer, gl = RD.getContext(), h = G.hero, a = (k * Math.PI) / 4, L69 = G.story.l69;
        G.exitRoom({ x, z, a: 0 }, true, true); G.bench.setCamera('follow'); G.bench.camera(); G.state = 'play';
        h.angle = a; h.vel.set(0, 0); G.camRig.yaw = a + Math.PI; G.camRig.snap?.();
        for (let i = 0; i < 60; i++) { h.angle = a; G.doorCool = 1; G.frame(1 / 60, i % 4 === 0 || i > 50); }
        const objs = L69.list.filter((L) => L.area === null).flatMap((L) => L.objs || []), was = objs.map((o) => o.userData.keep);
        let M = 0; const f = RD.renderBufferDirect;
        RD.renderBufferDirect = function (c, scene) { if (scene !== null && !c.isOrthographicCamera) M++; return f.apply(this, arguments); };
        const pix = () => { const w = gl.drawingBufferWidth, hh = gl.drawingBufferHeight, p = new Uint8Array(w * hh * 4); G.renderer.render(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, hh, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
        const shot = (old) => {
          objs.forEach((o, i) => { o.userData.keep = old ? true : was[i]; });
          G.drawBatch.reset(); G.shadowCull?.reset?.(); G.shadowCull?.prepare?.(G.world.root); G.drawBatch.prepare(G.world.root);
          G.shadowCull?.update?.(G.world.root, G.camera, h.pos); G.shadowCache?.drop?.();   // (update: the area the shadow cache reads; without it the shadow batches are not drawn)
          for (let i = 0; i < 6; i++) G.renderer.render();
          M = 0; const A = pix(), m = M, B = pix(); return { A, B, m };
        };
        const diff = (A, B) => { let n = 0, big = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; const w = gl.drawingBufferWidth;
          for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d) n++; if (d > 16) { big++; const p = i / 4, xx = p % w, yy = (p - xx) / w; x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); } }
          return { n, big, box: big ? `${x0}-${x1}×${y0}-${y1}` : '-' }; };
        const N = shot(false), O = shot(true), N2 = shot(false);
        RD.renderBufferDirect = f;
        return { name, objs: objs.length, mNew: N.m, mOld: O.m, d: diff(O.A, N.A), noise: diff(N.A, N.B), back: diff(N.A, N2.A), of: N.A.length / 4 };
      }, { name, x, z, k }));
    }
  }
  // the lifts' parts: which are in a batch; then a ride
  await page.evaluate(async () => { window.__DB = await import('/src/engine/drawbatch.js'); });
  out.parts = await page.evaluate(() => {
    const G = game, L69 = G.story.l69, inB = (o) => { let n = 0, t = 0; o.traverse((m) => { if (m.isMesh) { t++; if (m.userData.drawBatched) n++; } }); return [n, t]; };
    const lifts = L69.list.filter((L) => L.area === null).map((L) => ({ id: L.id, deck: inB(L.deck), wheel: !!L.wheel.userData.drawBatched, rope: !!L.rope.userData.drawBatched, bell: !!L.bell.userData.drawBatched, bellWhy: window.__DB?.explain(L.bell, G.world.root),
      gates: L.gates.map((g) => inB(g.g)[0]).reduce((s, v) => s + v, 0), handles: L.levers.filter((v) => v.handle.userData.drawBatched).length }));
    const L = L69.lift('harbour'); let n = 0, worst = 0;
    const ride = (i) => { L.go(i); for (let f = 0; f < 900 && L.move; f++) { L.step(1 / 60); G.frame(1 / 60, f % 4 === 0); worst = Math.max(worst, inB(L.deck)[0]); n++; } };
    if (L.at !== 0) ride(0);   // (down from the last view)
    n = 0; worst = 0; const y0 = L.deck.position.y;
    ride(1); const up = { at: L.at, y: L.deck.position.y }; ride(0);
    // where each part stands (the landings read the ground: built earlier, the same ground?)
    const r3 = (v) => Math.round(v * 1000) / 1000, P = (o) => { o.updateMatrixWorld(true); const e = o.matrixWorld.elements; return [r3(e[12]), r3(e[13]), r3(e[14])]; };
    const where = L69.list.filter((M) => M.area === null).map((M) => ({ id: M.id, cols: M.cols.length, stops: M.stops.map((t) => r3(t.y)), levers: M.levers.map((v) => [r3(v.x), r3(v.y), r3(v.z)]), wheel: P(M.wheel), bell: P(M.bell), gates: M.gates.map((g) => P(g.g)), deck: P(M.deck),
      // (every mesh's vertices in world space, summed: the same geometry in the same place — the fence posts and the
      //  landings read the ground, which is built with the town)
      geo: (M.objs || []).map((o) => { let t = 0; o.updateMatrixWorld(true); o.traverse((m) => { if (!m.isMesh) return; const A = m.geometry.attributes.position, v = new m.position.constructor(); for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(m.matrixWorld); t += v.x + 2 * v.y + 3 * v.z; } }); return r3(t); }) }));
    return { lifts, where, ride: { y0, up, back: { at: L.at, y: L.deck.position.y }, frames: n, deckInBatch: worst } };
  });
  await browser.close();
  return { ...out, errs };
}
const O1 = await run('&perf613lift=old'), N = await run(''), O2 = await run('&perf613lift=old');
for (const B of [O1, N, O2]) for (const v of B.views) v.px = Buffer.from(v.px, 'base64');
const diff = (A, B) => {   // (box: where the pixels that differ by more than 16 levels lie, x0-x1 × y0-y1 from the bottom left)
  let n = 0, big = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let i = 0; i < A.px.length; i += 4) {
    const d = Math.max(Math.abs(A.px[i] - B.px[i]), Math.abs(A.px[i + 1] - B.px[i + 1]), Math.abs(A.px[i + 2] - B.px[i + 2]));
    if (d > 2) n++;
    if (d > 16) { big++; const p = i / 4, x = p % A.w, y = (p - x) / A.w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  return { n, big, of: A.px.length / 4, box: big ? `${x0}-${x1}×${y0}-${y1}` : '-' };
};
for (let v = 0; v < VIEWS.length; v++) {
  const o1 = O1.views[v], nw = N.views[v], o2 = O2.views[v], d = diff(o1, nw), noise = diff(o1, o2), back = diff(nw, o2);
  console.log(`INFO ${o1.name}: main draws ${o1.M} → ${nw.M} → ${o2.M} (old / new / old) · shadow-pass draws ${o1.S} → ${nw.S} → ${o2.S} · pixels differing old→new ${d.n} (${d.big} by more than 16) of ${d.of}; new→old ${back.n} (${back.big}); old→old (two boots) ${noise.n} (${noise.big}) · where the large ones lie: old→new ${d.box}, old→old ${noise.box}`);
  check(`${o1.name}: no more main-pass draws`, nw.M <= Math.min(o1.M, o2.M), `${o1.M} → ${nw.M} → ${o2.M}`);
  // (a piece in a draw batch counts as drawn when its batch is in the scene, in view or not: so the new build may show 'd'
  //  where the old one left the piece out of view; what matters is that nothing the old build drew or cast is missing)
  const lost = (o, n) => o.split(' ').map((p, i) => [p, (n.split(' ')[i] || '--')]).filter(([p, q]) => (p[0] === 'd' && q[0] !== 'd') || (p[1] === 'c' && q[1] !== 'c')).length;
  check(`${o1.name}: no part of the lifts the old build drew or cast is missing (d drawn, c casts)`, lost(o1.parts, nw.parts) === 0 && lost(o2.parts, nw.parts) === 0 && nw.parts.split(' ').length === o1.parts.split(' ').length, `new ${nw.parts} | old ${o1.parts}`);
  // (across boots the frames differ by themselves — Twinsen, the water: the picture is judged in one boot, below)
}
for (const r of N.same) {
  console.log(`INFO ${r.name}, one boot, the same frozen frame: main draws ${r.mOld} (the lifts' ${r.objs} parts kept out of the batches, as before) → ${r.mNew} · differing pixels ${r.d.n} of ${r.of} (${r.d.big} by more than 16 levels, at ${r.d.box}); the same frame twice ${r.noise.n}; rebuilt as is again ${r.back.n}`);
  check(`${r.name}: the same frame, the picture is the same`, r.d.n <= Math.max(r.noise.n, r.back.n) + r.of * 0.0005 && r.d.big === 0, `${r.d.n} differing, ${r.d.big} large at ${r.d.box} (noise ${r.noise.n}, rebuilt ${r.back.n})`);
}
check('fewer main-pass draws where both lifts are in view (the plateau)', N.views[0].M < Math.min(O1.views[0].M, O2.views[0].M), `${O1.views[0].M} → ${N.views[0].M}`);
check('new: Citadel\'s lifts are built at load; old: on the first frame outdoors', N.atLoad === 2 && O1.atLoad === 0, `${N.atLoad} / ${O1.atLoad}`);
for (const L of N.parts.lifts) {
  check(`${L.id}: the parts that move are out of the batches (deck, wheel, rope, gates, handles)`, L.deck[0] === 0 && !L.wheel && !L.rope && L.gates === 0 && L.handles === 0, JSON.stringify(L));
  // (the bell is fixed: in a batch, or alone of its kind in its 48 m cell, as any town piece can be)
  check(`${L.id}: the bell (fixed) is in a batch or alone in its cell`, L.bell || /alone in its cell/.test(L.bellWhy || ''), JSON.stringify(L));
}
check('the lifts stand where they stood: landings, levers, wheel, bell, gates, deck, colliders, every mesh\'s vertices (new against old)', JSON.stringify(N.parts.where) === JSON.stringify(O1.parts.where), JSON.stringify(N.parts.where).slice(0, 300) + ' | ' + JSON.stringify(O1.parts.where).slice(0, 300));
const R = N.parts.ride;
check('a ride works: the harbour deck up to the promenade and back, its parts never in a batch', R.up.at === 1 && R.back.at === 0 && R.up.y > R.y0 + 3 && Math.abs(R.back.y - R.y0) < 0.01 && R.deckInBatch === 0, JSON.stringify(R));
check('no page error', !O1.errs.length && !N.errs.length && !O2.errs.length, [...O1.errs, ...N.errs, ...O2.errs].slice(0, 2).join(' | '));
process.exit(done() ? 1 : 0);
