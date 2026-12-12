// SKY-261 (src/engine/sky261.js; on by default, `?sky261=old` the old sky): the new dome, the Emerald Moon, the stars,
// the clouds by the hour and the lighthouse's beam at night.
//   A  old (`?sky261=old`): the dome's old program (no SKY-261 uniform in it), no beam, the old moon, the lighthouse
//      dark; the frame's counts at the harbour by day and at night recorded
//   B  new (the default), High: the new dome; the same views: draws +1 at most (the beam, at night only), programs +1 at
//      most (the beam's, warmed at load), textures and triangles as A (the beam's few aside); then a whole day in steps,
//      clear, rain and storm: no error, no new program over the cycle, the uniforms finite, the beam lit at night and
//      off by day; Zeelich's sky (no islands, its own moon); High → Low (today's dome, no beam) → High (the new one)
//   SKY-279 (sky279.js, over B; `?sky279=old` SKY-261's sky): programs +2 at most (the beam's, the sea mist's: both warmed
//      at load); the mist on at dawn and off at noon, Zeelich's own values finite, the mist off on Low; C (`?sky279=old`):
//      SKY-261's dome (no SKY-279 uniform), no mist
// Automated runtime only (SwiftShader): counts and uniforms, no GPU time.  SERVE=1 node tests/sky261.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const OLD613 = /low613=old/.test(process.env.QUERY || '');   // (LOW-613: the menu's Low is the new Low; QUERY=low613=old the old one)

const { page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { const m = /[?&]s261q=(\w+)/.exec(location.search); if (m) { localStorage.clear(); localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: m[1], qPicked: true, qv: 4, v: 2, fps: 'auto' })); } });
const boot = async (q) => { await open(page, '?nocine&weather=1&s261q=high' + q); await menu(page, 'new'); };
const SPOTS = [['day', [-118, 40, 0.2], 0.3], ['night', [-118, 40, 0.2], 0.93]];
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
    const S = window.__ls.sky261, L = G.world.lighthouse;
    out[name] = { calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, textures: i.memory.textures, beam: !!S?.beam?.visible, lhNight: +(L.night || 0).toFixed(2) };
    out[name].moonDir = Array.from(game.env.clouds.material.uniforms.uLsSkyB.value.slice(4, 7)).map((v) => +v.toFixed(3));
  }
  out._quality = G.settings.quality; out._auto = !!G.settings.qualityAuto;
  return out;
}, SPOTS);
const dome = () => ev(() => { const m = game.env.clouds.material; return { c: /uLsSkyC/.test(m.fragmentShader), active: !!window.__ls.sky261?.active, on: !!window.__ls.sky261?.on }; });

// ---------------------------------------------------------------- A: old
await boot('&sky261=old');
const dA = await dome();
check('A old: the old dome (no SKY-261 uniform), the switch off', !dA.c && !dA.on && !dA.active, dA);
const A = await counts();
console.log('A old', JSON.stringify(A));
check('A old: no beam, the lighthouse dark at night, the old moon (north-east)', !A.night.beam && A.night.lhNight === 0 && A.night.moonDir[2] < 0, A.night);

