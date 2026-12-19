// PERF-284 item 2: NOTCHES-275's chamfer pass at startup (physics.js notchesGen, main.js) and its bound pre-tests. One
// headless browser, SERVE=1, one boot a process (QUERY=perf284notch=old: the escape's side, Citadel's pass in one block
// with no pre-test). Automated runtime only (SwiftShader): milliseconds of this shared machine's CPU, relative; fills and
// fingerprints exact.
//  1. the boot: page start to the title (open() resolved), Citadel's pass from its start to its end (game.fillsMs, paints
//     included) and its own time (fillsBusy: its slices summed; the escape: one block), its slices, the main thread's
//     long tasks during the boot (PerformanceObserver 'longtask': the longest and those over 200 ms), the fills at the
//     title fingerprinted (type, x, z, hw, hd, rot, top, bottom, block, slot: every area's built at startup; compared
//     across the two boots) and the solids that are not fills (count and a fingerprint: nothing moved across the slices);
//  2. (the default boot only) in the page, on the same solids: the pass run through (smoothNotches) and in slices
//     (notchesGen, a timer's turn after every 25 solids' pairs), as main.js runs it (all solids) and as an area's build
//     with keepGaps and an exit list (avoid), RUNS times alternating, timed (the slices' own time), every run's fills
//     fingerprinted. (A first version of PERF-284 also tried bound pre-tests before the pass's distances, `pre`: the
//     same fills, no faster — medians 175 / 188 ms and 116 / 113 ms over 8 runs each — and was taken out.)
//   SERVE=1 [RUNS=4] [QUERY=perf284notch=old] [SOLIDS=file: the solids at the title, one a line] node tools/perf284-notch.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const E = process.env, RUNS = +(E.RUNS || 4);
const load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
const { browser, page } = await launch({ width: 320, height: 180 });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
if (E.SOLIDS) await page.addInitScript(() => { window.__solids = true; });
await page.addInitScript(() => {
  window.__lt = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* */ }
});
const t0 = Date.now();
await open(page, '?nocine');
const toTitle = (Date.now() - t0) / 1000;
const B = await page.evaluate(() => {
  const G = game, P = G.physics;
  const fp = (fs) => fs.map((f) => [f.type, f.x, f.z, f.hw, f.hd, f.rot, f.top, f.bottom, !!f.block, !!f.slot].join(',')).join(';');
  const fpc = (cs) => cs.map((c) => [c.type, c.x, c.z, c.hw, c.hd, c.r, c.rot, c.top, c.bottom, c.enabled].join(',')).join(';');
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16) + ':' + s.length; };
  const fills = P.colliders.filter((c) => c.fill), solids = P.colliders.filter((c) => !c.fill);
  const lt = window.__lt.slice().sort((a, b) => b[1] - a[1]);
  const sl = G.loadTimes.slices?.fills ?? null;
  return { citadelFills: G.fills, fillsMs: G.fillsMs, fillsBusy: G.fillsBusy ?? G.fillsMs, slices: sl ? { n: sl.length, longest: Math.max(...sl), ms: sl } : 'one block',
    loadTotal: G.loadTimes.total, longestStep: G.loadTimes.longestStep, longTasks: { n: lt.length, longest: lt[0] ?? null, over200: lt.filter((x) => x[1] > 200).map((x) => x[1]) },
    fillsAtTitle: fills.length, fillsFingerprint: hash(fp(fills)), solids: solids.length, solidsFingerprint: hash(fpc(solids)),
    solidList: window.__solids ? solids.map((c) => (c.name || c.kind || '') + '|' + [c.type, c.x, c.z, c.hw, c.hd, c.r, c.rot, c.top, c.bottom, c.enabled].join(',')) : undefined,
    regions: [...G.regions.groups.values()].filter((g) => g.state === 'ready').map((g) => ({ id: g.id, fills: g.fills, fillsMs: g.fillsMs })) };
});
console.log(`NOTCH284 boot · query ${E.QUERY || '(none)'} · load ${load()} · page start to title ${toTitle.toFixed(1)} s`);
if (E.SOLIDS) { fs.writeFileSync(E.SOLIDS, B.solidList.join('\n')); delete B.solidList; }
console.log('BOOT', JSON.stringify(B));
if (!/perf284notch=old/.test(E.QUERY || '')) {
  const r = await page.evaluate(async ({ RUNS }) => {
    const P = game.physics;
    const fp = (fs) => fs.map((f) => [f.type, f.x, f.z, f.hw, f.hd, f.rot, f.top, f.bottom, !!f.block, !!f.slot].join(',')).join(';');
    const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16) + ':' + s.length; };
    const fills0 = P.colliders.filter((c) => c.fill);
    for (const f of fills0) P.remove(f);
    const cols = P.colliders.slice();
    // (an exit list for the area-build case: 12 spots spread over Citadel's solids)
    const avoid = []; for (let i = 0; i < 12; i++) { const c = cols[Math.floor((i + 0.5) * cols.length / 12)]; avoid.push({ x: c.x + 1, z: c.z, r: 0.7 }); }
    const out = {};
    for (const [name, opts] of [['all solids', {}], ['keepGaps + avoid', { keepGaps: true, avoid }]]) {
      const T = { sliced: [], through: [] }, H = { sliced: new Set(), through: new Set() }; let N = {};
      for (let k = 0; k < RUNS * 2; k++) {
        const v = k % 2 ? 'through' : 'sliced';
        for (const c of cols) c._nt = undefined;
        let f, busy = 0;
        if (v === 'through') { const t = performance.now(); f = P.smoothNotches(cols, opts); busy = performance.now() - t; }
        else { const g = P.notchesGen(cols, opts); for (let s = null, i = 0; ;) { const t = performance.now(); s = g.next(); busy += performance.now() - t; if (s.done) { f = s.value; break; } if (++i % 25 === 0) await new Promise((r) => setTimeout(r, 0)); } }
        T[v].push(+busy.toFixed(1));
        H[v].add(hash(fp(f))); N[v] = f.length;
        for (const x of f) P.remove(x);
      }
      const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
      out[name] = { fills: N, ms: T, medSliced: med(T.sliced), medThrough: med(T.through), fpSliced: [...H.sliced], fpThrough: [...H.through], same: H.sliced.size === 1 && H.through.size === 1 && [...H.sliced][0] === [...H.through][0] };
    }
    for (const c of cols) c._nt = undefined;
    for (const f of fills0) P.add(f);
    return out;
  }, { RUNS });
  console.log('SLICED vs THROUGH', JSON.stringify(r));
}
await browser.close();
