// CH17-EVIDENCE (docs/lba-maturity/CH17-EVIDENCE.md): chapter 17's evidence thread, one probe. Automated runtime only
// (SwiftShader). Every thing is used by the player's own E from a stance the probe sets (T.stand); people are talked to
// by P.talk (walked to, E). Doors are walked through by P.enter, or the probe stands him on the door's trigger.
//   0. a save in the Library after the council has opened (c17_cat 1), made in a new game WITHOUT the families' chapter-8
//      story (p68_told) and without any HQ-613 flag: the mandatory route must not need them
//   1. the catalogue: Merrow (the hint), the catalogue, the three books (the last note names Brannoc's mark): c17_cat 2
//   2. Brannoc: told what is behind the cabinet; the officer's half AND HQ-613's gate key in the same talk (gate shut)
//      → save S1 (kept)
//   3a. Tull's half by the council's order: Tull first (no order: his line), Amaru's signed order in the hall, Tull
//   4. the gate (HQ-613's own unlock), the guardroom, the cabinet unlocked; a wrong combination (the middle gauge past
//      2): the safety lifts, all taps back to shut; a tap set → save S2, loaded again (resumes); the right setting: the
//      drawer, the file
//   5. the council: without c17_heat_done (one line, once per walk in; Amaru's line), then with it (staged): the end
//      scene, c17_done, the file on the table, the head "hears Vesk tomorrow"; done exactly once. (CH17-RESTORE: the end
//      also needs the water list and the market stall: both staged done here, so the heat alone is what is left; the
//      restore's own gate: tests/ch17restore.mjs)
//   3b. S1 loaded again: Tull's half by Discreet: Normal first (heard, the Discreet tip), then F4 and the quiet take;
//      Tull's line after
//   6. an old save that already used HQ-613's gate (every p68_hq_* flag; staged in the page): Brannoc gives only the half
//   7. S2 under ?ch1718=old: loads; no cabinet, books, hook or file; no evidence step or item
// Pictures (deviceScaleFactor 1): captures/ch17evidence/. SERVE=1 answers this checkout's files by request routing.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/ch17evidence/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
page.setDefaultTimeout(1800000);
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const shot = async (name) => (await ev(() => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove()); T.aim(); game.renderer.render(); }), page.screenshot({ path: OUT + name, type: 'jpeg', quality: 88 }));
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));

