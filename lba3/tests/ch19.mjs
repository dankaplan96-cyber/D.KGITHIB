// CH19 (docs/lba-maturity/CH19.md): chapter 19, "The Boat That Comes Back", one probe. Automated runtime only
// (SwiftShader). People are talked to with P.talk and things used with P.use (walked to, E); the Cold Flask is taken in
// hand with the swap key (R), sprayed with attack (K), the ball thrown with F: the game's own keys. Route times are game
// seconds of the actual walks and fights, printed as "route".
//   1. ?ch19=old on a post-18 save in the house: no card, no c19_ flag, no flask in the weapons' cycle.
//   2. a post-18 save (free play after chapter 18's card, repair verdict) in the house: the card, the scene, c19_on.
//   3. the boat: Arthur on the quay by the ferry, the boat out and back against the current; the steam line; the step.
//   4. the heat post: three sparks out of the crack, a ball hisses off one (the toast), they run; c19_trail.
//      Vesk (repair verdict) at the post under watch: his talk, optional.
//   5. the water office: the flask (6 sprays), the toast with the keys.
//   6. the yard: R to the flask; a ball at a hot spark is blocked; a spray turns it to glass; a ball breaks it; c19_yard.
//   7. the three places, in the order well, quay, square: the grate pushes him back while hot; sprayed, the winch, the
//      bucket's two sparks; a refill at the well (6 again); the quay's three; the square's pipe sprayed, its two sparks.
//   8. a save mid-chapter (after the well) reloaded: the flags, Arthur at the next place, the sparks there again.
//   9. down: Zoé's call, the hatch; the valve room saved on the way in.
//  10. the Furnace: the tell (a glowing vent, the floor wedge), a jet that hits him standing in it (2 life), the vent
//      sprayed while firing boils off; a vent sprayed at rest, broken by the ball: two sparks out between; lost on
//      purpose → Game Over → Retry: back at the ladder, the fight again; then beaten: c19_furnace, the ring.
//  11. the ring to Mira: the stamp, the ledger, "To be continued"; again-lines; the journal section; reload after: no repeat.
//  12. a prison verdict save at c19_flask: Mira's letter (optional), once.
//  13. old saves: mid-chapter-18 (c18_done, no card) and c17_done: nothing of chapter 19.
// Pictures (1280 x 720): captures/ch19/. SERVE=1 answers this checkout's files by request routing.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/ch19/', import.meta.url));
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720, scale: 1 });
page.setDefaultTimeout(1800000);
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const is = (label, v, ok) => { let r = false; try { r = !!ok(v); } catch (e) { v = { v, err: e.message }; } check(label, r, v); return v; };
const shot = async (name) => (await ev(() => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove()); game.renderer.render(); }), page.screenshot({ path: OUT + name, type: 'jpeg', quality: 86 }));
const route = (name, s) => console.log(`route ${name}: ${s} game s`);
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));

