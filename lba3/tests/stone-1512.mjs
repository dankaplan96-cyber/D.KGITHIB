// STONE-1512 (src/game/stone1512.js; FEEDBACK-REGISTRY, docs/lba-maturity/STONE-1512.md): Citadel's open stone and
// ground gaps, and STONE-1412's ground on the other outdoor islands on the same terrain shader, new against old
// (`?stone1512=old`), two boots one after the other (one browser at a time), a new game at noon, the follow camera.
//   KEYS    every touched terrain's program key: STONE-1512's ('-g1512-g1412') new; old: Citadel's '-g1412', the others none;
//           the desert and the Hamalayi (sand and snow, skipped) the same key old and new
//   RELIEF  ORDER-154's pieces placed on the islands (new), none (old); hidden on Low, shown on Balanced
//   LOW     the terrains' detail switch (one uniform for all) off on Low, on on Balanced
//   SOLID   the colliders of Citadel and every touched island: the same count and the same boxes (those that stand
//           still), old and new; the ground's height the same under probe points on each island
//   COST    at fixed views (Citadel's eight STONES-152 views and two per island), Balanced and Low: draw calls,
//           triangles, programs (new − old printed; programs judged: not more than old), the relief's own draws (each
//           drawing of its mesh counted in one frame: at most 1 on Balanced, none on Low), and frame time (the wall time of
//           G.frame over 60 frames: median and 90th percentile, printed, not judged: SwiftShader)
// SERVE=1. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, checkVisual, done } = checker({ info: 'always' });
const FRAMES = +(process.env.FRAMES ?? 60);
const ISLES = ['desert', 'hamalayi', 'p68', 'isle_knartas', 'isle_mosquibee', 'isle_orchard', 'isle_oldwatch', 'isle_undergas', 'isle_platform', 'isle_celebration', 'isle_otringal'];
const SPOTS = [
  { name: 'harbour-quay', x: -111.5, z: 39.6, a: 3.14 },
  { name: 'harbour-quay-south', x: -111.5, z: 39.6, a: 0 },
  { name: 'promenade-steps', x: -68.5, z: -4.2, a: -1.57 },
  { name: 'promenade-top', x: -73.6, z: 2, a: 3.14 },
  { name: 'square', x: -42, z: 6, a: 3.14 },
  { name: 'lane-stone-house', x: -28.6, z: -15, a: 3.14 },
  { name: 'lane-twinsen-house', x: -41.5, z: 79.8, a: 3.14 },
  { name: 'lighthouse-foot', x: -102.2, z: 93, a: 3.14 },
  ...JSON.parse(process.env.ISLE_SPOTS || 'null') ?? [
    { name: 'desert-oasis', room: 'desert', at: 'oasisEdge', a: -1.57 },
    { name: 'desert-track', room: 'desert', at: 'plaza', dz: 16, a: 3.14 },
    { name: 'hamalayi-landing', room: 'hamalayi', a: 3.14 },
    { name: 'hamalayi-square', room: 'hamalayi', at: 'lhar', dz: 10, a: 3.14 },
    { name: 'p68-quay', room: 'p68', a: 3.14 },
    { name: 'p68-north', room: 'p68', dz: -40, a: 3.14 },
    { name: 'orchard', room: 'isle_orchard', a: 0 },
    { name: 'oldwatch', room: 'isle_oldwatch', a: 3.14 },
    { name: 'mosquibee', room: 'isle_mosquibee', a: 0 },
    { name: 'knartas', room: 'isle_knartas', a: 0 },
  ],
];

