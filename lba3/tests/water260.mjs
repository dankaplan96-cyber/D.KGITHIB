// WATER-260 (src/engine/water260.js, ON by default since v190; `?water260=old` the old sea everywhere): Citadel's clear
// sea and its fish; WATER-265: the wet line on by default (`&w260line=0` leaves it out; LINE=0 runs B without it), one
// ripple/caustic family deep and shallow, the shore by a smooth distance texture, the harbour's floor raised round the L
// pier (under the water only), and the same water on Desert Island, Principal Island and Knartas's harbour basin.
//   A  old (`?water260=old`): nothing built or injected (no handle, the sea's own material, no fish, no W260_WET in the
//      programs); three fixed spots (the harbour by day, the bay's beach, the pier at sunset) on High: the counts
//      recorded; the harbour's floor as it was
//   B  the default, High, the same spots: the new sea's material; its cost against A within the budget (draw calls +3 at
//      most: the fish; programs +4 at most: the fish's and the wet line's 3; two textures more: the caustics and the shore;
//      the same triangles but the fish's); the same colliders; the harbour's floor raised under the water only (no point
//      that was above -1 m moved, none above -1.2 m now, still sea to the physics) and a walk along the pier and back
//      (on the deck all the way; pushing off its side keeps him on it); then a day, a night and the rain: the sky values
//      read, no new program over the cycle, no errors; a room and back; High → Low → High (today's sea on Low)
//   R  the other seas, High: Desert Island's and Knartas's basin drawn by Citadel's very program (no new one), the old
//      planes hidden; on Low the old planes back, the new hidden; back to High
//   C  old, Low from the boot; D default, Low from the boot: the same spots, D = C (calls, programs, textures,
//      geometries; triangles too) — Low keeps today's water
// Automated runtime only (SwiftShader): counts and uniforms, no GPU time.  SERVE=1 node tests/water260.mjs  (ONLY=AB… to narrow)
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const { page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const SPOTS = [['harbour', [-118, 40, 0.22], 0.3], ['beach', [-77, 95.5, 0], 0.3], ['sunset', [-121, 44, -0.25], 0.8]];

// (each boot's preset set before the game's scripts run, by the page's own query: a write from the blank first page would
//  throw and leave the first boot on the defaults — Auto — while the others were hand-picked)
await page.addInitScript(() => { const m = /[?&]w260q=(\w+)/.exec(location.search); if (m) { localStorage.clear(); localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: m[1], qPicked: true, qv: 4, v: 2, fps: 'auto' })); } });
const OLD613 = /low613=old/.test(process.env.QUERY || '');   // (LOW-613: the menu's Low is the new Low; QUERY=low613=old the old one)
const ONLY = process.env.ONLY || 'ABRCD', LINE = process.env.LINE !== '0', QON = LINE ? '' : '&w260line=0', QOFF = '&water260=old';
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
// the terrain's heights round the L pier (x −145…−115, z 25…70), and the physics' terrain at four points of its water
const floor = () => ev(() => {
  const T = game.terrain, n = T.segs + 1, H = [], P = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = T.x0 + i * T.step, z = T.z0 + j * T.step; if (x > -145 && x < -115 && z > 25 && z < 70) { H.push(+T.heights[j * n + i].toFixed(3)); } }
  for (const [x, z] of [[-131, 41], [-122.6, 47.5], [-129, 55], [-133, 47]]) P.push(+game.physics.terrain.heightAt(x, z).toFixed(2));
  return { H, P };
});

// ---------------------------------------------------------------- A: old
await boot(QOFF, 'high');
const offState = await ev(() => {
  let n = 0; game.scene.traverse((o) => { if (o.name === 'fish260' || o.name === 'sea265') n++; });
  // (the compiled programs' sources: no wet line's block in any of them)
  const R = game.renderer.renderer; let wetSrc = 0;
  for (const p of R.info.programs) { try { const gl = R.getContext(), sh = gl.getAttachedShaders(p.program) || []; for (const x of sh) if (/W260_WET/.test(gl.getShaderSource(x) || '')) wetSrc++; } catch { /* (no source: skip) */ } }
  return { handle: !!window.__w260, mat: game.env.water.material.name, extraU: Object.keys(game.env.waterU).filter((k) => /^u(Caus|W1|W2|Glit|GlitC|Zen|SunC|Edge)$/.test(k)), fish: n, wetSrc };
});
check('A old: no handle, the sea\'s own material, no extra uniforms, no fish or region sea, no wet line in any program', !offState.handle && offState.mat === '' && offState.extraU.length === 0 && offState.fish === 0 && offState.wetSrc === 0, offState);
const A = await counts();
console.log('A old/high', JSON.stringify(A));
const keysA = await progKeys();
const floorA = await floor();

