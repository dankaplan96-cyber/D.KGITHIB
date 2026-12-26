// PERF-RESEARCH-613: exact per-frame counts, per chapter 1-16 and per outdoor route, at the user's preset (Balanced).
// One headless browser, SERVE=1. Automated runtime only (SwiftShader): the counts (draws, shadow draws, triangles,
// programs, textures, cache events) are exact; every millisecond is this shared machine's CPU, RELATIVE only, never a
// GPU time.
//
// Per place: the hero walks (a chapter's start: a 4 m circle round where its save puts him; a route: the benchmark's own
// walk), the orbit turning as the benchmark's does, FRAMES drawn frames of 1/60 s. Every frame: main draws, shadow draws
// (three's shadow pass: scene === null), triangles, the JavaScript's ms, and what the static shadow cache did (a slice,
// a swap, a full build, a drop). Reported: the main pass's draws (median / max), the shadow draws' series (median, p95,
// max, how many frames were over 1.5 x the median: the bursts), programs made in view, textures / geometries.
//   SERVE=1 [Q=balanced] [CHAPTERS=1,3] [ROUTES=street,zstreet,hamalayi,p68,otringal] [FRAMES=240] [SKY=dusk]
//   [QUERY=perf613shadow=old] [OUT=file.json] node tools/perf613-probe.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), TESTS = path.join(HERE, '../tests');
const E = process.env, QUAL = E.Q || 'balanced', FRAMES = +(E.FRAMES || 240), W = +(E.W || 320), H = +(E.H || 180);
const load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
const stageFlags = (() => {
  const src = fs.readFileSync(path.join(TESTS, 'exp-survey.mjs'), 'utf8');
  const a = src.indexOf('const BASE = {'), b = src.indexOf('\nconst helpers');
  return new Function(src.slice(a, b) + '\nreturn { BASE, TH, BL, BH };')();
})();
const { BASE, TH, BL, BH } = stageFlags;
const CH = [
  { n: 1, key: 'well', fx: 'base-01' }, { n: 2, key: 'project', fx: 'base-03' }, { n: 3, key: 'zeelich', fx: 'base-05' },
  { n: 4, key: 'dig', fx: 'base-06' }, { n: 5, key: 'steam', fx: 'base-07' }, { n: 6, key: 'pass', fx: 'base-09' },
  { n: 7, key: 'observatory', fx: 'base-10' }, { n: 8, key: 'evacuation', fx: 'base-11' }, { n: 9, key: 'council', fx: 'base-12' },
  { n: 10, key: 'throttle', stage: { flags: { ...BASE }, room: null } },
  { n: 11, key: 'ballastra', stage: { flags: { ...BASE, ...TH }, room: null } },
  { n: 12, key: 'balances', stage: { flags: { ...BASE, ...TH, ...BL, bh_started: true, bh_go: true }, room: 'bl_arches' } },
  { n: 13, key: 'survey', stage: { flags: { ...BASE, ...TH, ...BL, ...BH, wk_started: true }, room: 'bl_gardens' } },
  { n: 14, key: 'network', fx: 'base-13' }, { n: 15, key: 'shell', fx: 'base-14' }, { n: 16, key: 'core', fx: 'base-15' },
];
const WANT = E.CHAPTERS === 'none' ? [] : E.CHAPTERS ? E.CHAPTERS.split(',').map(Number) : CH.map((c) => c.n);
const ROUTES = E.ROUTES === 'none' ? [] : (E.ROUTES || 'street,zstreet,hamalayi,p68,otringal').split(',');
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(TESTS, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

const { browser, context, page } = await launch({ width: W, height: H });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await context.addInitScript((q) => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: q, qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch { /* */ } }, QUAL);
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await ev(async () => { const M = await import('/src/game/props613.js'); await Promise.all([130, 131, 132, 133, 134, 135].map(M.load613)); });
console.log(`PERF613 · ${QUAL} · ${W}x${H} DPR 1 · ${FRAMES} frames a place · query ${E.QUERY || '(none)'} · load ${load()} · automated runtime only (SwiftShader)`);

const instrument = () => ev(() => {
  if (window.__P613) return;
  const G = game, rd = G.renderer.renderer;
  const X = (window.__P613 = { main: 0, shadow: 0, stris: 0 });
  const f = rd.renderBufferDirect;
  rd.renderBufferDirect = function (camera, scene) { if (scene === null) X.shadow++; else X.main++; return f.apply(this, arguments); };
  // the shadow pass's own triangles (three's count before and after the pass)
  const sm = rd.shadowMap, smr = sm.render;
  sm.render = function () { const t0 = rd.info.render.triangles; try { return smr.apply(this, arguments); } finally { X.stris += rd.info.render.triangles - t0; } };
});

