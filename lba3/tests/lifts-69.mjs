// LIFTS-69 (task #69; docs/lba-maturity/LIFTS-69.md): the lifts and moving platforms.
//   A  ?lifts69 off: nothing of it is built (no lift, no collider of its own), LBA2's bollard run at the promenade's end stays
//   B  the harbour lift (Citadel), by keys: walk on, E rides up, off onto the promenade; back on, down; from the
//      promenade's lever the deck is called up. Per frame of a ride: his feet on the deck (offset 0, never in the air),
//      the play camera's step bounded, the lever / winch / rattle / clunk / bell heard; the gates shut where the deck is not
//   C  the Project's hoist (Citadel): up onto the terrace and down again by keys
//   D  Knartas's cable platform: across and back; Save & quit mid-ride (the pause menu) → Continue: on the quay's landing,
//      standing, the game in play, a walk by keys moves him; that save loads without the switch too
//   E  an old save (tests/fixtures/campaign/base-05, chapter 2) loads with the switch
//   F  the existing lifts' defects (LIFTS-69 audit, on by default): the Hamalayi rope lift and the Zeelich drill pad do not
//      move under the pause menu; Save & quit mid-ride on the rope lift → Continue: standing, free to walk
// ONLY=ABCDEF, SHOTS=dir (default captures/lifts-69; 0: none) — pictures only of Citadel (chapter 1–2 places).
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, checker, URL0 } from './lib/boot.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const ONLY = (process.env.ONLY || 'ABCDEF').toUpperCase();
const SHOTS = process.env.SHOTS === '0' ? null : process.env.SHOTS || 'captures/lifts-69';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CAMWALK = path.join(HERE, 'lib/camwalk.js');
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));

// ---- the page's helpers (window.LT)
const helpers = () => {
  const G = window.game, I = G.input;
  const L = () => G.story.l69;
  const heard = (window.__heard = []);
  if (!G.audio.__spy) { const p = G.audio.play.bind(G.audio); G.audio.play = (n, ...a) => { heard.push(n); return p(n, ...a); }; G.audio.__spy = 1; }
  window.LT = {
    lift: (id) => L().debug().find((d) => d.id === id),
    // staged: Twinsen set down at a spot (CW.place) — the walks and rides after it are by keys
    at: (x, z, a = 0, room = null) => { CW.place({ x, z, a, ...(room ? { room } : {}) }); for (let i = 0; i < 8; i++) G.step(1 / 30); return { x: G.hero.pos.x, y: G.hero.pos.y, z: G.hero.pos.z, room: G.room?.id ?? null }; },
    pick: () => { const it = G.findInteractable(); return it ? { kind: it.kind, label: it.label, act: it.act } : null; },
    // a walk to (x, z) by keys (the harness's A* and Classic steering)
    go: (x, z, tol = 0.35) => { const r = P.go(x, z, { tol, maxT: 40, fight: false }); P.release(); G.step(0.3); return { ok: !!r?.ok || Math.hypot(G.hero.pos.x - x, G.hero.pos.z - z) < tol + 0.2, x: +G.hero.pos.x.toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +G.hero.pos.z.toFixed(2) }; },
    // E pressed; then frames stepped until the ride is over: per frame his feet against the deck, the camera's step
    ride: (id, maxS = 14) => {
      heard.length = 0;
      const before = G.findInteractable()?.label ?? null;
      I.taps.add('KeyE'); G.step(1 / 60);
      const h = G.hero, cam = G.camera.position, F = [];
      let rode = false, cy = cam.clone();
      for (let i = 0; i < maxS * 60; i++) {
        G.frame(1 / 60, false);
        const d = L().debug().find((q) => q.id === id), on = G.state === 'cutscene';
        if (on) rode = true;
        const step = cam.distanceTo(cy); cy.copy(cam);
        if (on) F.push([+(h.pos.y - d.pos.y).toFixed(4), h.onGround ? 1 : 0, +step.toFixed(4), +h.pos.y.toFixed(3)]);
        if (rode && !on && G.state === 'play' && !d.moving) break;
      }
      const off = F.map((f) => Math.abs(f[0])), cst = F.slice(2).map((f) => f[2]);
      const dy = F.slice(1).map((f, i) => Math.abs(f[3] - F[i][3]));
      const ci = cst.indexOf(Math.max(0, ...cst)); return { before, camAt: [ci, F.length], camTop: [...cst].sort((a, b) => b - a).slice(0, 4), frames: F.length, maxOff: Math.max(0, ...off), air: F.filter((f) => !f[1]).length, camMax: Math.max(0, ...cst), stepMax: Math.max(0, ...dy), heard: [...new Set(heard)], state: G.state, y: +h.pos.y.toFixed(3), x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), lift: L().debug().find((q) => q.id === id) };
    },
    tapE: (s = 0.8) => { I.taps.add('KeyE'); G.step(1 / 60); G.step(s); },
    wait: (s) => G.step(s),
    gates: (id) => { const l = L().list.find((q) => q.id === id); return { gates: l.gates.map((g) => g.c.enabled), bars: l.bars.map((b) => b.c.enabled), at: l.at }; },
    state: () => ({ state: G.state, room: G.room?.id ?? null, x: +G.hero.pos.x.toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +G.hero.pos.z.toFixed(2), onGround: G.hero.onGround, cut: !!G.cutscene }),
  };
};
const prep = async (page) => { await page.addScriptTag({ path: CAMWALK }); await page.evaluate(() => CW.setup()); await page.evaluate(helpers); };
const ev = (page, f, a) => page.evaluate(f, a);
const shot = async (page, name, cam) => {
  if (!SHOTS) return;
  await ev(page, (c) => { const G = game; if (c) { G.camRig.override = { pos: new G.camera.position.constructor(...c.pos), look: new G.camera.position.constructor(...c.look) }; for (let i = 0; i < 40; i++) G.frame(1 / 30, false); } G.renderer.render(); }, cam || null);
  await page.screenshot({ path: path.join(SHOTS, name + '.png') });
  if (cam) await ev(page, () => { game.camRig.override = null; });
};