// ---------------------------------------------------------------- B: the default
await boot(QON, 'high');
const onState = await ev(() => ({ mat: game.env.water.material.name, stats: window.__w260?.stats, active: window.__w260?.active, wet: (window.__w260?.wetMats || []).length,
  shore: (() => { const t = window.__w260.U.uHeight.value; return { own: t !== game.env.waterU.uHeight.value, type: t.type, fmt: t.format, w: t.image.width }; })() }));
check('B: the new sea\'s material on High, fish schools placed, its own half-float shore texture' + (LINE ? ', the wet line on its materials' : ', no wet line'), onState.mat === 'water260' && onState.active && onState.stats?.schools?.length >= 3 && (LINE ? onState.wet >= 1 : onState.wet === 0) && onState.shore.own && onState.shore.type === 1016 && onState.shore.w > 200, onState);
const B = await counts();
console.log('B default/high', JSON.stringify(B));
{ const keysB = await progKeys(), a = new Set(keysA), b = new Set(keysB);
  console.log('programs only with the new water:', JSON.stringify(keysB.filter((k) => !a.has(k))));
  console.log('programs only with the old:', JSON.stringify(keysA.filter((k) => !b.has(k)))); }
check('A and B: the same preset, chosen by hand (not Auto)', A._quality === 'high' && B._quality === 'high' && !A._auto && !B._auto, { A: [A._quality, A._auto], B: [B._quality, B._auto] });
for (const [name] of SPOTS) {
  const a = A[name], b = B[name];
  check(`B ${name}: draw calls +0..3 (the fish: ${b.fish} schools drawn)`, b.calls - a.calls >= 0 && b.calls - a.calls <= 3 && b.calls - a.calls === b.fish, { old: a, now: b });
  check(`B ${name}: programs +${LINE ? 4 : 1} at most (the fish${LINE ? ', the wet line' : ''})`, b.programs - a.programs >= 0 && b.programs - a.programs <= (LINE ? 4 : 1), { old: a.programs, now: b.programs });
  check(`B ${name}: two textures more at most (the caustics, the shore), triangles + the fish's only (15 a fish)`, b.textures - a.textures <= 2 && (b.tris - a.tris) <= b.fish * 12 * 5 && b.tris >= a.tris, { old: [a.textures, a.tris], now: [b.textures, b.tris] });
}
check('B: the same colliders as the old', B._colliders === A._colliders, { old: A._colliders, now: B._colliders });
// the harbour's floor: raised round the pier, under the water only
{
  const floorB = await floor(), a = floorA.H, b = floorB.H;
  let moved = 0, movedHigh = 0, top = -99, wf = [0, 0];
  for (let k = 0; k < a.length; k++) { if (a[k] > -0.35) wf[0]++; if (b[k] > -0.35) wf[1]++; if (Math.abs(a[k] - b[k]) > 1e-3) { moved++; if (a[k] > -1.0) movedHigh++; top = Math.max(top, b[k]); } }
  const info = { moved, movedHigh, top, wf, physOld: floorA.P, physNow: floorB.P };
  console.log('floor', JSON.stringify(info));
  check('B: the harbour\'s floor raised round the pier (hundreds of points), none that stood above -1 m moved, none above -1.2 m now, the dry points the same', moved > 300 && movedHigh === 0 && top <= -1.2 && wf[0] === wf[1], info);
  check('B: the berth and the L\'s basin shallow now (-2.4 … -1.2 m; were deeper), still sea to the physics', floorB.P.every((g, i) => g < -1.1 && g > -2.6 && g >= floorA.P[i] - 1e-3) && floorB.P.some((g, i) => g > floorA.P[i] + 0.5), info);
}
// one walk along the pier and back (the player's own controls): on the deck all the way, never into the water; pushing
// off its west side holds him on it
{
  const walk = await ev(() => {
    const G = game; G.weather.force('clear', 0, 'twinsun'); G.weather.setPhase(0.3, 'twinsun');
    G.exitRoom({ x: -114, z: 40.5, a: -1.57 }, true, true); for (let i = 0; i < 10; i++) G.step(1 / 30);
    const W = G.world, legs = [[W.pierStart.x, W.pierStart.z], [W.pierElbow.x, W.pierElbow.z + 0.3], [W.pierEnd.x, W.pierEnd.z - 3.6], [W.pierElbow.x, W.pierElbow.z + 0.3], [W.pierStart.x, W.pierStart.z], [-114, 40.5]];
    let minY = 99, onPierMin = 99; const res = [];
    const watch = () => { const p = G.hero.pos; minY = Math.min(minY, p.y); if (p.x < -120.5) onPierMin = Math.min(onPierMin, p.y); };
    for (const [x, z] of legs) { const r = P.go(x, z, { tol: 0.7, maxT: 60, stopWhen: () => { watch(); return false; } }); res.push(r.r); }
    // at the leg's middle, face west (the berth's side) and push for 2 s
    P.go(W.pierElbow.x, W.pierElbow.z + 4.5, { tol: 0.6, maxT: 40 }); P.face(W.pierElbow.x - 10, W.pierElbow.z + 4.5); P.holdFor(['ArrowUp'], 2); watch();
    const pushed = { x: +G.hero.pos.x.toFixed(2), y: +G.hero.pos.y.toFixed(2) };
    return { res, minY: +minY.toFixed(2), onPierMin: +onPierMin.toFixed(2), pushed, deck: W.pierEnd.y };
  });
  console.log('walk', JSON.stringify(walk));
  check('B: the pier walked there and back (every leg reached), on the deck all the way, pushing off its side keeps him on it', walk.res.every((r) => r === 'arrived') && walk.onPierMin > walk.deck - 0.4 && walk.minY > 0.5 && walk.pushed.y > walk.deck - 0.4, walk);
}

