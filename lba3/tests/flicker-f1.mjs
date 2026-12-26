// FLICKER-F1 (docs/lba-maturity/FLICKER-F1.md; FLICKER-156.md finding F1): single pixels flashing on swaying grass,
// flower stems and thin blades. The pop test of FLICKER-156, here: the camera held still, the game running (fixed
// steps of 1/60 s, the wind on), people and the obvious movers hidden; a pixel POPS in frame i when it differs from
// frame i-1 AND from frame i+1 by more than T (largest of R, G, B, 0-255) while frames i-1 and i+1 agree within T/2.
// Each view is run new and old (`?flicker1=old`, a second boot: one browser at a time), on the same views, settings,
// resolution and frames. The pops are split by a mask of the pixels the grass and flower pools cover (the frame drawn
// with and without them).
//   LINES    the grass, flower and tulip pools carry their centre lines (aThin) in the new boot, none in the old
//   POPS     at High and Balanced (the scene's MSAA, where the fix acts): pops on the grass not more than old at any
//            view; the pops summed over the views, and the strong ones (> 32) on the grass, at most half of old (the
//            trees' and bushes' outlines sway too: not this fix's, FLICKER-F1.md). At Low (no MSAA): the grass's pops
//            and ink exactly as old
//   LOOK     the grass's "ink" (what the pools add to the picture, summed over the pixels) within 5% of old: no thicker,
//            no thinner
//   PHASE    through a 4 s blend of the weather's wind at a clock of 30 min, the sway's phase steps no more than 0.05 rad
//            a frame beyond the wind's own rate (the old one jumped by the clock times the rate's change)
//   COST     at the same views, Balanced and Low: draw calls (summed, within 3 % of old: a view's count varies between
//            boots of the same build), triangles
//            (printed), programs (not more), the frame's wall time over FRAMES_T frames (CPU submission, median and
//            p90, printed, not judged: SwiftShader)
// Options: VIEWS=a,b  QUALS=high,balanced,low (the pop test's presets)  FRAMES=32  W=1920 H=1080  SHOTS=dir (frame and pop
// map per view, PNG)  ONLY=new|old  LIST=1 (the draws of a cost frame, new
// against old, where they differ)  DIAG=nosway|noflip|nopools|nostone|norecv|shadowkept|near2 (in-page changes on
// the new boot, for the cause; no verdict)
// SERVE=1. Automated runtime only (SwiftShader): the real-GPU flicker is the local agent's to confirm.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { check, checkVisual, done } = checker({ info: 'always' });
const W = +(process.env.W ?? 1920), H = +(process.env.H ?? 1080), FRAMES = +(process.env.FRAMES ?? 32), FRAMES_T = +(process.env.FRAMES_T ?? 30), T = +(process.env.T ?? 5);
const QUALS = (process.env.QUALS || 'high,balanced,low').split(',');
const SHOTS = process.env.SHOTS || null, LIST = !!process.env.LIST;
const ALL = [
  // FLICKER-156's Citadel views: the square (hero at its centre, the follow camera, looking south and north), Twinsen's
  // garden (art.mjs `twinsen-house`), the fence of the neighbour's (`nbr-house`), the grass beside a wall (`wing2-house`)
  { name: 'square-south', x: -46, z: 2, a: Math.PI },
  { name: 'square-north', x: -46, z: 2, a: 0 },
  { name: 'twinsen-house', x: -41.5, z: 79.8, a: -Math.PI / 2 },
  { name: 'nbr-house', x: -25, z: 75.3, a: -Math.PI / 2 },
  { name: 'wing2-house', x: -100.8, z: 36, a: Math.PI },
];
const VIEWS = process.env.VIEWS ? ALL.filter((v) => process.env.VIEWS.split(',').includes(v.name)) : ALL;

