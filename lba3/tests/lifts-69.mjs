// LIFTS-69 (task #69; docs/lba-maturity/LIFTS-69.md): the lifts.
//   A  ?lifts69 off: nothing of it is built (no lift, no collider of its own), LBA2's bollard run at the promenade's end stays
//   B  the harbour lift (Citadel), by keys: walk on, E rides up, off onto the promenade; back on, down; from the
//      promenade's lever the deck is called up. Per frame of a ride: his feet on the deck (offset 0, never in the air),
//      the play camera's step bounded, the lever / winch / rattle / clunk / bell heard; the gates shut where the deck is not
//   C  the headland hoist (Citadel, under the lighthouse): from the beach onto the deck, up, off over the gangway onto the
//      headland, back and down, by keys
//   D  the harbour lift: Save & quit mid-ride (the pause menu; the deck waits under it) → Continue: on the yard's landing,
//      standing, the game in play, a walk by keys moves him; that save loads without the switch too
//   E  an old save (tests/fixtures/campaign/base-05, chapter 2) loads with the switch
//   F  the existing lifts' defects (LIFTS-69 audit, on by default): the Hamalayi rope lift does not move under the pause
//      menu; Save & quit mid-ride on the rope lift → Continue: standing, free to walk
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
      let rode = false, cy = cam.clone(), dv = G.camera.getWorldDirection(cam.clone()), arrStep = 0, arrTurn = 0;
      const turnOf = () => { const dn = G.camera.getWorldDirection(cam.clone()), a = Math.acos(Math.max(-1, Math.min(1, dn.dot(dv)))) * 180 / Math.PI; dv = dn; return a; };
      for (let i = 0; i < maxS * 60; i++) {
        G.frame(1 / 60, false);
        const d = L().debug().find((q) => q.id === id), on = G.state === 'cutscene';
        if (on) rode = true;
        const step = cam.distanceTo(cy), turn = turnOf(); cy.copy(cam);
        if (on) F.push([+(h.pos.y - d.pos.y).toFixed(4), h.onGround ? 1 : 0, +step.toFixed(4), +h.pos.y.toFixed(3)]);
        if (rode && !on && G.state === 'play' && !d.moving) {
          // (LIFTCAM-244: the arrival — the first frame of play and the 45 after it, the camera handed back to its own view)
          arrStep = step; arrTurn = turn;
          for (let k = 0; k < 45; k++) { G.frame(1 / 60, false); arrStep = Math.max(arrStep, cam.distanceTo(cy)); arrTurn = Math.max(arrTurn, turnOf()); cy.copy(cam); }
          break;
        }
      }
      const off = F.map((f) => Math.abs(f[0])), cst = F.slice(15).map((f) => f[2]), cam0 = Math.max(0, ...F.slice(0, 15).map((f) => f[2]));
      const dy = F.slice(1).map((f, i) => Math.abs(f[3] - F[i][3]));
      const ci = cst.indexOf(Math.max(0, ...cst)); return { arrStep: +arrStep.toFixed(3), arrTurn: +arrTurn.toFixed(2), before, cam0: +cam0.toFixed(3), camAt: [ci, F.length], camTop: [...cst].sort((a, b) => b - a).slice(0, 4), frames: F.length, maxOff: Math.max(0, ...off), air: F.filter((f) => !f[1]).length, camMax: Math.max(0, ...cst), stepMax: Math.max(0, ...dy), heard: [...new Set(heard)], state: G.state, y: +h.pos.y.toFixed(3), x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), lift: L().debug().find((q) => q.id === id) };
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
  await open(page, '?nocine&lifts69=old'); await menu(page, 'new'); await prep(page);   // (the lifts are the default since 29.11: 'off' is ?lifts69=old)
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
    check('B3b LIFTCAM-244: the arrival eased, no jump (≤ 0.6 m and ≤ 4.5° a frame over the stop and the 45 frames after it; 10 m / 90° before, Follow)', r.arrStep <= 0.6 && r.arrTurn <= 4.5, { arrStep: r.arrStep, arrTurn: r.arrTurn });
    check('B4 the ride is heard: lever, winch, rattle, clunk, bell', ['lever', 'liftWinch', 'rattle', 'clunk', 'clang'].every((n) => r.heard.includes(n)), r.heard);
    r = await ev(page, () => LT.gates('harbour'));
    check('B5 at the top: the top landing open, the yard\'s gate shut, the deck\'s yard bar shut', !r.gates[1] && r.gates[0] && r.bars[0] && !r.bars[1], r);
    await shot(page, 'harbour-top', { pos: [-65.5, 10.2, 27.5], look: [-73.6, 6.2, 20.2] });
    r = await ev(page, () => ({ walk: LT.go(-73.6, 17.2), s: LT.state() }));
    check('B6 off the deck by keys over the wall onto the promenade (6.06 m)', r.walk.ok && Math.abs(r.s.y - 6.06) < 0.1, r);
    r = await ev(page, () => { const w = LT.go(-73.6, 21.7); const p = LT.pick(); return { w, p, ride: LT.ride('harbour') }; });
    check('B7 back on and down: "Go Down", feet on the deck, at the yard', r.w.ok && r.p?.label === 'p_l69_down' && r.ride.maxOff <= 0.02 && r.ride.air === 0 && Math.abs(r.ride.y - r.ride.lift.stops[0].y) < 0.05, { ...r, ride: { ...r.ride, lift: undefined } });
    // the call from the promenade's lever: the deck comes up empty and he walks on
    r = await ev(page, () => { LT.go(-73.6, 24.0); LT.at(-73.0, 18.0, Math.PI); const w = LT.go(-73.1, 18.3, 0.3); const p = LT.pick(); LT.tapE(0.6); LT.wait(6); return { w, p, lift: LT.lift('harbour'), gates: LT.gates('harbour'), walk: LT.go(-73.6, 21.6) }; });
    check('B8 from the promenade: "Call" at the lever brings the deck up, the gate opens, he walks onto it', r.p?.label === 'p_l69_call' && r.lift.at === 1 && !r.gates.gates[1] && r.walk.ok && Math.abs(r.walk.y - r.lift.stops[1].y) < 0.08, r);
  }
  if (ONLY.includes('B')) {
    // the edges by keys: off the promenade's end beside the apron (east and west), into the shaft under the raised deck
    // from its north strip, a jump at the top landing's gate with the deck below
    const r = await ev(page, () => {
      const out = {}, h = game.hero, I = game.input;
      out.zones = game.world.zones.zones.filter((z) => [[-73.6, 21.8], [-99.6, 85.0]].some(([x, zz]) => Math.hypot(z.x - x, z.z - zz) < 12 + (z.r || Math.hypot(z.hw || 0, z.hd || 0)))).map((z) => [z.type, +z.x.toFixed(1), +z.z.toFixed(1), z.r || [z.hw, z.hd]]);
      const hold = (codes, s) => { for (const c of codes) I.keys.add(c); game.step(s); for (const c of codes) I.keys.delete(c); game.step(0.4); };
      const L = game.story.l69.lift('harbour'); if (L.at !== 1) { L.go(1); game.step(6); }
      LT.at(-71.6, 18.0, 0); hold(['ArrowUp'], 3); out.east = LT.state();
      LT.at(-74.9, 18.0, 0); hold(['ArrowUp'], 3); out.west = LT.state();
      LT.at(-75.6, 20.3, Math.PI / 2); hold(['ArrowUp'], 3); out.under = LT.state();
      L.go(0); game.step(6);
      LT.at(-73.6, 18.2, 0); hold(['ArrowUp'], 0.5); hold(['ArrowUp', 'Space'], 1.5); hold(['ArrowUp'], 1.5); out.jump = LT.state();
      return out;
    });
    check('B9 no way past the lift: not off the promenade beside it (east, west), not under the raised deck, not over the gate by a jump', r.east.y > 5.5 && r.west.y > 5.5 && !(r.under.x > -74.8 && r.under.z > 20.6 && r.under.z < 23.0) && r.jump.y > 5.5, r);
  }
  if (ONLY.includes('C')) {
    const r0 = await ev(page, () => {
      const I = game.input, L = game.story.l69.lift('headland');
      if (L.at !== 1) { L.go(1); game.step(6); }
      LT.at(-102.5, 83.6, Math.PI / 2); I.keys.add('ArrowUp'); game.step(3); I.keys.delete('ArrowUp'); game.step(0.4);
      const s = LT.state(); L.go(0); game.step(6); return s;
    });
    check('C0 not under the headland hoist\'s raised deck from the beach to its west', !(r0.x > -100.8 && r0.x < -98.4 && r0.z > 83.8 && r0.z < 86.2 && r0.y < 3), r0);

    let r = await ev(page, () => { LT.at(-96.6, 85.0, -Math.PI / 2); return { lift: LT.lift('headland'), s: LT.state() }; });
    log('headland', r.lift);
    await shot(page, 'headland-beach', { pos: [-91.0, 7.4, 76.5], look: [-100.0, 4.2, 85.5] });
    r = await ev(page, () => ({ walk: LT.go(-99.4, 85.0), pick: LT.pick() }));
    check('C1 from the beach onto the hoist\'s deck by keys; "Go Up"', r.walk.ok && r.pick?.label === 'p_l69_up', r);
    r = await ev(page, () => LT.ride('headland'));
    check('C2 up: feet on the deck, never in the air, the camera steady, at the headland\'s level', r.maxOff <= 0.02 && r.air === 0 && r.camMax <= 0.12 && Math.abs(r.y - r.lift.stops[1].y) < 0.05, { ...r, lift: r.lift.stops });
    check('C2b LIFTCAM-244: the arrival eased, no jump (≤ 0.6 m and ≤ 4.5° a frame)', r.arrStep <= 0.6 && r.arrTurn <= 4.5, { arrStep: r.arrStep, arrTurn: r.arrTurn });
    await shot(page, 'headland-top', { pos: [-93.5, 10.6, 78.5], look: [-101.0, 6.3, 86.0] });
    r = await ev(page, () => ({ walk: LT.go(-104.6, 85.4), s: LT.state() }));
    check('C3 off by keys over the gangway onto the headland', r.walk.ok && r.s.y > 5.6, r);
    r = await ev(page, () => { LT.go(-99.6, 85.0); return LT.ride('headland'); });
    check('C4 back down to the beach', r.maxOff <= 0.02 && r.air === 0 && Math.abs(r.y - r.lift.stops[0].y) < 0.05, { ...r, lift: undefined });
  }
  await browser.close();
}

