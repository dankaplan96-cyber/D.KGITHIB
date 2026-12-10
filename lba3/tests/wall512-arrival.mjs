// WALL512-ARRIVAL (testers 5.12, itch "Falling into the ocean right after exiting door (stairs issue)", 2482cfd5-image.jpg:
// out of the Keysclover tunnel's north door onto the fort's stair landing, 1.2 m over the sea, and on down into it). The
// door carried him on: the walk through the fade went on at full speed through the black settle frames after the swap,
// its look-ahead for a ledge was 8 frames (0.12 m at 144 fps), and the speed he came in with (Classic's forward speed,
// the walk's velocity) was still his when the screen cleared. main.js WALL512: the walk stops while the screen is black
// and looks 0.6 m ahead (and to either side) at any frame rate, and he stands still when the scene is there.
//   A  every room's every exit, taken by keys in the running game (Classic, Athletic: Up held at a run from 1.2 m out,
//      released as the screen fades), then 4 s with no input: on the ground, never in the sea, never a fall, and where
//      the screen cleared (within 0.8 m). Exits the story holds shut now are listed, not judged.
//   B  the tester's door (the tunnel's north door, its small-key door open): at 30, 60 and 144 fps, Normal and Athletic,
//      Classic and Modern: the same
//   C  the same door in real time (the page's own frames, SwiftShader: long frames, so the black settle frames run)
//   D  a campaign save (FIXTURE, default base-15) loads by Continue, and from it the same door by keys
// With WALL512=old (?wall512=old) the same, for the before. ONLY=room,room limits A. SERVE=1 answers this checkout.
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const OLD = process.env.WALL512 === 'old';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const FIXTURE = process.env.FIXTURE || 'base-15';
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));