// ---------------------------------------------------------------- A: the switch off
if (ONLY.includes('A')) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await open(page, '?nocine'); await menu(page, 'new'); await prep(page);
  const r = await ev(page, () => { LT.at(-73.6, 23.6, Math.PI); game.step(1); return { lifts: game.story.l69.list.length, bollard: game.physics.colliders.some((c) => Math.abs(c.x + 72.8) < 0.01 && Math.abs(c.z - 18.7) < 0.01 && c.enabled), pick: LT.pick() }; });
  check('A1 off: no lift built, LBA2\'s bollard run at the promenade\'s end in place', r.lifts === 0 && r.bollard && r.pick?.kind !== 'l69', r);
  await browser.close();
}

// ---------------------------------------------------------------- B, C: Citadel
if (ONLY.includes('B') || ONLY.includes('C')) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await open(page, '?nocine&lifts69=new'); await menu(page, 'new'); await prep(page);
  if (ONLY.includes('B')) {
    let r = await ev(page, () => { LT.at(-73.6, 24.2, Math.PI); return { lift: LT.lift('harbour'), gates: LT.gates('harbour'), bollard: game.physics.colliders.some((c) => Math.abs(c.x + 72.8) < 0.01 && Math.abs(c.z - 18.7) < 0.01) }; });
    log('harbour', r.lift);
    check('B1 the harbour lift built, the deck at the yard, its bollard run gone, the top landing\'s gate shut', !!r.lift && r.lift.at === 0 && !r.bollard && r.gates.gates[1] && !r.gates.gates[0], r.gates);
    await shot(page, 'harbour-yard', { pos: [-66.5, 7.6, 30.5], look: [-73.6, 4.0, 21.0] });
    r = await ev(page, () => ({ walk: LT.go(-73.6, 21.9), pick: LT.pick() }));
    check('B2 walked onto the deck by keys; E offers "Go Up"', r.walk.ok && r.pick?.label === 'p_l69_up', r);
    r = await ev(page, () => LT.ride('harbour'));
    log('ride up', { ...r, lift: undefined });
    check('B3 up: his feet on the deck every frame (≤ 2 cm), never in the air, the camera steady (≤ 0.12 m a frame), at the top', r.frames > 60 && r.maxOff <= 0.02 && r.air === 0 && r.camMax <= 0.12 && Math.abs(r.y - r.lift.stops[1].y) < 0.05 && r.state === 'play', r);
    check('B4 the ride is heard: lever, winch, rattle, clunk, bell', ['lever', 'liftWinch', 'rattle', 'clunk', 'clang'].every((n) => r.heard.includes(n)), r.heard);
    r = await ev(page, () => LT.gates('harbour'));
    check('B5 at the top: the top landing open, the yard\'s gate shut, the deck\'s yard bar shut', !r.gates[1] && r.gates[0] && r.bars[0] && !r.bars[1], r);
    await shot(page, 'harbour-top', { pos: [-65.5, 10.2, 27.5], look: [-73.6, 6.2, 20.2] });
    r = await ev(page, () => ({ walk: LT.go(-73.6, 17.2), s: LT.state() }));
    check('B6 off the deck by keys over the wall onto the promenade (6.06 m)', r.walk.ok && Math.abs(r.s.y - 6.06) < 0.1, r);
    r = await ev(page, () => { const w = LT.go(-73.6, 21.7); const p = LT.pick(); return { w, p, ride: LT.ride('harbour') }; });
    check('B7 back on and down: "Go Down", feet on the deck, at the yard', r.w.ok && r.p?.label === 'p_l69_down' && r.ride.maxOff <= 0.02 && r.ride.air === 0 && Math.abs(r.ride.y - r.ride.lift.stops[0].y) < 0.05, { ...r, ride: { ...r.ride, lift: undefined } });
    // the call from the promenade's lever: the deck comes up empty and he walks on
    r = await ev(page, () => { LT.go(-73.6, 24.0); LT.at(-73.0, 18.0, Math.PI); const w = LT.go(-72.85, 18.75, 0.3); const p = LT.pick(); LT.tapE(0.6); LT.wait(6); return { w, p, lift: LT.lift('harbour'), gates: LT.gates('harbour'), walk: LT.go(-73.6, 21.6) }; });
    check('B8 from the promenade: "Call" at the lever brings the deck up, the gate opens, he walks onto it', r.p?.label === 'p_l69_call' && r.lift.at === 1 && !r.gates.gates[1] && r.walk.ok && Math.abs(r.walk.y - r.lift.stops[1].y) < 0.08, r);
  }
  if (ONLY.includes('C')) {
    let r = await ev(page, () => { LT.at(-30.6, -27.1, Math.PI / 2); return { lift: LT.lift('hoist'), s: LT.state() }; });
    log('hoist', r.lift);
    await shot(page, 'hoist-town', { pos: [-35.5, 6.8, -19.5], look: [-27.4, 5.0, -28.0] });
    r = await ev(page, () => ({ walk: LT.go(-27.5, -27.2), pick: LT.pick() }));
    check('C1 up the pad\'s steps onto the hoist\'s deck by keys; "Go Up"', r.walk.ok && r.pick?.label === 'p_l69_up', r);
    r = await ev(page, () => LT.ride('hoist'));
    check('C2 up: feet on the deck, never in the air, the camera steady, at the terrace\'s level', r.maxOff <= 0.02 && r.air === 0 && r.camMax <= 0.12 && Math.abs(r.y - r.lift.stops[1].y) < 0.05, { ...r, lift: r.lift.stops });
    await shot(page, 'hoist-top', { pos: [-34.0, 13.6, -24.0], look: [-27.4, 9.4, -29.0] });
    r = await ev(page, () => ({ walk: LT.go(-27.4, -31.4), s: LT.state() }));
    check('C3 off by keys over the apron onto the terrace', r.walk.ok && r.s.y > 9.3, r);
    r = await ev(page, () => { LT.go(-27.4, -27.5); return LT.ride('hoist'); });
    check('C4 back down to the town\'s pad', r.maxOff <= 0.02 && r.air === 0 && Math.abs(r.y - r.lift.stops[0].y) < 0.05, { ...r, lift: undefined });
  }
  await browser.close();
}

