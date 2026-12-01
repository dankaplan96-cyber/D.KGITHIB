// LIFTCAM-244 (P244, the user: "when the lift finishes, the screen jumps"; src/engine/camera.js handBack). The camera at
// a lift's arrival, per drawn frame (60 fps, no render): how far it moved (m) and how far its view turned (degrees, the
// angle between two frames' view directions), over the arrival (3 frames before the stop to 45 after it), during the
// ride (after its first 15 frames) and after the hand-back (frames 46–90 after the stop). Each ride twice on one page,
// the hand-back eased (the default) and as before (?liftcam244=old's state: camRig.easeBack = false): the same ride,
// the same frames in the scene, the same first frame of play.
//   A  Citadel, the harbour cargo lift and the headland hoist (LIFTS-69), up and down, in each camera: Fixed (lba,
//      Classic keys), Follow (Classic), Free (Modern, as a pad sets it). On the deck, E by keys
//   B  the same lifts, Free + Modern and Follow + Classic: a direction held from the stop on for 0.8 s moves him to the
//      same place eased or not (the controls' heading is the camera's own, not the eased view)
//   C  the Hamalayi rope lift by hand (story/hamlift.js, chapter 7: base-10): down and up in each camera
//   D  Citadel's street lift up out of the sewers (story/sewers.js, staged: the ride started as its exit starts it)
//   E  ?liftcam244=old: the switch read from the URL (camRig.easeBack false), the harbour lift's arrival as before
//   F  eased, from eight start views per lift, stop and camera (Fixed, Follow: his facing; Free: the orbit's heading): the
//      worst frame of the arrival, and how far the scenery's keep-out moved the eased view (it once jumped 4.5 m where the
//      way round crossed the headland's edge)
// ONLY=ABCDE (F on request: ONLY=F). SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, URL0 } from './lib/boot.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const ONLY = (process.env.ONLY || 'ABCDE').toUpperCase();
// (F: m, ° a frame at most. Fixed swings up to 110° round him at 16 m in 0.6 s; Follow up to 90°, its worst measured
//  frame 6.3°, against 60–90° in one frame uneased)
const BAR_F = { lba: [1.6, 8], follow: [0.8, 8], free: [0.2, 2] };
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CAMWALK = path.join(HERE, 'lib/camwalk.js');
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const MODES = [['lba', 'classic'], ['follow', 'classic'], ['free', 'modern']];

