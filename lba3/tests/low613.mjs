// LOW-613 (the user, 7.12: "Make a mode between Balanced and Low, and that it will be the new Low"): the menu's Low runs
// a preset half way between the old Low and Balanced (src/engine/low613.js; docs/lba-maturity/LOW-613.md).
//   A  the tables: every knob of the new Low ('low613') lies between the old Low's ('low') and Balanced's — strictly where
//      those two differ —; Auto's rows (PRESET_KNOBS.low, the 'low' rows its rungs read) are the old Low's, unchanged
//   B  a saved Low (picked by hand) runs the new Low: what is drawn — pixel ratio, MSAA, shadows (map, filter), lights,
//      vegetation, small casters, the sea, the sky dome, the lamp term, the weather's motes and rain — between the old
//      Low and Balanced; Low → Balanced → Low both ways in one session; the battery profile still between; a reload
//      keeps it (the save says 'low', the game runs the new Low)
//   C  `?low613=old`: the old Low exactly (the same live readings as before this change)
//   D  Auto at its Low rung still reads the old Low's rows (its ladder unchanged)
// Automated runtime only (SwiftShader): settings and counts, no frame rate.
//   SERVE=1 node tests/low613.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });

const store = (q) => ({ quality: q, qPicked: true, qualityAuto: false, qualityChosenByHand: true, qv: 5, v: 2, res: 'full', fps: 'auto' });
// the live state of what the preset draws
const LIVE = () => {
  const G = game, R = G.renderer, rd = R.renderer, T = R.composer.renderTarget1;
  // (out on Citadel's square: a new game starts in Twinsen's house, where the weather is not run and keeps its last caps)
  if (G.room) { G.exitRoom({ x: -42, z: 2, a: 0 }, true, true); G.state = 'play'; }
  for (let i = 0; i < 40; i++) G.step(1 / 30);   // (the weather's caps and the lamps follow a few frames)
  return { setting: G.settings.quality, key: R.quality, pr: +R.basePixelRatio().toFixed(3), msaa: T.samples, minPr: +(R.minDyn() * R.basePixelRatio()).toFixed(3), shadows: rd.shadowMap.enabled,
    map: rd.shadowMap.enabled ? G.env.sun.shadow.mapSize.x : 0, box: G.env.sun.shadow.camera.right, filter: ['basic', 'pcf', 'pcfsoft', 'vsm'][rd.shadowMap.type], bloom: !!R.bloom?.enabled,
    pool: G.lightPool.lights.length, treeNear: G.world.detail.treeNear, smallFar: G.world.detail.smallFar, small: G.world.detail.small, casters: G.shadowCull.quality,
    sea: !!window.__w260?.active, dome: !!window.__ls?.sky261?.active, motes: G.env.moteCap, rain: G.env.rainCap };
};
// (a preset change holds the frame for its programs — Game.warmGraphics — and a held step runs no weather: wait it out)
const setQ = async (q) => { const G = game; G.settings.quality = q; G.applySettings(); G.w309?.flush(); for (let i = 0; i < 600 && G.gfxHold; i++) { G.step(1 / 30); await new Promise((r) => setTimeout(r, 50)); } };
const between = (x, a, b, strict = a !== b) => (strict ? x > Math.min(a, b) && x < Math.max(a, b) : x >= Math.min(a, b) && x <= Math.max(a, b));

