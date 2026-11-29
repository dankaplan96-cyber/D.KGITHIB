// CART-191 (P191 V1 stage 1; docs/lba-maturity/CART-191.md): the Project's town cart on Citadel, by input
// (src/game/towncart.js the stops, src/game/story/towncart.js the service, src/game/travelfilm.js mode 'cart').
//   A  the gates: no prompt at any stop in chapter 1, in chapter 2 before the water, as Zoé, in chapter 8; in chapter 2
//      after the water, chapter 10 and free play every stop answers E at its landing with the list of the other open stops
//   B  a round of rides by input with the journey films on (harbour → plaza → lane → bridge → station → harbour): he walks
//      up to the stop, E, picks the next stop; the cart's departure and arrival films play (mode cart, he aboard, the
//      driver); he lands on the stop's landing, on the ground, in no collider, nobody within 0.7 m (and no resident's
//      stop within 1 m of it), in play, nothing of the film left; the autosave holds the landing and no new save field;
//      the skip (hold E) in a departure and in an arrival lands him the same
//   C  Save & quit (the pause menu) at a stop he rode to → the page reloads → Continue: at that stop's landing, in play
//   D  old saves (tests/fixtures/campaign: base-01 chapter 1, base-03 chapter 2 before the water, base-04 after it,
//      new-11-town chapter 8) load by Continue's own path, in play; the cart is offered only in base-04
//   E  ?cart191=old: nothing of it built, no prompt
// SHOTS=dir (default captures/cart-191; 0: none): at deviceScaleFactor 2 a stop with its sign, the E list, the film, the
// arrival. SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const SHOTS = process.env.SHOTS === '0' ? null : process.env.SHOTS || 'captures/cart-191';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const { browser, page } = await launch({ width: 960, height: 540, scale: SHOTS ? 2 : undefined });
const ev = (f, a) => page.evaluate(f, a);
const shot = async (name) => { if (!SHOTS) return; await ev(() => game.renderer.render()); await page.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 240000 }); log('shot ' + name); };

const helpers = () => {
  const G = game;
  window.CT = {
    to(key, extra = {}) {
      const f = G.flags; P.settle();
      if (G.hero.body !== 'twinsen') G.hero.swapBody('twinsen');
      Object.assign(f, { prologueDone: true, intro: true, chapterKey: key, ...extra }); f.chapter = G.story.chapters.findIndex((c) => c.key === key);
      G.hero.hasBall = true; G.story.refreshCast(); G.step(0.3); P.settle();
      return f.chapterKey;
    },
    stop: (id) => G.story.cart.stops.find((s) => s.id === id),
    // what E offers standing on a stop's landing, facing its way (ISO: put there)
    at(id) {
      const s = CT.stop(id), l = s.landing;
      if (G.room) G.exitRoom({ x: l.x, z: l.z, a: l.a }, true); else { G.hero.pos.set(l.x, G.physics.groundAt(l.x, l.z), l.z); G.hero.angle = l.a; }
      G.step(0.1); P.settle(5);
      const it = G.findInteractable();
      return it?.kind === 'cartStop' ? 'cart:' + it.stop.id : (it?.kind ?? null);
    },
    // E there: the menu's title and items (closed again)
    list(id) {
      if (CT.at(id) !== 'cart:' + id) return null;
      window._menuItems = null; P.tap('KeyE', 0.1);
      const title = document.querySelector('#shop h2')?.textContent || null, items = (window._menuItems || []).map((it) => it.stop?.id ?? it.id);
      document.querySelector('#shop .leave')?.click(); G.step(0.2); P.settle();
      return { title, items };
    },
    // (during a ride's films: he seated on the cart's copy, the driver's body on it)
    watch() {
      const R = window._ride, c = G.scene.getObjectByName('filmCraft'), h = G.hero; if (!R) return;
      if (!R.states.includes(G.state)) R.states.push(G.state);
      if (c && G.cine) { const hp = h.rig.root.position, cp = c.position; if (h.rig.root.visible && Math.hypot(hp.x - cp.x, hp.z - cp.z) < 2.0 && hp.y > cp.y + 0.3) R.seated = true; if (c.children.some((o) => o.children?.some?.((q) => q.isSkinnedMesh))) R.driver = true; }
    },
    save: () => { try { return JSON.parse(localStorage.getItem('lba3_save_v1')); } catch { return null; } },
  };
  if (!G._menuSpy) { G._menuSpy = true; const om = G.openMenu; G.openMenu = function (k, items, cb, o) { window._menuItems = items; return om.call(this, k, items, cb, o); }; }
};
await open(page, '?nocine'); await menu(page, 'new'); await ev(helpers);
const IDS = await ev(() => game.story.cart.stops.map((s) => s.id));
log('stops', IDS);