const helpers = () => ev(async () => {
  const G = window.game; G.testFreeze = true;
  const I18N = await import('/src/game/i18n.js');
  const key = (s) => Object.keys(I18N.STR.en).find((k) => /^(c19|c18|c17_|ep_|it23_)/.test(k) && I18N.t(k) === s) || s;
  window.T = {
    said: [], toasts: [],
    hook() {
      if (G._t19) return; G._t19 = true;
      const s0 = G.say.bind(G); G.say = (name, text, ...r) => { T.said.push(...(Array.isArray(text) ? text : [text]).map(key)); return s0(name, text, ...r); };
      const t0 = G.hud.toast.bind(G.hud); G.hud.toast = (k, ...r) => { T.toasts.push(k); return t0(k, ...r); };
    },
    epi: () => G.story.chapters.find((c) => c.key === 'home'),
    c19: () => T.epi().c17.c19,
    npc: (id) => G.npcs.find((n) => n.def.id === id),
    pos: (id) => { const n = T.npc(id); return n?.present ? { x: Math.round(n.pos.x * 100) / 100, z: Math.round(n.pos.z * 100) / 100 } : null; },
    obj: () => { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
    stars: () => G.story.markers().filter((m) => m.kind === 'star').map((m) => [Math.round(m.x * 10) / 10, Math.round(m.z * 10) / 10]),
    f: () => Object.fromEntries(Object.entries(G.flags).filter(([k]) => /^c19/.test(k)).sort()),
    sparks: () => T.c19().sparks.filter((s) => s.alive).map((s) => ({ id: s.id, x: +s.pos.x.toFixed(1), z: +s.pos.z.toFixed(1), glass: s.glassT > 0, present: s.present })),
    arms: () => ({ has: !!G.hero.arms.coldflask, cold: G.hero.arms.water, w: G.hero.combat?.weapon }),
    hint: () => { const h = G.story.h613?.sync?.(); return h ? { id: h.id, mark: !!h.mark } : null; },
    journal: () => { const J = G.story.journal(); const s = J.find((x) => /Boat That Comes Back/.test(x.title)); return s ? s.lines.map((l) => l.key) : []; },
    run(s) { for (let i = 0; i < s * 10; i++) G.step(0.1); },
    t: () => G.time,
    // R until the Cold Lance is in hand (ITEMS-2312) (the swap key's cycle, combat.js CYCLE)
    equip() { for (let i = 0; i < 24 && G.hero.combat?.weapon !== 'lance'; i++) P.tap('KeyR', 0.12); return G.hero.combat?.weapon; },
    near: () => { const h = G.hero.pos; return T.c19().sparks.filter((s) => s.alive && s.present).sort((a, b) => a.pos.distanceTo(h) - b.pos.distanceTo(h))[0] || null; },
    // break every spark about: walk in, face it, spray (K) if hot, throw the ball (F) once it is glass. Refill (E) if dry.
    breakAll(maxT = 90, fill = null) {
      const h = G.hero, t0 = G.time; let sprays = 0, balls = 0, blocked = 0;
      T.equip();
      while (G.time - t0 < maxT && !h.dead) {
        if (G.state !== 'play') { if (++blocked > 40) { if (T.log) T.log.push(['stuck', G.state, G.dialog?.open ?? null]); break; } P.settle(); G.step(0.05); continue; }
        const s = T.near(); if (!s) { if (T.c19().sparks.some((x) => x.alive)) { G.step(0.2); continue; } break; }
        if (G.hero.arms.water <= 0 && fill) { const fr = T.fill(fill); if (T.log) T.log.push(['fill', fr, h.hp, G.room?.id ?? '-', +h.pos.x.toFixed(1), +h.pos.z.toFixed(1), T.c19().spot, T.c19().sparks.length]); T.equip(); continue; }
        const d = Math.hypot(s.pos.x - h.pos.x, s.pos.z - h.pos.z);
        if (T.log && T.log.length < 60) T.log.push([+(G.time - t0).toFixed(1), s.id, s.state, +s.pos.x.toFixed(1), +s.pos.y.toFixed(1), +s.pos.z.toFixed(1), +h.pos.x.toFixed(1), +h.pos.z.toFixed(1), +s.glassT.toFixed(1), h.arms.water, G.hero.combat?.weapon, h.hp, G.room?.id ?? '-', T.c19().spot]);
        if (d > 2.4) { P.go(s.pos.x, s.pos.z, { tol: 1.8, maxT: 2, fight: false }); continue; }
        P.face(s.pos.x, s.pos.z, 0.6);
        if (s.glassT > 0.4) { for (let w = 0; w < 60 && G.ball.state !== 'idle'; w++) G.step(1 / 30); P.tap('KeyF', 0.05); balls++; G.step(0.7); }
        else { P.tap('KeyK', 0.05); sprays++; G.step(0.35); }
      }
      return { sprays, balls, t: +(G.time - t0).toFixed(1), left: T.c19().sparks.filter((x) => x.alive).length, hp: h.hp };
    },
    fill(at) { const r = P.use(at.x, at.z, { kind: 'c19_fill', near: 1.0 }); return { r: r.r, cold: G.hero.arms.water }; },
    talk(id) { const n0 = T.said.length, t0 = G.time; const r = P.talk(id); P.settle(); return { r: r.r, said: T.said.slice(n0), t: +(G.time - t0).toFixed(1), state: G.state }; },
    out() { const r = G.room; if (!r) return 'citadel'; const e = r.exits.find((x) => !x.room) || r.exits[0]; P.through(e.x, e.z); P.settle(); return G.room?.id ?? 'citadel'; },
  };
  T.hook();
});
const load = () => ev(async () => {
  const G = game; G.testFreeze = false; G.startContinue();
  const t0 = performance.now();
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) { await new Promise((r) => setTimeout(r, 200)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); if (G.state === 'shop' || G.state === 'ending' || G.state === 'gameover') break; }
  G.testFreeze = true; for (let i = 0; i < 6; i++) G.step(0.05);
  return { state: G.state, room: G.room?.id ?? 'citadel' };
});
const BASE = { prologueDone: true, intro: true, chapter: 16, chapterKey: 'home',
  c1_started: true, c1_done: true, c1_water: true, c1_radio: true, c1_veskGone: true, c1_plan: true, c2_shield: true, c2_veskDown: true,
  c4_pump: true, c4_notebook: true, c4_carving: true, c5_planned: true, c5_vent: true, c5_glider: true,
  c6_trip1: true, c6_trip2: true, c6_up: true, c7_vent: true,
  c8_home: true, c8_gilbert: true, c8_pippa: true, c8_farmer1: true, c8_farmer2: true, c8_farmer3: true, c8_zoeDone: true, c8_vesk: true,
  c9_heard: true, c9_dallan: true, c9_vote: true,
  c10_started: true, c10_okuAsk: true, c10_miraAsk: true, c10_pim: true, c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, c10_done: true,
  c3_turned: true, c3_done: true, c3_veskHelped: true, ep_dinner: true, ep_free: true,
  c17_flare: true, c17_morning: true, c17_letter: true, c17_arrived: true, c17_council_open: true, c17_cat: 6,
  c17_h1: true, c17_hv: 2, c17_h3: true, c17_heat: 4, c17_heat_done: true, c17_heat_told: true,
  c17_wl_intro: true, c17_wl_t: 13, c17_wl_done: true, c17_wl_by: 'isolt', c17_st_heard: true, c17_st_pick: 'a', c17_st_done: true,
  c17_ev_mw: true, c17_ev_card: true, c17_ev_bk: 7, c17_ev_halfA: true, c17_ev_halfB: true, c17_ev_route: 'order', c17_ev_press: true, c17_ev_solved: true, c17_ev_file: true, p68_hq_open: true, p68_sent: true, p68_met: true, p68_shelter: true, p68_told: true,
  c17_done: true };
const TRIAL = { c18_on: true, c18_open: true, c18_t: 7, c18_drill: 'guard', c18_paid: 'zoe', c18_file: 'all' };
const CARD = { ...BASE, ...TRIAL, c18_plea: 'repair', c18_verdict: 'repair', c18_done: true, c18_fest: true, c18_card: true };
// a save made in `room` (null: Citadel outdoors, at x, z) with these flags (and the flask, when `cold` is given)
const stage = (flags, room, at = null, cold = null) => ev(async ({ B, room, at, cold }) => {
  const G = game; P.settle();
  for (const k of Object.keys(G.flags)) if (/^(c17_|c18|c19|p68_)/.test(k) || k === 'ep_vcell') delete G.flags[k];
  Object.assign(G.flags, B); G.hero.hasBall = true;
  if (cold != null) { G.hero.arms.coldflask = G.hero.arms.lance = true; G.hero.arms.water = cold; } else { G.hero.arms.coldflask = G.hero.arms.lance = false; G.hero.arms.water = 0; }
  for (const r of ['office', 'valves', 'house']) G.regions.ensure(r, 'ch19');
  for (let i = 0; i < 600 && !(G.regions.built('office') && G.regions.built('valves')); i++) await new Promise((r) => setTimeout(r, 200));
  if (room) { G.enterRoom(room, null, true, true); }
  else if (G.room) G.exitRoom({ x: at.x, z: at.z, a: 0 }, true, true);
  else { const h = G.hero; h.pos.set(at.x, G.physics.groundAt(at.x, at.z, 40), at.z); h.prevPos?.copy?.(h.pos); }
  for (let i = 0; i < 20; i++) G.step(0.05);
  G.save(false);
  return localStorage.getItem('lba3_save_v1');
}, { B: flags, room, at, cold });
const reopen = async (save, q = '?nocine') => { if (save) await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, q); await helpers(); return load(); };
const retry = async () => {
  await Promise.all([page.waitForNavigation({ waitUntil: 'load', timeout: 300000 }), page.click('#gameover [data-act="retry"]', { timeout: 60000, noWaitAfter: true })]);
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state !== 'gameover' && window.game.state !== 'title', null, { timeout: 400000 });
  await ev(() => { game.testFreeze = true; });
  await page.addScriptTag({ path: HARNESS });
  await helpers();
  return ev(async () => { const G = game; for (let i = 0; i < 400 && (G._loadingAreas || G.state !== 'play' || G.trans); i++) { await new Promise((r) => setTimeout(r, 200)); if (G.state === 'dialog') P.settle(); } for (let i = 0; i < 6; i++) G.step(0.05); return { state: G.state, room: G.room?.id ?? 'citadel', hp: G.hero.hp }; });
};
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const run = (n) => !ONLY || ONLY.has(String(n));