async function loadChapter(c, any) {
  if (c.stage && !any) await loadChapter(CH.find((x) => x.key === 'council'), false);
  if (c.stage) {
    await ev(async ({ key, flags, room }) => {
      const G = game; P.settle();
      if (room) await (await import('/src/game/props613.js')).kits613For(G.regions.groupOf?.(room) || room);
      G.scene323?.reset();
      const i = G.story.chapters.findIndex((x) => x.key === key);
      for (const k of Object.keys(G.flags)) delete G.flags[k];
      Object.assign(G.flags, flags, { exp: 1, chapter: i, chapterKey: key });
      G.hero.hasBall = true; G.hero.hasSword = true;
      G.story.applyFlags();
      if (room) { G.regions.ensure?.(room, 'perf613'); G.enterRoom(room, null, true, true); } else if (G.room) G.exitRoom({ x: -36, z: -10, a: 0 }, true, true);
      G.step(0.5); P.settle(); G.save(false);
    }, { key: c.key, ...c.stage });
  } else await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(c.fx));
  return ev(async () => {
    const G = game;
    G.testFreeze = false; G.startContinue();
    const t0 = performance.now(); let read = 0;
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) {
      await new Promise((r) => setTimeout(r, 200));
      if (G.state === 'dialog' && !G._loadingAreas && !G.trans && read < 40) { G.input.taps.add('KeyE'); read++; }
    }
    G.testFreeze = true; G.step(0.2); P.settle(); G.step(0.3); P.settle();
    return { key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', outdoor: !G.room || !!G.room.outdoor, state: G.state, quality: G.settings.quality };
  });
}

// the place's walk and its measured frames
const measure = (opts) => ev(({ FRAMES, route, sky }) => {
  const G = game, rd = G.renderer.renderer, X = window.__P613, h = G.hero, SC = G.shadowCache;
  if (sky && window.__ls?.sky?.pin) window.__ls.sky.pin(sky);
  G.state = 'play';
  let drive;
  if (route === 'otringal') {
    G.regions.ensure?.('isle_otringal', 'perf613'); G.enterRoom('isle_otringal', null, true, true);
  }
  if (route && route !== 'otringal') {
    const r = G.bench.routes().find((x) => x.id === route); if (!r) return { error: 'no route ' + route };
    G.bench.setCamera('orbit'); r.setup(); G.bench.camera(); drive = r.drive;
  } else {
    // a 4 m circle round where he stands, at walking pace, the orbit turning as the benchmark's street does
    const p0 = { x: h.pos.x, y: h.pos.y, z: h.pos.z }, Rr = 4, w = 2.4 / Rr;
    G.bench.setCamera('orbit'); G.bench.camera();
    drive = (t, dt) => {
      const a = t * w; h.pos.set(p0.x + Rr * (Math.cos(a) - 1), 0, p0.z + Rr * Math.sin(a));
      const y = G.physics.groundAt(h.pos.x, h.pos.z, p0.y + 2); h.pos.y = Number.isFinite(y) && Math.abs(y - p0.y) < 3 ? y : p0.y;
      h.angle = Math.atan2(-Math.sin(a), Math.cos(a)); h.vel.set(0, 0); G.doorCool = Math.max(G.doorCool || 0, 0.5); G.camRig.yaw += dt * 0.35;
    };
  }
  let t = 0;
  for (let i = 0; i < 90; i++) { t += 1 / 60; drive(t, 1 / 60); G.frame(1 / 60, i % 6 === 0 || i > 80); }
  const progs0 = rd.info.programs.length, st = () => ({ ...(SC?.stats || {}) });
  const F = { main: [], shadow: [], tris: [], stris: [], ms: [], ev: [] };
  let s0 = st();
  for (let i = 0; i < FRAMES; i++) {
    t += 1 / 60; drive(t, 1 / 60);
    X.main = 0; X.shadow = 0; X.stris = 0; rd.info.reset();
    const a = performance.now(); G.frame(1 / 60, true); const b = performance.now();
    const s1 = st();
    F.main.push(X.main); F.shadow.push(X.shadow); F.tris.push(rd.info.render.triangles); F.stris.push(X.stris); F.ms.push(+(b - a).toFixed(2));
    F.ev.push((s1.full > (s0.full || 0) ? 'F' : '') + (s1.sliced > (s0.sliced || 0) ? 's' : '') + (s1.swaps > (s0.swaps || 0) ? 'w' : '') + ((s1.soft || 0) > (s0.soft || 0) ? 'c' : '') + ((s1.drops || 0) > (s0.drops || 0) ? 'D' : '') + (s1.bypass > (s0.bypass || 0) ? 'b' : '') + ((s1.spread || 0) > (s0.spread || 0) ? 'p' : '') || '.');
    s0 = s1;
  }
  // textures on show: the scene's visible materials' maps, as RGBA8 with mips (an estimate of their GPU memory)
  const tex = new Set(); let texB = 0;
  G.scene.traverseVisible((o) => { for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) for (const k in m) { const v = m[k]; if (v && v.isTexture && v.image && !tex.has(v)) { tex.add(v); const w = v.image.width || 0, hh = v.image.height || 0, d = v.image.depth || 1; texB += w * hh * d * 4 * (v.generateMipmaps ? 4 / 3 : 1); } } });
  const lights = {}; G.scene.traverseVisible((o) => { if (o.isLight && o.intensity > 0) lights[o.type.replace('Light', '')] = (lights[o.type.replace('Light', '')] || 0) + 1; });
  const sh = G.env.sun.shadow;
  return { room: G.room?.id ?? 'citadel', F, programs: rd.info.programs.length, programsMadeInView: rd.info.programs.length - progs0, textures: rd.info.memory.textures, geometries: rd.info.memory.geometries,
    texOnShow: tex.size, texMB: +(texB / 1048576).toFixed(1), lights, shadowMap: sh.mapSize.x, shadowBox: +(sh.camera.right - sh.camera.left).toFixed(1), shadowsOn: rd.shadowMap.enabled, cache: st(), quality: G.settings.quality,
    samples: G.renderer.composer.renderTarget1.samples };
}, opts);