// in the page: place the hero, settle the follow camera, hold it, hide what legitimately moves
async function place(page, v) {
  return page.evaluate((v) => {
    const G = game;
    G.resetCombat?.('drop');
    G.exitRoom({ x: v.x, z: v.z, a: v.a }, true, true);
    const h = G.hero; h.pos.set(v.x, G.physics.groundAt(v.x, v.z), v.z); h.angle = v.a; G.state = 'play';
    window.__ls?.sky?.pin?.('noon');
    for (const e of G.enemies || []) if (e.present) e.present = false;
    if (window.__f1Held) { G.camRig.update = window.__f1Held; window.__f1Held = null; }
    G.camRig.override = null; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.ch && (G.camRig.ch.init = false); G.camRig.recenter?.(); G.camRig.snap?.();
    for (let i = 0; i < 6; i++) G.step(0.25);
    h.angle = v.a; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.recenter?.(); G.camRig.snap?.();
    for (let i = 0; i < 90; i++) G.frame(1 / 60, false);
    G.frame(1 / 60, true);
    // the camera held from here (its rig's update off, as FLICKER-156 held it for its study views)
    window.__f1Held = G.camRig.update; G.camRig.update = () => {};
    return { cam: G.camera.position.toArray().map((x) => +x.toFixed(2)) };
  }, v);
}