await open(page, '?nocine');
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
await helpers();
const HOUSE = await stage(CARD, 'house');

// ---------------------------------------------------------------- 1. ?ch19=old
if (run(1)) {
  is('?ch19=old: a post-18 save loads in the house', await reopen(HOUSE, '?nocine&ch19=old'), (v) => v.state === 'play' && v.room === 'house');
  const o1 = await ev(async () => { T.run(4); P.settle(); const C = await import('/src/game/combat.js'); return { f: T.f(), said: T.said.filter((k) => /^c19/.test(k)), cycle: C.CYCLE.includes('coldflask'), card: document.querySelector('#chapter h2')?.textContent || '', obj: T.obj() }; });
  is('?ch19=old: no card, no c19_ line, no c19_ flag, the Cold Flask not in the weapons\' cycle; the old free-play step', o1, (v) => !Object.keys(v.f).length && !v.said.length && !v.cycle && !/Boat That Comes Back/.test(v.card) && !/Arthur wants to sail/.test(v.obj));
}

// ---------------------------------------------------------------- 2. the entry
let SAVE_ON = null;
if (run(2) || run(3) || run(4)) {
  is('a post-18 save (free play after the card) loads in the house', await reopen(HOUSE), (v) => v.state === 'play' && v.room === 'house');
  const e1 = await ev(() => { const n0 = T.said.length; T.run(1.5); const card = document.querySelector('#chapter h2')?.textContent || '', small = document.querySelector('#chapter small')?.textContent || ''; P.settle(); return { card, small, said: T.said.slice(n0), f: T.f(), obj: T.obj(), stars: T.stars(), arthur: T.pos('arthur'), hint: T.hint() }; });
  is('the card "Chapter 7: The Boat That Comes Back", the scene (Arthur, Zoé, Twinsen), c19_on', e1, (v) => v.card === 'The Boat That Comes Back' && /Chapter 7/.test(v.small) && ['c19_narr', 'c19_ar_1', 'c19_zoe_1', 'c19_tw_1', 'c19_zoe_2', 'c19_ar_2'].every((k) => v.said.includes(k)) && v.f.c19_on);
  is('the step: meet Arthur on the quay by the ferry; the Hint for it', e1, (v) => /Arthur on the quay/.test(v.obj) && v.hint?.id === 'c19:boat');
  SAVE_ON = await ev(() => localStorage.getItem('lba3_save_v1'));
  // 3. the boat
  // (mid-sail and at rest, from the game's own camera: where the boat is on the screen, and whether the first thing
  //  a ray from the camera meets on the way to it is the boat)
  const seen = () => ev(async () => {
    const THREE = await import('three'); const G = game, B = G.scene.getObjectByName('c19_boat'); if (!B) return null;
    G.renderer.render(); const C = G.camera, p = new THREE.Vector3(); B.getWorldPosition(p); p.y += 0.1;
    const n = p.clone().project(C), dir = p.clone().sub(C.position), d = dir.length(); dir.normalize();
    const R = new THREE.Raycaster(C.position.clone(), dir, 0.1, d + 0.5); R.camera = C; const hits = []; G.scene.traverseVisible((o) => { if (!o.isMesh || o.isSprite) return; try { R.intersectObject(o, false, hits); } catch {} }); hits.sort((a, b) => a.distance - b.distance);
    let first = hits[0]?.object, mine = false; for (let o = first; o; o = o.parent) if (o === B) mine = true;
    return { ndc: [+n.x.toFixed(2), +n.y.toFixed(2)], onScreen: Math.abs(n.x) < 1 && Math.abs(n.y) < 1 && n.z < 1, firstHitIsBoat: mine, first: first?.name || first?.type || null, dist: +d.toFixed(1), y: +p.y.toFixed(2) };
  });
  const b00 = await ev(() => { const t0 = T.t(), n0 = T.said.length; const r = P.talk('arthur'); const said1 = T.said.slice(n0); const boat0 = game.scene.getObjectByName('c19_boat')?.position.clone(); T.run(4.5); return { t0, n0, r: r.r, said1, boat0: boat0 && { x: +boat0.x.toFixed(1), z: +boat0.z.toFixed(1) } }; });
  const sail = await seen(); await shot('boat-sail.jpg');
  await ev(() => { for (let i = 0; i < 60 && game.state === 'play'; i++) game.step(0.1); });   // (to the end of the sail: the first line of the talk)
  const back = await seen(); await shot('boat-back.jpg');
  const b0 = await ev((b) => { const t0 = b.t0, n0 = b.n0; const r = { r: b.r }; const said1 = b.said1; const boat0 = b.boat0; P.settle(); T.run(1); const B = game.scene.getObjectByName('c19_boat'); return { r: r.r, said1, said: T.said.slice(n0), t: +(T.t() - t0).toFixed(1), f: T.f(), boat: B ? { x: +B.position.x.toFixed(1), z: +B.position.z.toFixed(1), y: +B.position.y.toFixed(2) } : null, boat0, obj: T.obj(), stars: T.stars() }; }, b00);
  const rest = await seen();
  console.log('BOAT seen ' + JSON.stringify({ sail, back, rest }));
  route('house to Arthur on the quay, and the boat', b0.t);
  is('the boat seen from the game\'s own camera: on the screen and in plain view mid-sail and when it is back (the scene\'s shot)', { sail, back }, (v) => v.sail?.onScreen && v.sail.firstHitIsBoat && v.back?.onScreen && v.back.firstHitIsBoat);
  is('the boat: Arthur at the quay (walked to from the house), "watch", the boat out and back under the quay wall against the current, the lines; c19_boat', b0, (v) => v.r === 'talked' && v.said.includes('c19_ar_q1') && ['c19_ar_q2', 'c19_tw_q1', 'c19_ar_q3', 'c19_tw_q2'].every((k) => v.said.includes(k)) && v.f.c19_boat && v.boat && Math.hypot(v.boat.x + 99.2, v.boat.z - 46.3) < 0.5);
  is('the step: follow the bubbles to the heat post; a star on the crack', b0, (v) => /Follow the bubbles/.test(v.obj) && v.stars.length === 1);
  // 4. the heat post
  const t1 = await ev(() => {
    const c = T.c19().crack(), t0 = T.t(); T.toasts.length = 0;
    const r = P.go(c.x, c.z, { tol: 2.0, fight: false }); P.settle();
    const sp = T.sparks(), s = T.near();
    let hot = null; if (s) { P.face(s.pos.x, s.pos.z, 0.5); P.tap('KeyF', 0.05); game.step(0.8); hot = { alive: s.alive, toast: T.toasts.includes('c19_toast_hot') }; }
    const n0 = T.said.length; T.run(8); P.settle();
    return { r: r.r, sp, hot, said: T.said.slice(n0), f: T.f(), t: +(T.t() - t0).toFixed(1), left: T.sparks().length, vesk: T.pos('vesk'), guard: T.pos('vc_guard'), obj: T.obj() };
  });
  route('the quay to the heat post, and the sparks', t1.t);
  is('the heat post: three sparks out of the crack; a ball hisses off one (blocked, the toast); they run; Arthur: toward the water office; c19_trail', t1, (v) => v.sp.length === 3 && v.hot?.alive && v.hot.toast && ['c19_ar_t1', 'c19_tw_t2', 'c19_ar_t2', 'c19_tw_t3'].every((k) => v.said.includes(k)) && v.f.c19_trail && v.left === 0);
  const v1 = await ev(() => { const a = T.talk('vesk'); const b = T.talk('vesk'); return { a, b, f: T.f(), j: T.journal() }; });
  is('Vesk (repair verdict) at the heat post under watch: the old main, the valve room ("I\'d start there. I\'m not allowed to."); again a short line; journal', { t1, v1 }, (v) => v.t1.vesk && v.t1.guard && v.v1.a.said.includes('c19_vk_3') && v.v1.a.said.includes('c19_gd_1') && v.v1.b.said.includes('c19_vk_again') && v.v1.f.c19_vesk && v.v1.j.includes('c19_j_vesk'));
}