// the day, the night, the rain: the values the sea reads, no new program, no error
if (ONLY.includes('B')) {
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
// (LOW-613: the new Low has the new sea, Medium's fish share; the old Low, QUERY=low613=old, today's)
check(OLD613 ? 'High → Low → Medium → High: (low613=old) Low today\'s sea, no fish, no line (its define off); Medium and High the new' : 'High → Low → Medium → High: the new Low, Medium and High the new sea (fish, the wet line)',
  (OLD613 ? qs[0].mat === 'today' && qs[0].fish === 0 && qs[0].wet === 0 && (!LINE || !qs[0].define) : qs[0].mat === 'water260' && (!LINE || qs[0].define)) && qs[1].mat === 'water260' && (!LINE || qs[1].define) && qs[2].mat === 'water260' && qs[2].fish > 0 && (!LINE || qs[2].define), qs);
}

// ---------------------------------------------------------------- R: the other seas
if (ONLY.includes('R')) {
  const reg = await ev(() => {
    const G = game, R = G.renderer.renderer, W = window.__w260, prog = (m) => R.properties.get(m)?.currentProgram || null;
    const look = (id) => {
      G.enterRoom(id, null, true, true); G.weather.force('clear', 0, id === 'desert' ? 'twinsun' : 'zeelich'); G.weather.setPhase(0.3, id === 'desert' ? 'twinsun' : 'zeelich');
      for (let i = 0; i < 20; i++) G.step(1 / 30); G.renderer.render();
      const s = W.surfaces.find((x) => x.R.id === id);
      if (!s) return { id, none: true };
      return { id, own: s.own, shown: s.own ? s.mesh.visible : s.mesh.material === s.mat, oldShown: s.own ? !!s.old?.visible : s.mesh.material === s.oldMat, same: !!prog(s.mat) && prog(s.mat) === prog(W.mat), deep: s.U.uDeep.value.getHexString(), programs: R.info.programs.length };
    };
    const set = (q) => { G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); G.step(0.5); };
    const hi = [look('desert'), look('isle_knartas')];
    set('low'); const lo = [look('desert'), look('isle_knartas')];
    set('high'); const hi2 = look('desert');
    G.exitRoom({ x: -77, z: 95.5, a: 0 }, true, true); G.step(0.2);
    return { hi, lo, hi2, seas: W.stats.seas };
  });
  console.log('regions', JSON.stringify(reg));
  check('R High: Desert Island\'s sea and Knartas\'s basin in the new water, Citadel\'s very program, the old planes hidden', reg.hi.every((r) => r.shown && !r.oldShown && r.same), reg.hi);
  check('R High: each planet its colours (Twinsun\'s deep turquoise, Zeelich\'s lilac blue)', reg.hi[0].deep !== reg.hi[1].deep, reg.hi.map((r) => r.deep));
  if (OLD613) check('R Low: (low613=old) the old planes back, the new water hidden; High again: the new', reg.lo.every((r) => !r.shown && r.oldShown) && reg.hi2.shown && !reg.hi2.oldShown, { lo: reg.lo, hi2: reg.hi2 });
  else check('R the new Low: the new water kept, the old planes hidden; High again: the new', reg.lo.every((r) => r.shown && !r.oldShown) && reg.hi2.shown && !reg.hi2.oldShown, { lo: reg.lo, hi2: reg.hi2 });
}

// ---------------------------------------------------------------- C, D: Low from the boot, old and default
// (LOW-613: this claim is the old Low's — it keeps today's sea, so its boots pin `low613=old`; the new Low has the new
//  sea by design and is covered by the preset check above)
if (ONLY.includes('C')) {
await boot(QOFF + '&low613=old', 'low');
const C = await counts();
await boot(QON + '&low613=old', 'low');
const D = await counts();
console.log('C old/low', JSON.stringify(C)); console.log('D default/low', JSON.stringify(D));
check('D Low by default = C Low with the old sea (calls, triangles, programs, textures, geometries at the three spots, colliders)', JSON.stringify(C) === JSON.stringify(D), { C, D });
}

done();
process.exit();
