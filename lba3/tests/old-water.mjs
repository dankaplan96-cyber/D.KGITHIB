// OLD-WATER (docs/world-polish/VISUAL-SPREAD.md item 2, registry row 354): the rest of the old water — Citadel's old
// sewers hall, the Desert Island oasis, the garden pond by Twinsen's house, Ballastra's sea and the Water Gardens'
// channels — in the family of the accepted water (Citadel's sea on High/Medium, the gorge river: hamariver.js).
// `QUERY=oldwater=old` gives the water as it was. What it does, one browser, one page (a new game; each place entered
// with enterRoom, the hero put on a fixed spot, the game's follow camera settled):
//   MESH   each place's water: its mesh, its material (the new build: a ShaderMaterial, no painted sea texture read
//          outside a storm; the old: the old material), its level (unchanged); the oasis's levels (dry 0.15, full 1)
//          and the sewers' sluice level (-0.55 → -1.25) still move the same surface
//   SHOTS  (unless NOSHOTS) the follow camera at player height and one wider held view, each place, into
//          captures/old-water/<OUT>/ (OUT: 'before' with the switch, else 'after'); tools/old-water-sheet.py lays them
//          side by side
//   PERF   (PERF=1) at each place's fixed spot and camera, Balanced, 960x540: FRAMES rAF frames after a warm-up (frame
//          time median, p95; draw calls; triangles), the CPU side of the draw (renderer.render's own time) apart from
//          the finished frame (render + a 1-pixel read: the software rasteriser's work too); AB=1 also the same with the
//          water hidden (its own cost inside the session)
// Automated runtime only (SwiftShader): a software renderer; neither the look nor the frame cost on a real GPU is checked.
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OLD = /oldwater=old/.test(process.env.QUERY || '');
const OUT = fileURLToPath(new URL('../captures/old-water/' + (process.env.OUT || (OLD ? 'before' : 'after')) + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker({ info: 'always' });
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const { browser, context, page } = await launch({ width: 960, height: 540 });
await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine'); await menu(page, 'new');
await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } Object.assign(G.flags, { prologueDone: true, intro: true }); P.settle(); });

// the places: where he stands (world), which way he faces, the water's meshes (by name), the wide view's camera
// (offset from the spot) and what it looks at (offset)
const PLACES = [
  { id: 'pond', room: null, at: [-57.7, 85.6], a: -2.2, water: ['garden pond'], wide: [1.2, 3.4, 4.2], look: [-2.3, -0.6, -2.1] },
  { id: 'sewer', room: 'sewer', at: [5800 - 12.6, 1.2], a: Math.PI / 2, water: ['sw_water'], wide2: [5800 + 7.5, 6.0, -Math.PI / 2] },
  { id: 'oasis', room: 'desert', at: [3400 - 44.0, -5.5], a: 2.74, water: ['oasis pond'], wide: [-3.0, 8.0, 7.0], look: [4, -2.5, -9.5] },
  { id: 'oasisfull', room: 'desert', at: [3400 - 44.0, -5.5], a: 2.74, water: ['oasis pond'], level: 1, wide: [-3.0, 8.0, 7.0], look: [4, -2.5, -9.5] },
  { id: 'harbour', room: 'ballastra', at: 'pad', water: ['bl_sea'], wide: [6.0, 10.0, 12.0], look: [-8, -3, -6] },
  { id: 'gardens', room: 'bl_gardens', at: 'chan', water: ['bl_chanG1a', 'bl_chanG1b', 'bl_sea'], wide: [4.0, 9.0, 10.0], look: [0, -3, -6] },
].filter((p) => !ONLY || ONLY.has(p.id));