// ---------------------------------------------------------------- 5 / 6. the water office, the yard
let SAVE_FLASK = null;
if (run(5) || run(6) || run(7) || run(8)) {
  if (ONLY && !run(2) && !run(4)) await reopen(await stage({ ...CARD, c19_on: true, c19_boat: true, c19_trail: true }, null, { x: -66, z: 14 }));
  const o1 = await ev(() => { const t0 = T.t(); T.toasts.length = 0; P.enter('office'); P.settle(); for (let i = 0; i < 10; i++) game.step(0.05); const r = T.talk('zoe'); T.run(4); P.settle(); return { ...r, t: +(T.t() - t0).toFixed(1), arms: T.arms(), f: T.f(), toasts: T.toasts.slice(), room: game.room?.id, mira: T.pos('mira'), arthur: T.pos('arthur') }; });
  route('the heat post to Zoé in the water office, and the scene', o1.t);
  is('the water office: the needles, the sample flask, the pump head; the Cold Lance (ITEMS-2312: 8 sprays); the toast with its keys; c19_flask', o1, (v) => v.room === 'office' && ['c19_zoe_o1', 'c19_mi_o1', 'c19_mi_o2', 'it23_zoe_o3', 'c19_mi_o3'].every((k) => v.said.includes(k)) && v.arms.has && v.arms.cold === 8 && v.f.c19_flask && v.toasts.includes('it23_toast_how'));
  SAVE_FLASK = await ev(() => localStorage.getItem('lba3_save_v1'));
  const y1 = await ev(() => {
    const t0 = T.t(); T.out(); T.run(1);
    const sp0 = T.sparks(); const w = T.equip();
    const s = T.near(); const h = game.hero;
    P.go(s.pos.x, s.pos.z, { tol: 2.0, fight: false, maxT: 20 });
    // a ball at it hot: blocked
    P.face(s.pos.x, s.pos.z, 0.6); for (let k = 0; k < 60 && game.ball.state !== 'idle'; k++) game.step(1 / 30);
    const before = s.glassT; P.tap('KeyF', 0.05); game.step(0.8); const hot = { alive: s.alive, glass: s.glassT > 0 };
    P.face(s.pos.x, s.pos.z, 0.6); const c0 = h.arms.water; P.tap('KeyK', 0.05); game.step(0.2); const glass = { glass: s.glassT > 0, cold: h.arms.water, c0 };
    const b = T.breakAll(40);
    const n0 = T.said.length; T.run(2); P.settle();
    return { sp0, w, hot, glass, b, said: T.said.slice(n0), f: T.f(), t: +(T.t() - t0).toFixed(1), obj: T.obj(), stars: T.stars().length };
  });
  route('out of the office and the yard\'s spark', y1.t);
  is('the yard: one spark; R puts the Cold Lance in hand; a ball at it hot is blocked; a spray (K) turns it to glass (one spray used); a ball breaks it', y1, (v) => v.sp0.length === 1 && v.w === 'lance' && v.hot.alive && !v.hot.glass && v.glass.glass && v.glass.cold === v.glass.c0 - 1 && v.b.left === 0);
  is('the yard done: Arthur\'s vase, c19_yard; the step lists the square, the well and the quay; three stars', y1, (v) => v.said.includes('c19_ar_y1') && v.f.c19_yard && /square/.test(v.obj) && /well/.test(v.obj) && /quay/.test(v.obj) && v.stars === 3);
  // 7. the well first
  const w1 = await ev(() => {
    const C = T.c19(), g0 = C.grate(), t0 = T.t(); T.toasts.length = 0;
    P.go(g0.x + 3.5, g0.z + 0.5, { tol: 0.8, fight: false }); T.run(0.5);
    // walk onto the grate while it steams: pushed back
    let r = null; for (let k = 0; k < 3; k++) { r = P.go(g0.x, g0.z, { tol: 0.3, maxT: 4, fight: false }); if (r.r !== 'state:dialog') break; P.settle(); } const h = game.hero; const dHot = Math.hypot(h.pos.x - g0.x, h.pos.z - g0.z);
    const toastSteam = T.toasts.includes('c19_toast_steam');
    const n0 = T.said.length; const u0 = P.use(g0.x, g0.z, { kind: 'c19_winch', near: 1.6 }); const winchHot = T.said.slice(n0);
    // spray the grate
    P.go(g0.x + 2.2, g0.z, { tol: 0.5, fight: false, maxT: 6 }); T.equip(); let tries = 0; const triesLog = []; for (let k = 0; k < 4 && !C._ventCool; k++) { tries++; P.settle(); P.face(g0.x, g0.z, 0.6); P.tap('KeyK', 0.05); const TT = game.gadgets?.tools, hh = game.hero; triesLog.push({ cold: hh.arms.water, src: hh.combat?.lastAim?.src ?? null, aim: hh.combat?.lastAim ? +Math.atan2(hh.combat.lastAim.x, hh.combat.lastAim.z).toFixed(2) : null, ang: +hh.angle.toFixed(2), story: TT?.lastSpray?.story ?? null, n: TT?.lastSpray?.n ?? null }); game.step(0.5); }
    const cool = C._ventCool;
    const u1 = P.use(g0.x, g0.z, { kind: 'c19_winch', near: 1.4 }); T.run(1.5);
    const sp = T.sparks().length;
    const b = T.breakAll(60);
    const n1 = T.said.length; T.run(2); P.settle();
    const cold0 = game.hero.arms.water; const fill = T.fill(game.world.well);
    return { go: r.r, tries, triesLog, dHot, toastSteam, winchHot, cool, sp, b, said: T.said.slice(n1), f: T.f(), cold0, fill, t: +(T.t() - t0).toFixed(1) };
  });
  route('the yard to the well, and the well', w1.t);
  is('the well: the grate\'s steam pushes him back while hot (the toast); the winch refused hot; sprayed, it cools; the winch: two sparks from the bucket; broken; Arthur: the well water is cold; c19_wl', w1, (v) => v.dHot > 1.2 && v.toastSteam && v.winchHot.includes('c19_tw_steam') && v.cool && v.sp === 2 && v.b.left === 0 && v.said.includes('c19_ar_w2') && v.f.c19_wl);
  is('the flask refilled at the well (E): eight sprays again', w1, (v) => v.cold0 < 8 && v.fill.cold === 8);
}
// 8. a save mid-chapter: after the well
if (run(8)) {
  const mid = await ev(() => localStorage.getItem('lba3_save_v1'));
  const m1 = await reopen(mid);
  const m2 = await ev(() => ({ f: T.f(), arms: T.arms(), obj: T.obj(), arthur: T.pos('arthur'), aw: T.c19().watch(T.c19().nextSpot()), next: T.c19().nextSpot(), stars: T.stars().length, j: T.journal() }));
  is('mid-chapter save (after the well) reloaded: the flags, the flask and its sprays, the step (the well done), Arthur at the next place, two stars', { m1, m2 }, (v) => v.m1.state === 'play' && v.m2.f.c19_wl && !v.m2.f.c19_qy && v.m2.arms.has && v.m2.arms.cold === 8 && v.m2.stars === 2 && v.m2.arthur && v.m2.aw && Math.hypot(v.m2.arthur.x - v.m2.aw.x, v.m2.arthur.z - v.m2.aw.z) < 2 && v.m2.j.includes('c19_j_wl'));
}
if (run(7) || run(8) || run('Q')) {
  if (ONLY && ONLY.has('Q')) await reopen(await stage({ ...CARD, c19_on: true, c19_boat: true, c19_trail: true, c19_flask: true, c19_yard: true, c19_wl: true }, null, { x: -101, z: 41 }, 6));
  const q1 = await ev(() => {
    const t0 = T.t(), Q = { x: -100.2, z: 43.3 };
    P.go(Q.x, Q.z, { tol: 1.2, fight: false }); T.run(1);
    const sp = T.sparks().length; T.log = []; const b = T.breakAll(90, { x: -103.0, z: 44.0 }); b.log = T.log; T.log = null;
    const n1 = T.said.length; T.run(2); P.settle();
    return { sp, b, said: T.said.slice(n1), f: T.f(), boat: !!game.scene.getObjectByName('c19_boat'), t: +(T.t() - t0).toFixed(1), hp: game.hero.hp };
  });
  route('the well to the quay, and the quay\'s three sparks', q1.t);
  is('the quay: three sparks round the boat; broken; Arthur has his boat back (gone from the water); c19_qy', q1, (v) => v.sp === 3 && v.b.left === 0 && v.said.includes('c19_ar_k1') && v.f.c19_qy && !v.boat);
  const s1 = await ev(() => {
    const C = T.c19(), t0 = T.t(); const p = C.squarePost();
    P.go(p.x + 2.4, p.z + 1.2, { tol: 0.6, fight: false }); T.run(0.5);
    const n0 = T.said.length; P.use(p.x, p.z, { kind: 'c19_pipe', near: 1.3 }); const look = T.said.slice(n0);
    if (game.hero.arms.water < 2) T.fill(game.world.well);
    P.go(p.x + 0.5, p.z - 2.3, { tol: 0.5, fight: false, maxT: 8 }); T.equip(); let tries = 0; const triesLog = []; for (let k = 0; k < 4 && !C._pipeCool; k++) { tries++; P.settle(); P.face(p.x, p.z, 0.6); P.tap('KeyK', 0.05); const TT = game.gadgets?.tools, hh = game.hero; triesLog.push({ cold: hh.arms.water, src: hh.combat?.lastAim?.src ?? null, aim: hh.combat?.lastAim ? +Math.atan2(hh.combat.lastAim.x, hh.combat.lastAim.z).toFixed(2) : null, ang: +hh.angle.toFixed(2), story: TT?.lastSpray?.story ?? null, n: TT?.lastSpray?.n ?? null }); game.step(0.5); } const cool = C._pipeCool; const at = { tries, triesLog, want: +Math.atan2(p.x - game.hero.pos.x, p.z - game.hero.pos.z).toFixed(2), st: game.hero.behaviour, act: game.hero.acting ?? null, x: +game.hero.pos.x.toFixed(1), z: +game.hero.pos.z.toFixed(1), spot: C.spot, w: game.hero.combat?.weapon, cold: game.hero.arms.water, last: game.gadgets?.tools?.lastSpray }; T.run(1.5);
    const sp = T.sparks().length; T.log = []; const b = T.breakAll(60, game.world.well); b.log = T.log; T.log = null;
    const n1 = T.said.length; T.run(2); P.settle();
    return { look, cool, at, sp, b, said: T.said.slice(n1), f: T.f(), t: +(T.t() - t0).toFixed(1), obj: T.obj(), toasts: T.toasts.slice(-4) };
  });
  route('the quay to the square, and the square', s1.t);
  is('the square: the post too hot to touch (his line); sprayed, the pipe quiet; two sparks drop out; broken; Arthur: the stall man\'s lunch; c19_sq; all three: the toast, back to Zoé', s1, (v) => v.look.includes('c19_tw_pipe') && v.cool && v.sp === 2 && v.b.left === 0 && v.said.includes('c19_ar_s2') && v.f.c19_sq && /Back to Zoé/.test(v.obj));
}