// ---- the page's helpers (window.LC)
const helpers = () => {
  const G = window.game, I = G.input, cam = G.camera, rig = G.camRig;
  const V = cam.position.constructor;
  const r3 = (v) => +v.toFixed(3);
  window.LC = {
    // the camera and the controls as Settings sets them (the device's own choice off: the keys would undo it)
    mode: (camera, controls) => { G.settings.autoControls = 'off'; G.settings.camera = camera; G.settings.controls = controls; G.applySettings(); rig.cut = false; return rig.mode; },
    ease: (on) => { rig.easeBack = on; return rig.easeBack; },
    // E (or nothing: `start` already began it); then drawn frames until `after` frames past the stop. Per frame the
    // camera's step and turn, the state, his distance from the camera. `hold`: a key held from the stop on, 0.8 s
    rec: (o = {}) => {
      const { after = 90, maxS = 14, hold = null, tapE = true, start = null } = o;
      const h = G.hero, F = [];
      if (tapE) { I.taps.add('KeyE'); G.step(1 / 60); }
      if (start) start();
      const p0 = cam.position.clone(), d0 = cam.getWorldDirection(new V());
      let rode = false, arr = -1, held = false;
      for (let i = 0; i < maxS * 60; i++) {
        if (hold && arr >= 0 && !held) { I.keys.add(hold); held = true; }
        if (hold && held && arr >= 0 && F.length - arr >= 48) I.keys.delete(hold);
        G.frame(1 / 60, false);
        const p = cam.position.clone(), d = cam.getWorldDirection(new V());
        const step = p.distanceTo(p0), turn = Math.acos(Math.max(-1, Math.min(1, d.dot(d0)))) * 180 / Math.PI;
        p0.copy(p); d0.copy(d);
        const st = G.state, on = st === 'cutscene';
        if (on) rode = true;
        if (rode && arr < 0 && st === 'play') arr = F.length;
        F.push({ step, turn, st, mode: rig.why?.mode, near: Math.hypot(p.x - h.pos.x, p.y - (h.pos.y + 1.0), p.z - h.pos.z) });
        if (arr >= 0 && F.length - arr > after) break;
      }
      I.keys.delete(hold);
      const W = (a, b) => F.slice(Math.max(0, a), Math.max(0, b));
      const mx = (L, k) => r3(Math.max(0, ...L.map((f) => f[k])));
      const ride = W(15, arr < 0 ? F.length : arr), at = W(arr - 3, arr + 46), tail = W(arr + 46, arr + 91);
      const top = (L, k) => [...L].map((f, i) => [r3(f[k]), i - 3]).sort((a, b) => b[0] - a[0]).slice(0, 3);
      return {
        arr, scene: F.filter((f) => f.st === 'cutscene').length, frames: F.length,
        ride: { step: mx(ride, 'step'), turn: mx(ride, 'turn') },
        at: { step: mx(at, 'step'), turn: mx(at, 'turn'), near: r3(Math.min(99, ...at.map((f) => f.near))), topStep: top(at, 'step'), topTurn: top(at, 'turn'), mode: at[3]?.mode },
        tail: { step: mx(tail, 'step'), turn: mx(tail, 'turn') },
        hero: [r3(h.pos.x), r3(h.pos.y), r3(h.pos.z)], heroA: r3(h.angle), yaw: r3(rig.yaw), state: G.state,
      };
    },
    settle: (s = 1.2) => { for (let t = 0; t < s; t += 1 / 60) G.frame(1 / 60, false); },
  };
};
const prep = async (page) => { await page.addScriptTag({ path: CAMWALK }); await page.evaluate(() => CW.setup()); await page.evaluate(helpers); };
const ev = (page, f, a) => page.evaluate(f, a);
// (a pair's verdict: eased, the arrival's worst frame well under the old one's, or both already small; nothing at the
//  blend's end; the ride itself untouched — the same frames in the scene, play from the same frame)
const R = [];
const judge = (tag, o, n) => {
  const small = o.at.step <= 0.12 && o.at.turn <= 1.5;
  const better = small ? n.at.step <= Math.max(0.12, o.at.step + 0.02) && n.at.turn <= Math.max(1.5, o.at.turn + 0.2) : n.at.step <= Math.max(0.12, o.at.step * 0.35) && n.at.turn <= Math.max(1.5, o.at.turn * 0.35);
  const same = o.scene === n.scene && o.arr === n.arr && o.pick === n.pick;
  R.push([tag, o.at.step, n.at.step, o.at.turn, n.at.turn, o.ride.step, n.ride.step, n.tail.step, n.tail.turn, n.at.near]);
  check(`${tag}: arrival before ${o.at.step} m / ${o.at.turn}° a frame, after ${n.at.step} m / ${n.at.turn}°; the ride the same (${n.scene} frames in the scene)`, better && same && n.state === 'play', { old: o, new: n });
};

