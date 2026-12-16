// ROCKDEPTH-1612 (src/game/rockdepth.js; docs/lba-maturity/ROCKDEPTH-1612.md): Citadel's own cliff rocks with texture
// and depth (a shader change on their one material), new (the default) against
// old (`?rockdepth=old`, v239's rocks), two boots one after the other (one browser at a time), a new game at noon, the
// follow camera.
//   KEYS    new: the rocks' material carries the change (its program's key, the tile's stats) and the program compiled
//           (no console error: lib/boot.mjs); old: none of it
//   SHAPE   the rocks' batch: the same triangles, positions and colours old and new (hashes); new: each corner's height
//           over gentle ground in its uv's x (the damp foot; 99 over a cliff), its normal the smoothed one (unit length,
//           the same at every corner in one place: the projections run on across an edge); the same colliders (count, the boxes of all that stand still)
//           and the same camera ground over Citadel
//   CAMERA  the owner's spot (the square's south edge by the advert column): Twinsen on a grid along the edge, 8
//           headings, Near, Medium and Far: the camera where it stood in old, to 1 cm
//   LOW     on Low the close octave is off (its uniform 0); back on Balanced
//   COST    fixed views (the new boot's settled play camera held for the old boot), Balanced and Low: draw calls,
//           triangles, programs, textures (judged: calls and triangles not more than old + 2 / + 10k; programs and textures
//           not more), frame time (median, 90th percentile over FRAMES frames: printed, not judged: SwiftShader)
// SERVE=1. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, checkVisual, done } = checker({ info: 'always' });
const FRAMES = +(process.env.FRAMES ?? 40);
const VIEWS = [
  { name: 'owner-spot-north', x: -52.6, z: -17, a: 3.14 },
  { name: 'owner-spot-nw', x: -56, z: -18.5, a: -2.4 },
  { name: 'square', x: -42, z: 6, a: 3.14 },
  { name: 'promenade-steps', x: -68.5, z: -4.2, a: -1.57 },
  { name: 'twinsen-garden', x: -41.5, z: 82, a: 0 },
  { name: 'lighthouse-foot', x: -102.2, z: 93, a: 3.14 },
  { name: 'lighthouse-east', x: -94, z: 90, a: -1.57 },
  { name: 'harbour-quay', x: -111.5, z: 39.6, a: 3.14 },
];

async function run(old) {
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(1800000);
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&rockdepth=old' : ''));
  await menu(page, 'new');
  await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } Object.assign(G.flags, { prologueDone: true, intro: true }); P.settle(); });
  const base = await ev(() => {
    const G = game, W = G.world, PH = W.physics;
    let cliff = null; W.root.traverse((o) => { if (o.name === 'cliffRocks') cliff = o; });
    const g = cliff.geometry, P = g.attributes.position.array, C = g.attributes.color.array;
    let h = 0; for (let i = 0; i < P.length; i++) h = (Math.imul(h, 31) + Math.round(P[i] * 1000)) | 0;
    let hc = 0; for (let i = 0; i < C.length; i++) hc = (Math.imul(hc, 31) + Math.round(C[i] * 10000)) | 0;
    const UV = g.attributes.uv.array;
    const m = cliff.material, key = m.customProgramCacheKey();
    const val = (c) => (c.x || 0) * 1.3 + (c.z || 0) * 0.7 + (c.top ?? 0) + (c.hw || 0) + (c.hd || 0) + (c.r || 0);
    const v0 = PH.colliders.map(val); G.step(1); G.step(1); const v1 = PH.colliders.map(val);
    const cols = PH.colliders.map((c, i) => (v0[i] === v1[i] ? [c.type, +(c.x || 0).toFixed(3), +(c.z || 0).toFixed(3), +(c.top ?? 0).toFixed(3), +(c.hw || c.r || 0).toFixed(3), +(c.hd || 0).toFixed(3)] : null));
    const CG = W.camGround, cg = [];
    for (let x = -150; x <= 40; x += 2.3) for (let z = -90; z <= 120; z += 2.3) cg.push(+(CG ? CG.heightAt(x, z) : W.terrain.heightAt(x, z)).toFixed(3));
    // the foot: a sample of every 7th corner, its uv's x against its height over gentle ground (99 over a cliff); the
    // normals: unit length, and one per place (the corners at one position, to 1 mm, the same normal)
    const H = (x, z) => W.terrain.heightAt(x, z), N = g.attributes.normal.array;
    let footOff = 0, footN = 0, footSteep = 0;
    for (let i = 0; i < P.length / 3; i += 7) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], steep = Math.hypot(H(x + 0.5, z) - H(x - 0.5, z), H(x, z + 0.5) - H(x, z - 0.5)) >= 0.7;
      footN++; if (steep) footSteep++;
      if (Math.abs(UV[i * 2] - (steep ? 99 : y - H(x, z))) > 0.01) footOff++;
    }
    const at = new Map(); let nOff = 0, nShared = 0;
    for (let i = 0; i < P.length / 3; i++) {
      const k = Math.round(P[i * 3] * 1000) + ',' + Math.round(P[i * 3 + 1] * 1000) + ',' + Math.round(P[i * 3 + 2] * 1000), n = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]];
      if (Math.abs(Math.hypot(...n) - 1) > 1e-3) nOff++;
      const q = at.get(k); if (!q) at.set(k, n); else { nShared++; if (Math.hypot(q[0] - n[0], q[1] - n[1], q[2] - n[2]) > 1e-3) nOff++; }
    }
    return { tris: P.length / 9, hash: h, chash: hc, footN, footOff, footSteep, nOff, nShared, key, rd: m.userData.rd1612 || null, foot: cliff.userData.rd1612Foot ?? null, footMs: m.userData.rd1612FootMs ?? null, colour: m.color.toArray().map((v) => +v.toFixed(4)), colliders: PH.colliders.length, cols, cg };
  });
  return { browser, page, ev, base };
}

