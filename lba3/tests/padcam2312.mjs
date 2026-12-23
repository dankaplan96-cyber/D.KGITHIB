// PADCAM-2312 (registry row 446; src/engine/padcam2312.js): the pad on Desert Island, Modern with the Free camera, by a virtual
// standard gamepad, 60 frames a second, chapter 4 (base-07-dig). PART=1 (default all).
//  1  the line held through a door (?padcam2312=old-line): the stick, or the arrows, that took him through is held on 4 s after the
//     scene changed: he keeps his way (15°) and is not back where he came from: Port Ludo's School, S40, the Hacienda and the
//     School's own inner door, in and out, the view behind him and turned 130°. Then in Free: let go and pushed again, or turned
//     60°, the stick reads the view; the view turned by the right stick meanwhile steers him and takes the line back to itself
//     Follow and Fixed walk to the same places as with the old switch, to the centimetre
//     the old switch: the School sends him straight back in, S40 turns him more than 90°
//  2  R3 with nothing to lock (?padcam2312=old-r3), and Enter with ?padcam2312=enter (without it Enter moves nothing in Free and
//     Follow, nor does a scene's own recenter()): from any heading the view is behind him within 0.35 s, eased (no
//     step over 15° a frame), one way round, the shorter, never in anything solid; his back to a house, it ends clear of it
//     and sees him; a stick held meanwhile does not turn him, one pushed meanwhile takes him where the view ends; Free, and
//     Follow walking toward the view; a lock-on, a room and Fixed as before; the old switch: nothing moves
//  3  L3 and Q (?padcam2312=old-l3) go through three distances: Free 9.5 → 13 → 7 → 9.5 m, Follow from Settings' own (Far) to
//     near, medium and far again, without a jolt or a frame in anything solid; kept through a door in and out, nothing in a room,
//     nothing written to the settings, a new choice in Settings taken from there, frame by frame as with the old switch; Fixed its two as before; the old switch: nothing
//  4  the left stick's dead zone (?padcam2312=old-dead), Modern: 3, 5, 10, 45, 80, 85° at full tilt take him 3 … 85° off the
//     view, all round; a stick resting anywhere inside the zone, its corners too, moves nothing; full tilt is full speed and the
//     speeds between as before; the right stick and Classic as with the old switch; the old switch: 5 and 10 give 0, 80 and 85 give 90
//  5  Free by Desert's temple, 14 m high (?padcam2312=old-leap): run behind it with the view turned to and fro, the three walks of the
//     pad round, and turned once round each way at twelve spots 1.2 and 4 m off its walls: no step of the camera over 0.9 m in a
//     frame, never more than 5 m over where its arm stands, hardly a frame in anything solid; the old switch: steps of 2.5 m
//  6  Fixed with Modern (?padcam2312=old-fixed): the stick, or the arrows, held through the same doors keeps his way, in and out;
//     while the view turns by itself (Enter) he goes straight on; let go and pushed again it reads the view; a room's own angle the
//     same; Classic to the same places as with the old switch; the old switch: out of S40 the held stick turns him over 45 degrees off his way
//  7  over him where a wall leaves the Free arm no room (?padcam2312=old-over): the same turns and walks by the temple, no step over
//     0.85 m, in anything solid no more than with the old switch (2 frames of 3,330: the temple's corner), he fills the picture (under 4 m) in under 1 frame of 50 where he did in 1 of 8; a walk along
//     the wall and a fight with his back to it: up once, no bobbing, his foes in the frame; out of two houses of Citadel and down its
//     lanes, and in a room's corner, the camera as with the old switch
//  8  Free coming round behind him by itself (?padcam2312=old-return): a stick held sideways, his way does not turn and the view is
//     behind him in 5 s, softly; the stick then moved, he goes where it points in the view, with no swerve; circles, a slalom and
//     corners walked by someone who sees the view 0.12 s late, as near his path as with a view at rest; it rests while he aims, is
//     locked on, fights, stands, talks, within a second of the right stick, and when he comes toward the lens for a moment;
//     keyboard, Follow, Fixed, Classic and the setting off as with the old switch; down Citadel's lanes
//  9  Free, pushed about by a tall wall: hit from the front, the back and either side with his back to the temple's wall, by pad and by
//     keys, standing and walking off it: the arm, drawn in under 1.5 m, is eased out again: no step of the camera over 0.35 m in a frame
//     (it leapt 0.8 to 1 m as the wall made room), in nothing solid
// 10  without a pad, Follow (Classic and Modern) and Fixed with Classic: a walk by the keys, Settings' distance changed on the way,
//     Enter pressed: the camera and he in the same place on every frame, to the last digit, as with ?padcam2312=old
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const PARTS = (process.env.PART || '1,2,3,4,5,6,7,8,9,10').split(',');
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function session(q = '') {
  const { browser, page } = await launch({ width: 960, height: 540 }); const ev = (f, a) => page.evaluate(f, a);
  // (the title draws in real time until boot.mjs freezes the game, a frame more or less, up to 0.133 s of clock each: held, so that
  //  two sessions beside each other start at the same moment)
  await page.addInitScript(() => { let g; Object.defineProperty(window, 'game', { configurable: true, get: () => g, set(v) { g = v; g.advance = () => {}; } }); });
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { delete game.advance; P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, I = G.input, h = G.hero, ad = (a, b) => (((((b - a) * 180) / Math.PI + 540) % 360) + 360) % 360 - 180;
    const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    window.PAD = { connected: true, index: 0, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [PAD];
    const T = (window.T = { ad, dev: 'pad',
      stick(deg, m = 1) { const s = (deg * Math.PI) / 180; if (T.dev === 'pad') { PAD.axes[0] = m * Math.sin(s); PAD.axes[1] = -m * Math.cos(s); } else { const e = Math.round(s / (Math.PI / 4)) * (Math.PI / 4), x = Math.sin(e), y = Math.cos(e); [y > 0.3, y < -0.3, x < -0.3, x > 0.3].forEach((on, i) => (on ? I.keys.add(KEYS[i]) : I.keys.delete(KEYS[i]))); } T.at = deg; },
      toward(wa, m) { T.stick(ad(wa, Math.PI + G.camRig.yaw), m); },
      off() { PAD.axes = [0, 0, 0, 0]; for (const k of KEYS) I.keys.delete(k); },
      f(s) { for (let i = 0; i < Math.round(s * 60); i++) G.frame(1 / 60, false); },
      mode(camera, controls = 'modern', dev = 'pad') { T.dev = dev; PAD.connected = dev === 'pad'; Object.assign(G.settings, { moveAuto: 'off', camAuto: 'off', autoControls: 'off', controls, camera }); G.applySettings(); },
      put(room, x, z, a) { T.off(); G.enterRoom(room, x == null ? null : { x, z, a }, true); P.settle(); T.f(1.2); },
      drive(x, z, maxT = 12) { let t = 0; const r0 = G.room?.id; while (t < maxT && !G.trans && G.room?.id === r0) { if (G.state !== 'play') { T.off(); P.settle(); T.f(0.05); } T.toward(Math.atan2(x - h.pos.x, z - h.pos.z)); T.f(1 / 30); t += 1 / 30; } return !!G.trans; },
      // held on: from the swap, the most he turns off his way in 1 s, and whether he is ever back where he came from in 4 s
      hold() { const from = G.room?.id; let a0 = null, p0 = null, n = 0, off = 0, back = false; for (let i = 0; i < 420 && n < 240 && G.state === 'play'; i++) { G.frame(1 / 60, false); if (a0 == null && G.room?.id !== from) { a0 = h.angle; p0 = h.pos.clone(); } if (a0 != null) { n++; if (n < 60) off = Math.max(off, Math.abs(ad(a0, h.angle))); if (G.room?.id === from) back = true; } } T.off(); const o = { off: Math.round(off), back, moved: p0 ? +p0.distanceTo(h.pos).toFixed(1) : null }; T.f(0.3); P.settle(); return o; },
      door(id) { const D = G.rooms.desert, d = G.story.doors().find((x) => x.room === id && x.region === 'desert'); if (!G.rooms[id]) G.regions.ensure(id, 'enter'); const x = G.rooms[id].exits.find((e) => !e.room && G.story.exitTo(e.to)?.room === 'desert'), to = G.story.exitTo(x.to); return { d, x, to, a: Math.atan2(d.x - to.x, d.z - to.z) }; },
      in(id, turn = 0) { const { d, to, a } = T.door(id); T.put('desert', to.x, to.z, a); G.camRig.yaw += (turn * Math.PI) / 180; return T.drive(d.x, d.z) ? T.hold() : 'did not reach the door'; },
      out(id) { const { d, x } = T.door(id); if (G.room?.id !== id) T.put(id); return T.drive(x.x, x.z) ? T.hold() : 'did not reach the way out'; },
    }); });
  return { browser, ev };
}
if (PARTS.includes('1')) {
  const N = await session();
  const straight = (r) => r && r.off != null && r.off <= 15 && !r.back && r.moved > 1;
  const r1 = await N.ev(() => { const o = {}; T.mode('free'); for (const id of ['schoolfoyer', 'ih_house_s40', 'ih_hacienda']) for (const turn of [0, 130]) { o[`${id} in ${turn}`] = T.in(id, turn); o[`${id} out ${turn}`] = T.out(id); }
    T.put('schoolfoyer'); const e = game.room.exits.find((e) => e.room === 'school') || game.room.exits.find((e) => game.story.exitTo(e.to)?.room === 'school'); o['schoolfoyer > school'] = T.drive(e.x, e.z) ? T.hold() : 'did not reach'; return o; });
  check('1 Free, the pad: the stick held through each door keeps his way, in and out, and never sends him back', Object.values(r1).every(straight), r1);
  const r2 = await N.ev(() => { T.mode('free', 'modern', 'kbd'); const o = {}; for (const id of ['schoolfoyer', 'ih_house_s40']) { o[id + ' in'] = T.in(id, 130); o[id + ' out'] = T.out(id); } return o; });
  check('1 the same with the arrows (Modern on the keyboard, the Free camera)', Object.values(r2).every(straight), r2);
  const r3 = await N.ev(() => { const G = game, h = G.hero, rig = G.camRig, o = {}; T.mode('free');
    const come = () => { T.put('ih_house_s40'); const { x } = T.door('ih_house_s40'); T.drive(x.x, x.z); for (let i = 0; i < 120 && (G.trans || G.room?.id !== 'desert'); i++) T.f(1 / 60); T.f(0.3); return T.at; };
    // what the view says for a stick at `s` degrees, against where he goes
    const err = (s) => Math.round(Math.abs(T.ad(h.angle, Math.PI + rig.yaw - (s * Math.PI) / 180)));
    let s = come(); o.kept = err(s); T.off(); T.f(0.2); T.stick(s); T.f(0.8); o.letGo = err(s);
    s = come(); T.stick(s - 60); T.f(0.8); o.turned = err(s - 60); o.room = G.trans ? 'a scene change' : G.room?.id;   // (away from the door he came by)
    s = come(); const a0 = h.angle; let step = 0, a = a0; PAD.axes[2] = 0.6; for (let i = 0; i < 100; i++) { T.f(1 / 60); step = Math.max(step, Math.abs(T.ad(a, h.angle))); a = h.angle; } PAD.axes[2] = 0; T.f(0.5); o.view = { steered: Math.round(T.ad(a0, h.angle)), step: +step.toFixed(1) };
    PAD.axes[2] = 0.6; T.f(1.2); PAD.axes[2] = 0; T.f(0.5); o.view.end = err(s); T.off(); P.settle(); return o; });
  check('1 let go, or turned 60°, the stick reads the view again', r3.kept > 90 && r3.letGo <= 5 && r3.turned <= 5, r3);
  check('1 the view turned by the right stick steers him, with no jump, and takes the line back to itself', Math.abs(r3.view.steered) > 30 && r3.view.step < 15 && r3.view.end <= 5, r3.view);
  // Follow and Fixed, and Classic, beside the old switch
  const SAME = () => { const h = game.hero, o = {}; for (const [cam, ctl] of [['follow', 'modern'], ['lba', 'modern'], ['follow', 'classic']]) { T.mode(cam, ctl); T.put('ih_house_s40'); const { x } = T.door('ih_house_s40'), p = []; if (ctl === 'modern') T.drive(x.x, x.z); else { h.angle = Math.atan2(x.x - h.pos.x, x.z - h.pos.z); T.stick(0); } for (let i = 0; i < 6; i++) { T.f(0.5); p.push(+h.pos.x.toFixed(2), +h.pos.z.toFixed(2)); } T.off(); T.f(0.3); P.settle(); o[cam + ' ' + ctl] = p; } return o; };
  const same = await N.ev(SAME); await N.browser.close();
  const O = await session('&padcam2312=old-line');
  const sameOld = await O.ev(SAME), old = await O.ev(() => { T.mode('free'); T.in('schoolfoyer'); const o = { school: T.out('schoolfoyer') }; T.put('ih_house_s40'); o.s40 = T.out('ih_house_s40'); return o; });
  await O.browser.close();
  check('1 Follow, Fixed and Classic: out of S40 and on, the same places as with the old switch', JSON.stringify(same) === JSON.stringify(sameOld), { now: same, old: sameOld });
  check('1 ?padcam2312=old-line: out of the School the held stick sends him back in, out of S40 it turns him over 90°', old.school.back && old.s40.off > 90, old);
}
if (PARTS.includes('2')) {
  const R3 = () => {
    const G = game, h = G.hero, R = G.camRig, D = 180 / Math.PI, o = {}, { to, a } = T.door('ih_house_s40');
    const key = (on) => { if (T.dev === 'pad') { PAD.buttons[11].pressed = on; PAD.buttons[11].value = on ? 1 : 0; } else on ? G.input.keys.add('Enter') : G.input.keys.delete('Enter'); };
    const gap = () => T.ad(h.angle + Math.PI, R.yaw);
    const run = (secs = 1, at = null) => { const a0 = h.angle, r = { from: Math.round(gap()), secs: null, step: 0, turned: 0, back: 0, solid: 0, him: 0 }; let y = R.yaw, dir = 0; key(true);
      for (let i = 0; i < secs * 60; i++) { at?.(i); G.frame(1 / 60, false); if (i === 1) key(false); const d = T.ad(y, R.yaw); y = R.yaw; r.turned += d; r.step = Math.max(r.step, Math.abs(d)); if (Math.abs(d) > 0.3) { if (dir && Math.sign(d) !== dir) r.back++; dir = Math.sign(d); } if (r.secs == null && Math.abs(gap()) < 2) r.secs = +((i + 1) / 60).toFixed(2); if (R._solidAt(G.camera.position, 0.05)) r.solid++; r.him = Math.max(r.him, Math.abs(T.ad(a0, h.angle))); }
      r.to = Math.round(gap()); r.turned = Math.round(r.turned); r.step = +r.step.toFixed(1); r.him = Math.round(r.him); r.arm = +G.camera.position.distanceTo(h.pos).toFixed(1); r.sees = R._sees(G.camera.position, h.pos); return r; };
    for (const dev of ['pad', 'kbd']) { T.mode('free', 'modern', dev); T.put('desert');
      for (const g of [90, -130, 178]) { R.yaw = h.angle + Math.PI + g / D; T.f(1.2); o[`${dev} ${g}`] = run(); } }
    T.mode('free');
    T.put('desert'); T.stick(-90); T.f(1.2); o.held = run(1.2); T.off(); T.f(0.4);
    T.put('desert'); R.yaw = h.angle + Math.PI + 120 / D; T.f(1.2); const a0 = h.angle; o.pushed = run(1.2, (i) => i === 8 && T.stick(0)); o.pushed.off = Math.round(Math.abs(T.ad(a0, h.angle))); T.off(); T.f(0.4);
    T.put('desert', to.x, to.z, a + Math.PI); R.yaw = h.angle + Math.PI + 140 / D; T.f(1.2); o.wall = run(1.5);
    T.put('desert'); R.yaw = h.angle + Math.PI + 90 / D; T.f(1.2); R.lockOn = ((was) => { o.was = was; return () => ({ x: h.pos.x + 4, y: h.pos.y, z: h.pos.z }); })(R.lockOn); R.recenter('r3'); o.lock = !!R._back; R.lockOn = o.was; delete o.was; R.recenter(); o.scene = !!R._back;
    T.put('ih_house_s40'); { const y = R.yaw; run(0.5); o.room = +T.ad(y, R.yaw).toFixed(2); }
    T.mode('follow'); T.put('desert'); T.stick(175); T.f(1); o.follow = run(1.2); T.off(); T.f(0.4);
    T.mode('follow', 'classic', 'kbd'); T.put('desert'); h.angle += 2; T.f(0.1); R.recenter(); o.scene ||= !!R._back; key(true); T.f(1 / 60); o.enter = !!R._back; key(false); T.f(0.5);
    T.mode('lba'); T.put('desert'); T.f(1); h.angle += 2; T.f(0.3); o.fixed = []; key(true); for (let i = 0; i < 90; i++) { G.frame(1 / 60, false); if (i === 1) key(false); if (i % 15 === 0) o.fixed.push(+R.yaw.toFixed(4)); }
    return o; };
  const N = await session(), n = await N.ev(R3); await N.browser.close();
  const E = await session('&padcam2312=enter'), ent = await E.ev(R3); await E.browser.close();
  const O = await session('&padcam2312=old-r3'), old = await O.ev(R3); await O.browser.close();
  const good = (r) => r.secs != null && r.secs <= 0.35 && r.step <= 15 && r.back === 0 && r.solid === 0 && r.to === 0 && Math.abs(r.turned) <= 181;
  const swings = [...Object.entries(n).filter(([k]) => /^pad /.test(k)), ...Object.entries(ent).filter(([k]) => /^kbd /.test(k))].map(([, r]) => r);
  check('2 Free: R3, and Enter with ?padcam2312=enter, swing the view behind him within 0.35 s, eased, the shorter way, in nothing solid', swings.length === 6 && swings.every((r) => good(r) && Math.abs(Math.abs(r.turned) - Math.abs(r.from)) <= 2 && r.him === 0), swings);
  check('2 a stick held meanwhile keeps his line; one pushed meanwhile takes him where the view ends', good(n.held) && Math.abs(n.held.from) > 60 && n.held.him <= 1 && n.pushed.off <= 3, { held: n.held, pushed: n.pushed });
  check('2 his back to a house: it ends beside it, 4 m or more off, and sees him', n.wall.solid === 0 && n.wall.back === 0 && n.wall.step <= 15 && n.wall.arm >= 4 && n.wall.sees && Math.abs(n.wall.to) <= 90, n.wall);
  check('2 Follow, walking toward the view: the same, his line kept', good(n.follow) && Math.abs(n.follow.from) > 150 && n.follow.him <= 1, n.follow);
  check('2 a lock-on and a room: no swing; Fixed the same as with the old switch', !n.lock && n.room === 0 && new Set(n.fixed).size > 3 && JSON.stringify(n.fixed) === JSON.stringify(old.fixed), { lock: n.lock, room: n.room, fixed: n.fixed, old: old.fixed });
  check('2 Enter without its switch, and a scene\'s own recenter(): nothing moves in Free and Follow, as before', Object.entries(n).filter(([k]) => /^kbd /.test(k)).every(([, r]) => r.turned === 0 && r.to === r.from) && !n.enter && !n.scene && ent.enter && !ent.scene, { kbd: Object.entries(n).filter(([k]) => /^kbd /.test(k)).map(([, r]) => r.turned), follow: n.enter, scene: n.scene, switched: ent.enter });
  check('2 ?padcam2312=old-r3: nothing moves in Free', Object.entries(old).filter(([k]) => /^(pad|kbd) /.test(k)).every(([, r]) => r.turned === 0 && r.to === r.from), old);
}
if (PARTS.includes('3')) {
  const L3 = () => {
    const G = game, h = G.hero, R = G.camRig, o = {}, { to, a } = T.door('ih_house_s40'), arm = () => +G.camera.position.distanceTo(h.pos).toFixed(1);
    const press = () => { const pad = T.dev === 'pad', set = (on) => { if (pad) { PAD.buttons[10].pressed = on; PAD.buttons[10].value = on ? 1 : 0; } else on ? G.input.keys.add('KeyQ') : G.input.keys.delete('KeyQ'); }; set(true); T.f(2 / 60); set(false); T.f(1 / 60); };
    const round = (n = 3) => { const r = { arms: [arm()], step: 0, acc: 0, solid: 0 }; let p = G.camera.position.clone(), v = 0; for (let k = 0; k < n; k++) { const look = () => { const d = p.distanceTo(G.camera.position); p.copy(G.camera.position); r.step = Math.max(r.step, d); r.acc = Math.max(r.acc, Math.abs(d - v)); v = d; if (R._solidAt(G.camera.position, 0.05)) r.solid++; };
      const f0 = T.f; T.f = (s) => { for (let i = 0; i < Math.round(s * 60); i++) { f0(1 / 60); look(); } }; press(); T.f = f0; for (let i = 0; i < 90; i++) { T.f(1 / 60); look(); } r.arms.push(arm()); } r.step = +r.step.toFixed(2); r.acc = +r.acc.toFixed(2); return r; };
    for (const [cam, ctl, dev] of [['free', 'modern', 'pad'], ['free', 'modern', 'kbd'], ['follow', 'modern', 'pad'], ['follow', 'classic', 'kbd'], ['lba', 'classic', 'kbd']]) { T.mode(cam, ctl, dev); T.put('desert'); T.f(1.5); o[`${cam} ${dev}`] = round(); }
    // through a door and back
    for (const cam of ['free', 'follow']) { T.mode(cam); T.put('desert'); T.f(1.5); const p = [arm()]; press(); T.f(1.5); p.push(arm()); T.put('ih_house_s40'); const c0 = G.camera.position.clone(), f0 = G.camera.fov; press(); T.f(0.5); const still = +c0.distanceTo(G.camera.position).toFixed(2) + (f0 === G.camera.fov ? 0 : 9); T.put('desert'); T.f(1.5); p.push(arm()); press(); press(); T.f(1.5); p.push(arm()); o[cam + ' door'] = { p, still }; }
    // a choice in Settings is taken from there, frame by frame as before
    T.mode('follow', 'classic', 'kbd'); T.put('desert'); T.f(1.5); o.set = []; for (const d of ['near', 'far', 'medium', 'far']) { G.settings.camDist = d; G.applySettings(); for (let i = 0; i < 90; i++) { T.f(1 / 60); const p = G.camera.position; o.set.push(p.x, p.y, p.z); } }
    T.mode('follow'); T.put('desert'); press(); T.f(1); G.settings.camDist = 'medium'; G.applySettings(); T.f(2); o.chosen = arm(); press(); T.f(2); o.after = arm(); o.setting = G.settings.camDist; G.settings.camDist = 'far'; G.applySettings();
    return o; };
  const N = await session(), n = await N.ev(L3); await N.browser.close();
  const O = await session('&padcam2312=old-l3'), old = await O.ev(L3); await O.browser.close();
  const three = (r, up) => { const [a, b, c, d] = r.arms; return r.solid === 0 && r.step <= 0.5 && Math.abs(a - d) <= 0.1 && (up ? b > a + 3 && c < a - 2 : b < a - 3 && c > b + 1 && c < a - 1); };
  check('3 Free: L3 and Q go further, near and back, smoothly', three(n['free pad'], true) && three(n['free kbd'], true), { pad: n['free pad'], kbd: n['free kbd'] });
  check("3 Follow: from the setting's Far to near, medium and Far again, smoothly", three(n['follow pad']) && three(n['follow kbd']), { pad: n['follow pad'], kbd: n['follow kbd'] });
  check('3 kept through a door in and out, nothing in the room', ['free door', 'follow door'].every((k) => { const { p, still } = n[k]; return Math.abs(p[1] - p[0]) > 3 && p[2] === p[1] && Math.abs(p[3] - p[0]) <= 0.1 && still === 0; }), { free: n['free door'], follow: n['follow door'] });
  check("3 Settings' Camera Distance comes in as with the old switch, on every one of 360 frames", n.set.length === 1080 && JSON.stringify(n.set) === JSON.stringify(old.set), { differ: n.set.filter((v, i) => v !== old.set[i]).length });
  check("3 Settings' Camera Distance is taken, L3 goes on from it, and the setting stays as chosen", n.setting === 'medium' && n.chosen < 10 && n.after > n.chosen + 1.5, { chosen: n.chosen, after: n.after, setting: n.setting });
  check('3 Fixed the same as with the old switch; there Free and Follow stay where they are', JSON.stringify(n['lba kbd']) === JSON.stringify(old['lba kbd']) && ['free pad', 'free kbd', 'follow pad', 'follow kbd'].every((k) => new Set(old[k].arms).size === 1), { fixed: n['lba kbd'], old });
}
if (PARTS.includes('4')) {
  const DEAD = () => {
    const G = game, h = G.hero, R = G.camRig, o = { way: {}, speed: {}, rest: {} }; T.mode('free'); T.put('desert'); h.setBehaviour('athletic');
    const home = h.pos.clone(), back = () => { T.off(); PAD.axes[2] = PAD.axes[3] = 0; h.pos.copy(home); h.vel.set(0, 0); R.snap(); T.f(0.2); };
    for (const s of [3, 5, 10, 45, 80, 85, 100, 170, 175, -5, -85]) { back(); T.stick(s); T.f(0.7); o.way[s] = Math.round(T.ad(h.angle, Math.PI + R.yaw)); }
    for (const m of [0.25, 0.35, 0.5, 1]) { back(); T.stick(0, m); T.f(0.7); o.speed[m] = +h.vel.length().toFixed(2); }
    back(); T.stick(45); T.f(0.7); o.speed.diagonal = +h.vel.length().toFixed(2);
    for (const [x, y] of [[0.17, 0], [0, -0.17], [0.17, 0.17], [-0.17, 0.12], [0.1, -0.1]]) { back(); PAD.axes[0] = x; PAD.axes[1] = y; const p = h.pos.clone(), a = h.angle; T.f(1); o.rest[[x, y]] = +(p.distanceTo(h.pos) + Math.abs(a - h.angle)).toFixed(3); }
    back(); { const p = R.pitch, y = R.yaw; PAD.axes[2] = 1; PAD.axes[3] = 0.12; T.f(0.5); o.right = [+T.ad(y, R.yaw).toFixed(1), +(R.pitch - p).toFixed(3)]; }
    back(); T.mode('follow', 'classic'); back(); { const a = h.angle; T.stick(8); T.f(1); o.classic = +T.ad(a, h.angle).toFixed(2); } T.off(); return o; };
  const N = await session(), n = await N.ev(DEAD); await N.browser.close();
  const O = await session('&padcam2312=old-dead'), old = await O.ev(DEAD); await O.browser.close();
  check('4 the stick goes the way it points, all round', Object.entries(n.way).every(([s, w]) => Math.abs(w - s) <= 1), n.way);
  check('4 a stick at rest inside the zone moves nothing, its corners too', Object.values(n.rest).every((d) => d === 0), n.rest);
  check('4 full tilt is full speed, the speeds between as before', n.speed[1] >= 4.8 && [0.25, 0.35, 0.5, 1, 'diagonal'].every((m) => Math.abs(n.speed[m] - old.speed[m]) < 0.02), { now: n.speed, old: old.speed });
  check('4 the right stick and Classic as with the old switch', JSON.stringify([n.right, n.classic]) === JSON.stringify([old.right, old.classic]) && n.right[1] === 0 && n.classic === 0, { now: [n.right, n.classic], old: [old.right, old.classic] });
  check('4 ?padcam2312=old-dead: 5 and 10 give 0, 80 and 85 give 90', old.way[5] === 0 && old.way[10] === 0 && old.way[80] === 90 && old.way[85] === 90, old.way);
}
let LEAP = null;
if (PARTS.includes('5') || PARTS.includes('7')) {
  LEAP = () => {
    const G = game, h = G.hero, R = G.camRig, W = G.rooms.desert.group.position, PH = G.physics, out = { walks: [], spots: [] }; T.mode('free'); T.put('desert');
    const put = (x, z, a) => { T.off(); PAD.axes[2] = 0; h.pos.set(W.x + x, PH.groundAt(W.x + x, W.z + z, 40), W.z + z); h.angle = a; h.vy = 0; h.resetMotion?.(); h.vel.set(0, 0); R.snap(); T.f(1.5); if (G.state !== 'play') P.settle(); };
    const rec = () => { const r = { step: 0, solid: 0, up: 0, low: 99, n: 0, close: 0 }; let p = G.camera.position.clone(); r.look = () => { const c = G.camera.position, d = c.distanceTo(p); p.copy(c); r.n++; if (d > r.step) { r.step = d; r.at = [h.pos.x - W.x, h.pos.z - W.z, (R.yaw * 180) / Math.PI].map((v) => +v.toFixed(1)); } if (R._solidAt(c, 0)) r.solid++; r.up = Math.max(r.up, c.y - (R.target.y + 1.4 + Math.sin(R.pitch) * R.dist)); r.low = Math.min(r.low, c.distanceTo(h.pos)); if (c.distanceTo(h.pos) < 4) r.close++; }; r.done = () => ({ step: +r.step.toFixed(2), at: r.at, solid: r.solid, up: +r.up.toFixed(1), near: +r.low.toFixed(1), close: r.close, n: r.n }); return r; };
    h.setBehaviour('athletic');
    for (const g of [[60, -80, 74, -88], [74, -88, 58, -84], [56, -86, 72, -84]]) { put(g[0], g[1], Math.atan2(g[2] - g[0], g[3] - g[1])); const r = rec(); for (let i = 0; i < 240; i++) { const dx = W.x + g[2] - h.pos.x, dz = W.z + g[3] - h.pos.z; if (Math.hypot(dx, dz) < 1) break; T.toward(Math.atan2(dx, dz)); PAD.axes[2] = i % 80 < 40 ? 0.7 : -0.7; G.frame(1 / 60, false); r.look(); } out.walks.push(r.done()); }
    const vols = R.occ().list.filter((v) => v.name === 'desert1812 buTemple' && v.top > 10), far = (x, z) => Math.min(...vols.map((v) => { const dx = x - v.x, dz = z - v.z, lx = dx * v.cos - dz * v.sin, lz = dx * v.sin + dz * v.cos; return Math.hypot(Math.max(0, Math.abs(lx) - v.hw), Math.max(0, Math.abs(lz) - v.hd)); }));
    const cx = vols.reduce((s, v) => s + v.x, 0) / vols.length, cz = vols.reduce((s, v) => s + v.z, 0) / vols.length;
    for (const off of [1.2, 4]) for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.3; let r = 0, x, z, y; for (r = 30; r > 0; r -= 0.1) { x = cx + Math.sin(a) * r; z = cz + Math.cos(a) * r; if (far(x, z) < off) break; } y = PH.groundAt(x, z, 40); if (PH.blockedAt(x, z, y, 0.4) || y > 4) { out.spots.push({ off, k, skip: 1 }); continue; }
      put(x - W.x, z - W.z, a); const q = rec(); for (const v of [1, -1]) { PAD.axes[2] = v; for (let i = 0; i < 145; i++) { G.frame(1 / 60, false); q.look(); } } PAD.axes[2] = 0; out.spots.push({ off, k, ...q.done() }); }
    T.off(); return out; };
}
if (PARTS.includes('5')) {
  const N = await session('&padcam2312=old-over'), n = await N.ev(LEAP); await N.browser.close();
  const O = await session('&padcam2312=old-leap'), old = await O.ev(LEAP); await O.browser.close();
  const turned = n.spots.filter((s) => !s.skip), sum = (l, k) => l.reduce((s, r) => s + (r[k] || 0), 0);
  check('5 the walks behind the temple, the view turned to and fro: no step over 0.9 m, not up onto its roof', n.walks.every((r) => r.step <= 0.9 && r.up <= 5), n.walks);
  check('5 turned right round beside its walls: the same', turned.length >= 6 && turned.every((r) => r.step <= 0.9 && r.up <= 5), n.spots);
  check('5 no more frames in anything solid than with the old switch, under 1 in 100', sum([...n.walks, ...turned], 'solid') <= Math.max(sum([...old.walks, ...old.spots], 'solid'), 0) && sum([...n.walks, ...turned], 'solid') * 100 < sum([...n.walks, ...turned], 'n'), { now: sum([...n.walks, ...turned], 'solid'), old: sum([...old.walks, ...old.spots], 'solid'), of: sum([...n.walks, ...turned], 'n') });
  check('5 ?padcam2312=old-leap: a step of 2.5 m behind the temple', Math.max(...old.walks.map((r) => r.step)) > 2, old);
}
if (PARTS.includes('6')) {
  const FIX = () => {
    const G = game, h = G.hero, R = G.camRig, o = { doors: {} };
    for (const dev of ['pad', 'kbd']) { T.mode('lba', 'modern', dev); for (const id of ['ih_house_s40', 'schoolfoyer', 'ih_hacienda']) { o.doors[`${dev} ${id} in`] = T.in(id); o.doors[`${dev} ${id} out`] = T.out(id); } }
    T.mode('lba'); T.put('desert'); T.f(1); T.stick(90); T.f(1); { const a0 = h.angle, y0 = R.yaw; R.recenter(); let him = 0; for (let i = 0; i < 180; i++) { G.frame(1 / 60, false); him = Math.max(him, Math.abs(T.ad(a0, h.angle))); } o.turning = { view: Math.round(T.ad(y0, R.yaw)), him: +him.toFixed(1) }; }
    T.off(); T.f(0.4); T.stick(0); T.f(0.8); o.again = Math.round(Math.abs(T.ad(h.angle, Math.PI + R.yaw))); T.off(); T.f(0.3);
    T.mode('lba', 'classic', 'kbd'); T.put('ih_house_s40'); { const { x } = T.door('ih_house_s40'), p = []; h.angle = Math.atan2(x.x - h.pos.x, x.z - h.pos.z); T.stick(0); for (let i = 0; i < 6; i++) { T.f(0.5); p.push(+h.pos.x.toFixed(2), +h.pos.z.toFixed(2)); } T.off(); T.f(0.3); P.settle(); o.classic = p; }
    return o; };
  const N = await session(), n = await N.ev(FIX); await N.browser.close();
  const O = await session('&padcam2312=old-fixed'), old = await O.ev(FIX); await O.browser.close();
  check('6 Fixed with Modern: held through each door, stick and arrows, he keeps his way and is never sent back', Object.values(n.doors).every((r) => r && r.off != null && r.off <= 15 && !r.back && r.moved > 1), n.doors);
  check('6 the view turning by itself does not turn him; let go and pushed again, the stick reads it', Math.abs(n.turning.view) > 45 && n.turning.him <= 1 && n.again <= 5, { turning: n.turning, again: n.again });
  check('6 Classic to the same places as with the old switch', JSON.stringify(n.classic) === JSON.stringify(old.classic), { now: n.classic, old: old.classic });
  check('6 ?padcam2312=old-fixed: out of S40 he is turned over 45 degrees off his way, and the view turning turns him', old.doors['pad ih_house_s40 out'].off > 45 && old.turning.him > 45, { s40: old.doors['pad ih_house_s40 out'], turning: old.turning });
}
if (PARTS.includes('7')) {
  const OVER = async () => {
    const G = game, h = G.hero, R = G.camRig, PH = G.physics, o = {}, W = G.rooms.desert.group.position, V = (v) => [v.x, v.y, v.z].map((x) => +x.toFixed(2));
    const rec = () => { const r = { n: 0, step: 0, solid: 0, close: 0, hidden: 0, ups: 0 }; let p = G.camera.position.clone(), a = 0, d0 = 0; r.look = () => { const c = G.camera.position, d = c.distanceTo(p), l = R.fr?.up?.lift || 0; r.n++; if (d > r.step) { r.step = +d.toFixed(3); r.at = { i: r.n, state: G.state, hurt: +(h.hurtT || 0).toFixed(2), shake: +c.distanceTo(R.base).toFixed(2), occ: +R.occDist.toFixed(2), up: +l.toFixed(2), lift: +R.fr.lift.toFixed(2), hero: V(h.pos), cam: V(c), was: V(p) }; } p.copy(c); if (R._solidAt(c, 0)) r.solid++; if (c.distanceTo(h.pos) < 4) r.close++; if (!R._seesHead(c, h.pos)) r.hidden++; const s = l - a > 0.02 ? 1 : l - a < -0.02 ? -1 : 0; if (s > 0 && d0 <= 0) r.ups++; if (s) d0 = s; a = l; }; r.run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) { G.doorCool = 9; G.frame(1 / 60, false); r.look(); } return r; }; return r; };
    const put = (x, z, a, y) => { T.off(); h.pos.set(x, PH.groundAt(x, z, 60), z); h.angle = a; h.vy = 0; h.vel.set(0, 0); R.snap(); if (y != null) R.yaw = y; T.f(1.5); if (G.state !== 'play') P.settle(); };
    h.setBehaviour('normal'); T.mode('free'); T.put('desert'); put(W.x + 61.9, W.z - 82, Math.PI); R.yaw = -Math.PI / 2; T.f(1); { const r = rec(); T.toward(Math.PI); r.run(4); T.off(); r.run(2); o.wall = r; }
    const { createEnemy } = await import(new URL('src/game/enemies.js', document.baseURI).href), foes = (x, z, a) => { const L = [0, 1, 2].map((i) => createEnemy(G, { id: 'pc' + i + Math.round(x), kind: 'mite', x: x + Math.sin(a) * 4 + (i - 1) * 2, z: z + Math.cos(a) * 4, group: 'pc', hp: 6 })); G.enemies.push(...L); L.forEach((e) => { e.setPresent(true); e.state = 'chase'; }); return L; };
    put(W.x + 61.6, W.z - 88, Math.PI / 2, -Math.PI / 2); { const L = foes(h.pos.x, h.pos.z, Math.PI / 2), r = rec(), v = h.pos.clone(); let see = 0, n = 0; for (let i = 0; i < 300 && G.state === 'play'; i++) { h.hp = Math.max(h.hp, 6); r.run(1 / 60); for (const e of L) { v.copy(e.pos); v.y += 0.4; v.project(G.camera); n++; if (Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1) see++; } } r.foes = Math.round((100 * see) / n); L.forEach((e) => e.setPresent(false)); G.enemies = G.enemies.filter((e) => !L.includes(e)); o.fight = r; }
    T.put('ih_house_s40'); T.stick(-45); T.f(2.5); T.off(); T.f(1); o.room = [G.room.id, !!R.iso, V(h.pos), V(G.camera.position)];
    const H = G.world.houses.filter((q) => ['twinsen', 'shop'].includes(q.id || q.kind)); o.doors = []; for (const q of H) { const a = Math.atan2(q.door.x - (q.x ?? q.pos.x), q.door.z - (q.z ?? q.pos.z)); G.exitRoom({ x: q.door.x + Math.sin(a), z: q.door.z + Math.cos(a), a }, true, true); G.doorCool = 9; T.f(0.1); T.toward(a); rec().run(2.5); T.off(); o.doors.push(V(G.camera.position)); if (G.state !== 'play') P.settle(); }
    put(-38, 4, Math.PI); { const r = rec(); for (const [x, z] of [[-42, -4], [-58, -6], [-66, -18], [-50, -8], [-38, 2]]) for (let i = 0; i < 480 && Math.hypot(x - h.pos.x, z - h.pos.z) > 1; i++) { T.toward(Math.atan2(x - h.pos.x, z - h.pos.z)); r.run(1 / 60); if (G.state !== 'play') P.settle(); } T.off(); o.lanes = r; o.lanesEnd = V(h.pos); }
    return JSON.parse(JSON.stringify(o)); };
  const N = await session(), nl = await N.ev(LEAP), n = await N.ev(OVER); await N.browser.close();
  const O = await session('&padcam2312=old-over'), ol = await O.ev(LEAP), old = await O.ev(OVER); await O.browser.close();
  const all = (l) => [...l.walks, ...l.spots.filter((s) => !s.skip)], sum = (l, k) => all(l).reduce((s, r) => s + r[k], 0);
  check('7 by the temple: no step over 0.85 m, no more in anything solid than before (2 frames), under 4 m from him in under 1 frame of 50', all(nl).every((r) => r.step <= 0.85) && sum(nl, 'solid') <= Math.min(2, sum(ol, 'solid')) && sum(nl, 'close') * 50 < sum(nl, 'n'), { step: Math.max(...all(nl).map((r) => r.step)), solid: sum(nl, 'solid'), close: sum(nl, 'close'), of: sum(nl, 'n'), worst: all(nl).filter((r) => r.step > 0.6 || r.solid) });
  check('7 a walk along its wall and a stand: up once at the most, no bobbing, he is seen', n.wall.step <= 0.85 && n.wall.solid === 0 && n.wall.ups <= 1 && n.wall.close * 20 < n.wall.n && n.wall.hidden === 0, { now: n.wall, old: old.wall });
  check('7 a fight with his back to it: up once, his foes in the frame', n.fight.step <= 0.85 && n.fight.solid === 0 && n.fight.ups <= 1 && n.fight.foes >= 80 && n.fight.foes >= old.fight.foes - 5, { now: n.fight, old: old.fight });
  check("7 out of two houses of Citadel, down its lanes and in a room's corner: as with the old switch", JSON.stringify([n.doors, n.room]) === JSON.stringify([old.doors, old.room]) && Math.hypot(...n.lanesEnd.map((v, i) => v - old.lanesEnd[i])) < 1 && n.lanes.step <= 0.85 && n.lanes.solid === 0 && n.lanes.ups <= 1, { now: [n.lanesEnd, n.lanes, n.doors, n.room], old: [old.lanesEnd, old.lanes, old.doors, old.room] });
  check('7 ?padcam2312=old-over: he fills the picture there', sum(ol, 'close') * 8 > sum(ol, 'n'), { close: sum(ol, 'close'), of: sum(ol, 'n') });
}
if (PARTS.includes('8')) {
  const RET = async () => {
    const G = game, h = G.hero, R = G.camRig, PH = G.physics, W = G.rooms.desert.group.position, D = 180 / Math.PI, ad = T.ad, o = {}, pct = (l, k) => +[...l].sort((a, b) => a - b)[Math.floor((l.length - 1) * k)].toFixed(1), ret = () => (R.retYaw || 0) * D;
    T.mode('free'); T.put('desert'); h.setBehaviour('normal');
    // (the clearest sand of the island, 8 m each way, walked as on a belt: 3 m off its middle, he and the camera go back together)
    const F = [-74, -86], belt = () => { const dx = W.x + F[0] - h.pos.x, dz = W.z + F[1] - h.pos.z; if (Math.hypot(dx, dz) < 3) return; for (const v of [h.pos, R._focus, R.target, R.look, R.base, G.camera.position, R.fr.last, R.fr.pv]) if (v) { v.x += dx; v.z += dz; } h.pos.y = PH.groundAt(h.pos.x, h.pos.z, h.pos.y + 1); };
    const fr = () => { G.frame(1 / 60, false); belt(); }, go = (t) => { for (let i = 0; i < Math.round(t * 60); i++) fr(); };
    const field = () => { T.off(); PAD.axes[2] = 0; h.pos.set(W.x + F[0], PH.groundAt(W.x + F[0], W.z + F[1], 60), W.z + F[1]); h.angle = 0; h.vy = 0; h.vel.set(0, 0); h.resetMotion?.(); R.snap(); T.f(0.5); if (G.state !== 'play') P.settle(); };
    o.held = {}; for (const s of [45, 90, -90, 135, 180]) { field(); T.stick(s); go(0.6); const a0 = h.angle, r = { him: 0, start: null, behind: null, v: 0, a: 0 }; let y0 = R.yaw, v0 = 0; for (let i = 0; i < 540; i++) { fr(); const v = ad(y0, R.yaw) * 60; y0 = R.yaw; if (r.start == null && Math.abs(v) > 0.2) r.start = +(0.6 + i / 60).toFixed(2); r.v = Math.max(r.v, Math.round(Math.abs(v))); r.a = Math.max(r.a, Math.round(Math.abs(v - v0) * 60)); v0 = v; r.him = Math.max(r.him, +Math.abs(ad(a0, h.angle)).toFixed(1)); if (r.behind == null && Math.abs(ad(R.yaw, h.angle + Math.PI)) < 5) r.behind = +(0.6 + i / 60).toFixed(2); } r.left = Math.round(ad(R.yaw, h.angle + Math.PI)); o.held[s] = r; }
    o.moved = {}; for (const [s2, t] of [[0, 0.07], [0, 0.5], [70, 0.3], [110, 0.3], [180, 0.07], [180, 0.5], [-90, 0.07], [-90, 0.6]]) { field(); T.stick(90); go(5); const n = Math.round(t * 60), a0 = h.angle, c = []; for (let i = 0; i < 100; i++) { T.stick(90 + (s2 - 90) * Math.min(1, (i + 1) / n)); fr(); c.push(ad(a0, h.angle)); } const end = c.at(-1); o.moved[`${s2} in ${t}`] = { err: +Math.abs(ad(h.angle, Math.PI + R.yaw - s2 / D)).toFixed(1), end: Math.round(end), swerve: Math.round(Math.max(0, ...c.map((v) => Math.max(v - Math.max(0, end), Math.min(0, end) - v)))) }; }
    const walk = (path, secs) => { const yaws = [], err = []; let th = null, sw = 0, sg = 0, y0 = R.yaw, tu = 0; for (let i = 0; i < secs * 60; i++) { yaws.push(R.yaw); const want = path(i / 60), g = ad(want, Math.PI + yaws[Math.max(0, yaws.length - 8)]); th = th == null ? g : th + Math.max(-10, Math.min(10, ad(th / D, g / D))); T.stick(th); fr(); const dy = ad(y0, R.yaw), s = Math.abs(dy) > 0.05 ? Math.sign(dy) : 0; y0 = R.yaw; tu += Math.abs(dy); if (s && s !== sg) { sw++; sg = s; } if (i > 30) err.push(Math.abs(ad(want, h.angle))); } T.off(); return { med: pct(err, 0.5), p90: pct(err, 0.9), max: pct(err, 1), view: Math.round(tu), swings: sw }; };
    o.path = {}; for (const [k, f, s] of [['circle of 6 s', (t) => (t * Math.PI) / 3, 12], ['circle of 12 s', (t) => (t * Math.PI) / 6, 12], ['slalom', (t) => Math.sin(t * 2.4) * 0.8, 12], ['turn back', (t) => (Math.floor(t / 3) % 2 ? Math.PI : 0), 12], ['straight, the view off by 90', () => Math.PI / 2, 6], ['corners', (t) => (Math.floor(t / 2.5) * Math.PI) / 2, 12]]) { field(); o.path[k] = walk(f, s); }
    // it rests: each begun 2 s into a walk with the view coming round; what it turned by itself from 0.15 s on, over 3 s
    const { createEnemy } = await import(new URL('src/game/enemies.js', document.baseURI).href), foe = () => { const e = createEnemy(G, { id: 'pr' + Math.random(), kind: 'mite', x: h.pos.x + 5, z: h.pos.z + 5, group: 'pr', hp: 60 }); G.enemies.push(e); e.setPresent(true); e.state = 'chase'; return e; }, btn = (i, v) => (PAD.buttons[i] = { pressed: v, value: v ? 1 : 0 });
    const rest = (begin, each, end, secs = 3) => { field(); T.stick(90); T.f(2); const v = Math.round((R.fr.yawV || 0) * D); let x = begin?.(); T.f(0.15); const r0 = ret(); let n = 0; for (let i = 0; i < secs * 60; i++) { const q = each?.(i, x); if (q !== false) n++; h.hp = Math.max(h.hp, 6); G.frame(1 / 60, false); } const t = +Math.abs(ret() - r0).toFixed(2); end?.(x); T.off(); if (G.state !== 'play') P.settle(); return { was: v, turned: t, held: n }; };
    const gone = (e) => { G.targeting.release(); e.setPresent(false); G.enemies = G.enemies.filter((q) => q !== e); };
    o.rest = { none: rest(), aim: rest(() => btn(3, true), () => !!h.combat.throwing && !h.combat.throwing.released, () => { btn(3, false); T.f(2); }), lock: rest(() => { const e = foe(); G.targeting.lock = e; return e; }, (i, e) => G.targeting.lock === e, gone), fight: rest(foe, () => G.inFight(), gone), stand: rest(() => T.off()), talk: rest(() => G.say('n_hero', ['...'], null, h), () => G.state === 'dialog'), stick: rest(null, (i) => { PAD.axes[2] = i % 54 < 6 ? 0.5 : 0; }, () => (PAD.axes[2] = 0)) };
    field(); T.stick(90); T.f(2); { const r0 = ret(); PAD.axes[2] = 0.6; T.f(0.5); const r1 = ret(); PAD.axes[2] = 0; let n = 0; while (n++ < 240 && Math.abs(ret() - r1) < 0.01) G.frame(1 / 60, false); o.again = { turned: +Math.abs(r1 - r0).toFixed(3), after: +(n / 60).toFixed(2) }; }
    field(); T.stick(0); T.f(2.5); { const r0 = ret(), y = R.yaw; T.stick(180); T.f(1.5); T.stick(0); T.f(2); o.lens = { turned: +Math.abs(ret() - r0).toFixed(2), view: +Math.abs(ad(y, R.yaw)).toFixed(2) }; }
    field(); T.stick(90); T.f(2); { T.off(); PAD.connected = false; G.input.lastDevice = 'kbd'; const r0 = ret(); T.f(1); o.device = +Math.abs(ret() - r0).toFixed(3); PAD.connected = true; }
    o.same = {}; const V = () => [h.pos.x - W.x, h.pos.z - W.z, R.yaw].map((v) => +v.toFixed(2)); for (const [k, set] of [['kbd', () => T.mode('free', 'modern', 'kbd')], ['follow', () => T.mode('follow')], ['fixed', () => T.mode('lba')], ['classic', () => T.mode('free', 'classic')], ['off', () => { G.settings.camReturn = 'off'; T.mode('free'); }]]) { set(); field(); T.stick(90); T.f(4); o.same[k] = V(); T.off(); T.f(0.2); }
    G.settings.camReturn = 'on'; T.mode('free'); T.put('ih_house_s40'); { const y = R.yaw, r0 = ret(); T.stick(-45); T.f(2.5); T.off(); o.room = [G.room.id, +ad(y, R.yaw).toFixed(2), +(ret() - r0).toFixed(2)]; }
    G.exitRoom({ x: -38, z: 4, a: Math.PI }, true, true); P.settle(); T.f(1.5); { const r = { n: 0, step: 0, solid: 0, hidden: 0, view: 0, swings: 0, off: 0, front: 0, stuck: 0 }; let lx = 0, lz = 0; let p = G.camera.position.clone(), y0 = R.yaw, sg = 0; const doors = G.world.houses.filter((q) => ['shop', 'nbr', 'bar', 'pharmacy', 'twinsen', 'shop'].includes(q.id || q.kind)).map((q) => { const a = Math.atan2(q.door.x - (q.x ?? q.pos.x), q.door.z - (q.z ?? q.pos.z)); return [q.id || q.kind, q.door.x + Math.sin(a) * 1.6, q.door.z + Math.cos(a) * 1.6]; });
      // (from door to door by the shortest way on foot: 0.7 m steps, no higher than 0.4 m, 0.45 m clear)
      const route = (x1, z1) => { const S = 0.7, k = (i, j) => i + ',' + j, i0 = Math.round(h.pos.x / S), j0 = Math.round(h.pos.z / S), i1 = Math.round(x1 / S), j1 = Math.round(z1 / S), from = new Map([[k(i0, j0), null]]), Y = new Map([[k(i0, j0), h.pos.y]]), Q = [[i0, j0]]; for (let q = 0; q < Q.length && Q.length < 40000; q++) { const [i, j] = Q[q]; if (i === i1 && j === j1) { const w = []; for (let c = k(i, j); c; c = from.get(c)) w.push(c.split(',').map((v) => v * S)); return w.reverse(); } for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = k(i + a, j + b); if (from.has(n)) continue; const X = (i + a) * S, Z = (j + b) * S, y = Y.get(k(i, j)), g = PH.groundAt(X, Z, y + 0.6); if (Math.abs(g - y) > 0.4 || g < 0.4 || PH.blockedAt(X, Z, g, 0.45)) continue; from.set(n, k(i, j)); Y.set(n, g); Q.push([i + a, j + b]); } } return null; };
      r.legs = []; for (const [id, x, z] of doors) { const w = route(x, z); r.legs.push([id, w ? w.length : 0]); let at = 0; if (w) for (let i = 0; i < 3600 && Math.hypot(x - h.pos.x, z - h.pos.z) > 1.2; i++) { while (at < w.length - 1 && Math.hypot(w[at][0] - h.pos.x, w[at][1] - h.pos.z) < 1.8) at++; T.toward(Math.atan2(w[at][0] - h.pos.x, w[at][1] - h.pos.z)); G.doorCool = 9; G.frame(1 / 60, false); if (G.state !== 'play') P.settle(); const c = G.camera.position, dy = ad(y0, R.yaw), s = Math.abs(dy) > 0.1 ? Math.sign(dy) : 0; y0 = R.yaw; r.n++; r.step = Math.max(r.step, +c.distanceTo(p).toFixed(2)); p.copy(c); if (R._solidAt(c, 0)) r.solid++; if (!R._seesHead(c, h.pos)) r.hidden++; r.view += Math.abs(dy); if (s && s !== sg) { r.swings++; sg = s; } const off = Math.abs(ad(R.yaw, h.angle + Math.PI)); r.off += off; if (off > 90) r.front++; if (Math.hypot(h.pos.x - lx, h.pos.z - lz) < 0.01) r.stuck++; lx = h.pos.x; lz = h.pos.z; } } T.off(); r.view = Math.round(r.view); r.off = Math.round(r.off / r.n); r.secs = Math.round(r.n / 60); o.lanes = r; }
    return JSON.parse(JSON.stringify(o)); };
  const N = await session(), n = await N.ev(RET); await N.browser.close();
  const O = await session('&padcam2312=old-return'), old = await O.ev(RET); await O.browser.close();
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ n, old }, null, 1));
  const H = Object.entries(n.held);
  check('8 a stick held: he keeps his way to the degree, the view starts after a second and comes behind him, softly', H.every(([, r]) => r.him <= 1 && r.start >= 1 && r.v <= 51 && r.a <= 80 && Math.abs(r.left) <= 5) && n.held[90].behind <= 5 && n.held[180].start > 2.5, n.held);
  check('8 the stick then moved: he goes where it points in the view, 1.7 s on within 5 degrees, without a swerve', Object.values(n.moved).every((r) => r.err <= 5 && r.swerve <= 12), n.moved);
  check('8 circles, a slalom, corners, a turn back: his way as near the path meant as with the view at rest', Object.entries(n.path).every(([k, r]) => r.med <= old.path[k].med + 5 && r.p90 <= old.path[k].p90 + 8), { now: n.path, old: old.path });
  check('8 it rests while he aims, is locked on, fights, stands, talks, and within a second of the right stick', n.rest.none.turned > 30 && ['aim', 'lock', 'fight', 'stand', 'talk', 'stick'].every((k) => Math.abs(n.rest[k].was) > 20 && n.rest[k].turned <= 0.05 && n.rest[k].held >= 60) && n.again.turned <= 0.9 && n.again.after >= 1, { ...n.rest, again: n.again });
  check('8 toward the lens for a moment: no swing; the keyboard taken up: it stops at once', n.lens.turned <= 0.05 && n.device <= 0.05, { lens: n.lens, device: n.device });
  check('8 keyboard, Follow, Fixed, Classic, the setting off, a room: as with the old switch', JSON.stringify([n.same, n.room]) === JSON.stringify([old.same, old.room]), { now: [n.same, n.room], old: [old.same, old.room] });
  check("8 down Citadel's lanes from door to door: no step over 0.85 m, in nothing solid, no swinging to and fro, and more behind him", n.lanes.step <= 0.85 && n.lanes.solid === 0 && n.lanes.swings <= n.lanes.secs / 3 && n.lanes.hidden <= old.lanes.hidden * 1.1 + 30 && n.lanes.off < old.lanes.off * 0.7, { now: n.lanes, old: old.lanes });
  check('8 ?padcam2312=old-return: the view stays where it was', Math.abs(old.held[90].left) > 80 && old.rest.none.turned === 0, { held: old.held, rest: old.rest.none });
}
if (PARTS.includes('9')) {
  const N = await session(), n = await N.ev(async () => {
    const G = game, h = G.hero, R = G.camRig, W = G.rooms.desert.group.position, o = {}, V = (v) => [v.x, v.y, v.z].map((x) => +x.toFixed(2));
    for (const dev of ['pad', 'kbd']) for (const walk of [false, true]) {
      T.mode('free', 'modern', dev); T.put('desert'); h.setBehaviour('normal');
      const r = (o[`${dev}${walk ? ', walking off it' : ''}`] = { step: 0, solid: 0, least: 99, n: 0 });
      for (const off of [61.2, 61.6, 62]) for (const from of [0, 0, 180, 0, 90, -90, 0]) {
        if (!r.n || Math.hypot(h.pos.x - W.x - off, h.pos.z - W.z + 88) > 1.5 || from === 180) { T.off(); h.pos.set(W.x + off, G.physics.groundAt(W.x + off, W.z - 88, 60), W.z - 88); h.angle = Math.PI / 2; h.vy = 0; h.vel.set(0, 0); R.snap(); R.yaw = -Math.PI / 2; T.f(1.5); if (G.state !== 'play') P.settle(); }
        const a = h.angle + (from * Math.PI) / 180, p = G.camera.position.clone();
        h.hp = h.maxHp; h.invuln = 0; h.damage(0, { x: h.pos.x + Math.sin(a), z: h.pos.z + Math.cos(a) });
        for (let i = 0; i < 90; i++) { if (walk && i === 30) T.toward(Math.PI / 2); G.doorCool = 9; G.frame(1 / 60, false); const c = G.camera.position, d = c.distanceTo(p); p.copy(c); r.n++; r.least = Math.min(r.least, +R.occDist.toFixed(2)); if (R._solidAt(c, 0)) r.solid++; if (d > r.step) { r.step = +d.toFixed(3); r.at = { off, from, i, occ: +R.occDist.toFixed(2), hero: V(h.pos), cam: V(c) }; } }
        T.off();
      }
    }
    return o; });
  await N.browser.close();
  check('9 pushed about by a tall wall in Free, pad and keys: the arm drawn in under 1.5 m and eased out again, no step over 0.35 m, in nothing solid', Object.values(n).every((r) => r.least < 1.4 && r.step <= 0.35 && r.solid === 0), n);
}
if (PARTS.includes('10')) {
  const WALK = () => { const G = game, h = G.hero, R = G.camRig, I = G.input, o = {}, { to, a } = T.door('ih_house_s40');
    // [keys, frames], from S40's door: out into the open and about, and into the corner beside it, pushed along the walls
    // (no door takes him: doorCool; he stays outdoors)
    const way = [['ArrowUp', 100], ['ArrowUp ArrowLeft', 50], ['ArrowUp', 80], ['', 30], ['ArrowLeft', 40], ['ArrowUp', 120], ['ArrowDown', 60], ['ArrowUp ArrowRight', 90], ['ArrowUp', 100], ['', 40]];
    for (const [cam, ctl] of [['follow', 'classic'], ['follow', 'modern'], ['lba', 'classic']]) for (const [at, face] of [['open', a + Math.PI], ['wall', 0.4]]) {
      T.mode(cam, ctl, 'kbd'); T.put('desert', to.x, to.z, face); const F = []; let n = 0;
      for (const [keys, frames] of way) for (let i = 0; i < frames; i++, n++) { I.keys.clear(); for (const k of keys.split(' ')) if (k) I.keys.add(k);
        if (n === 150 || n === 500) { G.settings.camDist = n === 150 ? 'near' : 'far'; G.applySettings(); }
        if (n === 300 || n === 301) I.keys.add('Enter');
        G.doorCool = 1; T.f(1 / 60); if (G.room?.id !== 'desert' || G.state !== 'play') o.left = `${cam} ${ctl} ${at} ${n}`; const p = G.camera.position, q = G.camera.quaternion; F.push([p.x, p.y, p.z, q.x, q.y, q.z, q.w, R.yaw, h.pos.x, h.pos.y, h.pos.z, h.angle]); }
      T.off(); I.keys.clear(); T.f(0.3); P.settle(); o[`${cam} ${ctl} ${at}`] = F; }
    return o; };
  const N = await session(), n = await N.ev(WALK); await N.browser.close();
  const O = await session('&padcam2312=old'), old = await O.ev(WALK); await O.browser.close();
  const cmp = Object.fromEntries(Object.entries(n).filter(([k]) => k !== 'left').map(([k, F]) => { const G = old[k], bad = F.findIndex((f, i) => f.some((v, j) => v !== G[i][j])), a = F[0], w = F.reduce((m, f) => Math.max(m, Math.hypot(f[8] - a[8], f[10] - a[10])), 0); return [k, { frames: F.length, went: +w.toFixed(1), differ: F.filter((f, i) => f.some((v, j) => v !== G[i][j])).length, first: bad, most: +Math.max(...F.map((f, i) => Math.hypot(f[0] - G[i][0], f[1] - G[i][1], f[2] - G[i][2]))).toFixed(4) }]; }));
  check('10 without a pad, Follow and Fixed with Classic: camera and hero on every frame where they are with ?padcam2312=old', Object.entries(cmp).length === 6 && Object.entries(cmp).every(([k, c]) => c.differ === 0 && c.frames === 710 && (c.went > 5 || / wall$/.test(k))) && !n.left, { ...cmp, left: n.left });
}
done();