// ---------------------------------------------------------------- A, B: Citadel's two lifts
if (ONLY.includes('A') || ONLY.includes('B') || ONLY.includes('D')) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(600000);
  await open(page, '?nocine'); await menu(page, 'new'); await prep(page);
  // (out on Citadel: its lifts are built the first time he is there)
  await ev(page, () => { CW.place({ x: -73.6, z: 24.2, a: Math.PI }); game.step(0.5); return game.story.l69.list.length; });
  // a ride from a stop, staged the same way each time: the deck at stop `at`, he set on its middle facing `a`, the camera
  //  mode set and settled; then E by keys
  const ride = (id, at, a, camera, controls, ease, hold = null) => ev(page, ([id, at, a, camera, controls, ease, hold]) => {
    const L = game.story.l69.lift(id);
    if (L.at !== at || L.move) { L.go(at); for (let i = 0; i < 600 && L.move; i++) game.step(1 / 60); }
    CW.place({ x: L.pos.x, z: L.pos.z, y: L.pos.y, a });
    LC.mode(camera, controls); LC.ease(ease); LC.settle(1.5);
    return { pick: game.findInteractable()?.label ?? null, ...LC.rec({ hold }) };
  }, [id, at, a, camera, controls, ease, hold]);
  const lifts = [['harbour', Math.PI], ['headland', -Math.PI / 2]];
  if (ONLY.includes('A')) {
    for (const [id, a] of lifts) for (const [camera, controls] of MODES) for (const at of [0, 1]) {
      const o = await ride(id, at, a, camera, controls, false), n = await ride(id, at, a, camera, controls, true);
      log(`${id} ${at ? 'down' : 'up'} ${camera}`, { old: o.at, new: n.at });
      judge(`A ${id} ${at ? 'down' : 'up'}, ${camera}`, o, n);
    }
  }
  if (ONLY.includes('B')) {
    for (const [id, a] of lifts) for (const [camera, controls, key] of [['free', 'modern', 'ArrowUp'], ['follow', 'classic', 'ArrowUp'], ['free', 'modern', 'ArrowLeft']]) {
      const o = await ride(id, 0, a, camera, controls, false, key), n = await ride(id, 0, a, camera, controls, true, key);
      const d = Math.hypot(o.hero[0] - n.hero[0], o.hero[1] - n.hero[1], o.hero[2] - n.hero[2]);
      check(`B ${id} up, ${camera} + ${controls}, ${key} held from the stop: he ends where he did before (${d.toFixed(3)} m apart), the controls' heading the same`, d < 0.05 && Math.abs(o.yaw - n.yaw) < 0.02 && o.arr === n.arr, { old: [o.hero, o.yaw], new: [n.hero, n.yaw] });
    }
  }
  if (ONLY.includes('D')) {
    // the street lift up out of the sewers: staged as sewers.js's onExitRoom starts it (he on the hatch's deck in the lane)
    for (const [camera, controls] of MODES) {
      const r = [];
      for (const ease of [false, true]) r.push(await ev(page, ([camera, controls, ease]) => {
        const S = game.story.sewers, H = S.hatches[0];
        CW.place({ x: H.x, z: H.z, a: 0 });
        LC.mode(camera, controls); LC.ease(ease); LC.settle(1.5);
        return LC.rec({ tapE: false, start: () => { S.endRide(); S.startRide('up', H); } });
      }, [camera, controls, ease]));
      log(`sewer lift up ${camera}`, { old: r[0].at, new: r[1].at });
      judge(`D the street lift up out of the sewers (staged), ${camera}`, r[0], r[1]);
    }
  }
  await browser.close();
}

// ---------------------------------------------------------------- C: the Hamalayi rope lift by hand (chapter 7)
if (ONLY.includes('C')) {
  const fx = fs.readFileSync(path.join(HERE, 'fixtures/campaign/base-10.save.json'), 'utf8').replace(/http:\/\/localhost:\d+/g, new URL(URL0).origin);
  const F = path.join(os.tmpdir(), `liftcam244-${process.pid}.json`); fs.writeFileSync(F, fx);
  const { browser, page } = await launch({ width: 960, height: 540, storageState: F });
  fs.unlinkSync(F);
  page.setDefaultTimeout(600000);
  await open(page, '?nocine'); await menu(page, 'continue');
  await ev(page, () => { for (let i = 0; i < 120 && (game.state !== 'play' || game.trans); i++) { game.step(0.1); if (game.state === 'dialog') game.input.taps.add('KeyE'); } });
  await page.addScriptTag({ path: CAMWALK }); await ev(page, helpers);
  for (const [camera, controls] of MODES) for (const down of [true, false]) {
    const r = [];
    for (const ease of [false, true]) r.push(await ev(page, ([camera, controls, ease, down]) => {
      const L = game.regions.built('hamalayi').lift, HL = game.story.hlife.lift;
      // (the platform where the ride starts: at the top to go down, at the foot to go up; L.ride(up))
      const want = down ? L.y1 : L.y0;
      if (Math.abs(L.y - want) > 0.01) { L.ride(down, [], null); for (let i = 0; i < 1800 && Math.abs(L.y - want) > 0.01; i++) game.step(1 / 60); }
      // (the first placement after the load can land before the lift is offered: placed again until it is)
      for (let k = 0; k < 3; k++) {
        CW.place({ x: L.pad.x, z: L.pad.z, y: L.y + 0.08, a: 0, room: 'hamalayi' });
        HL.idle = 0; LC.settle(0.3);
        if (game.findInteractable()?.kind === 'ham238') break;
      }
      LC.mode(camera, controls); LC.ease(ease); LC.settle(1.0);
      return { pick: game.findInteractable()?.label ?? null, ...LC.rec({ maxS: 30 }) };
    }, [camera, controls, ease, down]));
    log(`hamalayi ${down ? 'down' : 'up'} ${camera}`, { old: r[0].at, new: r[1].at, pick: r[1].pick });
    judge(`C the Hamalayi rope lift ${down ? 'down' : 'up'}, ${camera}`, r[0], r[1]);
  }
  await browser.close();
}