const go = (p) => ev(async (p) => {
  const G = game, h = G.hero, PH = G.physics;
  if (p.room && G.room?.id !== p.room) { G.regions?.ensure?.(p.room, 'oldwater'); G.enterRoom(p.room, null, true, true); for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(0.1); } }
  if (!p.room && G.room) G.exitRoom({ x: p.at[0], z: p.at[1], a: p.a }, true, true);
  if (G.room?.id === 'bl_gardens') G.room.gardens?.channels?.show({ upper: 1, gardens: 1, kiln: 1, overflow: 1 }, true);
  let x, z, a = p.a;
  if (p.at === 'pad') { const s = G.room.spawn; x = s.x - 3; z = s.z + 2.5; a = -2.3; }
  else if (p.at === 'chan') { let m = null; G.room.group.traverse((o) => { if (o.name === 'bl_chanG1a') m = o; }); const q = m.getWorldPosition(h.pos.clone()); x = q.x - 2; z = q.z + 4.2; a = Math.PI - 0.2; }
  else [x, z] = p.at;
  const D = G.room?.oasis ?? null;
  if (p.id.startsWith('oasis') && D) D.setLevel(p.level ?? 0.15);
  h.pos.set(x, PH.groundAt(x, z, 40), z); h.angle = a; h.vy = 0; h.onGround = true; G.lastSafe = { x, z };
  G.state = 'play'; G.camRig.override = null; G.camRig.snap(); if (G.camRig.ch) G.camRig.ch.init = false;
  for (let i = 0; i < 12; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false); G.frame(1 / 30, true);
  return { id: p.id, room: G.room?.id ?? 'citadel', at: [+h.pos.x.toFixed(2), +h.pos.y.toFixed(2), +h.pos.z.toFixed(2)], state: G.state };
}, p);