// ---------------------------------------------------------------- 9 / 10. down, the Furnace
const VAL = { ...CARD, c19_on: true, c19_boat: true, c19_trail: true, c19_flask: true, c19_yard: true, c19_sq: true, c19_wl: true, c19_qy: true };
if (run(9) || run(10)) {
  if (ONLY && !run(7)) await reopen(await stage(VAL, 'office', null, 6));
  const d1 = await ev(() => { if (game.room?.id !== 'office') { P.enter('office'); P.settle(); for (let i = 0; i < 10; i++) game.step(0.05); } const r = T.talk('zoe'); T.run(1); return { ...r, f: T.f(), hatch: !!game.rooms.office.valveHatch?.open, arms: T.arms(), arthur: T.pos('arthur'), obj: T.obj() }; });
  is('down: Zoé\'s call (Arthur holds the ladder), the hatch open, a full flask; c19_down', d1, (v) => ['c19_zoe_d1', 'c19_zoe_d2', 'c19_ar_d2', 'c19_tw_d1', 'c19_zoe_d3'].every((k) => v.said.includes(k)) && v.f.c19_down && v.hatch && v.arms.cold === 8 && /valve room/.test(v.obj));
  const v0 = await ev(() => { const H = game.rooms.office.valveHatch; const u = P.use(H.x, H.z, { kind: 'c19_hatch', near: 1.0 }); for (let i = 0; i < 40 && (game.trans || game.room?.id !== 'valves'); i++) game.step(0.1); T.run(0.5); const sv = JSON.parse(localStorage.getItem('lba3_save_v1')); P.settle(); return { u: u.r, room: game.room?.id, saveRoom: sv.room ?? sv.hero?.room ?? null, F: !!T.c19().F, said: T.said.slice(-3) }; });
  is('down the hatch (E): the valve room; saved on the way in; the column there, his line', v0, (v) => v.room === 'valves' && v.F && v.said.includes('c19_tw_v1'));
  const v1 = await ev(() => {
    const C = T.c19(), F = C.F; T.run(2.2);
    const risen = F.state === 'fight';
    // wait for a tell; stand in its line and take the jet
    let tell = null; for (let i = 0; i < 80 && !tell; i++) { game.step(0.1); if (F.phase === 'tell' && F.cur) tell = { v: F.cur.id, wedge: F.wedge.visible }; }
    const h = game.hero, v = F.cur; const hp0 = h.hp;
    // (in the line: 2 m out from the vent along its aim, then still)
    if (v) { const x = v.pos.x + Math.sin(F.aim) * 2.0, z = v.pos.z + Math.cos(F.aim) * 2.0; h.pos.x = x; h.pos.z = z; h.prevPos?.copy?.(h.pos); }
    const before = { phase: F.phase };
    // spray the vent while it tells or fires: boiled off
    T.equip(); let tries = 0; if (v) { const c0 = h.arms.water; for (let k = 0; k < 4 && h.arms.water === c0 && (F.phase === 'tell' || F.phase === 'fire'); k++) { tries++; P.face(v.pos.x, v.pos.z, 0.2); P.tap('KeyK', 0.05); } }
    const boiled = v ? !(v.glassT > 0) : null;
    for (let i = 0; i < 30 && F.phase !== 'rest'; i++) game.step(0.05);
    return { risen, tell, tries, hp0, hp1: h.hp, boiled, toasts: T.toasts.slice(-5), before };
  });
  is('the Furnace rises; the tell: one vent glows and the floor wedge shows its line; standing in it, the jet hits for 2', v1, (v) => v.risen && v.tell?.wedge && v.hp0 - v.hp1 === 2);
  is('a spray at a vent that is telling or firing boils off (no glass; the toast)', v1, (v) => v.boiled === true && v.toasts.includes('c19_toast_boil'));
  // break one vent by real input: rest → spray → ball
  const v2 = await ev(() => {
    const C = T.c19(), F = C.F, h = game.hero;
    const breakVent = (maxT = 30) => {
      const t0 = game.time; let stall = 0;
      while (game.time - t0 < maxT && F.left > 0 && !h.dead) {
        if (game.state !== 'play') { if (game.state === 'gameover' || ++stall > 60) break; P.settle(); game.step(0.05); continue; }
        const v = F.vents.find((x) => !x.broken && x.glassT > 0.5) || F.vents.find((x) => !x.broken && x.state === 'rest' && x !== F.cur);
        if (!v) { game.step(0.1); continue; }
        const sx = v.pos.x + Math.sin(v.angle) * 2.2, sz = v.pos.z + Math.cos(v.angle) * 2.2;
        if (Math.hypot(h.pos.x - sx, h.pos.z - sz) > 1.0) { P.go(sx, sz, { tol: 0.6, maxT: 2, fight: false }); continue; }
        if (h.arms.water <= 0) { T.fill({ x: 5004.2, z: -3.25 }); T.equip(); continue; }
        P.face(v.pos.x, v.pos.z, 0.4);
        if (v.glassT > 0.5) { for (let w = 0; w < 60 && game.ball.state !== 'idle'; w++) game.step(1 / 30); P.tap('KeyF', 0.05); game.step(0.6); if (v.broken) return v.id; }
        else { P.tap('KeyK', 0.05); game.step(0.3); }
      }
      return null;
    };
    T.equip(); const left0 = F.left; const id = breakVent(40); T.run(1.2);
    return { id, left0, left1: F.left, sparks: C.sparks.filter((s) => s.alive).length, hp: h.hp };
  });
  is('a vent sprayed at rest turns to glass, the ball breaks it; two sparks come out of the column between', v2, (v) => v.id && v.left1 === v.left0 - 1 && v.sparks === 2);
  // lost on purpose: Game Over, Retry
  const g1 = await ev(() => { const h = game.hero; h.clovers = 0; h.invuln = 0; h.hp = 1; h.damage(5, null); for (let i = 0; i < 300 && game.state !== 'gameover'; i++) game.step(1 / 30); return { state: game.state }; });
  is('lost: the usual Game Over', g1, (v) => v.state === 'gameover');
  const r1 = await retry();
  const r2 = await ev(() => { T.run(0.5); P.settle(); const C = T.c19(); return { f: T.f(), F: !!C.F, left: C.F?.left, arms: T.arms(), said: T.said.slice(-2), hp: game.hero.hp }; });
  is('Retry: back in the valve room at the ladder, the fight again from the start (three vents), full life, a full flask', { r1, r2 }, (v) => v.r1.room === 'valves' && v.r2.F && v.r2.left === 3 && !v.r2.f.c19_furnace && v.r2.arms.cold === 8 && v.r2.hp === 10);
  const fight = () => ev(() => {
    // as a player fights it: out of the glowing line when a vent tells; the ball at a glass vent from where he stands;
    // a resting vent sprayed from close by; sparks near him first; the flask refilled at valve IV's cock
    const C = T.c19(), F = C.F, h = game.hero, t0 = game.time; T.run(2.4); P.settle();
    const w0 = T.equip();   // (after Retry the ball is in hand again, as after any load: R to the flask)
    let n = 0, stall = 0, dodges = 0, sprays = 0;
    const dist = (e) => Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z);
    while (game.time - t0 < 240 && C.F && C.F.state !== 'dead' && !h.dead) {
      if (game.state !== 'play') { if (game.state === 'gameover' || ++stall > 60) break; P.settle(); game.step(0.05); continue; }
      const c = F.cur, tellK = c ? c.tellK || 0 : 0;
      // (the line is held from the tell's FURNACE.track on, deeper red: that is when a step aside counts)
      if (c && ((F.phase === 'tell' && tellK >= 0.45) || F.phase === 'fire')) {
        const dx = h.pos.x - c.pos.x, dz = h.pos.z - c.pos.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) - (F.aim ?? c.angle), off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
        if (d < 4.7 && off < 0.7) {
          const A = F.aim ?? c.angle, px = Math.cos(A), pz = -Math.sin(A);
          const far = (s) => (h.pos.x + px * s - F.at.x) ** 2 + (h.pos.z + pz * s - F.at.z) ** 2, side = far(1) > far(-1) ? 1 : -1;
          P.go(h.pos.x + px * side * 2.4, h.pos.z + pz * side * 2.4, { tol: 0.4, maxT: 0.7, fight: false }); dodges++; continue;
        }
      }
      const s = T.near();
      if (s && dist(s) < 3.0) { P.face(s.pos.x, s.pos.z, 0.2); if (s.glassT > 0.4) { for (let w = 0; w < 60 && game.ball.state !== 'idle'; w++) game.step(1 / 30); P.tap('KeyF', 0.05); game.step(0.4); } else if (h.arms.water > 0) { P.tap('KeyK', 0.05); game.step(0.25); } else { T.fill({ x: 5004.2, z: -3.25 }); T.equip(); } continue; }
      const gv = F.vents.filter((x) => !x.broken && x.glassT > 0.6).sort((a, b) => dist(a) - dist(b))[0];
      if (gv) {
        if (dist(gv) > 5.5) { P.go(gv.pos.x, gv.pos.z, { tol: 4.5, maxT: 0.8, fight: false }); continue; }
        P.face(gv.pos.x, gv.pos.z, 0.2); for (let w = 0; w < 60 && game.ball.state !== 'idle'; w++) game.step(1 / 30); P.tap('KeyF', 0.05); game.step(0.5); n++; continue;
      }
      if (h.arms.water <= 0) { T.fill({ x: 5004.2, z: -3.25 }); T.equip(); continue; }
      const up = F.vents[F.turn], rv = F.vents.filter((x) => !x.broken && x.state === 'rest' && x !== c).sort((a, b) => (a === up) - (b === up) || dist(a) - dist(b))[0];   // (not the one to tell next, if there is a choice)
      if (!rv) { game.step(0.1); continue; }
      if (dist(rv) > 2.4) { P.go(rv.pos.x + Math.sin(rv.angle) * 1.9, rv.pos.z + Math.cos(rv.angle) * 1.9, { tol: 0.5, maxT: 0.8, fight: false }); continue; }
      P.face(rv.pos.x, rv.pos.z, 0.2); P.tap('KeyK', 0.05); game.step(0.25); sprays++;
    }
    T.run(2.5); P.settle();
    return { t: +(game.time - t0).toFixed(1), w0, dodges, n, sprays, left: C.F?.left ?? 0, f: T.f(), hp: h.hp, dead: h.dead, ring: !!game.scene.getObjectByName('c19_ring'), said: T.said.slice(-4), bar: !document.querySelector('#bossbar')?.classList.contains('hidden') };
  });
  // (lost: Game Over, Retry and again, as a player would; up to four tries, each counted and timed)
  const tries = []; let w1 = null;
  for (let k = 0; k < 4; k++) {
    if (k) { await ev(() => { for (let i = 0; i < 300 && game.state !== 'gameover'; i++) game.step(1 / 30); }); await retry(); }
    w1 = await fight(); tries.push({ t: w1.t, left: w1.left, hp: w1.hp, dodges: w1.dodges });
    if (w1.f.c19_furnace) break;
  }
  w1.tries = tries;
  console.log('FURNACE tries ' + JSON.stringify(tries));
  route('the Furnace, by input (spray, ball, refills at valve IV), the winning try', w1.t);
  is('the Furnace beaten: three vents broken, it cools to a column; c19_furnace saved; the ring at its foot; the bar gone', w1, (v) => v.f.c19_furnace && v.ring && !v.dead && !v.bar && v.said.includes('c19_n_v1'));
  const k1 = await ev(() => { const r = T.c19().ringAt(); if (!r) return { u: 'no ring', f: T.f(), items: [] }; const u = P.use(r.x, r.z, { kind: 'c19_ring', near: 0.9 }); T.run(1); P.settle(); return { u: u.r, f: T.f(), items: game.story.items().map((i) => i.id), said: T.said.slice(-2) }; });
  is('the ring taken (E): c19_ring, the Coupling Ring in the inventory', k1, (v) => v.f.c19_ring && v.items.includes('c19ring'));
}