const helpers = () => ev(async () => {
  const G = window.game; G.testFreeze = true;
  const I18N = await import('/src/game/i18n.js');
  const key = (s) => Object.keys(I18N.STR.en).find((k) => /^(c17_|h17e_|p68_)/.test(k) && I18N.t(k) === s) || s;
  window.T = {
    said: [],
    hookSay() { if (G._t17e) return; G._t17e = true; const s0 = G.say.bind(G); G.say = (name, text, ...r) => { T.said.push(...(Array.isArray(text) ? text : [text]).map(key)); return s0(name, text, ...r); }; },
    npc: (id) => G.npcs.find((n) => n.def.id === id),
    obj: () => { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
    stars: () => G.story.markers().filter((m) => m.kind === 'star').map((m) => [Math.round(m.x * 10) / 10, Math.round(m.z * 10) / 10]),
    near: (a, p, r = 0.8) => !!p && a.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < r),
    R: () => G.regions.built('p68')?.p68,
    room: (id) => G.regions.built(id),
    ev: () => G.story.chapters.find((c) => c.key === 'home').c17.ev,
    W: (id, x, z) => { const c = G.regions.built(id).center; return { x: c.x + x, z: c.z + z }; },
    flags: () => { const f = G.flags; return { cat: f.c17_cat, mw: !!f.c17_ev_mw, card: !!f.c17_ev_card, bk: f.c17_ev_bk | 0, A: !!f.c17_ev_halfA, B: !!f.c17_ev_halfB, order: !!f.c17_ev_order, route: f.c17_ev_route || null, press: !!f.c17_ev_press, taps: f.c17_ev_taps | 0, solved: !!f.c17_ev_solved, file: !!f.c17_ev_file, done: !!f.c17_done, gkey: !!f.p68_hq_key, gopen: !!f.p68_hq_open }; },
    items: () => G.story.items().map((i) => i.id),
    stand(p, at) { const h = G.hero, y = G.physics.groundAt(p.x, p.z, (G.room && !G.room.outdoor ? 0 : G.regions.built('p68').H(p.x, p.z)) + 2.5); h.pos.set(p.x, y, p.z); h.prevPos?.copy?.(h.pos); h.vy = 0; h.onGround = true; if (at) h.angle = Math.atan2(at.x - p.x, at.z - p.z); G.camRig?.snap?.(); for (let i = 0; i < 6; i++) G.step(0.05); const it = G.findInteractable(); return it ? { kind: it.kind, label: it.label, key: it.key ?? it.i } : null; },
    press() { const n0 = T.said.length; P.tap('KeyE', 0.1); for (let i = 0; i < 30 && G.hero.actT > 0; i++) G.step(0.1); P.settle(); for (let i = 0; i < 6; i++) G.step(0.1); P.settle(); return T.said.slice(n0); },
    talk(id) { const n0 = T.said.length; const r = P.talk(id); P.settle(); for (let i = 0; i < 6; i++) G.step(0.1); P.settle(); return { r: r.r, said: T.said.slice(n0) }; },
    run(s) { for (let i = 0; i < s * 10; i++) G.step(0.1); },
    cam(from, look) { T.view = { from, look }; },   // (a picture's own view: put on the camera just before the render, as props613 does)
    aim() { const v = T.view; if (!v) return; const C = G.renderer.camera || G.camera; C.position.set(v.from.x, v.from.y, v.from.z); C.lookAt(v.look.x, v.look.y, v.look.z); C.fov = 55; C.updateProjectionMatrix(); C.updateMatrixWorld(); },   // (fov 55: the room camera's own is narrow, made for a far view)
    free() { T.view = null; },
    hint() { const H = G.story.h613, h = H.sync(); if (!h) return null; const tx = (l) => (Array.isArray(l) ? I18N.t(l[0], l[1]) : I18N.t(l)); return { id: h.id, dir: tx(h.dir), place: h.place ? tx(h.place) : null, sol: h.sol ? tx(h.sol) : null, mark: !!h.mark }; },
    into(id) { const G0 = G; const d = id === 'p68_embassy' ? T.R().embDoor : null; if (!d) { G0.enterRoom(id, null, true, true); for (let i = 0; i < 20; i++) G0.step(0.05); return G0.room?.id; } G0.hero.pos.set(d.x, G0.physics.groundAt(d.x, d.z, G0.regions.built('p68').H(d.x, d.z) + 2.5), d.z); G0.hero.prevPos?.copy?.(G0.hero.pos); for (let i = 0; i < 30 && G0.room?.id !== id; i++) G0.step(0.1); return G0.room?.id; },
    out() { G.enterRoom('p68', null, true, true); for (let i = 0; i < 20; i++) G.step(0.05); return G.room?.id; },
  };
  T.hookSay();
});
const load = () => ev(async () => {
  const G = game; G.testFreeze = false; G.startContinue();
  const t0 = performance.now();
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) { await new Promise((r) => setTimeout(r, 200)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
  G.testFreeze = true; for (let i = 0; i < 6; i++) G.step(0.05);
  return { state: G.state, room: G.room?.id ?? 'citadel' };
});
const ready = async () => {
  await page.waitForFunction(() => game.scene.getObjectByName('p68kits') && game.scene.getObjectByName('ev17press'), null, { timeout: 180000 }).catch(() => {});
  await page.waitForFunction(() => ['p68_merrow', 'p68_lock', 'p68_guard'].every((id) => game.npcs.some((n) => n.def.id === id)), null, { timeout: 120000 }).catch(() => {});
  await ev(() => { const G = game; for (let i = 0; i < 4; i++) { P.settle(); for (let k = 0; k < 20; k++) G.step(0.25); } P.settle(); T.said = []; });
};
const BASE = { prologueDone: true, intro: true, chapter: 16, chapterKey: 'home',
  c1_started: true, c1_done: true, c1_water: true, c1_radio: true, c1_veskGone: true, c1_plan: true, c2_shield: true, c2_veskDown: true,
  c4_pump: true, c4_notebook: true, c4_carving: true, c5_planned: true, c5_vent: true, c5_glider: true,
  c6_trip1: true, c6_trip2: true, c6_up: true, c7_vent: true,
  c8_home: true, c8_gilbert: true, c8_pippa: true, c8_farmer1: true, c8_farmer2: true, c8_farmer3: true, c8_zoeDone: true, c8_vesk: true,
  c9_heard: true, c9_dallan: true, c9_vote: true,
  c10_started: true, c10_okuAsk: true, c10_miraAsk: true, c10_pim: true, c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, c10_done: true,
  c3_turned: true, c3_done: true, c3_veskHelped: false, ep_dinner: true, ep_free: true,
  c17_flare: true, c17_morning: true, c17_letter: true, c17_arrived: true, c17_council_open: true, c17_heat: 1, c17_cat: 1 };

// ---------------------------------------------------------------- 0. the council's save, in the Library
await open(page, '?nocine');
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
await helpers();
await ev(async (B) => {
  const G = game; P.settle();
  for (const k of Object.keys(G.flags)) if (/^(c17_|p68_)/.test(k)) delete G.flags[k];
  Object.assign(G.flags, B); G.hero.hasBall = true;
  G.regions.ensure('p68', 'ch17evidence');
  for (let i = 0; i < 600 && !G.regions.built('p68'); i++) await new Promise((r) => setTimeout(r, 200));
  G.enterRoom('p68_library', null, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
  G.save(false);
}, BASE);
await open(page, '?nocine');
await helpers();
is('the council\'s save in the Library (no families\' story, no HQ-613 flag) loads to play', await load(), (v) => v.state === 'play' && v.room === 'p68_library');
await ready();

// ---------------------------------------------------------------- 1. the catalogue
const c0 = await ev(() => ({ f: T.flags(), obj: T.obj(), stars: T.stars(), merrow: (() => { const n = T.npc('p68_merrow'); return n && { x: n.pos.x, z: n.pos.z }; })(), books: !!game.scene.getObjectByName('ev17books'), hint: T.hint() }));
is('step 1: the step names the catalogue, a star on Merrow; the books are on their shelves; the Hint', c0, (v) => v.f.cat === 1 && /catalogue/.test(v.obj) && T_near(v.stars, v.merrow, 1.2) && v.books && v.hint?.id === 'c17ev:1');
function T_near(a, p, r = 0.8) { return !!p && a.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < r); }
const mw = await ev(() => T.talk('p68_merrow'));
is('Merrow, talked to (walked to, E): FunFrock wrote in three books, look under F (c17_ev_mw)', { mw, f: await ev(() => T.flags()) }, (v) => v.mw.said.includes('c17_ev_mw1') && v.mw.said.includes('c17_ev_mw2') && v.f.mw);
await ev(() => { const L = game.room.ev17lib, c = T.room('p68_library').center; T.stand({ x: L.card.x, z: L.card.z }, { x: L.card.x + 1, z: L.card.z }); T.cam({ x: c.x + 2.4, y: 2.3, z: c.z - 0.4 }, { x: c.x + 5.0, y: 1.0, z: c.z - 4.2 }); T.run(0.5); });   // (the catalogue's corner: the tides book on the back wall, Twinsen at the cards)
await shot('catalogue.jpg');
const card = await ev(() => { T.free(); const L = game.room.ev17lib, it = T.stand({ x: L.card.x, z: L.card.z }, { x: L.card.x + 1, z: L.card.z }), said = T.press(); return { it, said, f: T.flags(), obj: T.obj(), stars: T.stars(), books: L.books.map((b) => ({ x: b.x, z: b.z })) }; });
is('the catalogue read by E: the three books and where; the step counts them (0 of 3), stars on the three', card, (v) => v.it?.kind === 'c17e_card' && v.said.includes('c17_ev_card1') && v.said.includes('c17_ev_card2') && v.f.card && /0 of 3/.test(v.obj) && v.books.every((b) => T_near(v.stars, b)));
const bk = await ev(() => { const L = game.room.ev17lib, out = [];
  for (const b of L.books) { const it = T.stand({ x: b.x, z: b.z }, { x: b.x + (b.key === 'locks' ? -1 : 0), z: b.z + (b.key === 'locks' ? 0 : -1) }); out.push({ it, said: T.press(), f: T.flags(), obj: T.obj() }); }
  const again = (() => { const b = L.books[0]; T.stand({ x: b.x, z: b.z }, { x: b.x, z: b.z - 1 }); return T.press(); })();
  return { out, again, hint: T.hint(), stars: T.stars(), lockDoor: T.R().lockDoor }; });
is('the three books by E, each its note; the count goes 1, 2; the last note: Brannoc\'s mark (c17_cat 2)', bk, (v) => v.out.every((o) => o.it?.kind === 'c17e_book') && v.out[0].said.includes('c17_ev_bk_tides') && v.out[1].said.includes('c17_ev_bk_stones') && v.out[2].said.includes('c17_ev_bk_locks') && /1 of 3/.test(v.out[0].obj) && /2 of 3/.test(v.out[1].obj) && v.out[2].said.includes('c17_ev_tw_bk') && v.out[2].f.cat === 2 && /Brannoc/.test(v.out[2].obj));
is('a book read again: one line, nothing changes; the Hint for step 2', bk, (v) => v.again.includes('c17_ev_bk_again') && v.hint?.id === 'c17ev:2' && /Brannoc/.test(v.hint.sol));

// ---------------------------------------------------------------- 2. Brannoc (the gate shut, no HQ-613 flag)
await ev(() => { T.out(); const d = T.R().lockDoor; T.stand({ x: d.x, z: d.z + 2.2 }, d); });
const outStars = await ev(() => ({ stars: T.stars(), lockDoor: T.R().lockDoor }));
is('outside: a star on Brannoc\'s door', outStars, (v) => T_near(v.stars, v.lockDoor));
await ev(() => { T.into('p68_lock'); T.run(1); });
const lk = await ev(() => { const r = T.talk('p68_lock'); return { ...r, f: T.flags(), items: T.items(), obj: T.obj() }; });
is('Brannoc, talked to: told what is behind the cabinet; the officer\'s half and HQ-613\'s gate key in the same talk', lk, (v) => v.said.includes('c17_ev_lk2') && v.said.includes('c17_ev_tw_lk2') && v.said.includes('c17_ev_lk_gate') && v.said.includes('c17_ev_lk4') && v.f.A && v.f.gkey && v.f.cat === 3 && v.items.includes('c17halfA') && v.items.includes('p68_hq_key'));
await ev(() => { const n = T.npc('p68_lock'); T.stand({ x: n.pos.x + 0.4, z: n.pos.z + 1.6 }, n.pos); game.hero.angle = Math.atan2(n.pos.x - game.hero.pos.x, n.pos.z - game.hero.pos.z); game.story.talk(n); for (let i = 0; i < 8; i++) game.step(0.05); });
// (the dialogue's own camera, as the player sees it)
await shot('brannoc.jpg');
await ev(() => { T.free(); P.settle(); });
is('step 3: Tull\'s half, by an order or a quiet hand', await ev(() => ({ obj: T.obj(), hint: T.hint() })), (v) => /signed order/.test(v.obj) && /Discreet/.test(v.hint?.sol || ''));
// S1: before Tull's half (kept for 3b)
const S1 = await ev(() => { T.out(); game.save(false); return localStorage.getItem('lba3_save_v1'); });

// ---------------------------------------------------------------- 3a. Tull's half by the council's order
await ev(() => { const t = T.npc('p68_guard'); T.stand({ x: t.pos.x + 0.3, z: t.pos.z + 2.4 }, t.pos); });
const gd0 = await ev(() => T.talk('p68_guard'));
is('Tull without an order: the guard\'s half stays on its hook (his line); nothing given', { gd0, f: await ev(() => T.flags()) }, (v) => v.gd0.said.includes('c17_ev_gd1') && !v.f.B);
await ev(() => { T.into('p68_embassy'); });
await page.waitForFunction(() => T.npc('chair')?.present, null, { timeout: 60000 }).catch(() => {});
const ord = await ev(() => { T.run(1); P.settle(); const r = T.talk('chair'); return { ...r, f: T.flags(), items: T.items() }; });
is('Amaru at the table: the joint council signs the order (Amaru, Sela, the mayor); the order in the pocket', ord, (v) => v.said.includes('c17_ev_ch_o1') && v.said.includes('c17_ev_se_o') && v.said.includes('c17_ev_my_o') && v.f.order && v.items.includes('c17order'));
await ev(() => { T.out(); const t = T.npc('p68_guard'); T.stand({ x: t.pos.x + 0.3, z: t.pos.z + 2.4 }, t.pos); });
const gdIt = await ev(() => { const t = T.npc('p68_guard'); window.__n0 = T.said.length; const it = T.stand({ x: t.pos.x, z: t.pos.z + 1.3 }, t.pos); P.tap('KeyE', 0.1); for (let i = 0; i < 10; i++) game.step(0.1);
  for (let k = 0; k < 2 && game.state === 'dialog'; k++) { P.tap('KeyE', 0.1); for (let i = 0; i < 10; i++) game.step(0.1); } return { it, state: game.state }; });
console.log('Tull with the order, by E:', JSON.stringify(gdIt));
// (the dialogue's own camera)
await shot('tull-order.jpg');
const gd1 = await ev(() => { T.free(); P.settle(); for (let i = 0; i < 6; i++) game.step(0.1); P.settle(); return { said: T.said.slice(window.__n0), f: T.flags(), items: T.items(), hook: game.scene.getObjectByName('ev17hook')?.visible, obj: T.obj() }; });
is('Tull given the order: two seals, twelve years waited; the guard\'s half (route order), the order gone, the hook empty; c17_cat 4', gd1, (v) => v.said.includes('c17_ev_gd_o2') && v.f.B && v.f.route === 'order' && v.f.cat === 4 && v.items.includes('c17halfB') && !v.items.includes('c17order') && v.hook === false);

// ---------------------------------------------------------------- 4. the gate, the guardroom, the cabinet
const gate = await ev(() => { const d = T.R().hqDoor, it = T.stand({ x: d.x, z: d.z + 1.4 }, d), said = T.press(); T.run(2); return { it, said, f: T.flags(), obj: T.obj(), items: T.items() }; });
is('step 4 with the gate shut: HQ-613\'s gate unlocks with Brannoc\'s key by E (its own line), the key spent', gate, (v) => v.it?.kind === 'hq_gate' && v.it.label === 'p_kc_unlock' && v.f.gopen && !v.items.includes('p68_hq_key') && /records cabinet/.test(v.obj));
const inHq = await ev(() => { const r = P.enter('p68_hq'); T.run(0.5); return { r, room: game.room?.id }; });
is('into the guardroom through the gate (walked by P.enter)', inHq, (v) => v.room === 'p68_hq');
const pr0 = await ev(() => { const P0 = game.room.ev17, it = T.stand(P0.front, { x: P0.front.x + 1, z: P0.front.z }), said = T.press(); T.run(2); return { it, said, f: T.flags(), items: T.items(), st: P0.state, obj: T.obj(), hint: T.hint() }; });
is('the cabinet unlocked with both halves by E: its doors open, three taps and gauges, the halves spent; step: the taps', pr0, (v) => v.it?.kind === 'c17e_press' && v.it.label === 'p_kc_unlock' && v.said.includes('c17_ev_press_teach') && v.f.press && v.st.door > 0.99 && !v.items.includes('c17halfA') && !v.items.includes('c17halfB') && /every gauge/.test(v.obj) && v.hint?.id === 'c17ev:4p');
await ev(() => { const P0 = game.room.ev17, c = T.room('p68_hq').center; T.stand({ x: P0.front.x - 1.4, z: P0.front.z + 1.3 }, P0.front); T.cam({ x: c.x + 0.6, y: 1.85, z: c.z + 0.8 }, { x: c.x + 3.3, y: 1.3, z: c.z + 0.95 }); T.run(0.4); });
await shot('puzzle-before.jpg');
// a wrong combination: the middle tap twice (the middle gauge at 2, green), then the left once (3: past the red): the safety
const wrong = await ev(() => { T.free(); const P0 = game.room.ev17, tap = (i) => { const it = T.stand(P0.taps[i], P0.tapAt[i]); const said = T.press(); return { it, said, taps: T.flags().taps }; };
  const a = tap(1), b = tap(1); T.run(1); const mid = { st: P0.state }; const c = tap(0); const st0 = P0.state; T.run(2.5); P.settle(); T.run(1.5);
  return { a, b, mid, c, st0, after: { f: T.flags(), st: P0.state }, said: T.said.slice(-4) }; });
is('a wrong combination: the middle tap to full reads 2 (its green), the left tap then pushes the middle gauge past 2', wrong, (v) => v.a.it?.kind === 'c17e_tap' && v.a.it.key === 1 && v.b.taps === 6 && Math.abs(v.mid.st.read[1] - 2) < 0.05 && v.c.it?.key === 0);
is('the safety lifts: a line (once), all three taps spin back to shut, the needles drop; nothing solved; resettable by itself', wrong, (v) => v.said.includes('c17_ev_blow') && v.after.f.taps === 0 && v.after.st.taps.every((t) => t < 0.05) && v.after.st.read.every((r) => r < 0.05) && !v.after.f.solved);
const half = await ev(() => { const P0 = game.room.ev17, it = T.stand(P0.taps[0], P0.tapAt[0]); T.press(); T.run(1); game.save(false); return { f: T.flags(), st: P0.state, save: localStorage.getItem('lba3_save_v1') }; });
is('the left tap to half (its gauge green), saved there', half, (v) => v.f.taps === 1 && !v.f.solved && Math.abs(v.st.read[0] - 1) < 0.05);
const S2 = half.save;
await open(page, '?nocine');
await helpers();
const L2 = await load();
await ready();
const res = await ev(() => { T.run(1); const P0 = T.room('p68_hq').ev17; return { room: game.room?.id, f: T.flags(), st: P0.state, obj: T.obj() }; });
is('the save mid-puzzle loads to the same: in the guardroom, the cabinet open, the left tap at half, the step the taps\'', { L2, ...res }, (v) => v.L2.state === 'play' && v.room === 'p68_hq' && v.f.press && v.f.taps === 1 && v.st.door > 0.99 && Math.abs(v.st.taps[0] - 1) < 0.05 && Math.abs(v.st.read[1] - 1) < 0.05 && /every gauge/.test(v.obj));
const solve = await ev(() => { const P0 = game.room.ev17, it = T.stand(P0.taps[2], P0.tapAt[2]), said = T.press(); T.run(2); return { it, said, f: T.flags(), st: P0.state, obj: T.obj() }; });
is('the right tap to half: every needle in its green (1, 2, 1): solved once, the line (heat to the Library), the drawer out', solve, (v) => v.f.solved && v.f.taps === 1 + 9 && v.said.includes('c17_ev_solved') && v.st.drawer > 0.99 && /Take the survey file/.test(v.obj));
await ev(() => { const P0 = game.room.ev17, c = T.room('p68_hq').center; T.stand({ x: P0.front.x - 1.4, z: P0.front.z + 1.3 }, P0.front); T.cam({ x: c.x + 0.6, y: 1.85, z: c.z + 0.8 }, { x: c.x + 3.3, y: 1.3, z: c.z + 0.95 }); T.run(0.4); });
await shot('puzzle-after.jpg');
const file = await ev(() => { T.free(); const P0 = game.room.ev17, offered = (() => { const it = T.stand(P0.taps[0], P0.tapAt[0]); return it?.kind || null; })();
  const it = T.stand(P0.drawer, P0.drawerAt), said = T.press(); T.run(1); return { offered, it, said, f: T.flags(), items: T.items(), obj: T.obj(), inDrawer: game.scene.getObjectByName('ev17drawerfile')?.visible }; });
is('solved: the taps offer nothing more; the file taken from the drawer by E and read (FunFrock\'s survey; the first half of Vesk\'s figures)', file, (v) => v.offered !== 'c17e_tap' && v.it?.kind === 'c17e_file' && v.said.includes('c17_ev_file3') && v.said.includes('c17_ev_tw_file') && v.f.file && v.f.cat === 5 && v.items.includes('c17file') && v.inDrawer === false);

// ---------------------------------------------------------------- 5. the council, without and with the heat
const noHeat = await ev(() => { Object.assign(game.flags, { c17_wl_t: 7, c17_wl_intro: true, c17_wl_done: true, c17_wl_by: 'jory', c17_st_heard: true, c17_st_pick: 'a', c17_st_done: true }); T.out(); const n0 = T.said.length; T.into('p68_embassy'); return n0; });
await page.waitForFunction(() => T.npc('chair')?.present, null, { timeout: 60000 }).catch(() => {});
const nh = await ev((n0) => { const G = game; for (let i = 0; i < 40; i++) G.step(0.1); P.settle(); const said = T.said.slice(n0); T.run(4); P.settle(); const twice = T.said.slice(n0).filter((k) => k === 'c17_ev_heatfirst').length;
  const n1 = T.said.length; G.story.talk(T.npc('chair')); P.settle(); return { said, twice, amaru: T.said.slice(n1), f: T.flags(), obj: T.obj() }; }, noHeat);
is('in the hall with the file, the heat not done: Amaru asks for the heat first, once per walk in; nobody is held; c17_done not set', nh, (v) => v.said.includes('c17_ev_heatfirst') && v.twice === 1 && v.amaru.includes('c17_ev_heatfirst') && !v.f.done && /harbour row to be warm first/.test(v.obj));
// (staged: the heat thread done and told, as its own probe leaves it; out of the hall and in again)
const n2 = await ev(() => { const f = game.flags; Object.assign(f, { c17_h1: true, c17_hv: 2, c17_h3: true, c17_heat: 4, c17_heat_done: true, c17_heat_told: true }); T.out(); T.run(0.5); const n0 = T.said.length; T.into('p68_embassy'); return n0; });
await page.waitForFunction(() => T.npc('chair')?.present, null, { timeout: 60000 }).catch(() => {});
await ev(() => { for (let i = 0; i < 200 && game.state !== 'dialog'; i++) game.step(0.05); for (let i = 0; i < 30; i++) game.step(0.05); });
await shot('end-scene-first-line.jpg');
const end = await ev((n0) => { P.settle(); const said = T.said.slice(n0); T.run(3); P.settle(); const after = T.said.length - n0 - said.length;
  const sec = game.story.journal().find((s) => /Joint Council/.test(s.title));
  return { said, after, f: T.flags(), obj: T.obj(), items: T.items(), file: game.scene.getObjectByName('ev17file')?.visible, lines: sec?.lines.map((l) => [l.key, l.done]), hint: T.hint() }; }, n2);
is('with the heat done: the end scene (the file laid, six turns, "Tomorrow we hear him."): c17_done, c17_cat 6, the file on the table, out of the pocket', end, (v) => ['c17_ev_end1', 'c17_ev_end2', 'c17_ev_end3', 'c17_ev_end6'].every((k) => v.said.includes(k)) && v.f.done && v.f.cat === 6 && v.file === true && !v.items.includes('c17file') && /hears Vesk tomorrow/.test(v.obj));
is('done exactly once: nothing more is said in the hall; the journal\'s evidence lines all ticked; no Hint for it', end, (v) => v.after === 0 && v.lines?.filter(([k]) => /^c17_j_(cat|ev)/.test(k)).every(([, d]) => d) && v.lines.some(([k]) => k === 'c17_j_ev6') && !/^c17ev/.test(v.hint?.id || ''));
await ev(() => { const c = T.room('p68_embassy').center; T.cam({ x: c.x - 1.6, y: 2.2, z: c.z + 0.4 }, { x: c.x + 0.1, y: 0.8, z: c.z - 2.2 }); T.run(0.3); });
await shot('end-scene-file.jpg');
const amaru2 = await ev(() => { T.free(); const n1 = T.said.length; game.story.talk(T.npc('chair')); P.settle(); return T.said.slice(n1); });
is('Amaru after the end: his line for tomorrow', amaru2, (v) => v.includes('c17_ev_rt_done'));

// ---------------------------------------------------------------- 3b. S1 again: Tull's half by Discreet
await ev((v) => localStorage.setItem('lba3_save_v1', v), S1);
await open(page, '?nocine');
await helpers();
is('S1 (Brannoc\'s half, before Tull\'s) loads to play', await load(), (v) => v.state === 'play');
await ready();
const sn = await ev(() => { const G = game, k = T.R().hook17, st = { x: k.at.x + 0.75, z: k.at.z };
  P.tap('F1'); const it0 = T.stand(st, k.at), heard = T.press(), f0 = T.flags(), toast = [...document.querySelectorAll('#toast .toast')].map((e) => e.textContent).join('|');
  P.tap('F4'); T.run(0.3); const it1 = T.stand(st, k.at), quiet = T.press(); T.run(1); const f1 = T.flags(), items = T.items(), hook = G.scene.getObjectByName('ev17hook')?.visible;
  P.tap('F1'); T.run(0.3);
  return { it0, heard, f0, toast, it1, quiet, f1, items, hook, beh: G.hero.behaviour, obj: T.obj() }; });
is('the hook in Normal: offered as Take; Tull hears it (his line) and the Discreet tip shows; nothing taken', sn, (v) => v.it0?.kind === 'c17e_hook' && v.it0.label === 'p_take' && v.heard.includes('c17_ev_gd_hear') && !v.f0.B && /Discreet/.test(v.toast));
is('in Discreet (F4): Take Quietly; the guard\'s half taken (route sneak), the hook empty, c17_cat 4; F1 back to Normal', sn, (v) => v.it1?.kind === 'c17e_hook' && v.it1.label === 'c17_p_quiet' && v.quiet.includes('c17_ev_tw_sneak') && v.f1.B && v.f1.route === 'sneak' && v.f1.cat === 4 && v.items.includes('c17halfB') && v.hook === false && v.beh === 'normal' && /records cabinet/.test(v.obj));
await ev(() => { const k = T.R().hook17, t = T.npc('p68_guard'); T.cam({ x: k.at.x + 2.6, y: t.pos.y + 1.9, z: k.at.z + 2.4 }, { x: (k.at.x + t.pos.x) / 2, y: t.pos.y + 1.1, z: (k.at.z + t.pos.z) / 2 }); T.run(0.3); });
await shot('tull-sneak-after.jpg');
const gdA = await ev(() => { T.free(); const t = T.npc('p68_guard'); T.stand({ x: t.pos.x + 0.3, z: t.pos.z + 2.4 }, t.pos); const a = T.talk('p68_guard'), b = T.talk('p68_guard'); return { a: a.said, b: b.said }; });
is('Tull after the quiet take: his line once ("nobody ordered me to count them"), then his own', gdA, (v) => v.a.includes('c17_ev_gd_after') && !v.b.includes('c17_ev_gd_after'));

// ---------------------------------------------------------------- 6. an old save that already used HQ-613's gate (staged)
const old = await ev(() => { const f = game.flags; Object.assign(f, { p68_told: true, p68_hq_told: true, p68_hq_filed: true, p68_hq_key: true, p68_hq_open: true, p68_hq_read: true, p68_hq_done: true, p68_hq_heard: true, c17_ev_halfA: false, c17_ev_halfB: false, c17_ev_route: null, c17_cat: 2 });
  game.story.applyFlags?.(); T.into('p68_lock'); T.run(1); const r = T.talk('p68_lock'); T.out(); T.run(0.5);
  Object.assign(f, { c17_ev_halfB: true }); game.updateObjective();
  return { said: r.said, f: T.flags(), items: T.items(), obj: T.obj(), gateLeaf: T.R().gateOpen() }; });
is('an old save with HQ-613\'s gate already open: Brannoc gives only the half (no gate key, no gate line); step 4 skips the gate', old, (v) => v.said.includes('c17_ev_lk4') && !v.said.includes('c17_ev_lk_gate') && v.f.A && !v.items.includes('p68_hq_key') && /Open the records cabinet in FunFrock/.test(v.obj));

// ---------------------------------------------------------------- 7. ?ch1718=old on S2
await ev((v) => localStorage.setItem('lba3_save_v1', v), S2);
await open(page, '?nocine&ch1718=old');
await helpers();
const Lo = await load();
await page.waitForFunction(() => game.scene.getObjectByName('p68kits'), null, { timeout: 180000 }).catch(() => {});
const off = await ev(() => { const G = game; T.run(2); P.settle();
  return { state: G.state, room: G.room?.id, press: !!G.scene.getObjectByName('ev17press'), books: !!G.scene.getObjectByName('ev17books'), hook: !!G.scene.getObjectByName('ev17hook'), file: !!G.scene.getObjectByName('ev17file'), ev17: !!G.room?.ev17, items: T.items().filter((i) => /^c17/.test(i)), obj: T.obj() }; });
is('?ch1718=old: the mid-puzzle save loads; no cabinet, books, hook or file; no evidence item or step', { Lo, ...off }, (v) => (v.state === 'play' || v.state === 'dialog') && !v.press && !v.books && !v.hook && !v.file && !v.ev17 && v.items.length === 0 && !/cabinet|survey/i.test(v.obj));

await browser.close();
process.exitCode = done() ? 1 : 0;