async function run(old) {
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(1800000);
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&stone1512=old' : ''));
  await menu(page, 'new');
  await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } Object.assign(G.flags, { prologueDone: true, intro: true }); P.settle(); });
  const out = await ev(async (ISLES) => {
    const G = game, W = G.world, PH = W.physics;
    for (const id of ISLES) { try { G.regions?.ensure?.(id, 'stone1512'); } catch { /* the region is left out */ } }
    const keyOf = (root) => { let k = null; root?.traverse?.((o) => { if (!k && o.name === 'terrain' && o.material?.customProgramCacheKey) k = o.material.customProgramCacheKey().replace(/-t2312e?(?=-|$)/, ''); }); return k; };   // (TEXROUND-2312's ground adds its own end to the key: not this test's)
    const r = { colliders: PH.colliders.length, keys: { citadel: keyOf(W.terrain?.mesh) }, relief: {}, heights: {} };
    for (const id of ISLES) {
      const R = G.rooms[id]; if (!R) continue;
      r.keys[id] = keyOf(R.group); r.relief[id] = R.relief1512 || null;
      // the ground under a ring of points round the room's spawn
      const pts = []; for (let i = 0; i < 40; i++) { const a = i * 0.6, d = 2 + i * 0.9; pts.push([R.spawn.x + Math.cos(a) * d, R.spawn.z + Math.sin(a) * d]); }
      r.heights[id] = pts.map(([x, z]) => +PH.groundAt(x, z, 60).toFixed(3));
    }
    const val = (c) => (c.x || 0) * 1.3 + (c.z || 0) * 0.7 + (c.top ?? 0) + (c.hw || 0) + (c.hd || 0) + (c.r || 0);
    const v0 = PH.colliders.map(val); G.step(1); G.step(1); const v1 = PH.colliders.map(val);
    r.cols = PH.colliders.map((c, i) => v0[i] === v1[i] ? [c.type, +(c.x || 0).toFixed(3), +(c.z || 0).toFixed(3), +(c.top ?? 0).toFixed(3), +(c.hw || c.r || 0).toFixed(3), +(c.hd || 0).toFixed(3)] : null);
    return r;
  }, ISLES);
  const views = {};
  for (const q of ['balanced', 'low']) {
    await ev((q) => { game.settings.quality = q; game.applySettings(); }, q);
    for (const s of SPOTS) {
      views[q + ':' + s.name] = await ev(async ({ s, FRAMES }) => {
        const G = game, h = G.hero, R = G.renderer.renderer;
        if (s.room) {
          const RM = G.rooms[s.room]; if (!RM) return null;
          const B0 = (s.at && RM[s.at]) || RM.spawn;
          G.enterRoom(s.room, { x: B0.x + (s.dx || 0), z: B0.z + (s.dz || 0), a: s.a }, true, true);
        } else G.exitRoom({ x: s.x, z: s.z, a: s.a }, true, true);
        h.angle = s.a; G.state = 'play';
        window.__ls?.sky?.pin?.('noon');
        for (const e of G.enemies || []) if (e.present) e.present = false;
        G.camRig.override = null; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.ch && (G.camRig.ch.init = false); G.camRig.snap?.();
        for (let i = 0; i < 8; i++) G.step(0.25);
        h.angle = s.a; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.();
        for (let i = 0; i < 4; i++) G.frame(1 / 30, true);
        let calls = 0, tris = 0; const ar = R.info.autoReset; R.info.autoReset = false;
        for (let i = 0; i < 4; i++) { R.info.reset(); G.frame(1 / 30, true); calls = Math.max(calls, R.info.render.calls); tris = Math.max(tris, R.info.render.triangles); }
        // the relief's own draws in one frame: counted as each of the room's relief meshes is drawn (Citadel's relief is
        // STONE-1412's pools: none here)
        const RL = []; if (s.room) G.rooms[s.room].group.traverse((o) => { if (o.name === 'relief1512') RL.push(o); });
        const vis = RL.map((m) => m.visible); let drawn = 0;
        const cb = RL.map((m) => m.onBeforeRender); RL.forEach((m) => { m.onBeforeRender = () => { drawn++; }; });
        G.frame(1 / 60, true);
        RL.forEach((m, i) => { m.onBeforeRender = cb[i]; });
        R.info.autoReset = ar;
        // frame time: G.frame's wall time over FRAMES frames, the view held
        const ts = []; for (let i = 0; i < FRAMES; i++) { const t0 = performance.now(); G.frame(1 / 60, true); ts.push(performance.now() - t0); }
        ts.sort((a, b) => a - b);
        return { calls, tris, programs: R.info.programs.length, relief: drawn, reliefShown: vis.some(Boolean), reliefN: RL.length, med: +ts[ts.length >> 1].toFixed(2), p90: +ts[Math.floor(ts.length * 0.9)].toFixed(2) };
      }, { s, FRAMES });
    }
    views[q + ':detail'] = await ev(async () => { const T = game.world.terrain; return T?.g1412U?.value ?? null; });
  }
  await browser.close();
  return { ...out, views };
}

const N = await run(false), O = await run(true);
console.log('NEW', JSON.stringify({ ...N, heights: undefined, cols: undefined })); console.log('OLD', JSON.stringify({ ...O, heights: undefined, cols: undefined }));