// ---------------------------------------------------------------- 11. the stamp
if (run(11)) {
  if (ONLY && !run(10)) await reopen(await stage({ ...VAL, c19_down: true, c19_furnace: true, c19_ring: true }, 'valves', null, 6));
  const e1 = await ev(() => { const t0 = T.t(); const up = P.exitTo('valves-out'); P.settle(); const room = game.room?.id; const a = T.talk('arthur'); const r = T.talk('mira'); return { up: up.r, room, a, r, t: +(T.t() - t0).toFixed(1), f: T.f(), items: game.story.items().map((i) => i.id), obj: T.obj(), toasts: T.toasts.slice(-3), j: T.journal() }; });
  route('up the ladder to Mira, and the stamp', e1.t);
  is('up the ladder into the strongroom (beside the hatch); Arthur counted; Mira: Kesh\'s furnace mark; Arthur: the same chip, a copy; Zoé: the ledger, the next ferry', e1, (v) => v.room === 'office' && v.a.said.includes('c19_ar_up') && ['c19_mi_e2', 'c19_ar_e1', 'c19_tw_e2', 'c19_ar_e2', 'c19_zoe_e1', 'c19_zoe_e2', 'c19_zoe_e3'].every((k) => v.r.said.includes(k)));
  is('the end: c19_done, the Shipping Ledger and the ring carried, "To be continued" (the step and the toast), the journal\'s last line', e1, (v) => v.f.c19_done && v.items.includes('c19ledger') && v.items.includes('c19ring') && /To be continued/.test(v.obj) && v.j.includes('c19_j_next'));
  const e2 = await ev(() => { const a = T.talk('arthur'), z = T.talk('zoe'); return { a: a.said, z: z.said, ar: a.r, zr: z.r, hatch: !!game.rooms.office.valveHatch?.open }; });
  is('after: Arthur and Zoé have a line each about Kesh; the hatch shut again', e2, (v) => v.a.includes('c19_ar_after') && v.z.includes('c19_zoe_after') && !v.hatch);
  const done1 = await ev(() => localStorage.getItem('lba3_save_v1'));
  const e3 = await reopen(done1);
  const e4 = await ev(() => { T.run(3); P.settle(); return { f: T.f(), said: T.said.filter((k) => /^c19_(narr|mi_e)/.test(k)), obj: T.obj() }; });
  is('a save after the end reloads to free play: nothing again, "To be continued" kept', { e3, e4 }, (v) => v.e3.state === 'play' && v.e4.f.c19_done && !v.e4.said.length && /To be continued/.test(v.e4.obj));
}

