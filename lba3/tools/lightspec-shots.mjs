// LIGHTING-SPEC (docs/lba-maturity/LIGHTING-SPEC-BUILT.md): matched before/after pictures at the game camera and the
// counts at each spot, for the stage sheets (tools/lightspec-sheet.py).
//   SERVE=1 TAG=before QUERY=weather=1 node tools/lightspec-shots.mjs <out dir>                the game as it is
//   SERVE=1 TAG=after  QUERY='weather=1&light=new' node tools/lightspec-shots.mjs <out dir>    the new lighting
//   ONLY=office,house  some spots; Q=high,low the presets (default high,low); STRIP=1 also a few frames walked (moving check)
// One browser, 1280 x 720, weather off (the tests' boot: noon, clear), a new game; each spot set the same way in both runs
// (story state by flags, positions and headings fixed, the guard pinned on his round). Per spot and preset: one frame's
// draw calls and triangles (the whole composer frame), the programs in all and the ones first made at the spot, the real
// lights that light the frame (pool lamps lit, the sun, the sky fill), textures and geometries in memory.
// Automated runtime only (SwiftShader): the pictures show the look; no number here is a GPU's time.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'before', ONLY = process.env.ONLY?.split(','), QS = (process.env.Q || 'high,low').split(',');
const SPOTS1 = [
  // Twinsen's house: the family room where a new game starts
  ['house', { room: 'house', t: 1.5 }],
  // the house by its north windows (the window light's pools on the floor)
  ['house2', { room: 'house', hero: [1001.6, -1.2, Math.PI], t: 1.5 }],
  // an area not yet staged, entered straight from a staged one: it must be today's light exactly (identity profile)
  ['cellar', { room: 'cellar', t: 1.5 }],
  // out of the front door: the street, the play camera behind him (toward the town, then turned round)
  ['street', { door: 'outdoor', a: Math.PI, t: 1.5 }],
  ['street2', { door: 'outdoor', a: 0.6, t: 1.5 }],
  // the square by the well
  ['square', { at: [-42, 4, Math.PI], t: 1.5 }],
  // the harbour quay
  ['harbour', { at: [-118, 40, 0.22], t: 1.5 }],
  // the lighthouse's headland at the weather's golden hour (needs weather=1 in the query, both runs): the low sun from
  // the east on the faces turned to the camera
  ['lighthouse', { at: [-100, 97, -2.29], phase: 0.79, t: 1.5 }],
  // the same place turned round, towards the low sun (its disc over the sea): his back now away from it
  ['turn', { at: [-100, 97, 1.22], phase: 0.79, t: 1.5 }],
  // the Project office, Zoé's mini-mission (story file chapter1.js, startZoe): Zoé crouched by the first desk, the guard
  // on his round by the table (last: from here on the hero is Zoé)
  ['office', { zoe: true, hero: [-2.7, -3.3, 2.6], hide: true, guard: [2.3, -2.5, -Math.PI / 2 - 0.25], t: 1.2 }],
  // the same room, the guard's torch at her: she is at the east desks, he faces her from the table's corner
  ['office2', { zoe: true, hero: [3.0, 0.9, -2.4], guard: [0.9, -1.6, 0.75], t: 1.2 }],
  // chapter 10's office part (throttle.js startZoe), by state, Low only: checked, not for the sheet (chapter 10)
  ['office10', { ch10: true, q: ['low'], t: 1.5 }],
];
// SET=2: P201's skies and stage 2 (the well, Zeelich). phase: the weather's day (both runs: the old light shows its own
// palette at that hour; the new, its sky state: 0.3 noon, 0.74 golden, 0.835 sunset, 0.92 night); rain: the weather's
// rain forced (wet ground); near: Settings → Camera distance Near (the play camera that sees the horizon)
const SPOTS2 = [
  ['harbour-sunset', { at: [-118, 40, 0.22], phase: 0.835, near: true, t: 1.5 }],
  ['harbour-night', { at: [-118, 40, 0.22], phase: 0.92, near: true, t: 1.5 }],
  ['square-rain-night', { at: [-42, 4, Math.PI], phase: 0.92, rain: true, near: true, t: 2 }],
  ['square-rain-day', { at: [-42, 4, Math.PI], phase: 0.3, rain: true, near: true, t: 2 }],
  ['street-noon', { door: 'outdoor', a: 0.6, phase: 0.3, near: true, t: 1.5 }],
  ['lighthouse-golden', { at: [-100, 97, -2.29], phase: 0.74, t: 1.5 }],
  ['well', { room: 'well', t: 1.5 }],
  ['zeelich-day', { room: 'zeelich', zphase: 0.3, near: true, t: 2 }],
  ['zeelich-sunset', { room: 'zeelich', zphase: 0.835, near: true, t: 2 }],
  ['zeelich-night', { room: 'zeelich', zphase: 0.92, near: true, t: 2 }],
];
// SET=3: stage 3 (Desert Island, the Hamalayi, the rooms' fallback, the underground); before ?light=old, after the new
// light with ?light=s3 until the stage is the default
const SPOTS3 = [
  // the user (29.11): the lamps light their surroundings at night: Citadel's square, the harbour, a street of lamps,
  // Port Ludo, Zeelich's street, the Hamalayi
  ['square-night', { at: [-42, 4, Math.PI], phase: 0.92, near: true, t: 2 }],
  ['harbour-night', { at: [-118, 40, 0.22], phase: 0.92, near: true, t: 1.5 }],
  ['street-night', { door: 'outdoor', a: Math.PI, phase: 0.92, near: true, t: 1.5 }],
  ['portludo-night', { room: 'desert', hero: [3300, 5, Math.PI / 2], phase: 0.92, near: true, t: 2 }],
  ['zeelich-night', { room: 'zeelich', zphase: 0.92, near: true, t: 2 }],
  ['hamalayi-night', { room: 'hamalayi', phase: 0.92, near: true, t: 2 }],
  ['desert-noon', { room: 'desert', phase: 0.3, near: true, t: 2 }],
  ['desert-golden', { room: 'desert', phase: 0.74, near: true, t: 2 }],
  ['desert-night', { room: 'desert', phase: 0.92, near: true, t: 2 }],
  ['hamalayi-noon', { room: 'hamalayi', phase: 0.3, near: true, t: 2 }],
  ['hamalayi-sunset', { room: 'hamalayi', phase: 0.835, near: true, t: 2 }],
  ['office', { room: 'office', t: 1.5 }],
  ['tavern', { room: 'tavern', t: 1.5 }],
  ['buhall', { room: 'buhall', t: 1.5 }],
  ['cellar', { room: 'cellar', t: 1.5 }],
  ['sewer', { room: 'sewer', t: 1.5 }],
  ['c3shaft', { room: 'c3shaft', t: 1.5 }],
  ['workshop', { room: 'workshop', t: 1.5 }],
];
// SET=4 (the user's sheet-3 notes): the night not too dark, the twilight, the weather over the hours (wx: the weather's
// own state, forced on Twinsun: clear, haze, rain, wind, storm; the Hamalayi shows its rain as snow, Desert Island its
// haze), the underground readable
const SPOTS4 = [
  ['square-night', { at: [-42, 4, Math.PI], phase: 0.93, near: true, t: 2 }],
  ['zeelich-night', { room: 'zeelich', zphase: 0.93, near: true, t: 2 }],
  ['harbour-dusk', { at: [-118, 40, 0.22], phase: 0.865, near: true, t: 1.5 }],
  ['street-dusk', { door: 'outdoor', a: Math.PI, phase: 0.865, near: true, t: 1.5 }],
  ['square-rain-dusk', { at: [-42, 4, Math.PI], phase: 0.865, wx: 'rain', rain: true, near: true, t: 2 }],
  ['harbour-storm-sunset', { at: [-118, 40, 0.22], phase: 0.8, wx: 'storm', rain: true, near: true, t: 2 }],
  ['harbour-misty-morning', { at: [-118, 40, 0.22], phase: 0.12, wx: 'haze', near: true, t: 2 }],
  ['desert-haze', { room: 'desert', phase: 0.3, wx: 'haze', near: true, t: 2 }],
  ['hamalayi-snow-sunset', { room: 'hamalayi', phase: 0.8, wx: 'rain', near: true, t: 2 }],
  ['cellar', { room: 'cellar', t: 1.5 }],
  ['c3shaft', { room: 'c3shaft', t: 1.5 }],
];
// SET=5 (the user: "every area … its own unique weather, atmosphere and lighting"): each area at its best hour and weather
const SPOTS5 = [
  ['citadel-mist-morning', { at: [-118, 40, 0.22], phase: 0.12, wx: 'haze', near: true, t: 2 }],
  ['citadel-shower', { door: 'outdoor', a: Math.PI, phase: 0.3, wx: 'rain', rain: true, near: true, t: 2 }],
  ['desert-heat-haze', { room: 'desert', phase: 0.3, wx: 'haze', near: true, t: 2 }],
  ['desert-night-kesh', { room: 'desert', hero: [3326, 3, Math.PI / 2], phase: 0.93, near: true, t: 2 }],
  ['hamalayi-blizzard', { room: 'hamalayi', phase: 0.3, wx: 'storm', near: true, t: 2 }],
  ['zeelich-dusk', { room: 'zeelich', zphase: 0.865, near: true, t: 2 }],
  ['otringal-golden', { room: 'isle_otringal', zphase: 0.74, near: true, t: 2 }],
  ['knartas-smoke', { room: 'isle_knartas', zphase: 0.3, zwx: 'overcast', near: true, t: 2 }],
  ['mosquibee-golden', { room: 'isle_mosquibee', zphase: 0.74, near: true, t: 2 }],
  ['celebration-dusk', { room: 'isle_celebration', zphase: 0.865, near: true, t: 2 }],
  ['undergas-mist', { room: 'isle_undergas', zphase: 0.3, zwx: 'mist', near: true, t: 2 }],
  ['platform-haze', { room: 'isle_platform', zphase: 0.3, zwx: 'gusts', near: true, t: 2 }],
  ['orchard-morning', { room: 'isle_orchard', zphase: 0.12, near: true, t: 2 }],
  ['oldwatch-sunset', { room: 'isle_oldwatch', zphase: 0.835, near: true, t: 2 }],
  ['liftdock-noon', { room: 'isle_liftdock', zphase: 0.3, near: true, t: 2 }],
  ['ballastra', { room: 'ballastra', t: 2, near: true }],
  ['workshop', { room: 'workshop', t: 1.5 }],
  ['tavern', { room: 'tavern', t: 1.5 }],
  ['office', { room: 'office', t: 1.5 }],
  ['butemple', { room: 'butemple', t: 1.5 }],
  ['cschool', { room: 'cschool', t: 1.5 }],
  ['asylum', { room: 'asylum', t: 1.5 }],
];
// SET=6 (WET-205, P216: the wet ground's puddles and sky reflection, ?wet205=1): Citadel's square, a lane, the harbour in
// pinned rain at noon and dusk (the default Far camera, as played), one Near view (the reflection), and dry (both identical)
const SPOTS6 = [
  ['square-noon-wet', { at: [-42, 4, Math.PI], phase: 0.3, rain: true, t: 2 }],
  ['square-dusk-wet', { at: [-42, 4, Math.PI], phase: 0.865, rain: true, t: 2 }],
  ['lane-noon-wet', { at: [-41.5, 24, -0.2], phase: 0.3, rain: true, t: 2 }],
  ['lane-golden-wet', { at: [-41.5, 24, -0.2], phase: 0.74, rain: true, t: 2 }],
  ['harbour-noon-wet', { at: [-118, 40, 0.22], phase: 0.3, rain: true, t: 2 }],
  ['harbour-dusk-wet', { at: [-118, 40, 0.22], phase: 0.865, rain: true, t: 2 }],
  ['square-near-wet', { at: [-42, 4, Math.PI], phase: 0.3, rain: true, near: true, t: 2 }],
  ['street-noon-wet', { door: 'outdoor', a: 0.6, phase: 0.3, rain: true, t: 2 }],
  ['square-noon-dry', { at: [-42, 4, Math.PI], phase: 0.3, t: 2 }],
  ['harbour-dusk-dry', { at: [-118, 40, 0.22], phase: 0.865, t: 2 }],
];
const SPOTS = process.env.SET === '6' ? SPOTS6 : process.env.SET === '5' ? SPOTS5 : process.env.SET === '4' ? SPOTS4 : process.env.SET === '3' ? SPOTS3 : process.env.SET === '2' ? SPOTS2 : SPOTS1;
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine');
// (TITLE=1: the title fly-over; TITLE_PHASES=0.835,0.92: at those hours of the weather's day, ?weather=1)
if (process.env.TITLE) for (const ph of (process.env.TITLE_PHASES || '0.3').split(',')) {
  await ev((ph) => { const G = game; if (G.weather?.enabled()) G.weather.setPhase(+ph, 'twinsun'); for (let i = 0; i < 20; i++) G.step(1 / 30); G.renderer.render(); }, ph);
  await page.screenshot({ path: path.join(OUT, `title${ph === '0.3' ? '' : '-' + ph}-${TAG}.png`), timeout: 600000 });
}
await menu(page, 'new');
await ev(() => { window.__seen = new Set(game.renderer.renderer.info.programs.map((p) => p.id)); });
// (the title screen, before New Game in the first run: the most sky the game shows; TITLE=1)