const { browser, page } = await launch({ width: 640, height: 360 });
page.setDefaultTimeout(1800000);
await open(page, '?nocine' + (OLD ? '&wall512=old' : ''));
await menu(page, 'new');
await page.evaluate(() => {
  const G = window.game, H = G.hero;
  P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, kc_door_fort: true }); H.hasBall = true; G.story.applyFlags?.(); P.settle();
  G.settings.controls = 'classic'; G.applySettings?.();
  const falls = (window.__falls = []);
  const rf = H.respawnFromFall.bind(H);
  H.respawnFromFall = (...a) => { falls.push([+H.pos.x.toFixed(2), +H.pos.y.toFixed(2), +H.pos.z.toFixed(2)]); return rf(...a); };
  // an exit taken by keys: the approach found, Up held at dt steps until the screen fades, then no input
  // (a later story state for a room, on and off: the Arch District's canal let down by the spill, as story/ballastra.js
  //  syncArches does in that chapter)
  const PREP = { spill: (on) => { G.regions.ensure('bl_arches', 'wall512'); G.rooms.bl_arches?.arches?.canal?.setLevel(on ? 1 : 0, true); } };
  window.TAKE = (id, ei, { dt = 1 / 60, beh = 'athletic', ctl = 'classic', prep = null } = {}) => {
    const PH = G.physics, I = G.input, WF = -0.35;
    P.release(); G.trans = null; G.state = 'play';
    if (prep) PREP[prep](true);
    try { return take(id, ei, dt, beh, ctl, PH, I, WF); } finally { if (prep) PREP[prep](false); }
  };
  const take = (id, ei, dt, beh, ctl, PH, I, WF) => {
    if (H.dead) { H.dead = false; H.deathT = 0; } H.hp = Math.max(H.hp, 8);
    G.regions.ensure(id, 'wall512'); G.enterRoom(id, null, true, true); G.step(0.2);
    const R = G.room, e = R?.exits?.[ei];
    if (!R || R.id !== id || !e) return { skip: 'no room' };
    const gy = PH.groundAt(e.x, e.z, (e.y ?? H.pos.y) + 1);
    const inTrig = (x, z) => R.exits.some((q) => Number.isFinite(q.r) && Math.hypot(x - q.x, z - q.z) < q.r + 0.05);
    const probe = { pos: H.pos.clone(), radius: H.radius, onGround: true, vy: 0 };
    let start = null;
    for (const d of [1.2, 1.6, 0.9, 2.2]) {
      for (let k = 0; k < 24 && !start; k++) {
        const a = (k / 24) * Math.PI * 2, x = e.x + Math.sin(a) * (e.r + d), z = e.z + Math.cos(a) * (e.r + d), y = PH.groundAt(x, z, gy + 0.6);
        if (!(Math.abs(y - gy) < 0.6) || PH.blockedAt(x, z, y, H.radius + 0.05) || inTrig(x, z)) continue;
        // the way in on foot (physics.move in 0.1 m steps) to the trigger
        probe.pos.set(x, y, z); probe.onGround = true; let ok = false;
        const L = Math.hypot(e.x - x, e.z - z), n = Math.ceil(L / 0.1);
        for (let i = 1; i <= n; i++) { const tx = x + (e.x - x) * i / n, tz = z + (e.z - z) * i / n; PH.move(probe, tx - probe.pos.x, tz - probe.pos.z); if (Math.hypot(probe.pos.x - tx, probe.pos.z - tz) > 0.05) break; probe.pos.y = PH.groundAt(tx, tz, probe.pos.y + 0.5); if (Math.hypot(tx - e.x, tz - e.z) < e.r - 0.1) { ok = true; break; } }
        if (ok) start = { x, y, z, a: Math.atan2(e.x - x, e.z - z) };
      }
      if (start) break;
    }
    if (!start) return { skip: 'no way to the exit on foot' };
    G.settings.controls = ctl; H.behaviour = beh;
    H.pos.set(start.x, start.y, start.z); H.prevPos.copy(H.pos); H.angle = start.a; H.resetMotion(); H.vy = 0; H.onGround = true; H.stuckAt = null;
    G.doorCool = 0; G.exitRefused = null; G.step(0.05, dt);
    H.angle = start.a;
    const k = ctl === 'classic' ? ['ArrowUp'] : (() => { const yaw = H.inputYaw({ x: 0, y: 1 }, G), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), dx = Math.sin(start.a), dz = Math.cos(start.a), my = dx * fx + dz * fz, mx = dx * rx + dz * rz, o = []; if (my > 0.38) o.push('ArrowUp'); if (my < -0.38) o.push('ArrowDown'); if (mx > 0.38) o.push('ArrowRight'); if (mx < -0.38) o.push('ArrowLeft'); return o; })();
    for (const c of k) I.keys.add(c);
    let t = 0;
    while (!G.trans && t < 3 && G.state === 'play') { G.step(dt, dt); t += dt; }
    const inSpeed = +Math.hypot(H.vel.x, H.vel.y).toFixed(2), fwd = +(H.fwdSpeed || 0).toFixed(2);
    P.release();
    if (!G.trans) return { skip: G.exitRefused ? 'refused by the story' : G.state !== 'play' ? `state ${G.state}` : 'no exit fired', inSpeed };
    let n = 0; while ((G.trans || G.state === 'loading') && n < 3000) { G.step(dt, dt); n++; }
    const f0 = window.__falls.length, at = { x: H.pos.x, y: H.pos.y, z: H.pos.z }, to = G.room?.id ?? 'citadel';
    let air = 0, water = false, low = H.pos.y;
    for (let i = 0; i < Math.round(4 / dt); i++) {
      G.step(dt, dt);
      if (!H.onGround) air += dt;
      const gi = PH.groundInfo(H.pos.x, H.pos.z, H.pos.y + 0.3);
      if ((gi.h < WF && !gi.brick && H.pos.y < WF + 0.2) || H.swimming || H.inWater) water = true;
      low = Math.min(low, H.pos.y);
    }
    const moved = Math.hypot(H.pos.x - at.x, H.pos.z - at.z);
    return { to, inSpeed, fwd, arrive: [+at.x.toFixed(2), +at.y.toFixed(2), +at.z.toFixed(2)], end: [+H.pos.x.toFixed(2), +H.pos.y.toFixed(2), +H.pos.z.toFixed(2)], moved: +moved.toFixed(2), drop: +(at.y - low).toFixed(2), air: +air.toFixed(2), water, fell: window.__falls.length > f0, ground: H.onGround, dead: !!H.dead, state: G.state };
  };
  window.BAD = (r) => !r.skip && (r.water || r.fell || !r.ground || r.dead || r.moved > 0.8 || r.drop > 0.6);
});

