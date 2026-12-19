// PERF-281: where the frame and the load go, per system, at four places (Citadel's square at dusk and at noon, Zeelich at
// dusk, an interior, the Dino-Fly's flight). One headless browser, SERVE=1. Automated runtime only (SwiftShader): every
// millisecond here is this shared 4-core machine's CPU (JavaScript, and SwiftShader's raster in the GPU process),
// RELATIVE only, never a GPU figure.
//
// Per frame (G.frame(1/60, true), the clock stepped by hand): `cpu` the renderer process's JavaScript and GL command
// encoding (the frame's call); `drain` a 1-pixel readPixels right after it, i.e. the raster work SwiftShader had left
// when the JavaScript returned (a proxy for the GPU's share, on a software rasteriser); the previous frame is drained
// (untimed) before each timed one. The two are reported apart, never summed into "a frame time".
// Per system: variants interleaved in blocks of BLK frames (first 2 of each block not counted) in one browser — `base`
// (everything), and one system's draws skipped in three's renderBufferDirect (the sea, the sky dome, the far pools, the
// shadow pass, the fish) or the lamp term zeroed, or NOTCHES-275's fills switched off (`off`, the tests' switch): the
// system's marginal cost = base − variant. Counts per place: draws (main / shadow), shadow passes (distinct shadow
// cameras), triangles, programs, textures, geometries, lights by type (shadow-casting ones), and the screen share of the
// sea, the sky and the far pools (pixels that change when each is skipped).
// Load: game.loadTimes (startup steps), Citadel's chamfer pass (game.fillsMs) and each built area's (regions' fillsMs),
// the voice manifests (fetch, JSON.parse, index), the voice requests made in the first seconds of play.
//   SERVE=1 [Q=medium] [PLACES=square,noon,zeelich,room,fly] [BLK=8] [ROUNDS=4] [QUERY=perf281=old] node tools/perf281-probe.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const E = process.env, QUAL = E.Q || 'medium', MODE = E.MODE || 'cpu', BLK = +(E.BLK || (MODE === 'cpu' ? 16 : 4)), SKIP = +(E.SKIP || (MODE === 'cpu' ? 2 : 1)), ROUNDS = +(E.ROUNDS || (MODE === 'cpu' ? 6 : 3));
const PLACES = (E.PLACES || 'square,noon,zeelich,room,fly').split(',');
const load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
// (MODE=cpu: a small canvas, 320x180 — the JavaScript's work barely depends on it, and SwiftShader's raster, drained
//  untimed before and after each frame, is then short; MODE=raster: 640x360, the drain timed)
const W = +(E.W || (MODE === 'cpu' ? 320 : 640)), H = +(E.H || (MODE === 'cpu' ? 180 : 360));
const { browser, page } = await launch({ width: W, height: H });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.addInitScript((q) => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: q, qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} }, QUAL);
const ev = (f, a) => page.evaluate(f, a);
const t0 = Date.now();
await open(page, '?nocine');
const bootS = (Date.now() - t0) / 1000;
console.log(`PERF281 ${MODE} · ${QUAL} · ${W}x${H} DPR 1 · query ${E.QUERY || '(none)'} · load ${load()} · boot to title ${bootS.toFixed(1)} s`);
// ------------------------------------------------------------------ load
const L = await ev(() => {
  const G = game, lt = G.loadTimes, res = performance.getEntriesByType('resource');
  const voice = res.filter((r) => /assets\/voice/.test(r.name)).map((r) => ({ f: r.name.replace(/^.*assets\//, ''), start: Math.round(r.startTime), ms: Math.round(r.duration), kb: Math.round((r.decodedBodySize || r.transferSize || 0) / 1024) }));
  const big = res.filter((r) => (r.decodedBodySize || 0) > 300000).map((r) => ({ f: r.name.replace(/^.*\/lba3\/|^https?:\/\/[^/]+\//, ''), kb: Math.round(r.decodedBodySize / 1024), start: Math.round(r.startTime), ms: Math.round(r.duration) }));
  return { total: lt.total, steps: Object.fromEntries(Object.entries(lt).filter(([k, v]) => typeof v === 'number')), longestStep: lt.longestStep, citadelFillsMs: G.fillsMs, citadelFills: G.fills, voice, big, regions: [...G.regions.groups.values()].filter((g) => g.state === 'ready').map((g) => ({ id: g.id, ms: g.ms, fillsMs: g.fillsMs, fills: g.fills, phase: g.phase })) };
});
console.log('LOAD', JSON.stringify(L));
// the voice manifests' main-thread cost, measured apart (the game's own parse happened at boot)
const VM = await ev(async () => {
  const out = {};
  for (const f of ['voice-el/manifest.json', 'voice2/manifest.json', 'voice/manifest.json']) {
    const a = performance.now(), r = await fetch('assets/' + f), txt = await r.text(), b = performance.now();
    const c = performance.now(); const m = JSON.parse(txt); const d = performance.now();
    let idx = 0; if (m?.lines) { const M = new Map(); for (const [name, e] of Object.entries(m.lines)) M.set(e.speaker + '|' + String(e.words).replace(/\s+/g, ' ').trim().toLowerCase(), { ...e, name }); idx = performance.now() - d; }
    out[f] = { kb: Math.round(txt.length / 1024), fetchMs: Math.round(b - a), parseMs: +(d - c).toFixed(1), indexMs: +idx.toFixed(1), lines: m?.lines ? Object.keys(m.lines).length : undefined, packs: m?.packs ? Object.keys(m.packs.files || {}).length : undefined };
  }
  return out;
});
console.log('VOICE-MANIFESTS', JSON.stringify(VM));
await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
await ev(() => game.bench.prepareAreas());
await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
await ev(async () => { window.THREE_ = await import('three'); window.DF_ = await import('/src/game/dinofly206.js'); });
// ------------------------------------------------------------------ instruments (once)
await ev(() => {
  const G = game, R = G.renderer, rd = R.renderer, env = G.env;
  const X = (window.__X = { skip: null, census: null, lampOff: false });
  const cat = (o, m, shadow) => {
    if (shadow) return 'shadow';
    if (o === env.water || o.name === 'sea265' || m?.name === 'water260') return 'sea';
    if (o === env.clouds) return 'sky';
    if (m?.name === 'lamps272-far') return 'far';
    if (m?.name === 'fish260') return 'fish';
    if (o.name === 'beam261') return 'beam';
    if (m?.name === 'lightspec-halos') return 'halos';
    return 'other';
  };
  const f = rd.renderBufferDirect;
  rd.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    const k = cat(object, material, scene === null);
    if (X.census) { X.census.d[k] = (X.census.d[k] || 0) + 1; if (scene === null) X.census.sc.add(camera); }
    if (X.skip && X.skip === k) return;
    return f.apply(this, arguments);
  };
  // the lamp term zeroed for the frame's draws (set again by the next frame's update)
  const rr = rd.render;
  rd.render = function () { if (X.lampOff) { const N = window.__lamp252?.U?.lsLampN?.value; if (N) N[0] = 0; } return rr.apply(this, arguments); };
  // exclusive-ish sections: the sim (updatePlay), the render call, W260.update, physics
  const S = (window.__S = { acc: Object.create(null), n: Object.create(null), stack: [], t: 0 });
  const enter = (k) => { const t = performance.now(); if (S.stack.length) { const p = S.stack[S.stack.length - 1]; S.acc[p] = (S.acc[p] || 0) + t - S.t; } S.stack.push(k); S.t = t; S.n[k] = (S.n[k] || 0) + 1; };
  const exit = () => { const t = performance.now(), k = S.stack.pop(); S.acc[k] = (S.acc[k] || 0) + t - S.t; S.t = t; };
  const wrap = (obj, name, key) => { if (!obj || typeof obj[name] !== 'function') return; const g = obj[name]; obj[name] = function () { enter(key); try { return g.apply(this, arguments); } finally { exit(); } }; };
  wrap(G, 'frame', 'frame(rest)'); wrap(G, 'updatePlay', 'sim'); wrap(G.renderer, 'render', 'render(js)');
  wrap(rd.shadowMap, 'render', 'render.shadowMap'); if (window.__w260) wrap(window.__w260, 'update', 'water260.update');
  for (const m of ['move', 'fall', 'groundInfo', 'groundAt', 'steepAt', 'blockedAt', 'solidAt', 'clearTo', 'lineOfSight', 'near', '_inside', '_ground']) wrap(G.physics, m, 'physics');
  wrap(G.camRig, 'update', 'camera'); wrap(G.lightPool, 'update', 'lights');
  // the far pools' lattice: how often it is summed again and sent up (its attribute's version)
  window.__farVer = () => { const A = window.__lamps272?.area(G); return A?.far ? A.far.fa.version : -1; };
  window.__fills = () => G.physics.colliders.filter((c) => c.fill);
  // buffer bytes sent up a frame (bufferData / bufferSubData), as perf.js counts them
  const gl = rd.getContext(); window.__up = { n: 0, b: 0 };
  for (const fn of ['bufferData', 'bufferSubData']) { const g = gl[fn]; gl[fn] = function (...a) { window.__up.n++; for (const x of a) if (x && typeof x === 'object' && 'byteLength' in x) { window.__up.b += fn === 'bufferSubData' && a.length >= 5 ? a[4] * x.BYTES_PER_ELEMENT : x.byteLength; break; } return g.apply(this, a); }; }
});
// ------------------------------------------------------------------ places
const setups = {
  square: { sky: 'dusk', setup: `const r = G.bench.routes().find((x) => x.id === 'street'); G.bench.setCamera('follow'); r.setup(); G.bench.camera(); window.__route = r;` },
  noon: { sky: 'noon', setup: `const r = G.bench.routes().find((x) => x.id === 'street'); G.bench.setCamera('follow'); r.setup(); G.bench.camera(); window.__route = r;` },
  zeelich: { sky: 'dusk', setup: `
    G.enterRoom('zeelich', null, true, true);
    const h = G.hero, Ls = G.npcs.filter((n) => n.present !== false && n.pos && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 600);
    let best = null, bn = -1; for (const a of Ls) { let c = 0; for (const b of Ls) if (Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 15) c++; if (c > bn) { bn = c; best = a; } }
    if (best) { h.pos.set(best.pos.x + 2.5, 0, best.pos.z); h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z, best.pos.y + 2); }
    G.bench.setCamera('follow'); G.bench.camera();
    let w = null; window.__route = { drive: (t, dt) => { const p0 = (w ??= { x: h.pos.x, z: h.pos.z, y: h.pos.y }); const k = (t * 0.4) % 4, i = Math.floor(k), f = k - i, C = [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]], a = C[i], b = C[(i + 1) % 4];
      h.pos.set(p0.x + a[0] + (b[0] - a[0]) * f, 0, p0.z + a[1] + (b[1] - a[1]) * f); h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z, p0.y + 2); h.angle = Math.atan2(b[0] - a[0], b[1] - a[1]); h.vel.set(0, 0); G.doorCool = Math.max(G.doorCool || 0, 0.5); } };
    window.__busy = bn;` },
  room: { sky: 'dusk', setup: `const r = G.bench.routes().find((x) => x.id === 'interior'); G.bench.setCamera('follow'); r.setup(); G.bench.camera(); window.__route = r;` },
  fly: { sky: 'noon', setup: `
    if (G.room) G.exitRoom({ x: -48.6, z: 69.6, a: -1.3 }, true, true);
    const ok = window.DF_.startFlight(G, 'citadel', 'desert');
    for (let k = 0; k < 900 && G.cine && G.cine.rec?.phase !== 'sky'; k++) G.frame(1 / 30, false);
    window.__flyOK = ok && G.cine?.rec?.phase === 'sky';
    window.__route = { drive: () => { if (G.cine?.S) { G.input.keys.delete('ArrowUp'); if (G.cine.S.pos.y < 18) G.input.keys.add('ArrowUp'); } } };` },
};
const VARS = (E.VARS || (MODE === 'cpu' ? 'base,fills,far,lampterm,shadow,sea,sky' : 'base,sea,sky,far,shadow,lampterm,fish')).split(',');
const OUT = { load: L, voice: VM, places: {} };
for (const place of PLACES) {
  const S = setups[place];
  while (+load().split(' ')[0] > 11) { console.log('load', load(), '— waiting'); await new Promise((r) => setTimeout(r, 20000)); }
  const info = await ev(({ code, sky }) => {
    const G = game;
    window.__ls.sky.pin(sky);
    G.state = 'play';
    (0, eval)(`(() => { const G = game; ${code} })()`);
    if (G.state !== 'play' && !G.cine) G.state = 'play';
    window.__t = 0;
    for (let i = 0; i < 180; i++) { window.__t += 1 / 60; window.__route.drive?.(window.__t, 1 / 60); G.frame(1 / 60, i % 6 === 0); }
    for (let i = 0; i < 200 && G.warmArms(1000); i++);
    G._acWarm = false;
    // census: one frame's counts
    const R = G.renderer.renderer, X = window.__X;
    X.census = { d: Object.create(null), sc: new Set() };
    R.info.reset(); G.frame(1 / 60, true);
    const i = R.info, c = X.census; X.census = null;
    const lights = {}; let castL = 0;
    G.scene.traverseVisible((o) => { if (o.isLight && o.intensity > 0) { lights[o.type] = (lights[o.type] || 0) + 1; if (o.castShadow) castL++; } });
    const fills = window.__fills();
    return { room: G.room?.id || 'citadel', cine: !!G.cine, fly: window.__flyOK, busy: window.__busy, sky: window.__ls.sky?.state ?? null,
      draws: c.d, shadowPasses: c.sc.size, calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, textures: i.memory.textures, geometries: i.memory.geometries, lights, castLights: castL,
      w260: !!window.__w260?.active, s261: !!window.__ls.sky261?.active, far: window.__lamps272?.shares(G)?.shown ?? null, lampN: window.__lamp252?.n?.() ?? null,
      farPts: (() => { const A = window.__lamps272?.area(G); return A?.far ? { verts: A.far.mesh.geometry.attributes.position.count, pairs: A.far.pv.length, lamps: A.far.n } : null; })(),
      fills: fills.length, colliders: G.physics.colliders.length, heap: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576) };
  }, { code: S.setup, sky: S.sky });
  console.log(`PLACE ${place} · load ${load()}`, JSON.stringify(info));
  // screen share of the sea, the sky, the far pools: pixels that change when each is skipped
  const cov = await ev(() => {
    const G = game, R = G.renderer.renderer, gl = R.getContext(), X = window.__X, w = R.domElement.width, h = R.domElement.height;
    const grab = () => { G.renderer.render(); const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    const base = grab(), out = {};
    for (const k of ['sea', 'sky', 'far']) { X.skip = k; const p = grab(); X.skip = null; let n = 0; for (let i = 0; i < w * h; i++) { const o = i * 4; if (Math.abs(p[o] - base[o]) + Math.abs(p[o + 1] - base[o + 1]) + Math.abs(p[o + 2] - base[o + 2]) > 3) n++; } out[k] = +(100 * n / (w * h)).toFixed(1); }
    return out;
  });
  console.log(`COVER ${place} (% of the screen)`, JSON.stringify(cov));
  // farSum/upload frequency over 120 walking frames
  const farF = await ev(() => {
    const G = game, v0 = window.__farVer(), U = window.__up; U.n = 0; U.b = 0;
    for (let i = 0; i < 120; i++) { window.__t += 1 / 60; window.__route.drive?.(window.__t, 1 / 60); G.frame(1 / 60, true); }
    const o = { frames: 120, sums: window.__farVer() - v0, upKBperFrame: +(U.b / 1024 / 120).toFixed(1), upCallsPerFrame: +(U.n / 120).toFixed(1) };
    // one whole sum of the lattice, timed (the far pools' per-frame CPU when a lamp's share changed)
    const A = window.__lamps272?.area(G);
    if (A?.far) { for (let i = 0; i < 20; i++) window.__lamps272.sum(A.far); const t = performance.now(); for (let i = 0; i < 200; i++) window.__lamps272.sum(A.far); o.sumMs = +((performance.now() - t) / 200).toFixed(4); o.attrKB = +((A.far.fa.array.byteLength * 2) / 1024).toFixed(1); }
    return o;
  });
  console.log(`FARSUM ${place}`, JSON.stringify(farF));
  // timed, interleaved variants
  const rows = [];
  for (let r = 0; r < ROUNDS; r++) for (const V of VARS) {
    const got = await ev(({ V, BLK, SKIP }) => {
      const G = game, R = G.renderer.renderer, gl = R.getContext(), X = window.__X, S = window.__S, px = (window.__px ??= new Uint8Array(4));
      const fills = V === 'fills' ? window.__fills() : null; if (fills) for (const f of fills) f.off = true;
      X.skip = ['sea', 'sky', 'far', 'shadow', 'fish'].includes(V) ? V : null; X.lampOff = V === 'lampterm';
      const out = [];
      try {
        for (let j = 0; j < BLK; j++) {
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          window.__t += 1 / 60; window.__route.drive?.(window.__t, 1 / 60);
          S.acc = Object.create(null); S.n = Object.create(null); S.stack.length = 0;
          const a = performance.now(); G.frame(1 / 60, true); const b = performance.now();
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = performance.now();
          if (j >= SKIP) out.push({ cpu: b - a, drain: c - b, ms: { ...S.acc }, calls: R.info.render.calls });
        }
      } finally { X.skip = null; X.lampOff = false; if (fills) for (const f of fills) f.off = false; }
      return out;
    }, { V, BLK, SKIP });
    for (const g of got) rows.push({ V, ...g });
  }
  const med = (a) => { const v = a.slice().sort((x, y) => x - y); return v.length ? v[v.length >> 1] : NaN; };
  const pct = (a, p) => { const v = a.slice().sort((x, y) => x - y); return v[Math.min(v.length - 1, Math.floor(p * v.length))]; };
  const T = {};
  for (const V of VARS) {
    const R = rows.filter((r) => r.V === V); if (!R.length) continue;
    const secs = [...new Set(R.flatMap((r) => Object.keys(r.ms)))];
    T[V] = { n: R.length, cpu50: +med(R.map((r) => r.cpu)).toFixed(2), cpu90: +pct(R.map((r) => r.cpu), 0.9).toFixed(2), drain50: +med(R.map((r) => r.drain)).toFixed(2), drain90: +pct(R.map((r) => r.drain), 0.9).toFixed(2), wall50: +med(R.map((r) => r.cpu + r.drain)).toFixed(2), calls: med(R.map((r) => r.calls)), sec: Object.fromEntries(secs.map((k) => [k, +med(R.map((r) => r.ms[k] || 0)).toFixed(3)])) };
  }
  console.log(`TIMES ${place} (median ms; base − variant = that system's share) · load ${load()}`);
  for (const [V, t] of Object.entries(T)) console.log(`  ${V.padEnd(9)} cpu ${t.cpu50.toFixed(2).padStart(6)} (p90 ${t.cpu90.toFixed(2)}) · drain ${t.drain50.toFixed(2).padStart(6)} (p90 ${t.drain90.toFixed(2)}) · wall ${t.wall50.toFixed(2).padStart(6)} · calls ${t.calls} · Δcpu ${(T.base.cpu50 - t.cpu50).toFixed(2)} Δdrain ${(T.base.drain50 - t.drain50).toFixed(2)} Δwall ${(T.base.wall50 - t.wall50).toFixed(2)}`);
  console.log(`  sections (base): ${JSON.stringify(T.base.sec)}`);
  if (T.fills) console.log(`  physics: base ${T.base.sec.physics} · fills off ${T.fills.sec.physics}`);
  OUT.places[place] = { info, cov, farF, T };
  if (place === 'fly') await ev(() => { const G = game; for (let k = 0; k < 3000 && G.cine; k++) { G.input.taps?.add?.('KeyE'); G.frame(1 / 30, false); } });
}
// the voice requests made in play so far (the dubbed lines' packs or files, the banks)
const VR = await ev(() => performance.getEntriesByType('resource').filter((r) => /assets\/voice/.test(r.name)).map((r) => r.name.replace(/^.*assets\//, '')).slice(0, 40));
console.log('VOICE-REQUESTS (to the end of the run)', VR.length, JSON.stringify(VR.slice(0, 12)));
if (E.OUT) fs.writeFileSync(E.OUT, JSON.stringify(OUT, null, 1));
await browser.close();