async function popRun(page, v, frames, shots) {
  return page.evaluate(async ({ v, frames, T, shots }) => {
    const STRONG = 32, G = game, R = G.renderer, gl = R.renderer.getContext(), W0 = gl.drawingBufferWidth, H0 = gl.drawingBufferHeight, N = W0 * H0;
    // hide the people and the obvious movers (FLICKER-156's "semi" pass): skinned bodies, points, sprites, lines, water,
    // animals, smoke, flags, boats, birds; and the hero, residents, enemies whole. Layer 31: no camera draws it.
    const hid = [];
    const hide = (o) => { if (o && o.layers && o.layers.mask !== (1 << 31)) { hid.push([o, o.layers.mask]); o.layers.set(31); } };
    const MOV = /water|sea|caust|gull|bird|dog|poodle|smoke|fire|flag|boat|shuttle|lift|cloud|mote|rain|spark|blob|steam|laundry|cat\b|fish|mite|butterfl/i;
    for (const a of [G.hero, ...(G.npcs || []), ...(G.enemies || []), ...(G.world.dogs || [])]) (a?.rig?.root || a?.root || a?.mesh || a?.group)?.traverse?.(hide);
    G.scene.traverse((o) => {
      if (o.isSkinnedMesh || o.isPoints || o.isSprite || o.isLine) return hide(o);
      if (o.name === 'terrain' || o.name === 'smallPool' || o === G.scene || o === G.world.root) return;
      if (MOV.test(o.name || '') || MOV.test(o.material?.name || '')) o.traverse(hide);
    });
    const pools = (G.world.smallPools || []).map((P) => P.im).filter(Boolean);
    const read = (buf) => { gl.readPixels(0, 0, W0, H0, gl.RGBA, gl.UNSIGNED_BYTE, buf); return buf; };
    const md = (a, b, i) => Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
    // the grass mask: the frame drawn with and without the grass and flower pools (nothing advanced between)
    const A = new Uint8Array(N * 4), B = new Uint8Array(N * 4);
    R.render(); read(A);
    const pm = pools.map((p) => p.layers.mask); pools.forEach((p) => p.layers.set(31));
    R.render(); read(B);
    pools.forEach((p, k) => { p.layers.mask = pm[k]; });
    const raw = new Uint8Array(N); for (let p = 0; p < N; p++) raw[p] = md(A, B, p * 4) > 2 ? 1 : 0;
    const mask = new Uint8Array(N);   // (dilated by 2 px: a blade's edge pixel that pops just outside the drawn coverage)
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { if (!raw[y * W0 + x]) continue; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W0 && Y < H0) mask[Y * W0 + X] = 1; } }
    // (the grass's "ink": how much the pools change the picture, summed over the pixels, in pixels of full contrast — a
    //  thicker blade adds to it, a thinner one takes from it)
    let maskN = 0, ink = 0; const mean = [0, 0, 0]; for (let p = 0; p < N; p++) { ink += md(A, B, p * 4) / 255; if (raw[p]) { maskN++; mean[0] += A[p * 4]; mean[1] += A[p * 4 + 1]; mean[2] += A[p * 4 + 2]; } }
    if (window.__f1shadowKept) R.renderer.shadowMap.autoUpdate = false;
    const near0 = G.camera.near; if (window.__f1near) { G.camera.near = window.__f1near; G.camera.updateProjectionMatrix(); }
    if (window.__f1nopools) for (const p of pools) { hid.push([p, p.layers.mask]); p.layers.set(31); }
    // (DIAG nostone: the pools on the thin materials with no centre lines — STONE-1412's pieces — hidden; norecv: the
    //  pools receive no shadow)
    const flat = (p) => !p.geometry.attributes.aThin || !p.geometry.attributes.aThin.array.some((x) => x !== 0);
    if (window.__f1nostone) for (const p of pools) if (p.material.userData?.thin && flat(p)) { hid.push([p, p.layers.mask]); p.layers.set(31); }
    const recv = pools.map((p) => p.receiveShadow); if (window.__f1norecv) pools.forEach((p) => { p.receiveShadow = false; p.material.needsUpdate = true; });
    // the run: FRAMES frames of 1/60 s, the game running (its time from a fixed start: the same wind, old and new)
    G.time = 300;
    const F = [new Uint8Array(N * 4), new Uint8Array(N * 4), new Uint8Array(N * 4)];
    const acc = new Uint16Array(N);
    let pops = 0, strong = 0, grass = 0, strongGrass = 0, peak = 0, peakGrass = 0, changed = 0, perFrame = [];
    const keep = shots ? Math.floor(frames / 2) : -1; let keepA = null, keepB = null, keepC = null;
    for (let f = 0; f < frames; f++) {
      G.frame(1 / 60, true);
      read(F[f % 3]);
      if (f === keep - 1) keepA = F[f % 3].slice(); if (f === keep) keepB = F[f % 3].slice(); if (f === keep + 1) keepC = F[f % 3].slice();
      if (f < 2) continue;
      const a = F[(f - 2) % 3], b = F[(f - 1) % 3], c = F[f % 3];   // (b is frame i)
      let n = 0;
      for (let p = 0, i = 0; p < N; p++, i += 4) {
        const ab = md(a, b, i); if (ab > T) changed++;
        if (ab <= T) continue;
        const bc = md(b, c, i); if (bc <= T) continue;
        if (md(a, c, i) > T / 2) continue;
        n++; acc[p]++;
        const pk = Math.min(ab, bc); if (pk > peak) peak = pk;
        if (pk > STRONG) strong++;
        if (mask[p]) { grass++; if (pk > STRONG) strongGrass++; if (pk > peakGrass) peakGrass = pk; }
      }
      pops += n; perFrame.push(n);
    }
    for (const [o, m] of hid) o.layers.mask = m;
    if (window.__f1norecv) pools.forEach((p, k) => { p.receiveShadow = recv[k]; p.material.needsUpdate = true; });
    if (window.__f1shadowKept) R.renderer.shadowMap.autoUpdate = true;
    if (window.__f1near) { G.camera.near = near0; G.camera.updateProjectionMatrix(); }
    let png = null;
    if (shots) {
      // frame B (the middle of the run), frame A (the one before), and the pops over the whole run (white on the grass
      // mask, yellow off it, on the frame darkened), each flipped upright
      const enc = async (fill) => { const c = new OffscreenCanvas(W0, H0), x = c.getContext('2d'), im = x.createImageData(W0, H0); fill(im.data); x.putImageData(im, 0, 0); const b = await c.convertToBlob({ type: 'image/png' }); const s = new Uint8Array(await b.arrayBuffer()); let t = ''; for (let i = 0; i < s.length; i += 0x8000) t += String.fromCharCode(...s.subarray(i, i + 0x8000)); return btoa(t); };
      const flip = (src) => (d) => { for (let y = 0; y < H0; y++) d.set(src.subarray((H0 - 1 - y) * W0 * 4, (H0 - y) * W0 * 4), y * W0 * 4); for (let i = 3; i < d.length; i += 4) d[i] = 255; };
      png = {
        a: await enc(flip(keepA)), b: await enc(flip(keepB)), c: await enc(flip(keepC)),
        pops: await enc((d) => { for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const p = (H0 - 1 - y) * W0 + x, o = (y * W0 + x) * 4; const k = acc[p]; if (k) { const s = Math.min(255, 120 + k * 45); d[o] = s; d[o + 1] = s; d[o + 2] = mask[p] ? s : 0; } else { d[o] = keepB[p * 4] * 0.3; d[o + 1] = keepB[p * 4 + 1] * 0.3; d[o + 2] = keepB[p * 4 + 2] * 0.3; } d[o + 3] = 255; } }),
      };
    }
    const popPx = acc.reduce((s, k) => s + (k ? 1 : 0), 0);
    return { size: [W0, H0], frames, pops, strong, grass, strongGrass, other: pops - grass, peak, peakGrass, popPx, changed, maskN, ink: Math.round(ink), grassMean: maskN ? mean.map((x) => +(x / maskN).toFixed(1)) : null, pools: pools.length, hidden: hid.length, perFrame, png };
  }, { v, frames, T, shots });
}