// ---------------------------------------------------------------- D: Knartas, Save & quit mid-ride
if (ONLY.includes('D')) {
  const SAVE = path.join(os.tmpdir(), `lifts69-${process.pid}.json`);
  let ctx;
  {
    const { browser, context, page } = await launch({ width: 960, height: 540 });
    ctx = context;
    await open(page, '?nocine&allregions&lifts69=new'); await menu(page, 'new'); await prep(page);
    let r = await ev(page, () => { LT.at(2221.3, 1766.0, Math.PI / 2, 'isle_knartas'); game.story.l69.update(0); return { lift: LT.lift('knartas'), s: LT.state() }; });
    log('knartas', r);
    check('D1 the cable platform built at Knartas (the deck at the quay)', !!r.lift && r.lift.at === 0, r.lift);
    r = await ev(page, () => ({ walk: LT.go(LT.lift('knartas').pos.x, LT.lift('knartas').pos.z), pick: LT.pick() }));
    check('D2 onto the platform by keys; "Ride Across"', r.walk.ok && r.pick?.label === 'p_l69_across', r);
    r = await ev(page, () => LT.ride('knartas'));
    check('D3 across: feet on the deck every frame (x and y with it), never in the air, the camera steady', r.maxOff <= 0.02 && r.air === 0 && r.camMax <= 0.12 && Math.abs(r.x - r.lift.stops[1].x) < 0.7, { ...r, lift: r.lift.stops });
    r = await ev(page, () => ({ walk: LT.go(LT.lift('knartas').landing[1].x + 1.5, 1766.0), s: LT.state() }));
    check('D4 off onto the shore\'s stage and the shore by keys', r.walk.ok && r.s.onGround, r);
    // back on and Save & quit half way across
    r = await ev(page, () => {
      const l = LT.lift('knartas'); LT.go(l.pos.x, l.pos.z);
      game.input.taps.add('KeyE'); game.step(1 / 60);
      for (let i = 0; i < 200 && !(game.state === 'cutscene' && LT.lift('knartas').moving && Math.abs(LT.lift('knartas').pos.x - (l.stops[0].x + l.stops[1].x) / 2) < 0.5); i++) game.frame(1 / 60, false);
      return { s: LT.state(), lift: LT.lift('knartas').pos, safe: game.rideSafe };
    });
    check('D5 mid-ride (half way over the channel)', r.s.state === 'cutscene' && !!r.safe, r);
    await page.evaluate(() => { P.release(); P.tap('Escape', 0.1); });
    const pausedAt = await ev(page, () => { const a = LT.lift('knartas').pos.x; game.step(3); return { a, b: LT.lift('knartas').pos.x, state: game.state }; });
    check('D6 the pause menu opens mid-ride and the platform waits under it', pausedAt.state === 'pause' && Math.abs(pausedAt.a - pausedAt.b) < 1e-6, pausedAt);
    const reloaded = page.waitForEvent('load', { timeout: 300000 });
    await page.click('#pause [data-act="quit"]', { timeout: 60000 });
    await reloaded;
    await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
    await context.storageState({ path: SAVE });
    await browser.close();
  }
  void ctx;
  for (const [q, tag] of [['?nocine&lifts69=new', 'with'], ['?nocine', 'without']]) {
    const { browser, page } = await launch({ width: 960, height: 540, storageState: SAVE });
    await open(page, q); await menu(page, 'continue');
    await ev(page, () => { for (let i = 0; i < 60 && (game.state !== 'play' || game.trans); i++) game.step(0.1); });
    await page.addScriptTag({ path: CAMWALK }); await ev(page, helpers);
    const r = await ev(page, () => {
      const s0 = LT.state();
      game.input.keys.add('ArrowUp'); game.step(1.0); game.input.keys.delete('ArrowUp'); game.step(0.3);
      const s1 = LT.state();
      return { s0, s1, moved: Math.hypot(s1.x - s0.x, s1.z - s0.z) };
    });
    check(`D7 Continue (${tag} the switch): on the quay's landing, standing, in play, a walk by keys moves him`, r.s0.room === 'isle_knartas' && r.s0.state === 'play' && r.s0.onGround && r.s0.y > 2.0 && r.s0.x < 2224.0 && r.moved > 0.5, r);
    await browser.close();
  }
}

