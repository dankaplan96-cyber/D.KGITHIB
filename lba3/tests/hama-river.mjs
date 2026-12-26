// HAMA-RIVER (docs/world-polish.md "Hamalayi: the gorge river's water"): the gorge river, chapters 6-7.
// `QUERY=hamariver=old` gives the river as it was (three flat opaque meshes). What it does:
//   SHOTS  the game camera's view at fixed spots of the gorge (Twinsen put there, the follow camera settled), into
//          captures/hama-river/<OUT>/ (OUT default 'after'; tools/hama-river-sheet.py lays before and after side by side)
//   MESH   what the river is made of in this build (names, materials, triangles), the water's level
//   PERF   (PERF=1) frame time and draw calls on one fixed route along the gorge at walking pace, Balanced, 960x540,
//          LAPS laps (default 3). AB=1: every second lap with the water's meshes hidden, so the water's own cost is
//          read inside one session (runs apart differ by a tenth with the machine's load)
// Automated runtime only (SwiftShader): a software renderer; neither the look nor the frame cost on a real GPU is checked.
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OLD = /hamariver=old/.test(process.env.QUERY || '');
const OUT = fileURLToPath(new URL('../captures/hama-river/' + (process.env.OUT || (OLD ? 'before' : 'after')) + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker({ info: 'always' });
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const DEF = 'river:14,44.5,-1.57;ramp:39,44,-1.57;bridge:-6,50,3.14;west:-34,42.5,1.57;bank:-22,47.5,2.6';
const SPOTS = (process.env.SPOTS || DEF).split(';').filter(Boolean).map((s) => { const [nm, v] = s.split(':'); const [x, z, a, y] = v.split(',').map(Number); return { nm, x, z, a, y }; });
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, context, page } = await launch({ width: 960, height: 540 });
await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
const ev = (f, a) => page.evaluate(f, a);
await open(page, Q);
await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(process.env.FIXTURE || 'base-09-trip1'));
await open(page, Q);
await page.click('[data-act="continue"]', { timeout: 60000 });
await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
await ev(() => { const G = game; P.settle(); G.testFreeze = true; G.step(0.5); P.settle(); });

// ---- MESH
const mesh = await ev(() => { const G = game, out = []; let level = null;
  G.room.group.traverse((o) => { if (!o.isMesh || !/^h(river|channel|ripples|foam)/.test(o.name)) return;
    const g = o.geometry; g.computeBoundingBox();
    if (o.name === 'hriver') level = +g.boundingBox.max.y.toFixed(3);
    out.push({ name: o.name, mat: o.material.type, transparent: !!o.material.transparent, tris: (g.index ? g.index.count : g.attributes.position.count) / 3, y: [+g.boundingBox.min.y.toFixed(3), +g.boundingBox.max.y.toFixed(3)] }); });
  return { out, level, room: G.room.id, quality: G.settings.quality, gpu: G.perf?.gpu }; });
console.log('MESH', JSON.stringify(mesh));
// ---- DIGEST: the region's solids and its meshes other than the water's (the same in both builds and before this change),
// and the water's own meshes (the old build's the same as before this change)
const digest = await ev(() => { const G = game, RIV = /^h(river|channel|ripples|foam)$/;
  const H = () => { let h = 2166136261 >>> 0; return { add(v) { h ^= Math.round(v * 1000) | 0; h = Math.imul(h, 16777619) >>> 0; }, get: () => h.toString(16) }; };
  const a = H(), b = H(), c = H(); let na = 0, nb = 0, nc = 0;
  const seen = new Set(), PH = G.physics;
  for (let x = -116; x <= 116; x += 2) for (let z = 30; z <= 56; z += 2) for (const s of PH.near(4300 + x, z)) { if (seen.has(s)) continue; seen.add(s); }
  for (const s of [...seen].sort((p, q) => p.x - q.x || p.z - q.z || p.top - q.top)) { na++; for (const k of ['x', 'z', 'r', 'hw', 'hd', 'rot', 'top', 'bottom']) a.add(s[k] || 0); for (const k of ['block', 'seeThrough', 'noBall', 'noStand']) a.add(s[k] ? 1 : 0); }
  for (let x = -112; x <= 112; x += 1) for (let z = 36; z <= 52; z += 1) a.add(PH.groundAt(4300 + x, z, 80));
  G.room.group.traverse((o) => { if (!o.isMesh || !o.geometry?.attributes?.position) return; const p = o.geometry.attributes.position.array, r = RIV.test(o.name), h = r ? c : b; if (r) nc++; else nb++;
    h.add(p.length); const st = Math.max(1, Math.floor(p.length / 3000)); for (let i = 0; i < p.length; i += st) h.add(p[i]); });
  return { solids: na, solidsHash: a.get(), meshes: nb, meshesHash: b.get(), water: nc, waterHash: c.get(), updaters: G.room.updaters?.length ?? null }; });
console.log('DIGEST', JSON.stringify(digest));
if (!OLD) { const mv = await ev(() => { const G = game; let w = null; G.room.group.traverse((o) => { if (o.name === 'hriver') w = o; }); const S = w.material.uniforms.uScroll.value, a = [S.x, S.y, S.z, S.w]; for (let i = 0; i < 4; i++) G.step(0.25); return { a, b: [S.x, S.y, S.z, S.w], bake: window.__hamariver }; });
  console.log('FLOW', JSON.stringify(mv));
  check('NEW: the surface runs (the scroll advances with the game\'s time); the bake is timed', mv.a.some((v, i) => Math.abs(v - mv.b[i]) > 1e-4) && mv.bake?.bakeMs > 0, mv); }