const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const OUT = { meta: { quality: QUAL, W, H, FRAMES, query: E.QUERY || '', load: load(), note: 'automated runtime only (SwiftShader)' }, places: [] };
function report(name, r) {
  if (!r || r.error) { console.log(`PLACE ${name}: ${r?.error || 'failed'}`); return; }
  const S = r.F.shadow, med = q(S, 0.5), bursts = S.filter((x) => x > 1.5 * med + 2).length, zero = S.filter((x) => x === 0).length;
  const row = { name, room: r.room, main: [q(r.F.main, 0.5), Math.max(...r.F.main)], shadow: { med, p95: q(S, 0.95), max: Math.max(...S), min: Math.min(...S), bursts, zero },
    total: { med: q(r.F.main.map((m, i) => m + S[i]), 0.5), max: Math.max(...r.F.main.map((m, i) => m + S[i])) },
    tris: [q(r.F.tris, 0.5), Math.max(...r.F.tris)], stris: { med: q(r.F.stris, 0.5), p95: q(r.F.stris, 0.95), max: Math.max(...r.F.stris), series: r.F.stris.map((x) => Math.round(x / 1000)).join(' ') }, ms: [q(r.F.ms, 0.5), q(r.F.ms, 0.95), Math.max(...r.F.ms)], programs: r.programs, programsMadeInView: r.programsMadeInView, textures: r.textures, geometries: r.geometries, texOnShow: r.texOnShow, texMB: r.texMB,
    lights: r.lights, shadowMap: r.shadowMap, shadowBox: r.shadowBox, shadowsOn: r.shadowsOn, cache: r.cache, quality: r.quality, samples: r.samples, events: r.F.ev.join(''), shadowSeries: S.join(' '), load: load() };
  OUT.places.push(row);
  console.log(`PLACE ${name} [${r.room}] ${r.quality} · main ${row.main[0]} (max ${row.main[1]}) · shadow med ${med} p95 ${row.shadow.p95} max ${row.shadow.max} min ${row.shadow.min} · burst frames ${bursts}/${S.length} · zero ${zero} · tris ${Math.round(row.tris[0] / 1000)}k (max ${Math.round(row.tris[1] / 1000)}k) · js ms p50 ${row.ms[0]} p95 ${row.ms[1]} max ${row.ms[2]} · programs ${r.programs} (+${r.programsMadeInView} in view) · tex ${r.textures} (on show ${r.texOnShow}, ~${r.texMB} MB) · geo ${r.geometries} · lights ${JSON.stringify(r.lights)} · map ${r.shadowMap} box ${r.shadowBox} m · MSAA ${r.samples} · load ${row.load}`);
  console.log(`  cache events (F full, s slice, w swap, c casters changed, D drop, b bypass, p spread): ${row.events}`);
  console.log(`  shadow draws a frame: ${row.shadowSeries}`);
  console.log(`  shadow triangles a frame (k): med ${Math.round(row.stris.med / 1000)} p95 ${Math.round(row.stris.p95 / 1000)} max ${Math.round(row.stris.max / 1000)} · ${row.stris.series}`);
}

await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
await instrument();
if (ROUTES.length) {
  const need = ROUTES.includes('p68') ? ['p68'] : [];
  await ev((need) => game.bench.prepareAreas().then(() => (need.length && game.regions.missing(need).length ? game.buildAreas(need, 'perf613') : null)), need);
  await page.waitForFunction(() => !game.gfxHold && !game.preparing && !game._loadingAreas, null, { timeout: 900000 }).catch(() => {});
  await ev(() => { game.testFreeze = true; });
  for (const r of ROUTES) for (const sky of (E.SKY || 'noon').split(',')) {
    try { report(`route ${r} (${sky})`, await measure({ FRAMES, route: r, sky })); } catch (e) { console.log(`PLACE route ${r}: ${String(e.message).split('\n')[0]}`); }
  }
  await ev(() => window.__ls?.sky?.pin?.(null));
}
let any = false;
for (const c of CH.filter((x) => WANT.includes(x.n))) {
  try {
    const L = await loadChapter(c, any); any = true;
    await instrument();
    report(`chapter ${c.n} ${c.key}`, await measure({ FRAMES, route: null, sky: null }));
    if (L.quality !== QUAL) console.log(`  NOTE: the save's quality is ${L.quality}`);
  } catch (e) { console.log(`PLACE chapter ${c.n}: ${String(e.message).split('\n')[0]}`); }
}
if (E.OUT) fs.writeFileSync(E.OUT, JSON.stringify(OUT));
await browser.close();
