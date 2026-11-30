// ISLES-204 (docs/lba-maturity/ISLES-204.md): each Zeelich isle its own weather mix; Ballastra's hours.
//   node tests/isles204.mjs            (SERVE=1 to serve the folder itself)
// Part 1, `?nocine&weather=1&isles204=old` (the switch off; on by default since 30.11): Ballastra has no weather region and no hours (as before); landing on an
//   isle draws nothing.
// Part 2, `?nocine&weather=1&isles204=1`:
//   - landing on Knartas / the Orchard (alternately, not pinned) draws the isle's own weather: always one of its mix's
//     states, recorded as the place; tallied (logged); landing under a black hold (a loading screen) draws when it
//     lifts, under a hold in view (a cutscene) not at all (clear stands); a story hold still pins clear on an isle;
//     force() still pins
//   - Ballastra at noon, clear: its light exactly its env's (sun, sky fill, fog, flat sky, sea colours as built), no lamp
//     pools shown, no dome
//   - Ballastra at night: the sky state 'night', lamp sites found (> 0) and their pools/halos shown, the lamps' gain up,
//     the dome shown, the sea darker; the same in the Arch District and the Water Gardens
//   - a Ballastra room at night: only the night's fade (its light lower than at noon), no pools added
//   - entered again (harbour → room → harbour → arches → harbour, twice, after a first round): no program added, the geometry count back where
//     it was (no accumulation); after a quality switch High → Low → High the lamp sites the same, still lit
//   - he walks on the harbour at night (the weather and the hour never touch the physics)
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
let { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);

// ---------------------------------------------------------------- 1. the switch off
await open(page, '?nocine&weather=1&isles204=old&weatherseed=5'); await menu(page, 'new');
const off = await ev(() => {
  const G = game; P.settle();
  G.enterRoom('ballastra', null, true, true); for (let i = 0; i < 30; i++) G.step(1 / 30);
  G.weather.setPhase(0.93, 'twinsun'); for (let i = 0; i < 10; i++) G.step(1 / 30);
  const a = { region: G.weather.info().region, sky: window.__ls.info().sky, dome: G.env.clouds.visible, sun: +G.env.sun.intensity.toFixed(3) };
  G.enterRoom('isle_knartas', null, true, true); for (let i = 0; i < 10; i++) G.step(1 / 30);
  return { ...a, place: G.weather.info().place };
});
console.log('off:', JSON.stringify(off));
check('switch off: Ballastra has no weather region and no hours (its light at "night" as at noon, no dome); an isle draws nothing', off.region === null && !off.dome && off.sun === 2.45 && off.place == null, off);