// the camera at the owner's spot: Twinsen on a grid along the edge, 8 headings, each distance
async function cameraSweep(R) {
  return R.ev(async () => {
    const G = game, h = G.hero, out = [];
    for (const dist of ['near', 'medium', 'far']) {
      G.settings.camDist = dist; G.applySettings?.();
      for (let x = -62; x <= -44; x += 3) for (const z of [-16.5, -18, -19.5]) for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        G.exitRoom({ x, z, a }, true, true); h.angle = a; G.state = 'play';
        for (const e of G.enemies || []) if (e.present) e.present = false;
        G.camRig.override = null; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.();
        for (let i = 0; i < 4; i++) G.step(0.25);
        const c = G.camera.position; out.push([dist, x, z, k, +c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2)]);
      }
    }
    G.settings.camDist = 'medium'; G.applySettings?.();
    return out;
  });
}

// the same views old and new: the new boot's settled play camera is held (an override) for the old boot
async function cost(R, poses) {
  const views = {};
  for (const q of ['balanced', 'low']) {
    await R.ev((q) => { game.settings.quality = q; game.applySettings(); }, q);
    // (a warm pass first, not measured: each view visited once, so what streams in on a first visit is in for both boots)
    for (const s of VIEWS) await R.ev((s) => { const G = game; G.exitRoom({ x: s.x, z: s.z, a: s.a }, true, true); G.hero.angle = s.a; G.state = 'play'; for (let i = 0; i < 8; i++) G.step(0.25); for (let i = 0; i < 4; i++) G.frame(1 / 30, true); }, s);
    for (const s of VIEWS) {
      views[q + ':' + s.name] = await R.ev(async ({ s, FRAMES, pose }) => {
        const G = game, h = G.hero, Rr = G.renderer.renderer;
        G.settings.camDist = 'medium'; G.applySettings?.();
        G.exitRoom({ x: s.x, z: s.z, a: s.a }, true, true);
        h.angle = s.a; G.state = 'play';
        window.__ls?.sky?.pin?.('noon');
        for (const e of G.enemies || []) if (e.present) e.present = false;
        G.camRig.override = null; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.ch && (G.camRig.ch.init = false); G.camRig.snap?.();
        for (let i = 0; i < 8; i++) G.step(0.25);
        h.angle = s.a; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.();
        for (let i = 0; i < 4; i++) G.frame(1 / 30, true);
        const V = G.camera.position.constructor, cp = G.camera.position, dir = new V(); G.camera.getWorldDirection(dir);
        const own = { pos: [cp.x, cp.y, cp.z], look: [cp.x + dir.x * 10, cp.y + dir.y * 10, cp.z + dir.z * 10] }, use = pose || own;
        G.camRig.override = { pos: new V(...use.pos), look: new V(...use.look) };
        // (settled: frames until the draw calls hold for 8 frames running, at most 90: an area's batches are built in
        //  steps after it is first seen, and the first view's could still be on their way in one boot and not the other)
        { const ar0 = Rr.info.autoReset; Rr.info.autoReset = false; let last = -1, same = 0;
          for (let i = 0; i < 90 && same < 8; i++) { Rr.info.reset(); G.frame(1 / 30, true); const c = Rr.info.render.calls; same = c === last ? same + 1 : 0; last = c; }
          Rr.info.autoReset = ar0; }
        let calls = 0, tris = 0; const ar = Rr.info.autoReset; Rr.info.autoReset = false;
        for (let i = 0; i < 4; i++) { Rr.info.reset(); G.frame(1 / 30, true); calls = Math.max(calls, Rr.info.render.calls); tris = Math.max(tris, Rr.info.render.triangles); }
        Rr.info.autoReset = ar;
        const ts = []; for (let i = 0; i < FRAMES; i++) { const t0 = performance.now(); G.frame(1 / 60, true); ts.push(performance.now() - t0); }
        ts.sort((a, b) => a - b);
        G.camRig.override = null;
        return { pose: use, calls, tris, programs: Rr.info.programs.length, tex: Rr.info.memory.textures, geo: Rr.info.memory.geometries, med: +ts[ts.length >> 1].toFixed(2), p90: +ts[Math.floor(ts.length * 0.9)].toFixed(2) };
      }, { s, FRAMES, pose: poses?.[q + ':' + s.name]?.pose });
    }
  }
  await R.ev(() => { game.settings.quality = 'balanced'; game.applySettings(); });
  return views;
}

