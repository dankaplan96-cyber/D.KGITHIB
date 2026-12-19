// PERF-RESEARCH-613 §13: the street lamps' glass by day back in its draw batches (src/engine/drawbatch.js LOOK613,
// src/engine/lightlamps.js mark613 / hourLook, src/main.js; `?perf613lamp=old`: as before — LAMPDAY-289's change of look
// after the batches were made let every bulb leave its batch for good, drawn alone). High, 640×360.
//   A. one boot, the switch on, real scene changes (the game's own transition, frame by frame: its black, the batches'
//      return and settle behind it) into Twinsen's house and out again, at several hours, the hour changed outside and
//      inside: after each, the lamps' glass is back in its batches, and none leaves on the first frames in view;
//   B. the same frozen frame, as the game left it (switch on) and as the switch off leaves it (the engine's own path: the
//      switch off, the bulbs restored as a room restores them, a frame drawn — they leave their batches, as the old code
//      let them — then dimmed to the hour again): every pixel compared, and the main pass's draws, at two views;
//   C. two boots, on and `?perf613lamp=old`: the lamps found are the same (Citadel's lamp census, each site, each lamp
//      marker light, their shares lit at night) — the switch lays the hour's light once before Citadel's batches are made,
//      so the scan runs earlier; and the house's first frames: the same pieces leave its batches.
// Automated runtime only (SwiftShader): counts and pixels, no times.
//   SERVE=1 node tests/perf613-lamp.mjs
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const VIEWS = [['the plateau', -46, -57, 0], ['the street', -42, 2, 7]];
async function boot(query) {
  const { browser, context, page } = await launch({ width: 640, height: 360 });
  await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch { /* */ } });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await open(page, '?nocine' + query);
  await page.evaluate(async () => { window.__DB = await import('/src/engine/drawbatch.js'); window.__LL = await import('/src/engine/lightlamps.js'); });
  // (the house's first frames after New Game: pieces leaving its batches)
  const house = await page.evaluate(() => { const G = game, l0 = G.drawBatch.left || 0; document.querySelector('[data-act="new"]').click(); G.testFreeze = true; G.step(0.3); G.setState('play'); return { room: G.room?.id, left: (G.drawBatch.left || 0) - l0 }; });
  await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  return { browser, page, errs, house };
}
// the lamps found: Citadel's census, its sites, its lamp markers, their shares at night (the sky pinned, the square)
const census = (page) => page.evaluate(() => {
  const G = game, r3 = (v) => Math.round(v * 1000) / 1000;
  G.exitRoom({ x: -45, z: -10.5, a: Math.PI * 0.8 }, true, true); G.state = 'play';
  window.__ls.sky.pin('night');
  for (let i = 0; i < 200; i++) G.frame(1 / 30, i % 4 === 0);
  const A = window.__lamps272.area(G), au = window.__ls.audit.get('citadel');
  const sites = (A.sites || []).map((s) => [r3(s.x), r3(s.y), r3(s.z), s.lc ? [r3(s.lc.r), r3(s.lc.g), r3(s.lc.b)] : null, !!s.noHalo, !!s.dim]);
  const marks = G.lightPool.sources.filter((L) => L.userData.lamp252).map((L) => [r3(L.userData.wp.x), r3(L.userData.wp.y), r3(L.userData.wp.z), r3(L.userData.i252)]);
  const lit = G.lightPool.lights.filter((l) => l.intensity > 0).map((l) => [r3(l.position.x), r3(l.position.z), r3(l.intensity)]);
  const bulbs = (A.bulbs || []).map((m) => [m.name, r3(m.userData.e289), !!m.userData.g315]);
  window.__ls.sky.pin(null);
  return { au, sites, marks, lit, bulbs, shares: window.__lamps272.shares(G) };
});

