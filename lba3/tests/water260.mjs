// WATER-260 (src/engine/water260.js, `?water260=1`, off by default): Citadel's clear sea and its fish (the wet line,
// `&w260line=1` on top, is not part of the default pass: LINE=1 runs B with it and allows its 3 programs).
//   A  off (no switch): nothing built or injected (no handle, the sea's own material, no fish, no W260_WET in the chunks);
//      three fixed spots (the harbour by day, the bay's beach, the pier at sunset) on High: the counts recorded
//   B  on, High, the same spots: the new sea's material; its cost against A within the budget (draw calls +3 at most:
//      the fish; programs +1 at most: the fish's; one texture more; the same triangles but the fish's);
//      the same colliders; then a day, a night and the rain: the sky values read (no rain, night or glitter at noon; rain
//      rings in the rain; the stars and the moon at night; the low sun at sunset), no new program over the cycle, no
//      errors; a room and back (the sea, the fish and the line off indoors); High → Low → High (today's sea on Low)
//   C  off, Low from the boot; D on, Low from the boot: the same spots, D = C exactly (calls, triangles, programs,
//      textures, geometries): Low keeps today's water
// Automated runtime only (SwiftShader): counts and uniforms, no GPU time.  SERVE=1 node tests/water260.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const { page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const SPOTS = [['harbour', [-118, 40, 0.22], 0.3], ['beach', [-77, 95.5, 0], 0.3], ['sunset', [-121, 44, -0.25], 0.8]];

// (each boot's preset set before the game's scripts run, by the page's own query: a write from the blank first page would
//  throw and leave the first boot on the defaults — Auto — while the others were hand-picked)
await page.addInitScript(() => { const m = /[?&]w260q=(\w+)/.exec(location.search); if (m) { localStorage.clear(); localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: m[1], qPicked: true, qv: 4, v: 2, fps: 'auto' })); } });
const ONLY = process.env.ONLY || 'ABCD', LINE = !!process.env.LINE, QON = '&water260=1' + (LINE ? '&w260line=1' : '');
const boot = async (q, quality) => { await open(page, `?nocine&weather=1&w260q=${quality}` + q); await menu(page, 'new'); };
const progKeys = () => ev(() => game.renderer.renderer.info.programs.map((p) => p.name + '|' + p.cacheKey.length + '|' + p.cacheKey.slice(-60)));
// one frame's counts at each spot (the hour forced, the play camera behind him)
const counts = () => ev((SPOTS) => {
  const G = game, R = G.renderer.renderer, out = {};
  for (const [name, at, phase] of SPOTS) {
    G.weather.force('clear', 0, 'twinsun'); G.weather.setPhase(phase, 'twinsun');
    if (G.room) G.exitRoom({ x: at[0], z: at[1], a: at[2] }, true, true); else G.hero.pos.set(at[0], G.physics.groundAt(at[0], at[1]), at[1]);
    G.hero.angle = at[2]; G.bench?.setCamera?.('follow');
    if (G.camRig) { G.camRig.yaw = at[2] + Math.PI; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.(); }
    for (let i = 0; i < 40; i++) G.step(1 / 30);
    G.renderer.render();
    R.info.autoReset = false; R.info.reset(); G.renderer.render(); const i = R.info; R.info.autoReset = true;
    out[name] = { calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, textures: i.memory.textures, geometries: i.memory.geometries, fish: (window.__w260?.fish || []).filter((f) => f.mesh.visible).length };
  }
  let cols = 0; for (const v of G.physics.grid.values()) cols += v.length;
  out._colliders = cols;
  out._quality = G.settings.quality; out._auto = !!G.settings.qualityAuto;
  return out;
}, SPOTS);

// ---------------------------------------------------------------- A: off
await boot('', 'high');
const offState = await ev(() => {
  let n = 0; game.scene.traverse((o) => { if (o.name === 'fish260') n++; });
  // (the compiled programs' sources: no wet line's block in any of them)
  const R = game.renderer.renderer; let wetSrc = 0;
  for (const p of R.info.programs) { try { const gl = R.getContext(), sh = gl.getAttachedShaders(p.program) || []; for (const x of sh) if (/W260_WET/.test(gl.getShaderSource(x) || '')) wetSrc++; } catch { /* (no source: skip) */ } }
  return { handle: !!window.__w260, mat: game.env.water.material.name, extraU: Object.keys(game.env.waterU).filter((k) => /^u(Caus|W1|W2|Glit|GlitC|Zen|SunC)$/.test(k)), fish: n, wetSrc };
});
check('A off: no handle, the sea\'s own material, no extra uniforms, no fish, no wet line in any program', !offState.handle && offState.mat === '' && offState.extraU.length === 0 && offState.fish === 0 && offState.wetSrc === 0, offState);
const A = await counts();
console.log('A off/high', JSON.stringify(A));
const keysA = await progKeys();