// the close octave's switch as the shader reads it (Low: 0)
async function detailOf(R) {
  return R.ev(() => { let m = null; game.world.root.traverse((o) => { if (o.name === 'cliffRocks') m = o.material; }); return m?.userData?.rd1612u?.uRdDetail?.value ?? null; });
}

// ---- new
const N = await run(false);
console.log('INFO new booted', JSON.stringify({ tris: N.base.tris, rd: N.base.rd, foot: N.base.foot, footMs: N.base.footMs }));
const Ncam = await cameraSweep(N);
await N.ev(() => { game.settings.quality = 'low'; game.applySettings(); });
const lowDetail = await detailOf(N);
await N.ev(() => { game.settings.quality = 'balanced'; game.applySettings(); });
const balDetail = await detailOf(N);
const Ncost = await cost(N);
await N.browser.close();
// ---- old
const O = await run(true);
console.log('INFO old booted');
const Ocam = await cameraSweep(O);
// (the same Low and back as the new boot did: Low's programs stay compiled, so both boots count them)
await O.ev(() => { game.settings.quality = 'low'; game.applySettings(); });
await O.ev(() => { game.settings.quality = 'balanced'; game.applySettings(); });
const Ocost = await cost(O, Ncost);
await O.browser.close();

// KEYS
check('KEYS new: the rocks\' material carries ROCKDEPTH-1612 (its program key, the tile\'s stats, the damp foot)', /\|rd1612$/.test(N.base.key) && N.base.rd?.pending === false && N.base.rd.k > 0 && N.base.foot > 0, { key: N.base.key.slice(-40), rd: N.base.rd, foot: N.base.foot });
check('KEYS old (?rockdepth=old): none of it', !/rd1612/.test(O.base.key) && !O.base.rd && O.base.foot === null, { key: O.base.key, rd: O.base.rd });
check('KEYS the rocks\' mid tone (STONE-1512\'s material colour) the same old and new', JSON.stringify(N.base.colour) === JSON.stringify(O.base.colour), { new: N.base.colour, old: O.base.colour });
// SHAPE
check('SHAPE the rocks\' batch: the same triangles and positions old and new', N.base.tris === O.base.tris && N.base.hash === O.base.hash, { tris: [N.base.tris, O.base.tris], hash: [N.base.hash, O.base.hash] });
check('SHAPE the colours the same old and new; new: each corner\'s height over gentle ground in its uv (the damp foot)', N.base.chash === O.base.chash && N.base.footN > 0 && N.base.footOff === 0 && N.base.footSteep > 0 && N.base.footSteep < N.base.footN, { chash: [N.base.chash, O.base.chash], sampled: N.base.footN, steep: N.base.footSteep, off: N.base.footOff });
check('SHAPE new: the rocks\' normals smoothed (unit length, one per place)', N.base.nShared > 0 && N.base.nOff === 0, { shared: N.base.nShared, off: N.base.nOff });
{
  // (the statue's plinth box, x -43.2 z -10.4, takes its top from its figures' height, which varies by ~1 cm from boot
  //  to boot in either mode (6.671 and 6.682 in two old boots, 6.649 against 6.679 in one run): its top compared to 6 cm)
  const statue = (a, b) => a[1] === -43.2 && a[2] === -10.4 && JSON.stringify([...a.slice(0, 3), ...a.slice(4)]) === JSON.stringify([...b.slice(0, 3), ...b.slice(4)]) && Math.abs(a[3] - b[3]) <= 0.06;
  // (compared as sorted lists: the order colliders are added in is not fixed from boot to boot (dinofly's perches, added
  //  as they load, came at index 792 in one boot and later in another))
  const sorted = (L) => L.filter(Boolean).sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)), Ns = sorted(N.base.cols), Os = sorted(O.base.cols);
  const diff = Ns.length !== Os.length ? [['still', Ns.length, Os.length]] : Ns.map((c, i) => [c, Os[i]]).filter(([a, b]) => JSON.stringify(a) !== JSON.stringify(b) && !statue(a, b));
  check('SHAPE the same colliders old and new', N.base.colliders === O.base.colliders && diff.length === 0, { n: [N.base.colliders, O.base.colliders], differ: diff.slice(0, 5) });
  const cgd = N.base.cg.filter((v, i) => v !== O.base.cg[i]).length;
  check('SHAPE the same camera ground over Citadel', cgd === 0, { samples: N.base.cg.length, differ: cgd });
}
// CAMERA
{
  const off = Ncam.map((c, i) => [c, Ocam[i]]).filter(([a, b]) => Math.hypot(a[4] - b[4], a[5] - b[5], a[6] - b[6]) > 0.01);
  check('CAMERA the owner\'s spot, Near, Medium and Far: the camera where it stood in old', Ncam.length === Ocam.length && off.length === 0, { n: Ncam.length, off: off.slice(0, 5) });
}
// LOW
check('LOW the close octave off on Low, on on Balanced', lowDetail === 0 && balDetail === 1, { low: lowDetail, balanced: balDetail });
// COST
const keys = Object.keys(Ncost);
const delta = keys.map((k) => ({ k, d: Ncost[k].calls - Ocost[k].calls, dt: Ncost[k].tris - Ocost[k].tris, pg: Ncost[k].programs - Ocost[k].programs, tex: Ncost[k].tex - Ocost[k].tex, ms: [Ncost[k].med, Ocost[k].med], p90: [Ncost[k].p90, Ocost[k].p90] }));
for (const x of delta) console.log('COST', JSON.stringify(x));
for (const q of ['balanced', 'low']) {
  const D = delta.filter((x) => x.k.startsWith(q + ':'));
  console.log(`INFO ${q}: new − old summed over ${D.length} views: calls ${D.reduce((a, x) => a + x.d, 0)}, triangles ${D.reduce((a, x) => a + x.dt, 0)}; frame median new/old summed ${D.reduce((a, x) => a + x.ms[0], 0).toFixed(1)} / ${D.reduce((a, x) => a + x.ms[1], 0).toFixed(1)} ms; p90 ${D.reduce((a, x) => a + x.p90[0], 0).toFixed(1)} / ${D.reduce((a, x) => a + x.p90[1], 0).toFixed(1)} ms`);
}
checkVisual('COST no shader program and no texture more than old at any view', delta.every((x) => x.pg <= 0 && x.tex <= 0), delta.map((x) => [x.k, x.pg, x.tex]));
// (+2 calls: the rocks are drawn with their own material in each of their cells, no longer folded with other pieces into
//  the texture-array twin; and people and birds move)
checkVisual('COST at most +2 draw calls and +10k triangles at any view', delta.every((x) => x.d <= 2 && x.dt <= 10000), delta.map((x) => [x.k, x.d, x.dt]));
done();
