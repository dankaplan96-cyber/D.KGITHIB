// STONE-1412 (src/game/stone1412.js; FEEDBACK-REGISTRY row 364): Citadel's one stone family and its ground relief, new
// against old (`?stone1412=old`), two boots one after the other (one browser at a time), a new game at noon.
//   TONE    the promenade's inland wall on screen at noon (its mean colour in the frame): warm (red over blue) new, the
//           old blue (blue over red)
//   STEPS   the promenade's flight, the lawns' steps, the lighthouse's door step and flight, the plateau's stair: drawn
//           from ORDER-153's step (counted by props613's STATS613); old: none, no kit fetched
//   GROUND  the terrain's shader with the soft grass/soil band and the ground's detail (terrain.js G1412); ORDER-154's
//           pieces placed (path lips, tuft clumps, ruts, pebbles), none on Low; old: none, no kit fetched
//   SOLID   the colliders: the same count and the same boxes (those that stand still, within 1 cm), old and new; the ground under the flights' and the paths'
//           probe points the same height (nobody walks differently)
//   COST    at eight STONES-152 views, Balanced and Low: the relief's own draw calls (its pools shown − hidden in the same
//           frame) within BUDGET_B on Balanced and none on Low; programs not more than old; new − old calls (two boots,
//           walkers move) printed, not judged
// SERVE=1. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, checkVisual, done } = checker({ info: 'always' });
const BUDGET_B = +(process.env.BUDGET_B ?? 4);
const SPOTS = [
  { name: 'harbour-quay', x: -111.5, z: 39.6, a: 3.14 },
  { name: 'harbour-quay-south', x: -111.5, z: 39.6, a: 0 },
  { name: 'promenade-steps', x: -68.5, z: -4.2, a: -1.57 },
  { name: 'promenade-top', x: -73.6, z: 2, a: 3.14 },
  { name: 'square', x: -42, z: 6, a: 3.14 },
  { name: 'lane-stone-house', x: -28.6, z: -15, a: 3.14 },
  { name: 'lane-twinsen-house', x: -41.5, z: 79.8, a: 3.14 },
  { name: 'lighthouse-foot', x: -102.2, z: 93, a: 3.14 },
];