// what each place's water is made of, and its level (the drawn surface's height; the oasis's and the sluice's states)
const meshOf = (p) => ev((p) => {
  const G = game, root = G.room?.group || G.scene, out = [];
  root.traverse((o) => { if (!o.isMesh || !p.water.includes(o.name)) return; const m = o.material, u = m.uniforms || {}, fs = m.fragmentShader || '';
    const wp = o.getWorldPosition(G.hero.pos.clone());
    out.push({ name: o.name, type: m.type, transparent: !!m.transparent, opacity: m.opacity, color: m.color ? '#' + m.color.getHexString() : null, map: !!m.map,
      seaRead: /texture2D\(uSea\b/.test(fs), ripRead: /texture2D\(uRip\b/.test(fs), ow: m.userData?.oldWater || null, lit: !!m.isMeshStandardMaterial,
      y: +wp.y.toFixed(3), visible: o.visible, scale: +o.scale.x.toFixed(3) }); });
  return { out, oasis: G.room?.oasis ? { level: G.room.oasis.level, r: G.room.oasis.r } : null };
}, p);
// what the game's physics knows round each place: its solids and its ground on a 1 m grid (the same in both builds)
const digestOf = (p) => ev((p) => {
  const G = game, PH = G.physics, h = G.hero, X = h.pos.x, Z = h.pos.z;
  let hs = 2166136261 >>> 0; const add = (v) => { hs ^= Math.round(v * 1000) | 0; hs = Math.imul(hs, 16777619) >>> 0; };
  const seen = new Set();
  for (let x = -16; x <= 16; x += 2) for (let z = -16; z <= 16; z += 2) for (const c of PH.near(X + x, Z + z)) seen.add(c);
  const list = [...seen].sort((a, b) => a.x - b.x || a.z - b.z || (a.top || 0) - (b.top || 0));
  for (const c of list) { for (const k of ['x', 'z', 'r', 'hw', 'hd', 'rot', 'top', 'bottom']) add(c[k] || 0); for (const k of ['block', 'seeThrough', 'noBall', 'noStand', 'enabled']) add(c[k] ? 1 : 0); }
  let sea = 0;
  for (let x = -14; x <= 14; x += 1) for (let z = -14; z <= 14; z += 1) { const g = PH.groundAt(X + x, Z + z, h.pos.y + 3); add(g); if (g < -0.35) sea++; }
  return { solids: list.length, hash: hs.toString(16), seaCells: sea };
}, p);

const results = [], digests = {};
for (const p of PLACES) {
  const r = await go(p);
  const m = await meshOf(p);
  const dg = await digestOf(p);
  digests[p.id] = { ...dg, at: r.at };
  console.log('PLACE', JSON.stringify(r), 'MESH', JSON.stringify(m), 'DIGEST', JSON.stringify(dg));
  results.push({ p, r, m });
  const W = m.out.filter((o) => o.name !== 'bl_sea' || p.id === 'harbour');
  check(`${p.id}: in ${r.room} in play, the water's mesh there`, r.state === 'play' && W.length >= 1 && W.every((o) => o.visible), { at: r.at, meshes: W.map((o) => o.name) });
  if (p.id === 'pond') {
    const o = W[0];
    if (OLD) check('pond OLD: the flat blue disc (lit, #5aa0c8), its surface 0.14 over the rim\'s foot', o.type === 'MeshStandardMaterial' && o.color === '#5aa0c8' && !o.transparent, o);
    else check('pond NEW: the basin water (one unlit shader, opaque, no painted texture)', o.type === 'ShaderMaterial' && o.ow === 'pond' && !o.transparent && !o.seaRead && o.ripRead, o);
  }
  if (p.id === 'sewer') {
    const o = W[0];
    if (OLD) check('sewer OLD: the painted sea texture on a lit plane', o.type === 'MeshStandardMaterial' && o.map, o);
    else check('sewer NEW: the basin water (one unlit shader, opaque), the painted texture not read', o.type === 'ShaderMaterial' && o.ow === 'sewers' && !o.transparent && !o.map && !o.seaRead && o.ripRead, o);
    check('sewer: the water\'s surface at -0.55 (high water)', o.y === -0.55, o.y);
    // the sluice: wound open, the same surface goes down to -1.25 (6 s, instant from a save); shut again for the rest
    const low = await ev(() => { const G = game, S = G.room.s231; if (!S) return null; let w = null; G.room.group.traverse((q) => { if (q.name === 'sw_water') w = q; });
      S.setLow(true, true); G.step(0.1); const y1 = +w.getWorldPosition(G.hero.pos.clone()).y.toFixed(3), m1 = w.material.type; S.setLow(false); G.step(0.1); return { y1, m1, y0: +w.getWorldPosition(G.hero.pos.clone()).y.toFixed(3) }; });
    console.log('SLUICE', JSON.stringify(low));
    check('sewer: the sluice still lowers that surface to -1.25 and back (its material kept)', low && low.y1 === -1.25 && low.y0 === -0.55 && low.m1 === o.type, low);
  }
  if (p.id.startsWith('oasis')) {
    const o = W[0], k = p.level ?? 0.15;
    if (OLD) check(`${p.id} OLD: the flat disc (lit, #3a9ab8, see-through 0.88)`, o.type === 'MeshStandardMaterial' && o.color === '#3a9ab8' && o.transparent && o.opacity === 0.88, o);
    else check(`${p.id} NEW: the basin water (one unlit shader, see-through over the bed), no painted texture`, o.type === 'ShaderMaterial' && o.ow === 'oasis' && o.transparent && !o.seaRead && o.ripRead, o);
    check(`${p.id}: the level ${k} sets the disc as before (scale 0.25 + 0.75k, 5 + 25k cm over the basin's middle)`, m.oasis?.level === k && Math.abs(o.scale - (0.25 + 0.75 * k)) < 0.002, { scale: o.scale, y: o.y, level: m.oasis?.level });
  }
  if (p.id === 'harbour' || p.id === 'gardens') {
    const ws = m.out;
    if (OLD) check(`${p.id} OLD: Ballastra's shader reads the painted texture`, ws.every((o) => o.type === 'ShaderMaterial' && o.seaRead && !o.ripRead), ws.map((o) => [o.name, o.seaRead, o.ripRead]));
    else check(`${p.id} NEW: Ballastra's shader reads the ripples, not the painted texture (sea and channels)`, ws.every((o) => o.type === 'ShaderMaterial' && !o.seaRead && o.ripRead), ws.map((o) => [o.name, o.seaRead, o.ripRead]));
    check(`${p.id}: the water's levels as before`, ws.every((o) => o.name !== 'bl_sea' || o.y === 0) && ws.filter((o) => /chanG1/.test(o.name)).every((o) => o.y === 6.25), ws.map((o) => [o.name, o.y]));
  }
  if (!process.env.NOSHOTS) {
    await page.screenshot({ path: path.join(OUT, `${p.id}-play.png`), timeout: 180000 });
    if (p.wide2) await go({ ...p, at: p.wide2.slice(0, 2), a: p.wide2[2] });
    else await ev((p) => { const G = game, h = G.hero; const pos = h.pos.clone().set(h.pos.x + p.wide[0], h.pos.y + p.wide[1], h.pos.z + p.wide[2]); const look = h.pos.clone().set(h.pos.x + p.look[0], h.pos.y + p.look[1], h.pos.z + p.look[2]);
      G.camRig.override = { pos, look }; G.camRig.snap(); for (let i = 0; i < 4; i++) G.frame(1 / 30, false); G.frame(1 / 30, true); return true; }, p);
    await page.screenshot({ path: path.join(OUT, `${p.id}-wide.png`), timeout: 180000 });
    await ev(() => { game.camRig.override = null; game.camRig.snap(); });
  }
  // ---- PERF at the place's play spot, its camera settled and held (the game running: the water drifts, he idles)
  if (process.env.PERF) {
    await go(p);
    const pf = await ev(async ([names, frames, ab]) => {
      const G = game, R = G.renderer, WR = R.renderer || R, info = WR.info, gl = WR.getContext(), px = new Uint8Array(4);
      const wm = []; (G.room?.group || G.scene).traverse((o) => { if (o.isMesh && names.includes(o.name)) wm.push(o); });
      const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return +b[Math.min(b.length - 1, Math.floor(p * b.length))].toFixed(2); };
      const real = WR.render.bind(WR); let sub = 0; WR.render = (...a) => { const t = performance.now(); real(...a); sub += performance.now() - t; };
      const lap = async (hide) => {
        for (const o of wm) o.visible = !hide;
        G.testFreeze = false;
        await new Promise((res) => setTimeout(res, 2000));   // (the warm-up: 2 s of frames before the count)
        const dts = [], calls = [], tris = [], subs = []; let last = performance.now();
        await new Promise((res) => { const f = (now) => { dts.push(now - last); last = now; calls.push(info.render.calls); tris.push(info.render.triangles); subs.push(sub); sub = 0; if (dts.length > frames) return res(); requestAnimationFrame(f); }; requestAnimationFrame(f); });
        G.testFreeze = true; dts.shift(); calls.shift(); tris.shift(); subs.shift();
        // the finished frame: the whole draw and a 1-pixel read (waits for the software rasteriser)
        const fin = []; for (let i = 0; i < 12; i++) { const t = performance.now(); R.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); fin.push(performance.now() - t); }
        return { water: hide ? 'hidden' : 'shown', frames: dts.length, median: q(dts, 0.5), p95: q(dts, 0.95), cpuSubmitMedian: q(subs, 0.5), finishedMedian: q(fin, 0.5), drawMedian: q(calls, 0.5), drawMax: Math.max(...calls), trisMedian: q(tris, 0.5) };
      };
      const laps = []; for (const hide of (ab ? [false, true, false, true] : [false, false])) laps.push(await lap(hide));
      for (const o of wm) o.visible = true; WR.render = real;
      return { quality: G.settings.quality, programs: info.programs?.length ?? null, textures: info.memory?.textures ?? null, geometries: info.memory?.geometries ?? null, laps };
    }, [p.water, +(process.env.FRAMES || 90), !!process.env.AB]);
    console.log('PERF ' + (OLD ? 'OLD ' : 'NEW ') + p.id + ' ' + JSON.stringify(pf));
    check(`${p.id}: perf frames drawn at Balanced`, pf.quality === 'balanced' && pf.laps.every((l) => l.frames > 20), { q: pf.quality });
  }
}
// collision, ground and water cells round each place: the same in both builds (each run writes its own; the second
// run compares with the other's file when it is there)
fs.writeFileSync(path.join(OUT, 'digest.json'), JSON.stringify(digests, null, 1));
const otherF = fileURLToPath(new URL('../captures/old-water/' + (OLD ? 'after' : 'before') + '/digest.json', import.meta.url));
if (!process.env.OUT && fs.existsSync(otherF)) {
  const other = JSON.parse(fs.readFileSync(otherF, 'utf8')), diff = Object.keys(digests).filter((k) => other[k] && (other[k].hash !== digests[k].hash || other[k].seaCells !== digests[k].seaCells));
  check('collision, ground and sea cells round every place the same as the other build\'s', diff.length === 0 && Object.keys(digests).every((k) => other[k]), { diff, here: digests, other });
}
await browser.close();
done();
