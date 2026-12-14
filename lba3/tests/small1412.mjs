// SMALL-1412 (FEEDBACK-REGISTRY row 359, src/game/small1412.js): the bundle's own checks, in the running game.
//   CORIN  Principal Island, chapter 17 (staged-c17-mid): the grocer Corin (p68_grocer) walks his round (greens stall,
//          stock crates, front) for SECS s with the game's own stepping; his feet are never more than 3 cm under the
//          ground under them, and he is back at the stall after a walk at least once. The old build: 4.5 cm under the
//          slope at the stall for the whole stop after every walk back (`QUERY=small1412=old` shows it: FAIL there)
//   OASIS  the Desert Island's oasis water reads the sun's shadow: its shader is lit (the shadow map; no light term) and
//          the pond takes shadows; at noon, from above, the water under the palms is darker with its shadow read than
//          with it turned off, and the draw calls are the same either way. (`QUERY=small1412=old`: unlit, no shadow)
// The lift's Talk on the Cistern Rise deck: tests/zpolish.mjs L9/L10. PARTS=corin,oasis (default both).
// SERVE=1. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const OLD = /small1412=old/.test(process.env.QUERY || '');
const PARTS = (process.env.PARTS || 'corin,oasis').split(',');
const fx = (name) => JSON.parse(fs.readFileSync('tests/fixtures/campaign/' + name + '.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

if (PARTS.includes('corin')) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(1800000);
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine');
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fx('staged-c17-mid'));
  await open(page, '?nocine');
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  const r = await ev(async (secs) => {
    const G = game; G.testFreeze = true; P.settle(); const PH = G.physics;
    let n = null; for (let i = 0; i < 600 && !(n = G.npcs.find((q) => q.def.id === 'p68_grocer' && q.present !== false && q.pos)); i++) { G.step(0.1); if (i % 50 === 49) await new Promise((r) => setTimeout(r, 200)); }
    if (!n) return { none: true };
    const out = { samples: 0, worst: 0, at: null, perStop: {}, backAtStall: 0 };
    let away = false;
    for (let i = 0; i < secs * 10; i++) {
      G.step(0.1);
      const stop = n.stops?.[n.ri]?.id || '?';
      if (stop !== 'gr_stall') away = true; else if (away && n.st === 'dwell' && !n.wk) { out.backAtStall++; away = false; }
      if (i % 3) continue;
      const off = n.pos.y - PH.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.2); out.samples++;
      const k = stop + ':' + n.st; out.perStop[k] = Math.min(out.perStop[k] ?? 9, +off.toFixed(3));
      if (off < out.worst) { out.worst = +off.toFixed(3); out.at = { t: +(i / 10).toFixed(1), x: +n.pos.x.toFixed(2), z: +n.pos.z.toFixed(2), stop, st: n.st }; }
    }
    return out;
  }, +(process.env.SECS || 200));
  check(`CORIN chapter 17: Corin walks his round ${process.env.SECS || 200} s, back at the greens stall after a walk; his feet never more than 3 cm under the ground${OLD ? ' (old build)' : ''}`,
    !r.none && r.backAtStall >= 1 && r.worst >= -0.03, r);
  await browser.close();
}

if (PARTS.includes('oasis')) {
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(1800000);
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine'); await menu(page, 'new');
  await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } Object.assign(G.flags, { prologueDone: true, intro: true }); P.settle(); });
  const r = await ev(async () => {
    const G = game, h = G.hero, PH = G.physics;
    G.regions?.ensure?.('desert', 'small1412'); G.enterRoom('desert', null, true, true);
    for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(0.1); }
    G.room.oasis.setLevel(1); window.__ls?.sky?.pin?.('noon');
    const x = 3400 - 44.0, z = -5.5; h.pos.set(x, PH.groundAt(x, z, 40), z); h.angle = 2.74; h.vy = 0; h.onGround = true;
    G.state = 'play'; G.camRig.override = null; G.camRig.snap();
    for (let i = 0; i < 12; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false);
    let pond = null; G.room.group.traverse((o) => { if (o.name === 'oasis pond') pond = o; });
    const m = pond.material, WR = G.renderer.renderer || G.renderer, gl = WR.getContext(), C = h.pos.constructor;
    pond.updateWorldMatrix(true, false); const c = new C().setFromMatrixPosition(pond.matrixWorld);
    G.camRig.override = { pos: new C(c.x + 0.5, c.y + 14, c.z + 3), look: new C(c.x, c.y, c.z) }; G.camRig.snap();
    // the pond's own pixels: the frame drawn with the pond alone tinted out (its colour mask off) against the full frame
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    for (let i = 0; i < 6; i++) G.frame(1 / 30, false); G.frame(1 / 30, true);
    // (drawn again without a step between: the ripples and the sun stay put, only what is changed differs)
    const grab = () => { WR.info.reset(); G.renderer.render(); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return { px, calls: WR.info.render.calls }; };
    const full = grab();
    const cw = m.colorWrite; m.colorWrite = false; const bare = grab(); m.colorWrite = cw;
    const mask = new Uint8Array(W * H); let inPond = 0;
    for (let i = 0; i < W * H; i++) { const d = Math.abs(full.px[i * 4] - bare.px[i * 4]) + Math.abs(full.px[i * 4 + 1] - bare.px[i * 4 + 1]) + Math.abs(full.px[i * 4 + 2] - bare.px[i * 4 + 2]); if (d > 6) { mask[i] = 1; inPond++; } }
    const rs = pond.receiveShadow; let off, on; const callsOff = [], callsOn = [];
    // (each drawn three times, in turn: the first frames after a change of view still settle what is drawn)
    for (let k = 0; k < 3; k++) { pond.receiveShadow = false; off = grab(); callsOff.push(off.calls); pond.receiveShadow = rs; on = grab(); callsOn.push(on.calls); }
    let darker = 0, lighter = 0; for (let i = 0; i < W * H; i++) { if (!mask[i]) continue; const a = on.px[i * 4] + on.px[i * 4 + 1] + on.px[i * 4 + 2], b = off.px[i * 4] + off.px[i * 4 + 1] + off.px[i * 4 + 2]; if (a < b - 12) darker++; else if (a > b + 12) lighter++; }
    G.camRig.override = null; G.camRig.snap();
    return { mat: m.type, lights: !!m.lights, define: m.defines?.OW_SHADOW ?? null, receive: pond.receiveShadow, shadowsOn: !!WR.shadowMap?.enabled, pondPx: inPond, darkerPx: darker, lighterPx: lighter, darkerShare: +(darker / Math.max(1, inPond)).toFixed(3), calls: [off.calls, on.calls], callsOff, callsOn };
  });
  if (OLD) check('OASIS old build: the water unlit, no shadow read (as before)', !r.lights && !r.receive && r.darkerPx === 0, r);
  else {
    check('OASIS the water\'s shader is lit for the shadow map and the pond takes shadows', r.mat === 'ShaderMaterial' && r.lights && r.define != null && r.receive && r.shadowsOn, r);
    check('OASIS at noon from above: part of the water is darker with the shadow read (the palms\' shadows go on over it), none lighter; the same draw calls', r.pondPx > 2000 && r.darkerPx > 200 && r.lighterPx < r.darkerPx * 0.05 && r.calls[0] === r.calls[1], r);
  }
  await browser.close();
}
done();