// ---------------------------------------------------------------- 12. a prison verdict: the letter
if (run(12)) {
  const PR = { ...BASE, ...TRIAL, c3_veskHelped: false, c18_plea: 'accuse', c18_verdict: 'prison', c18_done: true, c18_fest: true, c18_card: true, c19_on: true, c19_boat: true, c19_trail: true, c19_flask: true };
  await reopen(await stage(PR, 'office', null, 6));
  const l1 = await ev(() => { const vesk = T.pos('vesk'); const a = T.talk('mira'); const b = T.talk('mira'); return { vesk, a: a.said, b: b.said, f: T.f(), j: T.journal() }; });
  is('a prison verdict: Vesk not on Citadel; Mira hands over his letter (the valve room), once; then her own line', l1, (v) => v.a.includes('c19_letter') && v.f.c19_letter && !v.b.includes('c19_letter') && v.j.includes('c19_j_letter'));
}

// ---------------------------------------------------------------- 13. old saves
if (run(13)) {
  const MID18 = { ...BASE, ...TRIAL, c18_plea: 'repair', c18_verdict: 'repair', c18_done: true, c18_fest: true };
  await reopen(await stage(MID18, 'house'));
  const o1 = await ev(() => { T.run(4); P.settle(); return { f: T.f(), said: T.said.filter((k) => /^c19/.test(k)), obj: T.obj() }; });
  is('an old save before chapter 18\'s card (in the house): nothing of chapter 19', o1, (v) => !Object.keys(v.f).length && !v.said.length && !/[Ww]arm water at the harbour/.test(v.obj));
  await reopen(await stage({ ...BASE }, 'house'));
  const o2 = await ev(() => { T.run(4); P.settle(); return { f: T.f(), said: T.said.filter((k) => /^c19/.test(k)) }; });
  is('an old save at chapter 17\'s end: nothing of chapter 19', o2, (v) => !Object.keys(v.f).length && !v.said.length);
  // ?ch19=old on a mid-chapter save: the flags kept, nothing of it shown
  await reopen(await stage({ ...VAL }, 'office', null, 4), '?nocine&ch19=old');
  const o3 = await ev(() => { T.run(2); const f = T.f(); return { f, zoe: T.pos('zoe'), arthur: T.pos('arthur'), obj: T.obj(), cycle: game.weapons.owns('coldflask') }; });
  is('?ch19=old on a mid-chapter save: its c19_ flags kept untouched, nobody placed by it, the flask not usable', o3, (v) => v.f.c19_qy && !/Back to Zoé/.test(v.obj) && !v.cycle);
}