async function cost(page, v) {
  return page.evaluate(async ({ v, FRAMES_T, LIST }) => {
    // (over FRAMES_T frames: each frame's draw calls and triangles, all its passes, least and most — a pass that comes
    //  every few frames is in both boots' most; the frame's wall time on the CPU, median and p90)
    const G = game, R = G.renderer.renderer, ar = R.info.autoReset; R.info.autoReset = false;
    const ts = [], cs = [], tr = [];
    for (let i = 0; i < FRAMES_T; i++) { R.info.reset(); const t0 = performance.now(); G.frame(1 / 60, true); ts.push(performance.now() - t0); cs.push(R.info.render.calls); tr.push(R.info.render.triangles); }
    R.info.autoReset = ar;
    ts.sort((a, b) => a - b);
    // (LIST=1: one more frame's draws, each by its object's names up the tree, material, index count and instances)
    let list = null;
    if (LIST) {
      const rb = R.renderBufferDirect; list = [];
      R.renderBufferDirect = function (cam, scene, geo, mat, obj) { const p = []; for (let o = obj; o && p.length < 4; o = o.parent) p.push(o.name || o.type); list.push([cam.isOrthographicCamera ? 'O' : 'P', p.join('<'), mat.type, mat.name || '', geo.index ? geo.index.count : geo.attributes.position?.count, obj.isInstancedMesh ? obj.count : 1, obj.visible].join(' | ')); return rb.apply(this, arguments); };
      try { G.frame(1 / 60, true); } finally { R.renderBufferDirect = rb; }
    }
    return { list, calls: Math.max(...cs), callsMin: Math.min(...cs), tris: Math.max(...tr), trisMin: Math.min(...tr), programs: R.info.programs.length, med: +ts[ts.length >> 1].toFixed(1), p90: +ts[Math.floor(ts.length * 0.9)].toFixed(1) };
  }, { v, FRAMES_T, LIST });
}