// ---------------------------------------------------------------- B: on
await boot(QON, 'high');
const onState = await ev(() => ({ mat: game.env.water.material.name, stats: window.__w260?.stats, active: window.__w260?.active, wet: (window.__w260?.wetMats || []).length }));
check('B on: the new sea\'s material on High, fish schools placed' + (LINE ? ', the wet line on its materials' : ', no wet line'), onState.mat === 'water260' && onState.active && onState.stats?.schools?.length >= 3 && (LINE ? onState.wet >= 1 : onState.wet === 0), onState);
const B = await counts();
console.log('B on/high', JSON.stringify(B));
{ const keysB = await progKeys(), a = new Set(keysA), b = new Set(keysB);
  console.log('programs only with the switch:', JSON.stringify(keysB.filter((k) => !a.has(k))));
  console.log('programs only without it:', JSON.stringify(keysA.filter((k) => !b.has(k)))); }
check('A and B: the same preset, chosen by hand (not Auto)', A._quality === 'high' && B._quality === 'high' && !A._auto && !B._auto, { A: [A._quality, A._auto], B: [B._quality, B._auto] });
// the wet line seen: the harbour from the play camera with the line, then the same frame without it (no step between)
if (process.env.SHOTS) {
  await ev(() => { const G = game; G.weather.force('clear', 0, 'twinsun'); G.weather.setPhase(0.3, 'twinsun'); G.exitRoom({ x: -121, z: 52, a: -1.57 }, true, true); G.hero.angle = -1.57; G.settings.camDist = 'near'; G.applySettings(); G.camRig.yaw = -1.57 + Math.PI; G.camRig.snap?.(); for (let i = 0; i < 40; i++) G.step(1 / 30); G.renderer.render(); });
  await page.screenshot({ path: process.env.SHOTS + '/wet-on.png', timeout: 600000 });
  await ev(() => { window.__ls.sky.wetU[7] = 0; game.renderer.render(); });
  await page.screenshot({ path: process.env.SHOTS + '/wet-off.png', timeout: 600000 });
  await ev(() => { const G = game; G.settings.camDist = 'far'; G.applySettings(); });
}
for (const [name] of SPOTS) {
  const a = A[name], b = B[name];
  check(`B ${name}: draw calls +0..3 (the fish: ${b.fish} schools drawn)`, b.calls - a.calls >= 0 && b.calls - a.calls <= 3 && b.calls - a.calls === b.fish, { off: a, on: b });
  check(`B ${name}: programs +${LINE ? 4 : 1} at most (the fish${LINE ? ', the wet line' : ''})`, b.programs - a.programs >= 0 && b.programs - a.programs <= (LINE ? 4 : 1), { off: a.programs, on: b.programs });
  check(`B ${name}: one texture more at most (the caustics), triangles + the fish's only (15 a fish)`, b.textures - a.textures <= 1 && (b.tris - a.tris) <= b.fish * 12 * 5 && b.tris >= a.tris, { off: [a.textures, a.tris], on: [b.textures, b.tris] });
}
check('B: the same colliders as without the switch', B._colliders === A._colliders, { off: A._colliders, on: B._colliders });