// ---------------------------------------------------------------- DC (ONLY=DC only): draw calls, default and ?ch19=old
// (the same frame drawn three times, the last count kept: the harbour with the boat on the water, the water office
//  with Zoé, Mira and Arthur, the valve room mid-fight)
if (ONLY && ONLY.has('DC')) {
  const dc = () => ev(async () => { const G = game; for (let i = 0; i < 30; i++) G.step(1 / 30); const R = G.renderer.renderer; let c = 0, tr = 0; for (let i = 0; i < 3; i++) { R.info.reset(); G.renderer.render(); c = R.info.render.calls; tr = R.info.render.triangles; } return { calls: c, tris: tr, room: G.room?.id ?? 'citadel', F: !!T.c19()?.F, boat: !!G.scene.getObjectByName('c19_boat') }; });
  const out = {};
  const HB = { ...CARD, c19_on: true, c19_boat: true }, OF = { ...CARD, c19_on: true, c19_boat: true, c19_trail: true }, VD = { ...VAL, c19_down: true };
  for (const [k, q] of [['old', '?nocine&ch19=old'], ['new', '?nocine']]) {
    await reopen(await stage(HB, null, { x: -102.5, z: 42.6 }), q);
    await ev(() => { game.hero.angle = 0.6; });
    out[k + '_harbour'] = await dc();
    await reopen(await stage(OF, 'office', null), q);
    out[k + '_office'] = await dc();
    await reopen(await stage(VD, 'valves', null, 6), q);
    await ev(() => { P.settle(); for (let i = 0; i < 60; i++) game.step(1 / 20); P.settle(); });
    out[k + '_valves'] = await dc();
  }
  console.log('DRAWCALLS ' + JSON.stringify(out));
}

done();
await browser.close();