async function run(old) {
  const { browser, context, page } = await launch({ width: W, height: H });
  page.setDefaultTimeout(3600000);
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qualityAuto: false, camera: 'follow', weather: 'off' })); } catch {} });
  await open(page, '?nocine' + (old ? '&flicker1=old' : ''));
  await menu(page, 'new');
  await page.evaluate(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } Object.assign(G.flags, { prologueDone: true, intro: true }); P.settle(); });
  const diag = !old && process.env.DIAG;
  if (diag) await page.evaluate((d) => {
    const G = game, Wd = G.world;
    if (d.includes('nopools')) window.__f1nopools = 1;
    if (d.includes('nostone')) window.__f1nostone = 1;
    if (d.includes('norecv')) window.__f1norecv = 1;
    if (d.includes('shadowkept')) window.__f1shadowKept = 1;
    if (d.includes('near2')) window.__f1near = 2;
    if (d.includes('nosway')) { const u = Wd.update; Wd.update = (dt, t) => { u(dt, t); Wd.swayU.uWind.value = 0; }; }
    if (d.includes('noflip')) for (const P of Wd.smallPools) { const m = P.m; if (m.__nf) continue; m.__nf = 1; const ob = m.onBeforeCompile, ck = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { ob?.(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif'); }; m.customProgramCacheKey = () => ck() + 'nf'; m.needsUpdate = true; }
  }, diag);
  // the sway's phase through a blend of the weather's wind (4 s, a hold's blend, clear to gusts' 0.6) after half an
  // hour's play: the largest step of the phase from one frame to the next beyond the wind's own (radians)
  const phase = await page.evaluate(() => {
    const Wd = game.world, U = Wd.swayU, s0 = Wd.storm; let ph0 = null, worst = 0;
    for (let i = 0; i <= 240; i++) {
      Wd.storm = 0.6 * Math.min(1, i / 240); Wd.update(1 / 60, 1800 + i / 60);
      const k = 1.3 + U.uWind.value, ph = U.uTime.value * k;
      if (ph0 != null) worst = Math.max(worst, Math.abs(ph - ph0 - k / 60));
      ph0 = ph;
    }
    Wd.storm = s0; Wd.update(1 / 60, game.time);
    return +worst.toFixed(3);
  });
  // the pools' geometry: how many are drawn with a thin material, carry aThin, carry a non-zero one (centre lines)
  const lines = await page.evaluate(() => { const P = game.world.smallPools; return { pools: P.length, thin: P.filter((p) => p.m.userData?.thin).length, attr: P.filter((p) => p.g.attributes.aThin).length, lined: P.filter((p) => p.g.attributes.aThin?.array.some((x) => x !== 0)).length }; });
  console.log(old ? 'OLD' : 'NEW', 'lines', JSON.stringify(lines));
  const out = { pops: {}, cost: {}, phase, lines, flag: await page.evaluate(() => game.world.flicker1 ?? null) };
  console.log(old ? 'OLD' : 'NEW', 'phase step', phase);
  for (const q of QUALS) {
    await page.evaluate((q) => { game.settings.quality = q; game.applySettings(); game.renderer.setAutoRes?.(false); }, q);
    for (const v of VIEWS) {
      await place(page, v);
      const r = await popRun(page, v, FRAMES, !!SHOTS);
      if (r.png && SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); for (const k of ['a', 'b', 'c', 'pops']) fs.writeFileSync(path.join(SHOTS, `${old ? 'old' : 'new'}-${q}-${v.name}-${k}.png`), Buffer.from(r.png[k], 'base64')); }
      delete r.png;
      out.pops[q + ':' + v.name] = r;
      console.log(old ? 'OLD' : 'NEW', q, v.name, JSON.stringify(r));
    }
  }
  if (!diag) for (const q of ['balanced', 'low']) {
    await page.evaluate((q) => { game.settings.quality = q; game.applySettings(); game.renderer.setAutoRes?.(false); }, q);
    for (const v of VIEWS) { await place(page, v); out.cost[q + ':' + v.name] = await cost(page, v); console.log(old ? 'OLD' : 'NEW', 'cost', q, v.name, JSON.stringify({ ...out.cost[q + ':' + v.name], list: undefined })); }
  }
  await page.evaluate(() => { if (window.__f1Held) { game.camRig.update = window.__f1Held; window.__f1Held = null; } });
  await browser.close();
  return out;
}

const ONLY = process.env.ONLY;
const N = ONLY === 'old' ? null : await run(false);
const O = ONLY === 'new' || process.env.DIAG ? null : await run(true);
if (N && O) {
  check('FLAG the new boot runs FLICKER-F1, `?flicker1=old` does not', N.flag === true && O.flag === false, { new: N.flag, old: O.flag });
  check('PHASE the sway\'s phase steps no more than 0.05 rad a frame beyond the wind\'s own through a 4 s blend at 30 min (old: printed)', N.phase <= 0.05, { new: N.phase, old: O.phase });
  // (the world's grass (3 clumps), flowers (5) and tulip beds carry centre lines in the new boot; nothing in the old)
  check('LINES the grass, flower and tulip pools carry centre lines (aThin) in the new boot, no pool any aThin in the old', N.lines.lined >= 8 && N.lines.thin >= N.lines.lined && O.lines.attr === 0 && O.lines.thin === 0, { new: N.lines, old: O.lines });
  const keys = Object.keys(N.pops).filter((k) => O.pops[k]);
  for (const k of keys) console.log('POPS', k, JSON.stringify({ pops: [N.pops[k].pops, O.pops[k].pops], strong: [N.pops[k].strong, O.pops[k].strong], strongGrass: [N.pops[k].strongGrass, O.pops[k].strongGrass], grass: [N.pops[k].grass, O.pops[k].grass], peak: [N.pops[k].peak, O.pops[k].peak], popPx: [N.pops[k].popPx, O.pops[k].popPx], ink: [N.pops[k].ink, O.pops[k].ink], mean: [N.pops[k].grassMean, O.pops[k].grassMean] }));
  // (the presets with the scene's MSAA, where the fix acts; Low and the no-MSAA presets keep the old picture)
  const msaa = keys.filter((k) => /^(high|balanced):/.test(k));
  const sum = (S, ks, f) => ks.reduce((a, k) => a + S.pops[k][f], 0);
  const sN = sum(N, msaa, 'pops'), sO = sum(O, msaa, 'pops'), gN = sum(N, msaa, 'strongGrass'), gO = sum(O, msaa, 'strongGrass');
  console.log(`INFO pops summed over ${msaa.length} MSAA view runs: new ${sN}, old ${sO}; strong (>32) on the grass: new ${gN}, old ${gO}`);
  // (judged on the grass mask: off it, the trees' outlines and their shadows vary a little from boot to boot)
  checkVisual('POPS on the grass not more than old at any view, High and Balanced', msaa.every((k) => N.pops[k].grass <= O.pops[k].grass), msaa.map((k) => [k, N.pops[k].grass, O.pops[k].grass]));
  const noMs = keys.filter((k) => !msaa.includes(k));
  if (noMs.length) checkVisual('POPS on the grass and the grass\'s ink as old at every view without MSAA (Low: the widening off)', noMs.every((k) => N.pops[k].grass === O.pops[k].grass && N.pops[k].ink === O.pops[k].ink), noMs.map((k) => [k, N.pops[k].grass, O.pops[k].grass, N.pops[k].ink, O.pops[k].ink]));
  if (msaa.length) {
    checkVisual('POPS summed over the High/Balanced views at most half of old', sO > 0 && sN * 2 <= sO, { new: sN, old: sO });
    checkVisual('POPS strong ones (>32) on the grass summed over the High/Balanced views at most half of old', gN * 2 <= gO, { new: gN, old: gO });
  }
  // the grass no thicker nor thinner: its ink (what the pools add to the picture) within 5% of old at every view
  checkVisual('LOOK the grass\'s ink within 5% of old at every view and preset (not thicker, not thinner)', keys.every((k) => Math.abs(N.pops[k].ink - O.pops[k].ink) <= 0.05 * O.pops[k].ink), keys.map((k) => [k, N.pops[k].ink, O.pops[k].ink]));
  const ck = Object.keys(N.cost).filter((k) => O.cost[k]);
  if (LIST) for (const k of ck) {
    const cnt = (L) => { const m = new Map(); for (const x of L || []) m.set(x, (m.get(x) || 0) + 1); return m; };
    const a = cnt(N.cost[k].list), b = cnt(O.cost[k].list);
    for (const [x, n] of a) if ((b.get(x) || 0) !== n) console.log('LIST', k, 'new', n, 'old', b.get(x) || 0, x);
    for (const [x, n] of b) if (!a.has(x)) console.log('LIST', k, 'new 0 old', n, x);
  }
  for (const k of ck) console.log('COST', k, JSON.stringify({ calls: [N.cost[k].callsMin, N.cost[k].calls, O.cost[k].callsMin, O.cost[k].calls], tris: [N.cost[k].trisMin, N.cost[k].tris, O.cost[k].trisMin, O.cost[k].tris], programs: N.cost[k].programs - O.cost[k].programs, med: [N.cost[k].med, O.cost[k].med], p90: [N.cost[k].p90, O.cost[k].p90] }));
  // (the most calls of a frame over FRAMES_T frames. A view's count also varies between two boots of the same build:
  //  at Balanced the square looking south drew 137 new and old in one run, 145 new and 137 old in the next, 152 both in a
  //  third (LIST=1 there: the same draws, one by one); which state of the run decides it is not established. Judged
  //  summed over the views: within 3 % of old; per view printed)
  const sC = (S) => ck.reduce((a, k) => a + S.cost[k].calls, 0), cN = sC(N), cO = sC(O);
  check('COST the most draw calls of a frame, summed over the views, within 3 % of old (Balanced, Low)', cN <= cO * 1.03, { new: cN, old: cO, views: ck.map((k) => [k, N.cost[k].calls, O.cost[k].calls]) });
  check('COST no shader program more than old at any view (Balanced, Low)', ck.every((k) => N.cost[k].programs <= O.cost[k].programs), ck.map((k) => [k, N.cost[k].programs, O.cost[k].programs]));
}
done();