// KEYS
check('KEYS Citadel\'s terrain on STONE-1512\'s program new, STONE-1412\'s old', /-g1512-g1412$/.test(N.keys.citadel || '') && /-g1412$/.test(O.keys.citadel || '') && !/g1512/.test(O.keys.citadel || ''), { new: N.keys.citadel, old: O.keys.citadel });
const SKIP = ['desert', 'hamalayi'];   // (their ground is sand and snow: left on the plain splat, stone1512.js)
const touched = Object.keys(N.keys).filter((k) => k !== 'citadel' && !SKIP.includes(k) && N.keys[k]);
check('KEYS every isle\'s and Principal Island\'s splat terrain on STONE-1512\'s program new, none of it old', touched.length >= 8 && touched.every((k) => /-g1512-g1412(-e168)?$/.test(N.keys[k]) && !/g1[45]12/.test(O.keys[k] || '')), Object.fromEntries(touched.map((k) => [k, [N.keys[k], O.keys[k]]])));
check('KEYS the desert and the Hamalayi unchanged (the same program key, old and new; no relief)', SKIP.every((k) => N.keys[k] && N.keys[k] === O.keys[k] && !N.relief[k]), Object.fromEntries(SKIP.map((k) => [k, [N.keys[k], O.keys[k], N.relief[k]]])));
// RELIEF
const rel = Object.entries(N.relief).filter(([, v]) => v && v.lips + v.pebbles + v.tufts > 0);
check('RELIEF ORDER-154\'s pieces placed on the islands (new: Principal Island and Knartas have clean grass/earth lines), none (old)', rel.length >= 2 && Object.values(O.relief).every((v) => !v), { new: Object.fromEntries(rel.map(([k, v]) => [k, [v.lips, v.tufts, v.pebbles, v.tris, v.ms]])), old: O.relief });
const vB = Object.entries(N.views).filter(([k, v]) => k.startsWith('balanced:') && v?.reliefN), vL = Object.entries(N.views).filter(([k, v]) => k.startsWith('low:') && v?.reliefN);
check('RELIEF shown on Balanced, hidden on Low (and none of its draws on Low)', vB.length && vB.every(([, v]) => v.reliefShown) && vL.every(([, v]) => !v.reliefShown && v.relief === 0), { balanced: vB.map(([k, v]) => [k, v.relief]), low: vL.map(([k, v]) => [k, v.relief]) });
check('RELIEF at most one draw of it at a view on Balanced', vB.every(([, v]) => v.relief <= 1), vB.map(([k, v]) => [k, v.relief]));
// LOW
check('LOW the terrains\' detail off on Low, on on Balanced (one uniform for every terrain)', N.views['balanced:detail'] === 1 && N.views['low:detail'] === 0, { balanced: N.views['balanced:detail'], low: N.views['low:detail'] });
// SOLID
const statue = (a) => a && Math.abs(a[1] + 43.2) < 0.01 && Math.abs(a[2] + 10.4) < 0.01;
const same = (a, b) => (!a && !b) || (a && b && a[0] === b[0] && a.slice(1).every((v, k) => Math.abs(v - b[k + 1]) < (k === 2 && statue(a) ? 0.05 : 0.01)));
// (compared as sets: a few colliders are added when a kit file arrives, so their place in the list varies from boot to boot)
const ord = (L) => L.map((c, i) => c || ['moving', i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0) || a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || a[4] - b[4]);
const NC = ord(N.cols), OC = ord(O.cols);
const colDiff = NC.map((c, i) => [i, c, OC[i]]).filter(([, a, b]) => a[0] !== 'moving' && b[0] !== 'moving' && !same(a, b));
console.log('SOLID colliders that differ', colDiff.length, JSON.stringify(colDiff.slice(0, 12)));
check('SOLID the same colliders, old and new, with every island built (count, and the boxes of all that stand still, within 1 cm)', N.colliders === O.colliders && !colDiff.length, { new: N.colliders, old: O.colliders, differ: colDiff.slice(0, 6) });
let worst = 0; for (const id of Object.keys(N.heights)) N.heights[id].forEach((h, i) => { worst = Math.max(worst, Math.abs(h - O.heights[id][i])); });
check('SOLID the ground under probe points on every island the same height, old and new', worst < 1e-6, { islands: Object.keys(N.heights).length, worst });
// COST
const delta = Object.keys(N.views).filter((k) => N.views[k]?.calls != null && O.views[k]?.calls != null).map((k) => ({ k, d: N.views[k].calls - O.views[k].calls, dt: N.views[k].tris - O.views[k].tris, pg: N.views[k].programs - O.views[k].programs, ms: [N.views[k].med, O.views[k].med], p90: [N.views[k].p90, O.views[k].p90] }));
for (const x of delta) console.log('COST', JSON.stringify(x));
for (const q of ['balanced', 'low']) {
  const D = delta.filter((x) => x.k.startsWith(q + ':'));
  console.log(`INFO ${q}: new − old summed over ${D.length} views: calls ${D.reduce((a, x) => a + x.d, 0)}, triangles ${D.reduce((a, x) => a + x.dt, 0)}; frame median new/old summed ${D.reduce((a, x) => a + x.ms[0], 0).toFixed(1)} / ${D.reduce((a, x) => a + x.ms[1], 0).toFixed(1)} ms`);
}
checkVisual('COST no shader program more than old at any view', delta.every((x) => x.pg <= 0), delta.map((x) => [x.k, x.pg]));
done();
