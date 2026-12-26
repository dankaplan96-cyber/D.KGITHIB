// PERF-281's two changes, A/B in one browser (SERVE=1). Automated runtime only (SwiftShader): counts are exact; the
// milliseconds are this shared machine's CPU, relative.
//  1. The far pools (lightlamps.js): Citadel's square at dusk (pinned; PHASE=0.86 / 0.895 the sky running from that
//     hour), Medium, the benchmark's street walk (follow camera), then the same spot standing still: lattice updates a
//     frame (whole ones apart), buffer bytes sent a frame, and (pass 2) every frame's lattice against a whole sum of it,
//     float for float; then 600 frames stepped undrawn (the update ranges must not pile up). OLD=1: `?perf281far=old`.
//  2. (FILLS=1; a rejected candidate, physics.js unchanged) the fills' `enabled`: the same square, the game's own queries (ground, blocked, solid, a step's move)
//     at every person's and Twinsen's spot, in alternating blocks with each fill's test written as before (the snapshot
//     list) and as now (unrolled); the answers compared.
//   SERVE=1 [FRAMES=240] [OLD=1] [FILLS=1 BLOCKS=24] node tools/perf281-ab.mjs
import { launch, open } from '../tests/lib/boot.mjs';
const E = process.env, FRAMES = +(E.FRAMES || 240), BLOCKS = +(E.BLOCKS || 24);
const { browser, page } = await launch({ width: 320, height: 180 });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'medium', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
const ev = (f, a) => page.evaluate(f, a);
if (E.PHASE) await page.addInitScript((p) => { window.__phase = p; }, +E.PHASE);
const boot = async (q) => {
  await open(page, '?nocine' + q);
  await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
  await ev(() => {
    const G = game, gl = G.renderer.renderer.getContext();
    window.__up = { n: 0, b: 0, fn: 0, fb: 0 };
    for (const fn of ['bufferData', 'bufferSubData']) { const g = gl[fn]; gl[fn] = function (...a) { const U = window.__up, F = window.__farF; U.n++; for (const x of a) if (x && typeof x === 'object' && 'byteLength' in x) { const b = fn === 'bufferSubData' && a.length >= 5 ? a[4] * x.BYTES_PER_ELEMENT : x.byteLength; U.b += b; if (F && (x === F.fa.array || x === F.na.array)) { U.fn++; U.fb += b; } break; } return g.apply(this, a); }; }
    // (PHASE=<day phase>: the sky left running from there at the game's own rate, not pinned; default: dusk pinned)
    if (window.__phase != null) { window.__ls.sky.pin(null); G.weather.force('clear', 0, 'twinsun'); G.weather.setPhase(window.__phase, 'twinsun'); } else window.__ls.sky.pin('dusk');
    const r = G.bench.routes().find((x) => x.id === 'street'); G.bench.setCamera('follow'); r.setup(); G.bench.camera(); window.__route = r; window.__t = 0;
    for (let i = 0; i < 120; i++) { window.__t += 1 / 60; r.drive(window.__t, 1 / 60); G.frame(1 / 60, true); }
  });
};
const farRun = (verify) => ev(({ FRAMES, verify }) => {
  const G = game, F = (window.__farF = window.__lamps272.area(G).far), U = window.__up, ver = () => F.fa.version;
  const out = {};
  for (const [what, move] of [['walking', true], ['standing', false]]) {
    const v0 = ver(); U.n = 0; U.b = 0; U.fn = 0; U.fb = 0; let bad = 0, frames = 0, shown = 0;
    for (let i = 0; i < FRAMES; i++) {
      if (move) { window.__t += 1 / 60; window.__route.drive(window.__t, 1 / 60); }
      G.frame(1 / 60, true); frames++; if (F.mesh.visible) shown++;
      if (verify) { const a = F.fa.array.slice(), b = F.na.array.slice(); window.__lamps272.sum(F); for (let j = 0; j < a.length; j++) { if (a[j] !== F.fa.array[j]) bad++; if (b[j] !== F.na.array[j]) bad++; } }
    }
    out[what] = verify ? { frames, shown, mismatchedFloats: bad } : { frames, shown, sums: ver() - v0, upKBperFrame: +(U.b / 1024 / frames).toFixed(1), farKBperFrame: +(U.fb / 1024 / frames).toFixed(2), farCallsPerFrame: +(U.fn / frames).toFixed(2), upCalls: U.n };
  }
  out.phase = window.__ls.sky?.state ?? null;
  out.wholeSums = F.whole ?? null;
  // (frames stepped and not drawn — a film, the flight, a hidden area: the ranges asked for must not pile up)
  if (F.vs) { for (let i = 0; i < 600; i++) { window.__t += 1 / 60; window.__route.drive(window.__t, 1 / 60); G.frame(1 / 60, false); } out.rangesAfter600Undrawn = F.fa.updateRanges.length; G.frame(1 / 60, true); out.rangesAfterADraw = F.fa.updateRanges.length; }
  out.lattice = { verts: F.mesh.geometry.attributes.position.count, pairs: F.pv.length, lamps: F.n, attrKB: +(F.fa.array.byteLength * 2 / 1024).toFixed(1) };
  return out;
}, { FRAMES, verify });