// ---------------------------------------------------------------- 2. the switch on (a fresh profile: part 1's save would
// change what New Game shows)
await browser.close();
({ browser, page } = await launch({ width: 960, height: 540 }));
await open(page, '?nocine&weather=1&isles204=1&weatherseed=5'); await menu(page, 'new');
const isl = await ev(async () => {
  const G = game, W = G.weather; P.settle();
  const { ISLE_MIX } = await import('/src/game/weather.js');
  W.unforce('zeelich');
  const tally = { isle_knartas: {}, isle_orchard: {} }, bad = [];
  for (let n = 0; n < 12; n++) {
    const id = n % 2 ? 'isle_orchard' : 'isle_knartas';
    G.enterRoom(id, null, true, true); for (let i = 0; i < 4; i++) G.step(1 / 30);
    const I = W.info();
    tally[id][I.state] = (tally[id][I.state] || 0) + 1;
    if (I.held) (tally.held ||= []).push([n, I.held, G.state, G.room?.id]);
    if (I.place !== id || !(I.state in ISLE_MIX[id].arrive)) bad.push([id, I.place, I.state]);
  }
  // a landing while a hold is in force (a loading screen, a cutscene): drawn at its first free frame
  const pend = [];
  for (let n = 0; n < 6; n++) {
    const id = n % 2 ? 'isle_orchard' : 'isle_knartas';
    W.hold('landing', true); G.enterRoom(id, null, true, true); for (let i = 0; i < 4; i++) G.step(1 / 30);
    const h = W.info(); W.release('landing'); for (let i = 0; i < 2; i++) G.step(1 / 30);
    const I = W.info(); pend.push([id, h.held, h.state, I.state]); if (!(I.state in ISLE_MIX[id].arrive)) bad.push(['pending', id, I.state]);
  }
  // a landing under a hold in view (a cutscene, a story beat): its released clear stands, no draw
  const inView = [];
  for (let n = 0; n < 4; n++) {
    const id = n % 2 ? 'isle_orchard' : 'isle_knartas';
    W.hold('beat', false); G.enterRoom(id, null, true, true); for (let i = 0; i < 4; i++) G.step(1 / 30);
    W.release('beat'); for (let i = 0; i < 2; i++) G.step(1 / 30); inView.push(W.info().state);
  }
  W.hold('test'); for (let i = 0; i < 200; i++) G.step(1 / 30);
  const held = W.info().state; W.release('test');
  W.force('overcast', 0, 'zeelich'); G.enterRoom('isle_knartas', null, true, true); G.enterRoom('isle_orchard', null, true, true); for (let i = 0; i < 4; i++) G.step(1 / 30);
  const forced = W.info().state; W.unforce('zeelich');
  return { tally, bad, held, forced, pend, inView, nonClear: pend.filter((x) => x[3] !== 'clear').length + Object.values(tally).reduce((a, t) => a + (Array.isArray(t) ? 0 : Object.entries(t).filter(([k]) => k !== 'clear').reduce((b, [, v]) => b + v, 0)), 0) };
});
console.log('isles:', JSON.stringify(isl));
check('landing on an isle draws its own weather: always a state of its mix, the place recorded (Knartas and the Orchard, 12 landings and 6 more under a hold, drawn when it lifts); not all clear', isl.bad.length === 0 && isl.nonClear > 0, isl);
check('a landing under a hold in view (a cutscene, a story beat): no draw, its released clear stands (4 landings)', isl.inView.every((x) => x === 'clear'), isl.inView);
check('a story hold still pins clear on an isle; a forced state stays pinned across landings', isl.held === 'clear' && isl.forced === 'overcast', isl);