// ---------------------------------------------------------------- A: every room's every exit
// (a room the story lets him into only in a later state is left in that state: Mags's house, on the Arch District's
//  lower walkway, which is flooded and boarded off until the spill, arches.js boards and story/ballastra.js bl_spill —
//  before it, out of her door is the canal, a state no player reaches)
const STATE = { bl_mags: 'spill' };
const list = await page.evaluate((only) => {
  const G = window.game, out = [];
  for (const id of G.regions.of.keys()) {
    if (G.regions.centreOf(id)?.outdoor || (only && !only.includes(id))) continue;
    try { const R = G.regions.ensure(id, 'wall512') || G.rooms[id]; (R?.exits || []).forEach((e, i) => { if (Number.isFinite(e.r)) out.push([id, i, e.to || e.room || '?']); }); } catch (err) { out.push([id, -1, 'build failed: ' + err.message]); }
  }
  return out;
}, ONLY);
log(`A ${list.length} exits`);
const rowsA = [];
for (const [id, i, to] of list) {
  if (i < 0) { rowsA.push({ id, to, skip: to }); continue; }
  const r = await page.evaluate(([id, i, prep]) => { try { return window.TAKE(id, i, { prep }); } catch (e) { return { skip: 'error ' + e.message }; } }, [id, i, STATE[id] || null]);
  rowsA.push({ id, ei: i, to, ...r });
  if (r.skip) log(`  ${id}#${i} → ${to}: ${r.skip}`); else if (await page.evaluate((r) => window.BAD(r), r)) log(`  BAD ${id}#${i} → ${to}`, r);
}
const taken = rowsA.filter((r) => !r.skip), badA = [];
for (const r of taken) if (await page.evaluate((r) => window.BAD(r), r)) badA.push(r);
log('A summary', { exits: rowsA.length, taken: taken.length, skipped: rowsA.length - taken.length, bad: badA.length });
check(`A1 ${taken.length} room exits taken by keys at a run (of ${rowsA.length}; the rest held shut or out of reach now, listed above): each arrival on firm ground and still there after 4 s with no input (no sea, no fall, under 0.8 m)`, badA.length === 0 && taken.length > 20, { bad: badA.slice(0, 6) });

// ---------------------------------------------------------------- B: the tester's door at three frame rates
const kc = list.find(([id, , to]) => id === 'kc_tunnel' && to === 'kc-fort-n');
const rowsB = [];
if (kc) for (const dt of [1 / 30, 1 / 60, 1 / 144]) for (const beh of ['normal', 'athletic']) for (const ctl of ['classic', 'modern']) {
  const r = await page.evaluate(([id, i, o]) => window.TAKE(id, i, o), [kc[0], kc[1], { dt, beh, ctl }]);
  rowsB.push({ fps: Math.round(1 / dt), beh, ctl, ...r });
}
for (const r of rowsB) log(`  B ${r.fps} fps ${r.beh} ${r.ctl}`, r);
const badB = []; for (const r of rowsB) if (r.skip || await page.evaluate((r) => window.BAD(r), r)) badB.push(r);
check(`B1 out of the tunnel's north door onto the fort's stair landing, ${rowsB.length} ways (30/60/144 fps, Normal/Athletic, Classic/Modern): on the landing, never in the sea, still after 4 s`, !!kc && rowsB.length === 12 && badB.length === 0, { bad: badB.slice(0, 4) });