check('the river is in the Hamalayi, its surface at 0.7', mesh.room === 'hamalayi' && mesh.level === 0.7, mesh);
if (OLD) check('OLD: the flat ribbon, the channel band and the dashes, opaque standard materials', ['hriver', 'hchannel', 'hripples'].every((n) => mesh.out.some((m) => m.name === n && m.mat === 'MeshStandardMaterial' && !m.transparent)), mesh.out);
else check('NEW: one water mesh (a shader material); no channel band, no dashes', mesh.out.some((m) => m.name === 'hriver' && m.mat === 'ShaderMaterial') && !mesh.out.some((m) => /hchannel|hripples/.test(m.name)), mesh.out);

// ---- SHOTS
const rows = [];
if (!process.env.NOSHOTS) for (const s of SPOTS) {
  const r = await ev((s) => { const G = game, h = G.hero, PH = G.physics, X = s.x + 4300;
    h.pos.set(X, PH.groundAt(X, s.z, Number.isFinite(s.y) ? s.y + 1.2 : 80), s.z); h.angle = s.a; h.vy = 0; h.sync?.(); G.camRig?.snap?.();
    for (let i = 0; i < 12; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false); G.perf?.beginFrame?.(); G.frame(1 / 30, true);
    return { nm: s.nm, at: [+(h.pos.x - 4300).toFixed(2), +h.pos.z.toFixed(2), +h.pos.y.toFixed(2)], state: G.state, room: G.room?.id ?? null, calls: G.renderer.info?.render?.calls ?? G.renderer.renderer?.info?.render?.calls ?? null };
  }, s);
  await page.screenshot({ path: path.join(OUT, `${s.nm}.png`), timeout: 120000 });
  rows.push(r); console.log('SPOT', JSON.stringify(r));
}
if (rows.length) check('every spot taken in the Hamalayi in play', rows.every((r) => r.room === 'hamalayi' && r.state === 'play'), rows);

// ---- PERF: the gorge route (the ramp's foot, down the river west past the tree bridge, back along the south bank)
if (process.env.PERF) {
  const ROUTE = [[38, 44], [20, 44.5], [4, 43], [-10, 43], [-30, 42.5], [-44, 41], [-30, 47], [-10, 49.5], [10, 49], [30, 47]];
  await ev(([n, ab]) => { window.__laps = n; window.__ab = ab; }, [+(process.env.LAPS || 3), !!process.env.AB]);
  const r = await ev(async (ROUTE) => {
    const G = game, h = G.hero, info = G.renderer.renderer?.info || G.renderer.info;
    const seg = []; let L = 0; for (let i = 0; i < ROUTE.length - 1; i++) { const d = Math.hypot(ROUTE[i + 1][0] - ROUTE[i][0], ROUTE[i + 1][1] - ROUTE[i][1]); seg.push([L, d, i]); L += d; }
    const at = (s) => { for (const [l0, d, i] of seg) if (s <= l0 + d) { const t = (s - l0) / d, a = ROUTE[i], b = ROUTE[i + 1]; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, a: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } const e = ROUTE.at(-1); return { x: e[0], z: e[1], a: 0 }; };
    const place = (s) => { const p = at(s); h.pos.set(4300 + p.x, G.physics.groundAt(4300 + p.x, p.z, 3), p.z); h.angle = p.a; h.onGround = true; h.vy = 0; };
    const wm = []; G.room.group.traverse((o) => { if (o.isMesh && /^h(river|channel|ripples|foam)$/.test(o.name)) wm.push(o); });
    const lap = async (hide) => {
      for (const o of wm) o.visible = !hide;
      place(0); G.camRig?.snap?.(); G.testFreeze = false;
      await new Promise((res) => setTimeout(res, 3000));
      const dts = [], calls = [], tris = []; let s = 0, last = performance.now();
      await new Promise((res) => { const f = (now) => { const dt = now - last; last = now; dts.push(dt); calls.push(info?.render?.calls ?? 0); tris.push(info?.render?.triangles ?? 0); s += 4 * Math.min(dt, 250) / 1000; if (s >= L) return res(); place(s); requestAnimationFrame(f); }; requestAnimationFrame(f); });
      G.testFreeze = true; dts.shift(); calls.shift(); tris.shift();
      return { dts, calls, tris };
    };
    const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return +b[Math.min(b.length - 1, Math.floor(p * b.length))].toFixed(1); };
    const laps = [];
    for (let k = 0; k < +(window.__laps || 3); k++) { const hide = !!window.__ab && k % 2 === 1; const { dts, calls, tris } = await lap(hide); laps.push({ water: hide ? 'hidden' : 'shown', mean: +(dts.reduce((a, b) => a + b, 0) / dts.length).toFixed(1), frames: dts.length, median: q(dts, 0.5), p95: q(dts, 0.95), p99: q(dts, 0.99), over50: dts.filter((d) => d > 50).length, drawMedian: q(calls, 0.5), drawMax: Math.max(...calls), trisMedian: q(tris, 0.5) }); }
    for (const o of wm) o.visible = true;
    return { length: +L.toFixed(0), quality: G.settings.quality, gpu: G.perf?.gpu, programs: info?.programs?.length ?? null, textures: info?.memory?.textures ?? null, geometries: info?.memory?.geometries ?? null, laps };
  }, ROUTE);
  console.log('PERF ' + (OLD ? 'OLD ' : 'NEW ') + JSON.stringify(r));
  check('the route was drawn', r.laps.every((l) => l.frames > 20), r);
}
await browser.close();
done();