// the day, the night, the rain: the values the sea reads, no new program, no error
if (ONLY.includes('C')) {
const cyc = await ev(() => {
  const G = game, U = window.__w260.U, R = G.renderer.renderer, W = G.weather;
  G.exitRoom({ x: -77, z: 95.5, a: 0 }, true, true);
  const snap = (tag) => ({ tag, rain: +U.uW1.value.y.toFixed(3), night: +U.uW1.value.z.toFixed(3), caus: +U.uW1.value.w.toFixed(3), glit: +U.uGlit.value.w.toFixed(3), glitY: +U.uGlit.value.y.toFixed(3), lit: +U.uW2.value.x.toFixed(3), wet: window.__ls?.sky?.wetU ? +window.__ls.sky.wetU[7] : null, fish: window.__w260.fish.filter((f) => f.mesh.visible).length });
  const at = (wx, ph) => { W.force(wx, 0, 'twinsun'); W.setPhase(ph, 'twinsun'); for (let i = 0; i < 20; i++) G.step(1 / 30); G.renderer.render(); };
  at('clear', 0.3); const p0 = R.info.programs.length; const noon = snap('noon');
  const all = [];
  for (let ph = 0; ph < 1; ph += 0.05) { at('clear', ph); all.push(snap(ph.toFixed(2))); }
  at('clear', 0.8); const sunset = snap('sunset');
  at('clear', 0.93); const night = snap('night');
  at('rain', 0.3); for (let i = 0; i < 60; i++) G.step(1 / 30); G.renderer.render(); const rain = snap('rain');
  at('rain', 0.93); const rainNight = snap('rain-night');
  at('storm', 0.5); for (let i = 0; i < 60; i++) G.step(1 / 30); G.renderer.render(); const storm = snap('storm');
  at('clear', 0.3); for (let i = 0; i < 60; i++) G.step(1 / 30);
  return { p0, p1: R.info.programs.length, noon, sunset, night, rain, rainNight, storm, all };
});
console.log('cycle', JSON.stringify({ ...cyc, all: undefined }));
check('cycle: at noon, clear: no rain, no night, the low sun\'s glitter faint (Twinsun\'s second sun high), caustics on', cyc.noon.rain === 0 && cyc.noon.night === 0 && cyc.noon.glit < 0.2 && cyc.noon.caus > 0.2, cyc.noon);
check('cycle: at sunset the low sun\'s glitter path (strength from the sky\'s state, its direction low)', cyc.sunset.glit > 0.3 && cyc.sunset.glitY < 0.2, cyc.sunset);
check('cycle: at night the stars and the moon\'s path, no caustics, the light low', cyc.night.night > 0.8 && cyc.night.caus === 0 && cyc.night.glit > 0.05 && cyc.night.lit < 0.6, cyc.night);
check('cycle: in the rain the rings, caustics dimmed', cyc.rain.rain > 0.2 && cyc.rain.caus < cyc.noon.caus, { rain: cyc.rain, noon: cyc.noon });
check('cycle: in a storm the rings, no glitter', cyc.storm.rain > 0.2 && cyc.storm.glit < 0.02, cyc.storm);
check('cycle: the wet line on outdoors (lsWet[1].w = 1) with its switch, never without', cyc.noon.wet === (LINE ? 1 : 0), cyc.noon);
check('cycle: no new program over a whole day, the night, the rain and a storm', cyc.p1 === cyc.p0, { before: cyc.p0, after: cyc.p1 });

// a room and back: nothing of the sea indoors
const room = await ev(() => {
  const G = game;
  G.enterRoom('house', null, true, true); for (let i = 0; i < 20; i++) G.step(1 / 30); G.renderer.render();
  const inside = { water: G.env.water.visible, fish: window.__w260.fish.some((f) => f.mesh.visible), wet: +window.__ls.sky.wetU[7] };
  G.exitRoom({ x: -77, z: 95.5, a: 0 }, true, true); for (let i = 0; i < 20; i++) G.step(1 / 30); G.renderer.render();
  const back = { water: G.env.water.visible, mat: G.env.water.material.name, fish: window.__w260.fish.filter((f) => f.mesh.visible).length, wet: +window.__ls.sky.wetU[7] };
  return { inside, back };
});
check('a room: no sea, no fish, no wet line; back out: all three again', !room.inside.water && !room.inside.fish && room.inside.wet === 0 && room.back.water && room.back.mat === 'water260' && room.back.fish > 0 && room.back.wet === (LINE ? 1 : 0), room);

// the preset both ways
const qs = await ev(() => {
  const G = game, set = (q) => { G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); G.step(0.5); for (let i = 0; i < 5; i++) G.step(1 / 30); G.renderer.render();
    return { q, mat: G.env.water.material.name || 'today', fish: window.__w260.fish.filter((f) => f.mesh.visible).length, wet: +window.__ls.sky.wetU[7], define: window.__w260.wetMats.every((m) => m.defines?.W260_WET !== undefined) }; };
  return [set('low'), set('medium'), set('high')];
});
check('High → Low → Medium → High: Low today\'s sea, no fish, no line (its define off); Medium and High the new', qs[0].mat === 'today' && qs[0].fish === 0 && qs[0].wet === 0 && (!LINE || !qs[0].define) && qs[1].mat === 'water260' && (!LINE || qs[1].define) && qs[2].mat === 'water260' && qs[2].fish > 0 && (!LINE || qs[2].define), qs);

}
// ---------------------------------------------------------------- C, D: Low from the boot, off and on
if (ONLY.includes('C')) {
await boot('', 'low');
const C = await counts();
await boot(QON, 'low');
const D = await counts();
console.log('C off/low', JSON.stringify(C)); console.log('D on/low', JSON.stringify(D));
check('D Low with the switch = C Low without (calls, triangles, programs, textures, geometries at the three spots, colliders)', JSON.stringify(C) === JSON.stringify(D), { C, D });
}

done();
process.exit();
