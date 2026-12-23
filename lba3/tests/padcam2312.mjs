// PADCAM-2312 (registry row 446; src/engine/padcam2312.js): the pad on Desert Island, Modern with the Free camera, by a virtual
// standard gamepad, 60 frames a second, chapter 4 (base-07-dig). PART=1 (default all).
//  1  the line held through a door (?padcam2312=old-line): the stick, or the arrows, that took him through is held on 4 s after the
//     scene changed: he keeps his way (15°) and is not back where he came from: Port Ludo's School, S40, the Hacienda and the
//     School's own inner door, in and out, the view behind him and turned 130°. Then in Free: let go and pushed again, or turned
//     60°, the stick reads the view; the view turned by the right stick meanwhile steers him and takes the line back to itself
//     Follow and Fixed walk to the same places as with the old switch, to the centimetre
//     the old switch: the School sends him straight back in, S40 turns him more than 90°
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const PARTS = (process.env.PART || '1').split(',');
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function session(q = '') {
  const { browser, page } = await launch({ width: 960, height: 540 }); const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test');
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
done();