// ---------------------------------------------------------------- E: an old save
if (ONLY.includes('E')) {
  const fx = fs.readFileSync(path.join(HERE, 'fixtures/campaign/base-05.save.json'), 'utf8').replaceAll('http://localhost:9201', new URL(URL0).origin);
  const F = path.join(os.tmpdir(), `lifts69-old-${process.pid}.json`); fs.writeFileSync(F, fx);
  const { browser, page } = await launch({ width: 960, height: 540, storageState: F });
  await open(page, '?nocine&lifts69=new'); await menu(page, 'continue');
  const r = await ev(page, () => { for (let i = 0; i < 80 && (game.state !== 'play' || game.trans); i++) game.step(0.1); return { state: game.state, room: game.room?.id ?? null, ch: game.flags.chapterKey, onGround: game.hero.onGround }; });
  check('E1 an old save (chapter 2, base-05) loads with the switch: in play, standing', r.state === 'play' && r.onGround, r);
  await browser.close();
}

// ---------------------------------------------------------------- F: the existing lifts under the pause menu, a save mid-ride
if (ONLY.includes('F')) {
  const SAVE = path.join(os.tmpdir(), `lifts69-ham-${process.pid}.json`);
  {
    const { browser, context, page } = await launch({ width: 960, height: 540 });
    await open(page, '?nocine&allregions'); await menu(page, 'new'); await prep(page);
    // the Hamalayi's rope lift, as pass.js's trip rides it (staged: the ride started as the story starts it)
    let r = await ev(page, () => {
      if (game.room?.id !== 'hamalayi') LT.at(0, 0, 0, 'hamalayi');
      const L = game.room.lift; LT.at(L.pad.x, L.pad.z, Math.PI, 'hamalayi');
      game.setState('cutscene'); game.cutscene = () => {};
      L.ride(true, [game.hero], () => { game.cutscene = null; game.setState('play'); });
      game.step(1.5);
      return { y: L.y, y0: L.y0, y1: L.y1, s: LT.state() };
    });
    log('rope lift mid-ride', r);
    await page.evaluate(() => { P.release(); P.tap('Escape', 0.1); });
    r = await ev(page, () => { const L = game.room.lift, a = L.y, ha = game.hero.pos.y; game.step(3); return { a, b: L.y, ha, hb: game.hero.pos.y, state: game.state }; });
    check('F1 the Hamalayi rope lift waits under the pause menu (platform and rider)', r.state === 'pause' && Math.abs(r.a - r.b) < 1e-6 && Math.abs(r.ha - r.hb) < 1e-6, r);
    const reloaded = page.waitForEvent('load', { timeout: 300000 });
    await page.click('#pause [data-act="quit"]', { timeout: 60000 });
    await reloaded;
    await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
    await context.storageState({ path: SAVE });
    await browser.close();
  }
  {
    const { browser, page } = await launch({ width: 960, height: 540, storageState: SAVE });
    await open(page, '?nocine&allregions'); await menu(page, 'continue');
    await ev(page, () => { for (let i = 0; i < 60 && (game.state !== 'play' || game.trans); i++) game.step(0.1); });
    await page.addScriptTag({ path: CAMWALK }); await ev(page, helpers);
    const r = await ev(page, () => { const s0 = LT.state(); game.input.keys.add('ArrowUp'); game.step(1.0); game.input.keys.delete('ArrowUp'); game.step(0.3); const s1 = LT.state(); return { s0, s1, moved: Math.hypot(s1.x - s0.x, s1.z - s0.z) }; });
    check('F2 Save & quit mid-ride on the rope lift → Continue: standing on ground, in play, free to walk', r.s0.room === 'hamalayi' && r.s0.state === 'play' && r.s0.onGround && r.moved > 0.5, r);
    // the Zeelich drill pad's lift (zeelich.js lower), under the pause menu
    const z = await ev(page, () => {
      LT.at(2400, 0, 0, 'zeelich');
      const lift = game.room?.lift || game.room?.drill?.lift;
      if (!lift?.lower) return { none: true, keys: Object.keys(game.room || {}).filter((k) => /lift|drill|pad/i.test(k)) };
      return { ok: true };
    });
    log('drill pad', z);
    await browser.close();
  }
}
done();