// ------------------------------------------------------------------ 1. the far pools
// (one page load a process: a second load in the same page did not finish here; OLD=1 runs the `?perf281far=old` side)
if (E.OLD !== '1') {
await boot('');
const NEW = await farRun(false);
console.log('FAR default', JSON.stringify(NEW));
const CHK = await farRun(true);
console.log('FAR default, each frame against a whole sum', JSON.stringify(CHK));
// ------------------------------------------------------------------ 2. the fills' test (this boot: the default)
// (FILLS=1 only: a candidate measured and REJECTED — the unrolled test was slower, 1.05 against 0.77 ms a mix — so
//  physics.js keeps its own; this compares the game's test with that candidate)
const PH = E.FILLS !== '1' ? 'skipped (FILLS=1 runs it)' : await ev(({ BLOCKS }) => {
  const G = game, P = G.physics, fills = P.colliders.filter((c) => c.fill && c.par);
  const snapOf = (f) => f.par.map((c) => [c, c.x, c.z, c.rot || 0, c.top, c.r, c.hw]);
  const SN = new Map(fills.map((f) => [f, snapOf(f)]));
  const oldG = (f) => { const snap = SN.get(f); return function () { if (this.off) return false; for (const [c, x, z, rt, t, rr, hw] of snap) if (!c.enabled || c.x !== x || c.z !== z || (c.rot || 0) !== rt || c.top !== t || c.r !== rr || c.hw !== hw) return false; return true; }; };
  const newG = (f) => { const [[a, ax, az, art, at, ar, ahw], [b, bx, bz, brt, bt, br, bhw]] = SN.get(f); return function () { if (this.off) return false; if (!a.enabled || a.x !== ax || a.z !== az || (a.rot || 0) !== art || a.top !== at || a.r !== ar || a.hw !== ahw) return false; return !(!b.enabled || b.x !== bx || b.z !== bz || (b.rot || 0) !== brt || b.top !== bt || b.r !== br || b.hw !== bhw); }; };
  const GO = new Map(fills.map((f) => [f, oldG(f)])), GN = new Map(fills.map((f) => [f, newG(f)]));
  const set = (M) => { for (const f of fills) Object.defineProperty(f, 'enabled', { configurable: true, get: M.get(f) }); };
  // the spots: Twinsen and every person present within 60 m, a ring of 8 points 0.5 m round each
  const h = G.hero.pos, spots = [];
  for (const n of [G.hero, ...G.npcs]) { const p = n.pos; if (!p || (n !== G.hero && n.present === false) || Math.hypot(p.x - h.x, p.z - h.z) > 60) continue; for (let k = 0; k < 8; k++) spots.push([p.x + 0.5 * Math.sin(k), p.z + 0.5 * Math.cos(k), p.y]); }
  const actor = { pos: new h.constructor(), radius: 0.4, onGround: true, canSwim: false };
  const mix = () => { let s = 0; for (const [x, z, y] of spots) { s += P.groundAt(x, z, y + 0.3); s += P.blockedAt(x, z, y, 0.4) ? 1 : 0; s += P.solidAt(x, z, y + 1, 0.2) ? 1 : 0; actor.pos.set(x, y, z); P.move(actor, 0.05, 0.03); s += actor.pos.x; } return s; };
  // the answers first: the same with either test
  set(GO); const sOld = mix(); set(GN); const sNew = mix();
  const enOld = (() => { set(GO); return fills.map((f) => f.enabled); })(), enNew = (() => { set(GN); return fills.map((f) => f.enabled); })();
  const T = { old: [], new: [] };
  for (let b = 0; b < BLOCKS; b++) {
    const k = b & 1 ? 'old' : 'new'; set(k === 'old' ? GO : GN);
    for (let w = 0; w < 3; w++) mix();
    const t = performance.now(); for (let r = 0; r < 20; r++) mix(); T[k].push((performance.now() - t) / 20);
  }
  set(GN);
  const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
  // how many fills one query mix reads (each cell's list)
  let reads = 0; for (const [x, z] of spots) for (const c of P.near(x, z)) if (c.fill) reads++;
  return { fills: fills.length, spots: spots.length, sameAnswers: sOld === sNew, sameEnabled: enOld.every((v, i) => v === enNew[i]), offFills: enNew.filter((v) => !v).length, msOld: +med(T.old).toFixed(3), msNew: +med(T.new).toFixed(3), fillsInCellsPerMix: reads };
}, { BLOCKS });
console.log('FILLS getter A/B (ms per query mix, median of blocks)', JSON.stringify(PH));
}
// ------------------------------------------------------------------ 1b. the far pools as before
else {
await boot('&perf281far=old');
const OLD = await farRun(false);
console.log('FAR ?perf281far=old', JSON.stringify(OLD));
}
await browser.close();