async function run(old) {
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(1800000);
  await context.addInitScript(() => { try { performance.setResourceTimingBufferSize(20000); } catch {} });   // (the kits' fetches counted)
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&stone1412=old' : ''));
  await menu(page, 'new');
  await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } Object.assign(G.flags, { prologueDone: true, intro: true }); P.settle(); });
  const out = await ev(async () => {
    const G = game, W = G.world, PH = W.physics;
    const { STATS613 } = await import('/src/game/props613.js');
    const { TONE1412 } = await import('/src/game/stone1412.js');
    const r = { colliders: PH.colliders.length, sig: 0, kits: performance.getEntriesByType('resource').filter((e) => /kit15[34]\.json/.test(e.name)).length,
      stats: Object.fromEntries(Object.entries(STATS613.new).filter(([k]) => /^15[34]:/.test(k))), ground: W.ground1412 || null, tone: TONE1412.wall };
    // (the static colliders: those that do not move over 2 s of play here; a mover's place differs between two boots)
    const val = (c) => (c.x || 0) * 1.3 + (c.z || 0) * 0.7 + (c.top ?? 0) + (c.hw || 0) + (c.hd || 0) + (c.r || 0);
    const v0 = PH.colliders.map(val); G.step(1); G.step(1); const v1 = PH.colliders.map(val);
    r.movers = 0; for (let i = 0; i < v0.length; i++) { if (v0[i] === v1[i]) r.sig += v0[i]; else r.movers++; }
    r.cols = PH.colliders.map((c, i) => v0[i] === v1[i] ? [c.type, +(c.x || 0).toFixed(3), +(c.z || 0).toFixed(3), +(c.top ?? 0).toFixed(3), +(c.hw || c.r || 0).toFixed(3), +(c.hd || 0).toFixed(3)] : null);
    r.sig = +r.sig.toFixed(3);
    // the ground's shader: Citadel's terrain material's program key (the soft band and the detail: '-g1412')
    let tk = null; W.terrain?.mesh?.traverse?.((o) => { if (!tk && o.material?.customProgramCacheKey) tk = o.material.customProgramCacheKey().replace(/-t2312e?(?=-|$)/, ''); });   // (TEXROUND-2312's ground adds its own end to the key: not this test's)
    r.terrainKey = tk;
    // the ground under probe points: the promenade's flight (its middle line), the lawns' steps, the lighthouse's steps, a path
    const pts = [];
    for (let x = -65.5; x >= -72.6; x -= 0.1) for (const z of [-5.6, -4.16, -2.7]) pts.push([x, z]);
    for (let z = 35.5; z <= 38.5; z += 0.1) for (const x of [-52.2, -51.5, -50.8]) pts.push([x, z]);
    for (let i = -6; i <= 6; i++) for (let k = -6; k <= 6; k++) pts.push([-102.2 + i * 0.4, 93 + k * 0.4]);
    for (let k = 0; k <= 30; k++) pts.push([-44 - k * 0.1, 10 + k * 1.0]);
    r.ground = { ...r.ground };
    r.heights = pts.map(([x, z]) => +PH.groundAt(x, z, 30).toFixed(3));
    return r;
  });
  const views = {};
  for (const q of ['balanced', 'low']) {
    await ev((q) => { game.settings.quality = q; game.applySettings(); }, q);
    for (const s of SPOTS) {
      views[q + ':' + s.name] = await ev((s) => {
        const G = game, h = G.hero, R = G.renderer.renderer;
        G.exitRoom({ x: s.x, z: s.z, a: s.a }, true, true); h.angle = s.a; G.state = 'play';
        window.__ls?.sky?.pin?.('noon');
        G.camRig.override = null; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.();
        for (let i = 0; i < 8; i++) G.step(0.25);
        for (let i = 0; i < 4; i++) G.frame(1 / 30, true);
        let calls = 0, tris = 0; const ar = R.info.autoReset; R.info.autoReset = false;
        for (let i = 0; i < 4; i++) { R.info.reset(); G.frame(1 / 30, true); calls = Math.max(calls, R.info.render.calls); tris = Math.max(tris, R.info.render.triangles); }
        const pools = G.world.smallPools.filter((P) => P.tiles.some((t) => t.userData.g1412)).reduce((a, P) => a + (P.im?.visible ? P.im.count : 0), 0);
        // the relief's own draws, in this boot: the same frame with its pools hidden (no walker moves in between)
        const RP = G.world.smallPools.filter((P) => P.im && P.tiles.some((t) => t.userData.g1412)), vis = RP.map((P) => P.im.visible);
        R.info.reset(); G.frame(1 / 60, true); const withC = R.info.render.calls;
        RP.forEach((P) => { P.im.visible = false; }); R.info.reset(); G.frame(1 / 60, true); const withoutC = R.info.render.calls;
        RP.forEach((P, i) => { P.im.visible = vis[i]; });
        R.info.autoReset = ar;
        const relief = withC - withoutC;
        // the inland wall's colour on screen (promenade-steps: the wall left of the flight), read from the frame just drawn
        let wall = null;
        if (s.name === 'promenade-steps') { G.frame(1 / 30, true); const cv = R.domElement, c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d'); x.drawImage(cv, 0, 0);
          const d = x.getImageData(Math.round(cv.width * 0.05), Math.round(cv.height * 0.4), Math.round(cv.width * 0.3), Math.round(cv.height * 0.15)).data; const m = [0, 0, 0];
          for (let k = 0; k < d.length; k += 4) { m[0] += d[k]; m[1] += d[k + 1]; m[2] += d[k + 2]; } wall = m.map((v) => Math.round(v / (d.length / 4))); }
        return { calls, tris, programs: R.info.programs.length, pools, wall, relief };
      }, s);
    }
  }
  await browser.close();
  return { ...out, views };
}

const N = await run(false), O = await run(true);
console.log('NEW', JSON.stringify({ ...N, heights: undefined, cols: undefined })); console.log('OLD', JSON.stringify({ ...O, heights: undefined, cols: undefined }));