// ---------------------------------------------------------------- C: the same door in real time
const C = await page.evaluate(async ([id, i]) => {
  const G = window.game, PH = G.physics, H = G.hero, I = G.input;
  P.release(); G.regions.ensure(id, 'wall512'); G.enterRoom(id, null, true, true); G.step(0.2);
  const e = G.room.exits[i];
  G.settings.controls = 'classic'; H.behaviour = 'athletic';
  // (the approach as TAKE found it: from inside the tunnel, east of the door)
  const x = e.x + e.r + 1.4, z = e.z, y = PH.groundAt(x, z, H.pos.y + 1);
  H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = Math.atan2(e.x - x, e.z - z); H.resetMotion(); G.doorCool = 0;
  I.keys.add('ArrowUp');
  let t = 0; while (!G.trans && t < 3) { G.step(1 / 60, 1 / 60); t += 1 / 60; }
  I.keys.clear();
  if (!G.trans) return { skip: 'no exit fired' };
  const f0 = window.__falls.length, t0 = performance.now(), held = [];
  G.testFreeze = false;
  let at = null, water = false, air = false;
  await new Promise((res) => {
    const tick = () => {
      if (G.trans?.held) held.push(1);
      if (!G.trans && !at) at = { x: H.pos.x, y: H.pos.y, z: H.pos.z, t: performance.now() };
      if (at) { const gi = PH.groundInfo(H.pos.x, H.pos.z, H.pos.y + 0.3); if (gi.h < -0.35 && !gi.brick && H.pos.y < -0.15) water = true; if (!H.onGround) air = true; }
      if (at && performance.now() - at.t > 4000) res(); else if (performance.now() - t0 > 60000) res(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  G.testFreeze = true;
  if (!at) return { skip: 'the scene did not clear in 60 s' };
  return { to: G.room?.id ?? 'citadel', heldFrames: held.length, arrive: [+at.x.toFixed(2), +at.y.toFixed(2), +at.z.toFixed(2)], end: [+H.pos.x.toFixed(2), +H.pos.y.toFixed(2), +H.pos.z.toFixed(2)], moved: +Math.hypot(H.pos.x - at.x, H.pos.z - at.z).toFixed(2), water, air, fell: window.__falls.length > f0, ground: H.onGround };
}, kc ? [kc[0], kc[1]] : ['kc_tunnel', 0]);
log('C', C);
check('C1 the same door in real time (the page\'s own frames, its black settle frames run): on the landing after 4 s, never off the ground, no sea, no fall', !C.skip && !C.water && !C.fell && !C.air && C.ground && C.moved < 0.8, C);

// ---------------------------------------------------------------- D: a campaign save loads, and the door from it
const fx = JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${FIXTURE}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), fx);
const D = await page.evaluate(async ([id, i]) => {
  const G = window.game;
  G.testFreeze = false; G.trans = null; G.startContinue();
  const t0 = performance.now();
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) await new Promise((r) => setTimeout(r, 200));
  G.testFreeze = true; G.step(0.3); P.settle();
  const loaded = { state: G.state, room: G.room?.id ?? 'citadel', chapter: G.flags.chapterKey, flags: Object.keys(G.flags).length, onGround: G.hero.onGround };
  G.flags.kc_door_fort = true; G.story.applyFlags?.(); P.settle();
  const r = window.TAKE(id, i, { dt: 1 / 60, beh: 'athletic', ctl: 'classic' });
  return { loaded, r, bad: window.BAD(r) };
}, kc ? [kc[0], kc[1]] : ['kc_tunnel', 0]);
log('D', D);
check(`D1 the campaign save ${FIXTURE} loads by Continue (in play, its chapter's flags)`, D.loaded.state === 'play' && D.loaded.flags > 10, D.loaded);
check('D2 from that save, out of the tunnel\'s north door by keys at a run: on the landing after 4 s, no sea, no fall', !D.r.skip && !D.bad, D.r);

done();
await browser.close();