// ---------------------------------------------------------------- A: the gates
const gates = {};
const allAt = () => ev((ids) => Object.fromEntries(ids.map((id) => [id, CT.at(id)])), IDS);
await ev(() => CT.to('well')); gates.ch1 = await allAt();
await ev(() => CT.to('project', { c1_water: false })); gates.ch2dry = await allAt();
await ev(() => { CT.to('project', { c1_water: true }); game.hero.swapBody('zoe'); }); gates.zoe = await allAt(); await ev(() => game.hero.swapBody('twinsen'));
await ev(() => CT.to('evacuation', { c1_water: true })); gates.ch8 = await allAt();
// the Holomap's place names on Citadel: a 'Cart stop' at each stop while the service runs, none otherwise
const mapLabels = (key, extra) => ev(async ([key, extra]) => { CT.to(key, extra); const M = await import('/src/game/mapdraw.js'), { t } = await import('/src/game/i18n.js'); return M.regionPlaces(game, 'citadel').filter((p) => p.label === t('mp_cart')).length; }, [key, extra]);
gates.mapCh1 = await mapLabels('well', {}); gates.mapCh8 = await mapLabels('evacuation', { c1_water: true }); gates.mapCh2 = await mapLabels('project', { c1_water: true });
check('A0 the Holomap names the five cart stops while the service runs (chapter 2 after the water), none in chapter 1 or chapter 8', gates.mapCh2 === 5 && gates.mapCh1 === 0 && gates.mapCh8 === 0, { ch1: gates.mapCh1, ch2: gates.mapCh2, ch8: gates.mapCh8 });
const none = (o) => Object.values(o).every((v) => v !== 'cartStop' && !String(v).startsWith('cart:'));
check('A1 nothing offered: chapter 1, chapter 2 before the water, Zoé, chapter 8 (no stop answers E)', none(gates.ch1) && none(gates.ch2dry) && none(gates.zoe) && none(gates.ch8), gates);
const lists = {};
for (const [k, key, extra] of [['ch2', 'project', { c1_water: true }], ['ch10', 'network', { c1_water: true }], ['free', 'home', { c1_water: true, ep_free: true }]]) {
  await ev(([key, extra]) => CT.to(key, extra), [key, extra]);
  lists[k] = await ev((ids) => Object.fromEntries(ids.map((id) => [id, CT.list(id)])), IDS);
}
const listOK = (L) => IDS.every((id) => L[id] && L[id].title && JSON.stringify(L[id].items) === JSON.stringify(IDS.filter((x) => x !== id)));
check('A2 open: chapter 2 after the water, chapter 10, free play: every stop answers E at its landing with the other four stops, in the line\'s order',
  listOK(lists.ch2) && listOK(lists.ch10) && listOK(lists.free), { ch2: lists.ch2.harbour, ch10: lists.ch10.station, free: lists.free.lane, bad: Object.entries(lists).flatMap(([k, L]) => IDS.filter((id) => !(L[id] && JSON.stringify(L[id].items) === JSON.stringify(IDS.filter((x) => x !== id)))).map((id) => k + ':' + id)) });
// (the stops kept apart, for the record: straight-line metres between their landings)
const apart = await ev(() => { const S = game.story.cart.stops, o = []; for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) o.push(S[i].id + '-' + S[j].id + ' ' + Math.hypot(S[i].landing.x - S[j].landing.x, S[i].landing.z - S[j].landing.z).toFixed(1)); return o; });
log('stops apart (m)', apart);
// the residents' round stops and the story's people kept off each landing (chapter 2 after the water, chapter 10, free play)
const clearOf = {};
for (const [k, key, extra] of [['ch2', 'project', { c1_water: true }], ['ch10', 'network', { c1_water: true }], ['free', 'home', { c1_water: true, ep_free: true }]]) {
  await ev(([key, extra]) => CT.to(key, extra), [key, extra]);
  clearOf[k] = await ev(() => {
    const G = game, out = {};
    for (const s of G.story.cart.stops) {
      const l = s.landing; let people = Infinity, stops = Infinity, who = null;
      for (const n of G.npcs) {
        if (!n.present || !n.pos) continue;
        if (n.ambient) for (const q of n.stops || []) stops = Math.min(stops, Math.hypot(q.x - l.x, q.z - l.z));
        else { const d = Math.hypot(n.pos.x - l.x, n.pos.z - l.z); if (d < people) { people = d; who = n.def.id; } }
      }
      out[s.id] = { people: +people.toFixed(2), who, stops: +stops.toFixed(2) };
    }
    return out;
  });
}
check('A3 every landing is clear of the story\'s people (over 1 m) and of the residents\' round stops (over 1 m), in chapter 2, chapter 10 and free play',
  Object.values(clearOf).every((o) => Object.values(o).every((v) => v.people > 1.0 && v.stops > 1.0)), clearOf);