// TONE
const wN = N.views['balanced:promenade-steps'].wall, wO = O.views['balanced:promenade-steps'].wall;
check('TONE the promenade\'s inland wall on screen: warm (red over blue) new, blue (blue over red) old', wN && wO && wN[0] > wN[2] && wO[2] > wO[0], { new: wN, old: wO });
// STEPS
check('STEPS the kit\'s step placed for the flights (new), nothing of either kit (old)', (N.stats['153:stepsFlight3'] || 0) >= 5 && !Object.keys(O.stats).length && O.kits === 0 && N.kits === 2, { new: N.stats, kits: [N.kits, O.kits] });
// GROUND
check('GROUND the terrain\'s shader: the soft grass/soil band and the detail (new), as before (old)', /-g1412$/.test(N.terrainKey || '') && O.terrainKey && !/g1412/.test(O.terrainKey), { new: N.terrainKey, old: O.terrainKey });
const g = N.ground || {};
check('GROUND tufts and pebbles placed, no path lips (EDGELIP-1612) and no ruts (PATHBITS-2412) (new), none (old)', g.edge === 0 && g.tufts >= 10 && !g.ruts && g.pebbles >= 10 && !Object.keys(O.ground || {}).length, { new: g, old: O.ground });
const lowPools = Object.entries(N.views).filter(([k]) => k.startsWith('low:')).map(([, v]) => v.pools), balPools = Object.entries(N.views).filter(([k]) => k.startsWith('balanced:')).map(([, v]) => v.pools);
check('GROUND none of it drawn on Low; some of it drawn on Balanced', lowPools.every((n) => n === 0) && balPools.some((n) => n > 0), { balanced: balPools, low: lowPools });
// SOLID
// (within 1 cm. The statue's box on the square, (-43.2, -10.4), rises to the top of its baked figures, and that top
//  moves from boot to boot in either mode: new alone has given 6.657 and 6.684. Its top is compared within 5 cm)
const statue = (a) => a && Math.abs(a[1] + 43.2) < 0.01 && Math.abs(a[2] + 10.4) < 0.01;
const same = (a, b) => (!a && !b) || (a && b && a[0] === b[0] && a.slice(1).every((v, k) => Math.abs(v - b[k + 1]) < (k === 2 && statue(a) ? 0.05 : 0.01)));
// (compared as sorted lists, not by index: the order colliders are added in is not fixed from boot to boot (Dinofly's
//  perches and the plateau's stepping stones have swapped places at index 792; ROCKDEPTH-1612), and no code keys on it)
const byPlace = (L) => L.filter(Boolean).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0) || a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || a[4] - b[4] || a[5] - b[5]);
const Ns = byPlace(N.cols), Os = byPlace(O.cols);
const colDiff = Ns.length !== Os.length ? [['still', Ns.length, Os.length]] : Ns.map((c, i) => [i, c, Os[i]]).filter(([, a, b]) => !same(a, b));
console.log('SOLID colliders that differ', colDiff.length, JSON.stringify(colDiff.slice(0, 12)));
check('SOLID the same colliders, old and new (count, and the boxes of all that stand still, within 1 cm; the statue\'s top within 5 cm)', N.colliders === O.colliders && !colDiff.length, { new: [N.colliders, N.movers], old: [O.colliders, O.movers], differ: colDiff.slice(0, 6) });
const dh = N.heights.map((h, i) => Math.abs(h - O.heights[i])), worst = Math.max(...dh);
check('SOLID the ground under the flights\', the steps\' and a path\'s probe points the same height, old and new', worst < 1e-6, { points: dh.length, worst });
// COST
const delta = Object.keys(N.views).map((k) => ({ k, d: N.views[k].calls - O.views[k].calls, dt: N.views[k].tris - O.views[k].tris, pg: N.views[k].programs - O.views[k].programs }));
console.log('COST', JSON.stringify(delta));
const rel = Object.entries(N.views).map(([k, v]) => [k, v.relief]);
check(`COST the ground relief's own draw calls (its pools shown − hidden, same frame) at most ${BUDGET_B} on Balanced and none on Low at the eight views`, rel.every(([k, d]) => d <= (k.startsWith('low:') ? 0 : BUDGET_B)), rel);
const sumB = delta.filter((x) => x.k.startsWith('balanced:')).reduce((a, x) => a + x.d, 0), sumL = delta.filter((x) => x.k.startsWith('low:')).reduce((a, x) => a + x.d, 0);
console.log('INFO draw calls new − old summed over the eight views (two boots; walkers move, so ±4 a view is noise):', { balanced: sumB, low: sumL });
checkVisual('COST no shader program more than old at any view', delta.every((x) => x.pg <= 0), delta.map((x) => x.pg));
done();
