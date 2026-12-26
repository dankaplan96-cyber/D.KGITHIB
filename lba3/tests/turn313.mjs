// Guard for TURN-313 (PORT-312's open "turn on the spot": the camera jumped 0.93 m in a frame turning at Zeelich
// Spaceport's landing). Classic controls, Follow camera, Left held 3 s from facing the gate: the worst one-frame camera
// move is under 0.6 m (the pad before PORT-312: 0.60 m) and no frame's tilt drops by more than 6°; `?turn313=old`: the
// 0.93 m frame comes back (the check would catch a return).
//   SERVE=1 node tests/turn313.mjs
// Evidence: automated runtime only (SwiftShader); a staged turn (the hero placed on the landing), per drawn frame.
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
async function probe(q) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(900000);
  await open(page, '?nocine' + q); await menu(page, 'new');
  const r = await page.evaluate(() => {
    const G = game;
    for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    G.settings.controls = 'classic'; G.applySettings?.();
    Object.assign(G.flags, { prologueDone: true, intro: true });
    G.regions.ensure('zeelich', 'test'); G.enterRoom('zeelich', null, true, true);
    for (let i = 0; i < 20; i++) G.step(0.1);
    const S = G.room.spaceport, h = G.hero, c = G.camera, R = G.camRig;
    h.pos.set(S.landing.x, h.pos.y, S.landing.z); h.angle = Math.PI; h.resetMotion(); R.snap?.();
    for (let i = 0; i < 60; i++) G.frame(1 / 60, false);
    G.input.keys.add('ArrowLeft');
    let p0 = c.position.clone(), t0 = R.pitch, step = 0, drop = 0;
    for (let i = 0; i < 180; i++) { G.frame(1 / 60, false); const p = c.position.clone(); step = Math.max(step, p.distanceTo(p0)); drop = Math.max(drop, (t0 - R.pitch) * 57.3); p0 = p; t0 = R.pitch; }
    G.input.keys.delete('ArrowLeft');
    return { mode: R.why.mode, step: +step.toFixed(3), tiltDrop: +drop.toFixed(1) };
  });
  await browser.close();
  return r;
}
const now = await probe('');
check('1. turning on the spot at the landing: the worst frame under 0.6 m, no tilt drop over 6° in a frame', now.step < 0.6 && now.tiltDrop < 6, now);
const old = await probe('&turn313=old');
check('2. ?turn313=old: the jump is back (over 0.8 m): the check above would catch a return', old.step > 0.8, old);
process.exit(done());