// ---------------------------------------------------------------- B: a round of rides by input, the films on
await ev(() => { CT.to('project', { c1_water: true }); game.travel.films.on = true; game.travel.films.log.length = 0; });
const ride = async (from, to, { hold = null, shots = false } = {}) => {
  const r0 = await ev(([from, to]) => {
    const G = game, s = CT.stop(from), here = () => { const it = G.findInteractable(); return it?.kind === 'cartStop' && it.stop.id === from; };
    // (ISO: put on the cart's own way into the stop, 6 m before its stand; then the walk up to the stop by input)
    if (!here()) {
      const P0 = s.in.at(-1), P1 = s.in.at(-2), k = 6 / Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), x = P0[0] + (P1[0] - P0[0]) * Math.min(1, k), z = P0[1] + (P1[1] - P0[1]) * Math.min(1, k), a = Math.atan2(s.at.x - x, s.at.z - z);
      if (G.room) G.exitRoom({ x, z, a }, true); else { G.hero.pos.set(x, G.physics.groundAt(x, z), z); G.hero.angle = a; }
      P.settle(5);
      P.go(s.at.x, s.at.z, { tol: 0.8, run: false, stopWhen: here, maxT: 60 });
    }
    if (!here()) { P.release(); return { fail: 'no cart prompt at ' + from, near: G.findInteractable()?.kind ?? null, at: [G.hero.pos.x, G.hero.pos.z].map((v) => +v.toFixed(1)) }; }
    window._menuItems = null; P.tap('KeyE', 0.1);
    const i = (window._menuItems || []).findIndex((it) => it.stop?.id === to);
    return { ok: true, i, state: G.state, items: (window._menuItems || []).map((it) => it.stop?.id) };
  }, [from, to]);
  if (r0.fail || r0.i < 0) return { ...r0, fail: r0.fail || 'no item ' + to };
  if (shots) { await page.mouse.move(0, 0); await shot('cart-191-2-list'); }   // (the pointer off the list: no row lit by a hover)
  await ev(([i]) => { window._ride = { n0: game.travel.films.n || 0, kids: game.scene.children.length, states: [], seated: false, driver: false }; document.querySelector(`#shop .item[data-i="${i}"]`).click(); }, [r0.i]);
  // the films: watch (he seated on the cart, the driver on his bench), optionally a picture, optionally the skip
  if (shots) {
    await ev(() => { const G = game, F = G.travel.films; for (let k = 0; k < 900; k++) { const e = F.log.at(-1); if (G.cine && e?.part === 'depart' && G.cine.t >= 1.3) break; G.step(1 / 30); CT.watch(); } });
    await shot('cart-191-3-film');
    await ev(() => { const G = game, F = G.travel.films; for (let k = 0; k < 900; k++) { const e = F.log.at(-1); if (G.cine && e?.part === 'arrive' && G.cine.t >= 3.45) break; G.step(1 / 30); CT.watch(); } });
    await shot('cart-191-4-arrival');
  }
  if (hold) {
    await ev((hold) => { const G = game, F = G.travel.films; for (let k = 0; k < 2000; k++) { const e = F.log.at(-1); if (G.cine && e?.part === hold.at && G.cine.t >= hold.t && (F.n || 0) > window._ride.n0) break; G.step(1 / 30); } }, hold);
    await page.keyboard.down('KeyE');
    await ev(() => { for (let i = 0; i < 36; i++) game.frame(1 / 30, false); });
    await page.keyboard.up('KeyE');
    await page.waitForTimeout(700);
  }
  return ev(([from, to]) => {
    const G = game, F = G.travel.films, s = CT.stop(to), h = G.hero, PH = G.physics, R = window._ride, L = s.landing;
    for (let k = 0; k < 1200 && !(G.state === 'play' && !G.trans && !G.cine); k++) {
      G.step(1 / 30); CT.watch();
    }
    G.step(0.3);
    const parts = F.log.filter((e) => e.n > R.n0), x = h.pos.x, z = h.pos.z, gy = PH.groundAt(x, z, h.pos.y + 0.5);
    const inside = PH.near(x, z).filter((c) => c.enabled !== false && c.top > h.pos.y + 0.3 && (c.bottom == null || c.bottom < h.pos.y + 1.6) && PH._inside(c, x, z, -0.1)).map((c) => [c.type, +c.x.toFixed(1), +c.z.toFixed(1)]);
    let nearest = Infinity, who = null;
    for (const n of G.npcs) { if (!n.present || !n.pos || n === h) continue; const d = Math.hypot(n.pos.x - x, n.pos.z - z); if (d < nearest) { nearest = d; who = n.def.id; } }
    const sv = CT.save();
    // (the cart drives on up its street after the film, in play, and goes once out of view: within 6 s, nothing left)
    let k = 0; for (; k < 200 && G.scene.getObjectByName('cartAway'); k++) G.step(1 / 30);
    const away = { s: +(k / 30).toFixed(1), gone: !G.scene.getObjectByName('cartAway'), hidden: G.npcs.filter((n) => n.ambient && n.present && !n.rig.root.visible && !n.inside && !n.away).length };
    return { away,
      parts: parts.map((e) => ({ part: e.part, mode: e.mode, from: e.from, to: e.to, len: e.length, t: e.t, skipped: e.skipped })),
      room: G.room?.id ?? 'citadel', state: G.state, trans: !!G.trans, cine: !!G.cine,
      d: +Math.hypot(x - L.x, z - L.z).toFixed(2), dy: +(h.pos.y - gy).toFixed(2), inside, nearest: +nearest.toFixed(2), who,
      heroShown: h.rig.root.visible, hud: !document.querySelector('#hud').classList.contains('hidden'),
      left: ['filmCraft', 'shipCabin', 'filmSpace'].filter((n) => G.scene.getObjectByName(n)), kids: G.scene.children.length - R.kids,
      seated: R.seated, driver: R.driver, states: R.states, prompt: G.findInteractable()?.kind ?? null,
      save: sv ? { d: +Math.hypot(sv.hero.x - L.x, sv.hero.z - L.z).toFixed(2), room: sv.room ?? null, keys: Object.keys(sv).sort().join(','), flags: Object.keys(sv.flags || {}).length } : null,
    };
  }, [from, to]);
};
const landedOK = (r) => !r.fail && r.room === 'citadel' && r.state === 'play' && !r.trans && !r.cine && r.d < 1.0 && Math.abs(r.dy) < 0.3 && !r.inside.length && r.nearest > 0.7
  && r.heroShown && r.hud && !r.left.length && r.save && r.save.d < 0.6 && r.save.room == null && r.away.gone;