const AT = () => {
  const G = game, e = G.env, hx = (c) => '#' + c.getHexString(), r3 = (v) => +v.toFixed(3);
  let shown = 0; G.room?.group?.traverse((o) => { if ((o.name === 'lampPools' || o.name === 'lampHalos') && o.visible) shown++; });
  let sea = null; G.room?.group?.traverse((o) => { if (!sea && o.name === 'bl_sea') { const U = o.material.uniforms; sea = [hx(U.uDeep.value), hx(U.uShallow.value), hx(U.uSky.value)]; } });
  const R = G.renderer.renderer, ls = window.__ls.info();
  return { room: G.room?.id, sky: ls.sky, sites: ls.lampSites, gain: ls.lamps, shown, dome: e.clouds.visible, sun: [hx(e.sun.color), r3(e.sun.intensity)], hemi: [hx(e.hemi.color), hx(e.hemi.groundColor), r3(e.hemi.intensity)],
    fog: [hx(e.fog.color), r3(e.fog.near), r3(e.fog.far)], bg: hx(G.scene.background), sea, programs: R.info.programs.length, geos: R.info.memory.geometries, env: G.room?.env };
};
const bal = await ev((AT) => {
  const G = game, W = G.weather, A = new Function('return (' + AT + ')()'); P.settle();
  const go = (id, phase) => { W.force('clear', 0, 'twinsun'); W.setPhase(phase, 'twinsun'); if (G.room?.id !== id) G.enterRoom(id, null, true, true); for (let i = 0; i < 30; i++) G.step(1 / 30); G.renderer.render(); return A(); };
  const r = {};
  r.noon = go('ballastra', 0.3);
  r.night = go('ballastra', 0.93);
  r.arches = go('bl_arches', 0.93);
  r.gardens = go('bl_gardens', 0.93);
  r.orenNoon = go('bl_oren', 0.3);
  r.orenNight = go('bl_oren', 0.93);
  const loop = () => { go('bl_shed', 0.93); go('ballastra', 0.93); go('bl_arches', 0.93); go('ballastra', 0.93); };
  loop(); r.night2 = A();
  const p0 = [G.renderer.renderer.info.programs.length, G.renderer.renderer.info.memory.geometries];
  for (let k = 0; k < 2; k++) loop();
  r.reentry = A();
  for (const q of ['low', 'high']) { G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); for (let i = 0; i < 10; i++) G.step(1 / 30); G.renderer.render(); }
  r.again = A();
  r.p0 = p0;
  // a walk on the harbour at night
  P.settle(); const h = G.hero, x0 = h.pos.x, z0 = h.pos.z; for (let i = 0; i < 15; i++) P.holdFor(['ArrowUp'], 0.1); r.state = G.state;
  r.walked = +Math.hypot(h.pos.x - x0, h.pos.z - z0).toFixed(2); r.y = +h.pos.y.toFixed(2);
  for (const k in r) if (r[k]?.env) { r[k].env = { sunI: r[k].env.sunI, hemiI: r[k].env.hemiI, fog: r[k].env.fog, sun: r[k].env.sun, hemiSky: r[k].env.hemiSky, hemiGround: r[k].env.hemiGround, fogRange: r[k].env.fogRange }; }
  return r;
}, AT.toString());
console.log('ballastra:', JSON.stringify(bal).slice(0, 4000));
const n = bal.noon, e = n.env;
check("Ballastra at noon, clear: its light exactly its own env's (sun, sky fill, flat sky) and its sea as built; no dome, no lamp pools",
  n.sky === 'noon' && n.sun[1] === e.sunI && n.hemi[2] === e.hemiI && n.sun[0] === e.sun && n.hemi[0] === e.hemiSky && n.hemi[1] === e.hemiGround && n.fog[1] === e.fogRange[0] && n.fog[2] === e.fogRange[1] && !n.dome && n.shown === 0 && n.sea?.join() === '#2a7e88,#68c6b2,#d6e8e8', n);
for (const [k, r] of [['the harbour', bal.night], ['the Arch District', bal.arches], ['the Water Gardens', bal.gardens]]) {
  check(`Ballastra at night, ${k}: the night sky with the dome, its lamps found and their pools and halos shown, the lamps' gain up`, r.sky === 'night' && r.dome && r.sites > 0 && r.shown === 2 && r.gain > 2, { sky: r.sky, dome: r.dome, sites: r.sites, shown: r.shown, gain: r.gain });
}
check('the harbour sea is darker at night', bal.night.sea && bal.night.sea[0] !== n.sea[0], { noon: n.sea, night: bal.night.sea });
check("a Ballastra room at night: only the night's fade (its light lower than at noon), no pools added", bal.orenNight.sky === 'night' && bal.orenNight.sun[1] < bal.orenNoon.sun[1] && bal.orenNight.hemi[2] < bal.orenNoon.hemi[2] && bal.orenNight.shown === 0, { noon: [bal.orenNoon.sun, bal.orenNoon.hemi], night: [bal.orenNight.sun, bal.orenNight.hemi], shown: bal.orenNight.shown });
check('entered again twice (a room, the Arch District, back): no program added, the geometries back where they were (no accumulation)',
  bal.reentry.programs === bal.p0[0] && bal.reentry.geos <= bal.p0[1], { p0: bal.p0, reentry: [bal.reentry.programs, bal.reentry.geos] });
check('after a quality switch High → Low → High: the night, the same lamp sites, their pools and halos shown', bal.again.sky === 'night' && bal.again.sites === bal.night2.sites && bal.again.shown === 2, { again: [bal.again.sky, bal.again.sites, bal.again.shown] });
check('he walks on the harbour at night (the hour never touches the physics)', bal.walked > 1 && bal.y > -1, { walked: bal.walked, y: bal.y, state: bal.state });

await browser.close();
done();