// ---------------------------------------------------------------- F: eight start views each
if (ONLY.includes('F')) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(900000);
  await open(page, '?nocine'); await menu(page, 'new'); await prep(page);
  const r = await ev(page, () => {
    const G = game, rig = G.camRig, ko = rig._keepOut.bind(rig); let kmax = 0;
    rig._keepOut = (p, look, ...a) => { const x = p.x, y = p.y, z = p.z, out = ko(p, look, ...a); if (rig._hb) kmax = Math.max(kmax, Math.hypot(p.x - x, p.y - y, p.z - z)); return out; };
    CW.place({ x: -73.6, z: 24.2, a: Math.PI }); G.step(0.5);
    const res = [];
    for (const id of ['harbour', 'headland']) for (const at of [0, 1]) for (const [camera, controls] of [['lba', 'classic'], ['follow', 'classic'], ['free', 'modern']]) for (let j = 0; j < 8; j++) {
      const L = G.story.l69.lift(id), a = j * Math.PI / 4;
      if (L.at !== at || L.move) { L.go(at); for (let i = 0; i < 600 && L.move; i++) G.step(1 / 60); }
      CW.place({ x: L.pos.x, z: L.pos.z, y: L.pos.y, a: camera === 'free' ? Math.PI : a });
      LC.mode(camera, controls); LC.ease(true);
      if (camera === 'free') { LC.settle(0.2); rig.yaw = a; }
      LC.settle(1.5); kmax = 0;
      const o = LC.rec({ after: 46 });
      res.push({ id, at, camera, j, step: o.at.step, turn: o.at.turn, keep: +kmax.toFixed(3), state: o.state });
    }
    rig._keepOut = ko;
    return res;
  });
  for (const camera of ['lba', 'follow', 'free']) {
    const L = r.filter((x) => x.camera === camera), w = L.reduce((m, x) => (x.step > m.step ? x : m), L[0]), t = Math.max(...L.map((x) => x.turn)), [bs, bt] = BAR_F[camera];
    check(`F ${camera}: eased from ${L.length} start views (both lifts, both stops): the worst arrival frame ${w.step} m (${w.id} ${w.at ? 'down' : 'up'}, view ${w.j}), ${t}° (≤ ${bs} m, ≤ ${bt}°), the keep-out asked for at most ${Math.max(...L.map((x) => x.keep))} m (raw, its trials included: eased in, not drawn as is)`, w.step <= bs && t <= bt && L.every((x) => x.state === 'play'), L.map((x) => [x.id[0], x.at, x.j, x.step, x.turn, x.keep]));
  }
  await browser.close();
}

// ---------------------------------------------------------------- E: the switch from the URL
if (ONLY.includes('E')) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(600000);
  await open(page, '?nocine&liftcam244=old'); await menu(page, 'new'); await prep(page);
  const r = await ev(page, () => {
    CW.place({ x: -73.6, z: 24.2, a: Math.PI }); game.step(0.5);
    const L = game.story.l69.lift('harbour'), off = game.camRig.easeBack;
    CW.place({ x: L.pos.x, z: L.pos.z, y: L.pos.y, a: Math.PI });
    LC.mode('follow', 'classic'); LC.settle(1.5);
    return { off, ...LC.rec() };
  });
  check(`E ?liftcam244=old: the hand-back off (easeBack ${r.off}), the harbour lift's arrival cut as before (${r.at.step} m / ${r.at.turn}° a frame)`, r.off === false && r.state === 'play' && r.at.step > 3, r.at);
  await browser.close();
}

if (R.length) {
  console.log('\nper ride: arrival step m old → new | turn ° old → new | ride step old / new | after the blend step, turn | nearest m');
  for (const x of R) console.log(`${x[0].padEnd(52)} ${String(x[1]).padStart(6)} → ${String(x[2]).padEnd(6)} | ${String(x[3]).padStart(6)} → ${String(x[4]).padEnd(6)} | ${x[5]} / ${x[6]} | ${x[7]}, ${x[8]} | ${x[9]}`);
}
done();
