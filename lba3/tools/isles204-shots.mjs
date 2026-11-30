// ISLES-204 (docs/lba-maturity/ISLES-204.md): matched before/after pictures and counts for the contact sheet
// (tools/isles204-sheet.py) and the probe checks.
//   SERVE=1 TAG=before QUERY=weather=1             node tools/isles204-shots.mjs <out dir>   the game as it is
//   SERVE=1 TAG=after  QUERY='weather=1&isles204=1' node tools/isles204-shots.mjs <out dir>   the switch on
//   ONLY=a,b some spots; Q=high,low the presets of the draw spots (default high)
// One browser, 1280 x 720, High, a new game; the weather pinned at the spot's hour and state on both planets (Ballastra
// runs on Twinsun's clock). Per spot: draws by pass (three.js renderBufferDirect calls: main, shadow — the mean of 6
// drawn frames), triangles, programs (in all, and first made at the spot), textures, geometries, the lighting
// controller's info (sky state, lamp sites, lamps' gain), the weather's info, and the light's values (sun, sky fill,
// fog, Ballastra's sea) for the noon identity check. Automated runtime only (SwiftShader): no number here is a GPU's time.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'before', ONLY = process.env.ONLY?.split(','), QS = (process.env.Q || 'high').split(',');
const AFTER = /isles204=1/.test(process.env.QUERY || '');
// Ballastra: phase = Twinsun's day (0.15 morning, 0.3 noon, 0.74 golden hour, 0.8 sunset, 0.865 the blue hour, 0.93 night)
// Zeelich isles: zwx = the state shown (before: clear, the street's commonest; after: the isle's typical state), noon
const SPOTS = [
  ['bal-morning', { room: 'ballastra', phase: 0.15 }],
  ['bal-noon', { room: 'ballastra', phase: 0.3, draws: true }],
  ['bal-golden', { room: 'ballastra', phase: 0.74 }],
  ['bal-sunset', { room: 'ballastra', phase: 0.8 }],
  ['bal-dusk', { room: 'ballastra', phase: 0.865 }],
  ['bal-night', { room: 'ballastra', phase: 0.93, draws: true }],
  ['arches-noon', { room: 'bl_arches', phase: 0.3, draws: true }],
  ['arches-night', { room: 'bl_arches', phase: 0.93, draws: true }],
  ['gardens-noon', { room: 'bl_gardens', phase: 0.3, draws: true }],
  ['gardens-night', { room: 'bl_gardens', phase: 0.93, draws: true }],
  ['oren-noon', { room: 'bl_oren', phase: 0.3 }],
  ['oren-night', { room: 'bl_oren', phase: 0.93 }],
  // (the advisor's checks: the puzzles' mechanisms at night, and every Ballastra room at night; spot: [area, handle] —
  //  BALLASTRA.<area>.spots.<handle>, he stands 3 m off it facing it)
  ['crank-night', { room: 'ballastra', phase: 0.93, spot: ['harbor', 'crank'] }],
  ['bell-night', { room: 'bl_arches', phase: 0.93, spot: ['arches', 'bellPull'] }],
  ['gauge-night', { room: 'bl_gardens', phase: 0.93, spot: ['gardens', 'gaugeUpper'] }],
  ['shed-night', { room: 'bl_shed', phase: 0.93 }],
  ['mags-night', { room: 'bl_mags', phase: 0.93 }],
  ['pump-night', { room: 'bl_pump', phase: 0.93 }],
  ['cradles-night', { room: 'bl_cradles', phase: 0.93 }],
  ['tunnel-night', { room: 'bl_tunnel', phase: 0.93 }],
  ['kiln-night', { room: 'bl_kiln', phase: 0.93 }],
  ['house-night', { room: 'bl_house', phase: 0.93 }],
  ['zeelich', { room: 'zeelich', zwx: 'clear', draws: true }],
  ['otringal', { room: 'isle_otringal', zwx: 'clear' }],
  ['knartas', { room: 'isle_knartas', zwx: 'overcast', draws: true }],
  ['mosquibee', { room: 'isle_mosquibee', zwx: 'mist' }],
  ['celebration', { room: 'isle_celebration', zwx: 'overcast' }],
  ['undergas', { room: 'isle_undergas', zwx: 'mist' }],
  ['platform', { room: 'isle_platform', zwx: 'mist' }],
  ['liftdock', { room: 'isle_liftdock', zwx: 'mist' }],
  ['orchard', { room: 'isle_orchard', zwx: 'gusts', draws: true }],
  ['oldwatch', { room: 'isle_oldwatch', zwx: 'gusts', draws: true }],
];
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine');
await menu(page, 'new');
await ev(() => { window.__seen = new Set(game.renderer.renderer.info.programs.map((p) => p.id)); });
const res = {};
const IF = path.join(OUT, `info-${TAG}.json`), old = fs.existsSync(IF) ? JSON.parse(fs.readFileSync(IF, 'utf8')).res : {};
const save = () => fs.writeFileSync(IF, JSON.stringify({ tag: TAG, query: process.env.QUERY || '', res: { ...old, ...res }, errs: errs.slice(0, 20) }, null, 1));
const quality = (q) => ev((q) => { const G = game; if (G.settings.quality === q && !G.settings.qualityAuto) return; G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); G.step(0.5); }, q);
const measure = () => ev(async () => {
  const G = game, Rr = G.renderer.renderer;
  for (let i = 0; i < 6; i++) G.step(1 / 30);
  G.step(0); G.renderer.render();
  const n = { main: 0, shadow: 0 }, orig = Rr.renderBufferDirect.bind(Rr);
  Rr.renderBufferDirect = (cam, scene, ...a) => { n[scene ? 'main' : 'shadow']++; return orig(cam, scene, ...a); };
  Rr.info.autoReset = false; Rr.info.reset();
  for (let i = 0; i < 6; i++) { G.step(1 / 30); G.renderer.render(); }
  const i = Rr.info; Rr.info.autoReset = true; Rr.renderBufferDirect = orig;
  const fresh = []; for (const p of i.programs) if (!window.__seen.has(p.id)) { window.__seen.add(p.id); fresh.push(p.name); }
  let lamps = 0; for (const l of G.lightPool.lights) if (l.intensity > 0) lamps++;
  const e = G.env, hx = (c) => '#' + c.getHexString(), r3 = (v) => +v.toFixed(3);
  let pools = 0; (G.room?.group || G.world?.root)?.traverse?.((o) => { if ((o.name === 'lampPools' || o.name === 'lampHalos') && o.visible) pools++; });
  let sea = null; G.room?.group?.traverse?.((o) => { if (!sea && o.name === 'bl_sea') { const U = o.material.uniforms; sea = [hx(U.uDeep.value), hx(U.uShallow.value), hx(U.uSky.value)]; } });
  return {
    room: G.room?.id || 'citadel', q: G.settings.quality, main: Math.round(n.main / 6), shadow: Math.round(n.shadow / 6), tris: Math.round(i.render.triangles / 6),
    programs: i.programs.length, newHere: fresh, lampsLit: lamps, lampSlots: G.lightPool.lights.length, lampMeshesShown: pools, textures: i.memory.textures, geometries: i.memory.geometries,
    ls: window.__ls?.info?.() ?? null, wx: G.weather?.info?.() ?? null,
    light: { sun: [hx(e.sun.color), r3(e.sun.intensity)], hemi: [hx(e.hemi.color), hx(e.hemi.groundColor), r3(e.hemi.intensity)], fog: [hx(e.fog.color), r3(e.fog.near), r3(e.fog.far)], dome: e.clouds.visible, bg: G.scene.background?.isColor ? hx(G.scene.background) : null, shadowK: r3(e.sun.shadow.intensity ?? 1), sea },
  };
});
for (const [name, s] of SPOTS) {
  if (ONLY && !ONLY.includes(name)) continue;
  const z = s.zwx ? (AFTER ? s.zwx : 'clear') : 'clear';
  await ev(async ([s, z]) => {
    const G = game, h = G.hero;
    const { BALLASTRA } = s.spot ? await import('/src/game/ballastra/common.js') : {};
    if (G.weather?.enabled()) {
      G.weather.force('clear', 0, 'twinsun'); G.weather.setPhase(s.phase ?? 0.3, 'twinsun');
      G.weather.force(z, 0, 'zeelich'); G.weather.setPhase(s.zphase ?? 0.3, 'zeelich');
    }
    if (window.__ls?.sky) window.__ls.sky.wetPin = 0;
    if (G.settings.camDist !== 'near') { G.settings.camDist = 'near'; G.applySettings(); }
    P.settle(); if (G.room?.id !== s.room) G.enterRoom(s.room, null, true, true);
    if (s.hero) { h.pos.set(s.hero[0], G.physics.groundAt(s.hero[0], s.hero[1]), s.hero[1]); h.angle = s.hero[2]; }
    if (s.spot) {
      const q = BALLASTRA[s.spot[0]]?.spots?.[s.spot[1]];
      if (q) { const c = G.room.center, dx = c.x - q.x, dz = c.z - q.z, L = Math.hypot(dx, dz) || 1, x = q.x + (dx / L) * 3, zz = q.z + (dz / L) * 3;
        h.pos.set(x, G.physics.groundAt(x, zz), zz); P.face(q.x, q.z); }
    }
    G.bench?.setCamera?.('follow');
    if (G.camRig) { G.camRig.yaw = h.angle + Math.PI; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.(); }
    for (let i = 0; i < 60; i++) G.step(1 / 30);
  }, [s, z]);
  for (const q of s.draws ? QS : [QS[0]]) {
    await quality(q);
    const r = await measure();
    const nm = `${name}-${q}-${TAG}`;
    res[nm] = { ...r, shown: z }; console.log(nm, JSON.stringify({ main: r.main, shadow: r.shadow, programs: r.programs, newHere: r.newHere, sky: r.ls?.sky, lampSites: r.ls?.lampSites, lamps: r.ls?.lamps, meshes: r.lampMeshesShown, wx: r.wx?.shown, place: r.wx?.place, light: r.light })); save();
    if (q === QS[0]) await page.screenshot({ path: path.join(OUT, `${name}-${TAG}.png`), timeout: 600000 });
  }
  await quality(QS[0]);
}
save();
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 2000));
await browser.close();