const playedOK = (r) => { const dep = r.parts.find((e) => e.part === 'depart'), arr = r.parts.find((e) => e.part === 'arrive'); return !!dep && !!arr && dep.mode === 'cart' && arr.mode === 'cart' && !dep.skipped && !arr.skipped && dep.t >= dep.len - 0.05 && arr.t >= arr.len - 0.05 && r.seated && r.driver; };
// a stop with its sign, from a fixed view over the harbour yard (the game's own camera otherwise)
if (SHOTS) {
  await ev(() => { const G = game, s = CT.stop('harbour'), l = s.landing, V = G.camera.position.constructor; G.hero.pos.set(l.x + 1.2, G.physics.groundAt(l.x + 1.2, l.z - 0.6), l.z - 0.6); G.hero.angle = 2.4; G.step(0.2);
    G.camRig.override = { pos: new V(l.x + 5.5, G.hero.pos.y + 3.0, l.z - 6.5), look: new V(s.post.x - 0.6, G.hero.pos.y + 1.0, s.post.z) }; for (let i = 0; i < 30; i++) G.frame(1 / 30, false); });
  await shot('cart-191-1-stop');
  await ev(() => { game.camRig.override = null; for (let i = 0; i < 10; i++) game.frame(1 / 30, false); });
}
const save0 = await ev(() => { game.save(false); const s = CT.save(); return { keys: Object.keys(s).sort().join(','), flags: Object.keys(s.flags || {}).length }; });
const ROUND = [['harbour', 'plaza'], ['plaza', 'lane'], ['lane', 'bridge'], ['bridge', 'station'], ['station', 'harbour']];
const rides = [];
for (const [a, b] of ROUND) {
  const r = await ride(a, b, { shots: !!SHOTS && a === 'harbour' });
  const ok = landedOK(r) && playedOK(r);
  rides.push({ a, b, ok });
  log(`ride ${a}>${b} ${ok ? 'ok' : 'FAIL'}`, ok ? { d: r.d, nearest: r.nearest, who: r.who, len: r.parts.map((e) => e.len) } : r);
}
check('B1 a round of the five stops by input (walk up, E, pick): the cart\'s films played (departure and arrival, he aboard, the driver on his bench), he lands on the landing, on the ground, in no collider, nobody within 0.7 m, in play, nothing of the film left; the autosave holds the landing',
  rides.every((x) => x.ok), rides);