// ---------------------------------------------------------------- B: new
await boot('');
const dB = await dome();
check('B new: the new dome on High', dB.c && dB.on && dB.active, dB);
const B = await counts();
console.log('B new', JSON.stringify(B));
check('A and B: the same preset, chosen by hand', A._quality === 'high' && B._quality === 'high' && !A._auto && !B._auto, [A._quality, B._quality]);
check('B day: the same draws as A, no beam', B.day.calls === A.day.calls && !B.day.beam && B.day.lhNight === 0, { A: A.day, B: B.day });
check('B night: the beam drawn (+1 draw), the lantern lit, the Emerald Moon in the north-east, a little lower', B.night.beam && B.night.calls === A.night.calls + 1 && B.night.lhNight > 0.9 && B.night.moonDir[2] < -0.7 && B.night.moonDir[1] < A.night.moonDir[1], { A: A.night, B: B.night });
for (const k of ['day', 'night']) check(`B ${k}: programs +2 at most (the beam's, SKY-279's sea mist), the same textures`, B[k].programs - A[k].programs <= 2 && B[k].programs >= A[k].programs && B[k].textures === A[k].textures, { A: A[k], B: B[k] });
// a day, then the rain and the storm: no new program, finite uniforms, the beam by night only
const cyc = await ev(() => {
  const G = game, R = G.renderer.renderer, p0 = R.info.programs.length, bad = [], beam = [], mist = [];
  const fin = (a) => Array.from(a).every((v) => Number.isFinite(v));
  for (const wx of ['clear', 'rain', 'storm']) {
    G.weather.force(wx, 0, 'twinsun');
    for (let ph = 0; ph < 1; ph += 0.05) {
      G.weather.setPhase(ph, 'twinsun');
      for (let i = 0; i < 4; i++) G.step(1 / 30);
      G.renderer.render();
      const u = G.env.clouds.material.uniforms;
      if (!fin(u.uLsSkyC.value) || !fin(u.uLsSkyB.value) || !fin(u.uLsSky.value) || !fin(u.uLsSkyD.value)) bad.push(wx + ph.toFixed(2));
      if (wx === 'clear') beam.push([+ph.toFixed(2), !!window.__ls.sky261.beam?.visible]);
      if (wx === 'clear') mist.push([+ph.toFixed(2), !!window.__ls.sky261.s279.mist?.visible && !!window.__ls.sky261.s279.mist.parent]);
    }
  }
  return { added: R.info.programs.length - p0, bad, beam, mist };
});
console.log('cycle', JSON.stringify(cyc));
check('B a day in clear weather, rain and storm: no new program, the sky\'s uniforms finite', cyc.added === 0 && cyc.bad.length === 0, cyc);
check('B SKY-279 the sea mist: on at dawn (0–0.05), off at noon (0.3–0.55)', cyc.mist.filter(([p]) => p <= 0.05).every(([, v]) => v) && cyc.mist.filter(([p]) => p >= 0.3 && p <= 0.55).every(([, v]) => !v), cyc.mist);
check('B the beam: on at night (0.92–0.95), off at noon (0.3–0.55)', cyc.beam.filter(([p]) => p >= 0.92 && p <= 0.95).every(([, v]) => v) && cyc.beam.filter(([p]) => p >= 0.3 && p <= 0.55).every(([, v]) => !v), cyc.beam);
// Zeelich: its own sky
const z = await ev(() => {
  const G = game; P.settle();
  G.weather.force('clear', 0, 'zeelich'); G.weather.setPhase(0.8, 'zeelich');
  G.enterRoom('zeelich', null, true, true);
  for (let i = 0; i < 30; i++) G.step(1 / 30); G.renderer.render();
  const U = G.env.clouds.material.uniforms, C = U.uLsSkyC.value, B = U.uLsSkyB.value, D = U.uLsSkyD.value;
  return { room: G.room?.id, active: window.__ls.sky261.active, isl: C[13], moonZ: +B[6].toFixed(2), beam: !!window.__ls.sky261.beam?.visible, dome: game.env.clouds.visible,
    d279: /uLsSkyD/.test(G.env.clouds.material.fragmentShader) && Array.from(D).every((v) => Number.isFinite(v)), cover: +U.uCover.value.toFixed(3), mist: !!window.__ls.sky261.s279.mist?.visible };
});
check('B Zeelich: the new dome, no islands, its own moon, no beam; SKY-279: its values finite, a cloud cover overhead, no sea mist', z.room === 'zeelich' && z.active && z.isl === 0 && z.moonZ < 0 && !z.beam && z.dome && z.d279 && z.cover > 0 && !z.mist, z);
// High → Low → High
const q = await ev(() => {
  const G = game, out = [];
  if (G.room) G.exitRoom({ x: -118, z: 40, a: 0.2 }, true, true);
  for (const v of ['low', 'high']) {
    G.settings.qualityAuto = false; G.settings.quality = v; G.applySettings();
    const o = { q: v };
    for (const ph of [0.93, 0.02]) {
      G.weather.force('clear', 0, 'twinsun'); G.weather.setPhase(ph, 'twinsun');
      for (let i = 0; i < 10; i++) G.step(1 / 30); G.renderer.render();
      if (ph > 0.5) Object.assign(o, { c: /uLsSkyC/.test(G.env.clouds.material.fragmentShader), beam: !!window.__ls.sky261.beam?.visible, lh: G.world.lighthouse.night });
      else o.mist = !!window.__ls.sky261.s279.mist?.visible;
    }
    out.push(o);
  }
  return out;
});
if (OLD613) check('B Low: (low613=old) today\'s dome, no beam, the lantern dark, no sea mist at dawn; High again: the new sky, the mist', !q[0].c && !q[0].beam && q[0].lh === 0 && !q[0].mist && q[1].c && q[1].beam && q[1].mist, q);
else check('B the new Low: the new dome, the beam, the sea mist at dawn, as High (LOW-613); High again: the same', q[0].c && q[0].beam && q[0].mist && q[1].c && q[1].beam && q[1].mist, q);

// ---------------------------------------------------------------- C: SKY-279 off (`?sky279=old`): SKY-261's sky
await boot('&sky279=old');
const dC = await ev(() => { const G = game; G.weather.force('clear', 0, 'twinsun'); G.weather.setPhase(0.02, 'twinsun'); for (let i = 0; i < 10; i++) G.step(1 / 30); G.renderer.render();
  const m = G.env.clouds.material; return { c: /uLsSkyC/.test(m.fragmentShader), d: /uLsSkyD/.test(m.fragmentShader), mist: !!window.__ls.sky261.s279.mist, on: window.__ls.sky261.s279.on }; });
check('C ?sky279=old: SKY-261\'s dome (no SKY-279 uniform), no mist', dC.c && !dC.d && !dC.mist && !dC.on, dC);
done();
process.exit();