// ---------------------------------------------------------------- D: Save & quit mid-ride
if (ONLY.includes('D')) {
  const SAVE = path.join(os.tmpdir(), `lifts69-${process.pid}.json`);
  {
    const { browser, context, page } = await launch({ width: 960, height: 540 });
    await open(page, '?nocine&lifts69=new'); await menu(page, 'new'); await prep(page);
    let r = await ev(page, () => {
      LT.at(-73.6, 24.2, Math.PI); LT.go(-73.6, 21.9);
      game.input.taps.add('KeyE'); game.step(1 / 60);
      for (let i = 0; i < 400 && !(game.state === 'cutscene' && LT.lift('harbour').pos.y > 4.0); i++) game.frame(1 / 60, false);
      return { s: LT.state(), lift: LT.lift('harbour').pos, safe: game.rideSafe };
    });
    check('D1 mid-ride (half way up), the landing he boarded from kept for a save', r.s.state === 'cutscene' && r.lift.y > 4.0 && Math.abs(r.safe?.z - 23.95) < 0.01, r);
    await page.evaluate(() => { P.release(); P.tap('Escape', 0.1); });
    const pausedAt = await ev(page, () => { const a = LT.lift('harbour').pos.y, ha = game.hero.pos.y; game.step(3); return { a, b: LT.lift('harbour').pos.y, ha, hb: game.hero.pos.y, state: game.state }; });
    check('D2 the pause menu opens mid-ride and the deck and he wait under it', pausedAt.state === 'pause' && Math.abs(pausedAt.a - pausedAt.b) < 1e-6 && Math.abs(pausedAt.ha - pausedAt.hb) < 1e-6, pausedAt);
    const reloaded = page.waitForEvent('load', { timeout: 300000 });
    await page.click('#pause [data-act="quit"]', { timeout: 60000 });
    await reloaded;
    await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
    await context.storageState({ path: SAVE });
    await browser.close();
  }
  for (const [q, tag] of [['?nocine&lifts69=new', 'with'], ['?nocine', 'without']]) {
    const { browser, page } = await launch({ width: 960, height: 540, storageState: SAVE });
    await open(page, q); await menu(page, 'continue');
    await ev(page, () => { for (let i = 0; i < 60 && (game.state !== 'play' || game.trans); i++) game.step(0.1); });
    await page.addScriptTag({ path: CAMWALK }); await ev(page, helpers);
    const r = await ev(page, () => {
      const s0 = LT.state();
      game.hero.angle = 0; game.input.keys.add('ArrowUp'); game.step(1.0); game.input.keys.delete('ArrowUp'); game.step(0.3);
      const s1 = LT.state();
      return { s0, s1, moved: Math.hypot(s1.x - s0.x, s1.z - s0.z) };
    });
    check(`D3 Continue (${tag} the switch): on the yard's landing, standing, in play, a walk by keys moves him`, r.s0.room === null && r.s0.state === 'play' && r.s0.onGround && Math.abs(r.s0.y - 2.3) < 0.3 && Math.hypot(r.s0.x + 73.6, r.s0.z - 23.95) < 1.0 && r.moved > 0.5, r);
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
  check('E1 an old save (base-05, the Zeelich arrival) loads with the switch: in play, standing', r.state === 'play' && r.onGround, r);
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
    await browser.close();
  }
}
done();