const save1 = await ev(() => { const s = CT.save(); return { keys: Object.keys(s).sort().join(','), flags: Object.keys(s.flags || {}).length }; });
check('B2 no new save field: the save\'s keys the same before and after the rides, and no flag added', save0.keys === save1.keys && save0.flags === save1.flags, { save0, save1 });
const sk1 = await ride('harbour', 'bridge', { hold: { at: 'depart', t: 0.8 } });
check('B3 skip: holding E as the cart pulls away ends the journey\'s film; he lands on the bridge stop, in play, nothing left', landedOK(sk1) && sk1.parts.length === 1 && sk1.parts[0].skipped, sk1);
const sk2 = await ride('bridge', 'lane', { hold: { at: 'arrive', t: 1.0 } });
check('B4 skip: holding E as the cart pulls up puts him on the lane stop at once, in play', landedOK(sk2) && sk2.parts.length === 2 && sk2.parts[1].skipped, sk2);

// ---------------------------------------------------------------- C: Save & quit at a stop he rode to, Continue
const rc = await ride('lane', 'plaza');
check('C0 the ride to the square (before Save & quit)', landedOK(rc), rc);
// (Esc → the pause menu → Quit: the game saves and reloads the page itself; then the title's Continue, as a player)
await ev(() => { P.release(); P.settle(); P.tap('Escape', 0.1); });
const reloaded = page.waitForEvent('load', { timeout: +process.env.BOOT_TIMEOUT || 300000 });
await page.click('#pause [data-act="quit"]', { timeout: 60000 });
await reloaded;
await open(page, '?nocine'); await menu(page, 'continue'); await ev(helpers);
const cont = await ev(() => { const G = game, l = CT.stop('plaza').landing; G.step(0.5); P.settle(); return { room: G.room?.id ?? 'citadel', state: G.state, d: +Math.hypot(G.hero.pos.x - l.x, G.hero.pos.z - l.z).toFixed(2), key: G.flags.chapterKey, prompt: G.findInteractable()?.kind ?? null }; });
check('C1 Save & quit (the pause menu) after a ride → the page reloads → Continue: at the square\'s stop landing, in play, the cart offered there', cont.room === 'citadel' && cont.state === 'play' && cont.d < 0.6 && cont.prompt === 'cartStop', cont);

// ---------------------------------------------------------------- D: old saves load (Continue's own path)
const FIX = 'tests/fixtures/campaign/';
const oldSave = (f) => JSON.parse(fs.readFileSync(FIX + f, 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const olds = {};
for (const f of ['base-01.save.json', 'base-03.save.json', 'base-04.save.json', 'new-11-town.save.json']) {
  olds[f] = await ev((v) => {
    const G = game; localStorage.setItem('lba3_save_v1', v); G.startContinue();
    for (let i = 0; i < 600 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
    P.settle();
    const st = { v: JSON.parse(v).v, key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', state: G.state, runs: G.story.cart.runs() };
    // (the harbour stop's landing: what E offers there now)
    if (st.state === 'play') { st.offer = CT.at('harbour'); }
    return st;
  }, oldSave(f));
}
check('D1 old saves (format 5) load and play: chapter 1, chapter 2 before and after the water, chapter 8; the cart offered only after the water in chapter 2',
  Object.values(olds).every((o) => o.state === 'play') && olds['base-04.save.json'].offer === 'cart:harbour'
  && ['base-01.save.json', 'base-03.save.json', 'new-11-town.save.json'].every((f) => !olds[f].runs && !String(olds[f].offer).startsWith('cart')), olds);

// ---------------------------------------------------------------- E: the switch off
await open(page, '?nocine&cart191=old'); await menu(page, 'new'); await ev(helpers);
const off = await ev(() => { const G = game; CT.to('project', { c1_water: true }); const l = { x: -99.6, z: 41.2, a: 0 }; G.hero.pos.set(l.x, G.physics.groundAt(l.x, l.z), l.z); G.hero.angle = 0; G.step(0.2); return { stops: G.story.cart.stops.length, built: !!G.world.cartStops, group: !!G.scene.getObjectByName('cartStops'), runs: G.story.cart.runs(), prompt: G.findInteractable()?.kind ?? null }; });
check('E1 ?cart191=old: no stop, nothing built, no prompt at the harbour stop\'s place', off.stops === 0 && !off.built && !off.group && !off.runs && off.prompt !== 'cartStop', off);

const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