// ---------------------------------------------------------------- A, B, D: the new Low (the default)
{
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  await context.addInitScript((s) => { if (!sessionStorage.getItem('low613-seeded')) { localStorage.setItem('sunshard_settings_v1', JSON.stringify(s)); sessionStorage.setItem('low613-seeded', '1'); } }, store('low'));
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine&weather=1'); await menu(page, 'new');

  // A: the tables (the game's own module instances)
  const T = await ev(async () => {
    const [sc, lp, kit, aq, low] = await Promise.all(['/src/engine/shadowcull.js', '/src/engine/lightpool.js', '/src/game/kit.js', '/src/engine/autoquality.js', '/src/engine/low613.js'].map((u) => import(u)));
    return { SMALL_FAR: sc.SMALL_FAR, MIN_PX: sc.MIN_PX, POOL: lp.POOL_SIZE, LOD: kit.LOD_PRESETS, AQ: aq.PRESET_KNOBS.low, lean: aq.PROFILES.find((p) => p.id === 'lean').K, LOW613: low.LOW613, keys: ['low', 'balanced', 'high'].map(low.presetKey) };
  });
  check('A: the switch is on and the menu\'s Low reads the new Low\'s rows (low → low613; Balanced and High as they were)', T.LOW613 && T.keys.join() === 'low613,balanced,high', T.keys);
  const rows = [['small casters (m)', T.SMALL_FAR], ['distance detail (px)', T.MIN_PX], ['lights', T.POOL], ['detailed trees (m)', Object.fromEntries(Object.entries(T.LOD).map(([k, v]) => [k, v.near]))],
    ['grass and flowers (m)', Object.fromEntries(Object.entries(T.LOD).map(([k, v]) => [k, v.smallFar]))], ['grass share', Object.fromEntries(Object.entries(T.LOD).map(([k, v]) => [k, v.small]))]];
  for (const [name, R] of rows) check(`A: ${name}: the new Low ${R.low613} between the old Low ${R.low} and Balanced ${R.balanced}`, between(R.low613, R.low, R.balanced, name !== 'small casters (m)' && R.low !== R.balanced), R);
  check('A: the old rows are unchanged (lights 2, small casters 18 m, distance detail 7 px, trees 18 m, grass 26 m at half)', T.POOL.low === 2 && T.SMALL_FAR.low === 18 && T.MIN_PX.low === 7 && T.LOD.low.near === 18 && T.LOD.low.smallFar === 26 && T.LOD.low.small === 0.5, T);
  check('D: Auto\'s Low knobs unchanged (85 %, no shadows, no MSAA, 2 lamps, Low\'s grass and casters) and Medium-lean\'s grass and casters still the old Low\'s rows',
    T.AQ.scale === 0.85 && T.AQ.shadows === 0 && T.AQ.msaa === 0 && T.AQ.lamps === 2 && T.AQ.veg === 'low' && T.AQ.casters === 'low' && T.lean.veg === 'low' && T.lean.casters === 'low', { AQ: T.AQ, lean: T.lean });

  // B: what the new Low draws, against Balanced, both ways
  const L1 = await ev(LIVE);
  const B = await ev(async ({ L, S }) => { await (0, eval)(S)('balanced'); return (0, eval)(L)(); }, { L: `(${LIVE})`, S: `(${setQ})` });
  const L2 = await ev(async ({ L, S }) => { await (0, eval)(S)('low'); return (0, eval)(L)(); }, { L: `(${LIVE})`, S: `(${setQ})` });
  console.log('new Low', JSON.stringify(L1)); console.log('Balanced', JSON.stringify(B));
  check('B: a saved Low runs the new Low (renderer key low613; the setting still "low")', L1.setting === 'low' && L1.key === 'low613', L1);
  check('B: pixel ratio half way between the old Low\'s 0.85 and Balanced\'s (dPR 1: 0.925), its floor too (0.775 between 0.7 and Balanced\'s)', L1.pr === +((0.85 + B.pr) / 2).toFixed(3) && between(L1.pr, 0.85, B.pr) && between(L1.minPr, 0.7, B.minPr), { low: L1, bal: B });
  check('B: no MSAA (its edges smoothed in the output pass, as the old Low\'s); Balanced 2×; no bloom on either', L1.msaa === 0 && B.msaa === 2 && !L1.bloom && !B.bloom, { low: L1.msaa, bal: B.msaa });
  check('B: the sun\'s shadows on: Medium\'s 1024 map over ±36 m, plain PCF (the old Low none; Balanced 2048 over ±48 m, soft)', L1.shadows && L1.map === 1024 && L1.box === 36 && L1.filter === 'pcf' && B.map === 2048 && B.filter === 'pcfsoft', { low: L1, bal: B });
  check('B: 4 lights (old Low 2, Balanced 6); trees 28 m, grass 39 m at 75 %; small casters on its own row', L1.pool === 4 && B.pool === 6 && L1.treeNear === 28 && L1.smallFar === 39 && L1.small === 0.75 && L1.casters === 'low613', L1);
  check('B: the new sea and the sky dome (as Balanced; the old Low had neither)', L1.sea && L1.dome && B.sea && B.dome, { low: L1, bal: B });
  check('B: the weather between: half the motes, 80 % of the rain lines (old Low 0 / 60 %, Balanced all)', L1.motes === 0.5 && L1.rain === 0.8 && B.motes === 1 && B.rain === 1, { low: L1, bal: B });
  const keys = ['key', 'pr', 'msaa', 'shadows', 'map', 'filter', 'pool', 'treeNear', 'smallFar', 'small', 'casters', 'sea', 'dome', 'motes', 'rain'];
  check('B: Balanced → Low gives the same new Low as the boot (high-to-low and low-to-high both apply every knob)', keys.every((k) => L1[k] === L2[k]), { L1, L2 });
  const term = await ev(async () => { const m = await import('/src/engine/lightlamps.js'); return m.lamp252On(game); });
  check('B: the lamp term is on (6 lamps outdoors, 3 in a room) instead of the old Low\'s flat pools', term === true, { term });
  // the battery profile: still between (2 lights, the 4-read filter, no MSAA, as on Balanced on battery)
  const bat = await ev(() => { const G = game; G.setBattery(true); G.frame(1 / 30, true); const R = G.renderer, o = { pool: G.lightPool.lights.length, filter: ['basic', 'pcf', 'pcfsoft'][R.renderer.shadowMap.type], msaa: R.composer.renderTarget1.samples, shadows: R.renderer.shadowMap.enabled }; G.setBattery(false); G.frame(1 / 30, true); return o; });
  check('B: on battery the new Low takes the battery cuts as Balanced does (2 lights, the basic filter, no MSAA; shadows kept)', bat.pool === 2 && bat.filter === 'basic' && bat.msaa === 0 && bat.shadows, bat);
  // persistence: the save keeps 'low' and a reload runs the new Low
  const saved = await ev(() => JSON.parse(localStorage.getItem('sunshard_settings_v1')).quality);
  await open(page, '?nocine&weather=1'); await menu(page, 'new');
  const L3 = await ev(LIVE);
  check('B: saved as "low"; after a reload the new Low again', saved === 'low' && keys.every((k) => L1[k] === L3[k]), { saved, L3 });
  // D: Auto at its Low tier reads the old Low's rows (the sea, the dome, the lamp term, the weather) — its rungs unchanged
  const D = await ev(async () => { const m = await import('/src/engine/low613.js'); const s = { quality: 'low', qualityAuto: true }; return { auto: m.runKey(s), hand: m.runKey({ quality: 'low', qualityAuto: false }) }; });
  check('D: Auto\'s tier "low" keeps the old Low\'s row key; a Low picked by hand the new one', D.auto === 'low' && D.hand === 'low613', D);
  await browser.close();
}

// ---------------------------------------------------------------- C: the escape
{
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  await context.addInitScript((s) => { localStorage.setItem('sunshard_settings_v1', JSON.stringify(s)); }, store('low'));
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine&weather=1&low613=old'); await menu(page, 'new');
  const O = await ev(LIVE);
  console.log('old Low', JSON.stringify(O));
  check('C: ?low613=old runs the old Low exactly: 0.85, no MSAA, no shadows, 2 lights, trees 18 m, grass 26 m at half, the old sea and sky, no motes, 60 % rain',
    O.key === 'low' && O.pr === 0.85 && O.msaa === 0 && !O.shadows && O.pool === 2 && O.treeNear === 18 && O.smallFar === 26 && O.small === 0.5 && O.casters === 'low' && !O.sea && !O.dome && O.motes === 0 && O.rain === 0.6 && O.minPr === 0.7, O);
  const term = await ev(async () => { const m = await import('/src/engine/lightlamps.js'); return m.lamp252On(game); });
  check('C: ?low613=old: the old flat pools, no lamp term', term === false, { term });
  await browser.close();
}
process.exit(done() ? 1 : 0);