const res = {};
// (written after every spot, so a crashed run keeps what it measured; ONLY= runs add to the file)
const IF = path.join(OUT, `info-${TAG}.json`), old = fs.existsSync(IF) ? JSON.parse(fs.readFileSync(IF, 'utf8')).res : {};
const save = () => fs.writeFileSync(IF, JSON.stringify({ tag: TAG, query: process.env.QUERY || '', res: { ...old, ...res }, errs: errs.slice(0, 20) }, null, 1));
const quality = (q) => ev((q) => { const G = game; if (G.settings.quality === q && !G.settings.qualityAuto) return; G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); G.step(0.5); }, q);
for (const [name, s] of SPOTS) {
  if (ONLY && !ONLY.includes(name)) continue;
  await ev((s) => {
    const G = game, h = G.hero, f = G.flags;
    // (with ?weather=1: clear, pinned, at the spot's phase of the day — noon unless given; noon and clear is the weather's
    //  neutral, exactly the picture with the weather off)
    if (G.weather?.enabled()) {
      G.weather.force(s.wx || (s.rain ? 'rain' : 'clear'), 0, 'twinsun'); G.weather.setPhase(s.phase ?? 0.3, 'twinsun');
      G.weather.force(s.zwx || 'clear', 0, 'zeelich'); G.weather.setPhase(s.zphase ?? 0.3, 'zeelich');
    }
    if (window.__ls?.sky) window.__ls.sky.wetPin = s.rain ? 1 : 0;   // (rain spots: the ground as after a while of rain)
    if (G.settings.camDist !== (s.near ? 'near' : 'far')) { G.settings.camDist = s.near ? 'near' : 'far'; G.applySettings(); }
    if (s.zoe) {
      const ch = G.story.chapters.find((c) => c.key === 'project') || G.story.cur?.();
      if (!f.c1_zoeStart) { Object.assign(f, { c1_started: true, c1_home: true, c1_arrived: true, c1_task: true, c1_water: true, c1_tour: true, c1_needZoe: true });
        G.flags.chapterKey = 'project'; G.flags.chapter = G.story.chapters.indexOf(ch); G.story.refreshCast(); ch.startZoe(); }
      P.settle();
      if (G.room?.id !== 'projoffice') G.enterRoom('projoffice', null, true, true);
      const w = ch.watcher;
      h.pos.set(1300 + s.hero[0], G.physics.groundAt(1300 + s.hero[0], s.hero[1]), s.hero[1]); h.angle = s.hero[2];
      if (w) { const n = w.npc; w.patrol = [[1300 + s.guard[0], s.guard[1]]]; w.wp = 0; w.waitT = 1e9; w.glance = false; w.suspicion = s.hide ? 0 : 0.5;
        n.pos.set(1300 + s.guard[0], G.physics.groundAt(1300 + s.guard[0], s.guard[1]), s.guard[1]); n.angle = s.guard[2]; }
      window.__pin = () => { if (!w) return; const n = w.npc; n.angle = s.guard[2]; w.suspicion = s.hide ? 0 : 0.5; if (s.hide) G.input.keys.add('Space'); else G.input.keys.delete('Space'); };
    } else if (s.ch10) {
      window.__pin = null; P.settle();
      const ch = G.story.chapters.find((c) => c.key === 'throttle');
      G.flags.chapterKey = 'throttle'; G.flags.chapter = G.story.chapters.indexOf(ch); G.story.refreshCast(); ch.startZoe();
      for (let i = 0; i < 300 && G.trans; i++) G.step(1 / 30);
      P.settle();
    } else if (s.room) { window.__pin = null; P.settle(); if (G.room?.id !== s.room) G.enterRoom(s.room, null, true, true); if (s.hero) { h.pos.set(s.hero[0], G.physics.groundAt(s.hero[0], s.hero[1]), s.hero[1]); h.angle = s.hero[2]; } }
    else if (s.door) { window.__pin = null; if (G.room) G.exitRoom(G.doorStep(G.story.exitTo(s.door)), true, true); h.angle = s.a; }
    else { window.__pin = null; if (G.room) G.exitRoom({ x: s.at[0], z: s.at[1], a: s.at[2] }, true, true); else { h.pos.set(s.at[0], G.physics.groundAt(s.at[0], s.at[1]), s.at[1]); } h.angle = s.at[2]; }
    G.bench?.setCamera?.('follow');
    if (G.camRig) { G.camRig.yaw = h.angle + Math.PI; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.(); }
    for (let i = 0; i < Math.round((s.t ?? 1.5) * 30); i++) { window.__pin?.(); G.step(1 / 30); }
  }, s);
  for (const q of s.q || QS) {
    await quality(q);
    const r = await ev(async () => {
      const G = game, Rr = G.renderer.renderer;
      for (let i = 0; i < 6; i++) { window.__pin?.(); G.step(1 / 30); }
      window.__pin?.(); G.step(0); G.renderer.render();
      Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const i = Rr.info; Rr.info.autoReset = true;
      const fresh = []; for (const p of i.programs) if (!window.__seen.has(p.id)) { window.__seen.add(p.id); fresh.push(p.name); }
      let lamps = 0; for (const l of G.lightPool.lights) if (l.intensity > 0) lamps++;
      const real = []; G.scene.traverse((o) => { if (o.isLight && !o.userData.pool && o.visible && o.intensity > 0 && !o.userData.poolSource) real.push(o.type); });
      return { room: G.room?.id || 'citadel', q: G.settings.quality, calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, newHere: fresh, lampsLit: lamps, lampSlots: G.lightPool.lights.length, otherLights: real, textures: i.memory.textures, geometries: i.memory.geometries, pr: Rr.getPixelRatio(), size: [Rr.domElement.width, Rr.domElement.height], ls: window.__ls?.info?.() ?? null, wetU: window.__ls?.sky?.wetU ? Array.from(window.__ls.sky.wetU.slice(0, 4)).map((v) => +v.toFixed(3)) : null };
    });
    const nm = `${name}-${q}-${TAG}`;
    res[nm] = r; console.log(nm, JSON.stringify(r)); save();
    await page.screenshot({ path: path.join(OUT, nm + '.png'), timeout: 600000 });
  }
  if (process.env.STRIP && (name === 'street' || name === 'office')) {
    // the moving check: a few frames walked, one picture every 10 frames (a pop or a jump shows between them)
    for (let k = 0; k < 4; k++) {
      await ev(() => { const G = game; P.hold?.('ArrowUp'); for (let i = 0; i < 10; i++) { window.__pin?.(); G.step(1 / 30); } P.release?.(); });
      await page.screenshot({ path: path.join(OUT, `${name}-strip${k}-${TAG}.png`), timeout: 600000 });
    }
  }
  await quality(QS[0]);
}
save();
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 2000));
await browser.close();