const B1 = await boot('');
const page = B1.page;
// ---- A and B: one boot, the switch on
await page.evaluate(() => {
  const G = game, RD = G.renderer.renderer, gl = RD.getContext();
  window.STEP = () => { G.testFreeze = false; try { G.advance(1 / 30); } finally { G.testFreeze = true; } };
  G.benchTick = () => { G.doorCool = Math.max(G.doorCool || 0, 0.5); };
  // the lamps' glass meshes of Citadel and where each is drawn: in a near batch, a far batch shown, or alone
  window.bulbs = () => {
    const A = window.__lamps272.area(G), mats = new Set(A?.bulbs || []), n = { near: 0, far: 0, alone: 0, other: 0 };
    G.world.root.traverse((o) => { if (!o.isMesh || !mats.has(o.material)) return; if (o.userData.drawBatched) n.near++; else if (o.userData.farBatched) n.far++; else if (window.__DB.explain(o, G.world.root).startsWith('foldable')) n.alone++; else n.other++; });
    const D = G.drawBatch.areas.get(G.world.root);
    n.outs = (D?.outs || []).filter((M) => mats.has(M.o.material)).length; n.farLeft = (D?.farLeft || []).length; n.relooked = D?.relooked || 0; n.readmitted = G.drawBatch.readmitted || 0;
    return n;
  };
  window.view = (x, z, k) => {
    const h = G.hero, a = (k * Math.PI) / 4;
    G.bench.setCamera('follow'); G.bench.camera(); G.state = 'play';
    h.angle = a; h.vel.set(0, 0); G.camRig.yaw = a + Math.PI; G.camRig.snap?.();
    for (let i = 0; i < 60; i++) { h.angle = a; G.doorCool = 1; G.frame(1 / 60, i % 4 === 0 || i > 50); }
  };
  window.shot = () => {
    let M = 0; const f = RD.renderBufferDirect;
    RD.renderBufferDirect = function (c, scene) { if (scene !== null && !c.isOrthographicCamera) M++; return f.apply(this, arguments); };
    G.renderer.render(); G.renderer.render(); RD.renderBufferDirect = f;
    const w = gl.drawingBufferWidth, hh = gl.drawingBufferHeight, p = new Uint8Array(w * hh * 4);
    for (let i = 0; i < 2; i++) G.renderer.render();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, hh, gl.RGBA, gl.UNSIGNED_BYTE, p);
    return { p, M: M / 2 };
  };
  window.diff = (A, B) => { let n = 0, big = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; const w = gl.drawingBufferWidth;
    for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d) { n++; const p = i / 4, xx = p % w, yy = (p - xx) / w; x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); } if (d > 16) big++; }
    return { n, big, of: A.length / 4, box: n ? `${x0}-${x1}×${y0}-${y1}` : '-' }; };
  // a real scene change into the house and out to (x, z), frame by frame (`inside`: the sky pinned there)
  window.roundTrip = async (x, z, inside) => {
    const yieldNow = () => new Promise((r) => setTimeout(r, 0));
    const go = async (f, want) => { f(); let n = 0; while ((G.trans || (G.room?.id ?? null) !== want) && n++ < 900) { window.STEP(); if (n % 10 === 0) await yieldNow(); } return n; };
    const nIn = await go(() => G.enterRoom('house', null, false, true), 'house');
    for (let i = 0; i < 10; i++) window.STEP();
    if (inside !== undefined) { window.__ls.sky.pin(inside); for (let i = 0; i < 10; i++) window.STEP(); }
    const l0 = G.drawBatch.left || 0, r0 = G.drawBatch.readmitted || 0, D = G.drawBatch.areas.get(G.world.root), re0 = D?.relooked || 0;
    G.exitRoom({ x, z, a: 0 }, false, true);
    let n = 0; while (G.trans && n++ < 900) { window.STEP(); if (n % 10 === 0) await yieldNow(); }
    const l1 = G.drawBatch.left || 0;
    for (let i = 0; i < 30; i++) window.STEP();   // (the first frames in view)
    return { nIn, nOut: n, back: (G.drawBatch.readmitted || 0) - r0, relooked: (D?.relooked || 0) - re0, leftBlack: l1 - l0, leftInView: (G.drawBatch.left || 0) - l1, room: G.room?.id ?? null };
  };
  // the frozen frame, as it is (on), then as the switch off leaves it: every view's pair
  window.ab = (x, z, k) => {
    const root = G.world.root, L = window.__LL, DB = window.__DB;
    window.view(x, z, k);
    const before = window.bulbs(), N = window.shot(), N2 = window.shot();
    // (and every piece of the glass nudged in a look the hour never touches, then set back exactly: at night the restored
    //  strength is the night's, so without it only the blue globes would leave)
    const mats = [...new Set(window.__lamps272.area(G)?.bulbs || [])], rough = mats.map((m) => m.roughness);
    DB.LOOK613.on = false; L.restoreBulbs(); mats.forEach((m) => { m.roughness += 0.01; }); G.renderer.render();
    mats.forEach((m, i) => { m.roughness = rough[i]; }); L.hourLook(root);
    for (let i = 0; i < 4; i++) G.renderer.render();
    const offB = window.bulbs(), O = window.shot();
    DB.LOOK613.on = true;
    // (and back: the pieces that left rejoin as a scene change takes them back, the same frame again)
    G.drawBatch.readmit(root); const back = window.bulbs(), N3 = window.shot();
    return { on: before, off: offB, back, mOn: N.M, mOff: O.M, mBack: N3.M, d: window.diff(O.p, N.p), noise: window.diff(N.p, N2.p), again: window.diff(N.p, N3.p) };
  };
});
const steps = [
  ['noon, as booted', undefined, undefined],
  ['noon, in and out again', undefined, undefined, true],
  ['night, the hour changed inside (pieces in their batches: settle)', undefined, 'night'],
  ['sunset, the hour changed outside (pieces that left: back)', 'sunset', undefined],
  ['dusk, the hour changed inside', undefined, 'dusk'],
  ['noon, the hour changed inside', undefined, 'noon'],
];
const [vx, vz] = VIEWS[0].slice(1);
for (const [name, outside, inside, noAB] of steps) {
  if (outside) {
    // (the hour changed while he stands outdoors: the glass folded by day leaves on that frame, its cells rebuilt in it —
    //  measured, for the record: pieces left, batches remade and their vertices, the frame's time on this machine)
    const lv = await page.evaluate(({ outside, vx, vz }) => {
      const G = game, D = G.drawBatch.areas.get(G.world.root);
      G.exitRoom({ x: vx, z: vz, a: 0 }, true, true); G.state = 'play';
      for (let i = 0; i < 5; i++) window.STEP();
      const had = new Set(D.meshes()), l0 = G.drawBatch.left || 0;
      window.__ls.sky.pin(outside);
      const t0 = performance.now(); window.STEP(); const ms = performance.now() - t0;
      const fresh = D.meshes().filter((m) => !had.has(m));
      const r = { left: (G.drawBatch.left || 0) - l0, remade: fresh.length, verts: fresh.reduce((n, m) => n + m.geometry.attributes.position.count, 0), ms: Math.round(ms) };
      for (let i = 0; i < 20; i++) window.STEP();
      return r;
    }, { outside, vx, vz });
    console.log(`INFO ${name}: the frame the hour changed, outdoors: ${lv.left} pieces left their batches, ${lv.remade} batches remade (${lv.verts} vertices), the frame ${lv.ms} ms (SwiftShader, this machine)`);
  }
  const r = await page.evaluate(({ vx, vz, inside }) => window.roundTrip(vx, vz, inside), { vx, vz, inside });
  const b = await page.evaluate(() => window.bulbs());
  console.log(`INFO ${name}: in ${r.nIn} frames, out ${r.nOut} · back in their batches at the return ${r.back}, folded again with a new look ${r.relooked} · pieces leaving on the black frames ${r.leftBlack}, on the first 30 in view ${r.leftInView} · the lamps' glass: ${JSON.stringify(b)}`);
  check(`${name}: the scene change came through`, r.room === null && r.nOut < 900, JSON.stringify(r));
  // (alone: a piece of glass alone of its kind in its 48 m cell, never in a near batch — in a far batch shown only beyond 60 m)
  check(`${name}: the lamps' glass back in its batches after the return (none left out of a near or a far batch)`, b.outs === 0 && b.farLeft === 0 && b.near > 0, JSON.stringify(b));
  check(`${name}: no piece leaves a batch on the first frames in view`, r.leftInView === 0, r.leftInView);
  if (noAB) continue;
  for (const [vn, x, z, k] of VIEWS) {
    const R = await page.evaluate(({ x, z, k }) => window.ab(x, z, k), { x, z, k });
    console.log(`INFO ${name}, ${vn}: main draws ${R.mOff} (switch off: the glass alone) → ${R.mOn} (on) · glass on ${JSON.stringify(R.on)} · off ${JSON.stringify(R.off)} · back ${JSON.stringify(R.back)} · differing pixels off→on ${R.d.n} of ${R.d.of} (${R.d.big} by more than 16, at ${R.d.box}); the same frame twice ${R.noise.n}; back again ${R.again.n} (main draws ${R.mBack})`);
    check(`${name}, ${vn}: the same frozen frame, switch off and on: 0 differing pixels`, R.d.n === 0 && R.noise.n === 0 && R.again.n === 0, `${R.d.n} (${R.d.box}), noise ${R.noise.n}, again ${R.again.n}`);
    check(`${name}, ${vn}: no more main draws with the switch on`, R.mOn <= R.mOff && R.mBack === R.mOn, `${R.mOff} → ${R.mOn} (back ${R.mBack})`);
  }
}
await page.evaluate(() => window.__ls.sky.pin(null));
const C1 = await census(page);
await B1.browser.close();
// ---- C. across boots: the lamps found, the house's first frames
const B2 = await boot('&perf613lamp=old');
const C2 = await census(B2.page);
const oldOff = await B2.page.evaluate(() => window.__DB.LOOK613.on === false);
await B2.browser.close();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log(`INFO census (on / old): sites ${C1.sites.length} / ${C2.sites.length}, markers ${C1.marks.length} / ${C2.marks.length}, lit at night ${C1.lit.length} / ${C2.lit.length}, bulbs ${C1.bulbs.length} / ${C2.bulbs.length} · audit ${JSON.stringify(C1.au)} / ${JSON.stringify(C2.au)} · the house's first frames: pieces left ${B1.house.left} / ${B2.house.left}`);
check('the lamps found are the same, on and old: Citadel\'s census', same(C1.au, C2.au), `${JSON.stringify(C1.au)} | ${JSON.stringify(C2.au)}`);
check('the lamps found are the same: each site (place, light colour, halo, dim)', same(C1.sites, C2.sites), `${C1.sites.length} / ${C2.sites.length}`);
check('the lamps found are the same: each lamp marker light (place, strength) and the bulbs\' glass', same(C1.marks, C2.marks) && same(C1.bulbs, C2.bulbs), `${C1.marks.length} / ${C2.marks.length} markers, ${C1.bulbs.length} / ${C2.bulbs.length} bulbs`);
check('lit at night alike: the real lights on the square and every lamp\'s shares (far, real, term)', same(C1.lit, C2.lit) && same(C1.shares, C2.shares), `${JSON.stringify(C1.lit).slice(0, 200)} | ${JSON.stringify(C2.lit).slice(0, 200)}`);
check('the house\'s first frames: the same pieces leave its batches, on and old', B1.house.left === B2.house.left && B1.house.room === 'house', `${B1.house.left} / ${B2.house.left}`);
check('`?perf613lamp=old` boots with the switch off', oldOff, String(oldOff));
check('no page error', !B1.errs.length && !B2.errs.length, [...B1.errs, ...B2.errs].slice(0, 2).join(' | '));
process.exit(done() ? 1 : 0);
