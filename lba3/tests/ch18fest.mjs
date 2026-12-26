// CH18-FEST (docs/lba-maturity/CH18-FEST.md): chapter 18 part 2, the celebration and the verdict's end card, one probe.
// Automated runtime only (SwiftShader). People are talked to by P.talk (walked to, E): the walk from the embassy's door
// to Zoé at the market is a real route (its game time is printed).
//   1. prison (staged: the trial done, accuse; Vesk left to the guards): a hall save. Loaded: the celebration's look
//      (the market's stalls, the lanterns, the Library), the step, the journal, the Hint, a star on the hall's way out.
//      Out of the hall: the narrated line once; the market's people present; their lines (Vatta's the verdict's).
//      Zoé: the market scene, then the card (prison); Keep exploring; Zoé again; in and out of the hall: no card again.
//      Reloaded: the look again, nobody missing, no card, no narration again. The Library warm, Merrow's line.
//      By the code: the cell talk after a prison verdict; Baldino's and Tolli's lines for each verdict.
//   2. repair (staged, the cell visited before the hearing): out, Zoé, the card (repair).
//   3. partial (staged, defend), the save made on Citadel: the step and the Hint point over the water; Zoé and Arthur not
//      at home; over on the island, the card (partial).
//   4. an old save at c17_done (no chapter 18): nothing of the celebration; the old flags untouched.
//   5. ?ch18=old on the partial save before its card: nothing of it, no card; the save's c18 flags unchanged.
// Pictures (1280 x 720): captures/ch18fest/. SERVE=1 answers this checkout's files by request routing.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/ch18fest/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720, scale: 1 });
page.setDefaultTimeout(1800000);
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const shot = async (name) => (await ev(() => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove()); T.aim(); game.renderer.render(); }), page.screenshot({ path: OUT + name, type: 'jpeg', quality: 88 }));
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));

const helpers = () => ev(async () => {
  const G = window.game; G.testFreeze = true;
  const I18N = await import('/src/game/i18n.js');
  const C18 = await import('/src/game/ch1718.js');
  const key = (s) => Object.keys(I18N.STR.en).find((k) => /^(c18|c17_|h18|ep_|dp_)/.test(k) && I18N.t(k) === s) || s;
  window.T = {
    said: [], C18,
    hookSay() { if (G._t18) return; G._t18 = true; const s0 = G.say.bind(G); G.say = (name, text, ...r) => { T.said.push(...(Array.isArray(text) ? text : [text]).map(key)); return s0(name, text, ...r); }; },
    npc: (id) => G.npcs.find((n) => n.def.id === id),
    pos: (id) => { const n = T.npc(id); return n?.present ? { x: Math.round(n.pos.x * 100) / 100, z: Math.round(n.pos.z * 100) / 100 } : null; },
    obj: () => { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
    stars: () => G.story.markers().filter((m) => m.kind === 'star').map((m) => [Math.round(m.x * 10) / 10, Math.round(m.z * 10) / 10]),
    R: () => G.regions.built('p68')?.p68,
    epi: () => G.story.chapters.find((c) => c.key === 'home'),
    fest: () => T.epi().c17.fest,
    look: () => { const R = T.R(), L = G.regions.built('p68_library'), F = G.scene.getObjectByName('fest18'), lib = G.scene.getObjectByName('fest18lib');
      return { built: !!R?.fest18, on: !!R?.fest18?.on, visible: !!F?.visible, stalls: R?.fest18?.stalls?.length ?? 0, lanterns: R?.lanterns?.level ?? null, halo: !!game.scene.getObjectByName('p68flameHalos')?.visible, lib: !!L?.fest18lib?.on, libVisible: !!lib?.visible, libKids: lib?.children.length ?? 0 }; },
    near: (id, r = 14) => { const p = T.pos(id), S = T.R()?.fest18?.site; return !!p && !!S && Math.hypot(p.x - S.x, p.z - S.z) < r; },
    flags: () => { const f = G.flags; return { v: f.c18_verdict || null, done: !!f.c18_done, fest: !!f.c18_fest, card: !!f.c18_card, vcell: !!f.c18_vcell, hook: C18.c18Verdict(f) }; },
    c18keys: () => Object.fromEntries(Object.entries(G.flags).filter(([k]) => /^c18/.test(k)).sort()),
    journal: () => { const J = G.story.journal(); const s = J.find((x) => /Judgement/.test(x.title)); return { keys: s ? s.lines.map((l) => l.key) : [], home: (J.find((x) => x.chapter === 'home')?.lines || []).map((l) => l.key) }; },
    hint: () => { const H = G.story.h613, h = H.sync(); if (!h) return null; const tx = (l) => (Array.isArray(l) ? I18N.t(l[0], l[1]) : I18N.t(l)); return { id: h.id, dir: tx(h.dir), place: h.place ? tx(h.place) : null, sol: h.sol ? tx(h.sol) : null, mark: !!h.mark }; },
    card: () => { const el = document.querySelector('#ending'); return { state: G.state, shown: !!el && !el.classList.contains('hidden'), h1: el?.querySelector('h1')?.textContent || '', p: el?.querySelector('p')?.textContent || '' }; },
    talk(id) { const n0 = T.said.length, t0 = G.time; const r = P.talk(id); if (G.state !== 'ending') { P.settle(); for (let i = 0; i < 6 && G.state === 'play'; i++) G.step(0.1); if (G.state !== 'ending') P.settle(); } return { r: r.r, said: T.said.slice(n0), state: G.state, t: Math.round((G.time - t0) * 10) / 10 }; },
    run(s) { for (let i = 0; i < s * 10; i++) G.step(0.1); },
    out() { G.enterRoom('p68', null, true, true); for (let i = 0; i < 20; i++) G.step(0.05); return G.room?.id; },
    into(room) { G.enterRoom(room, null, true, true); for (let i = 0; i < 20; i++) G.step(0.05); return G.room?.id; },
    cam(from, look) { T.view = { from, look }; },
    aim() { const v = T.view; if (!v) return; const C = G.renderer.camera || G.camera; C.position.set(v.from.x, v.from.y, v.from.z); C.lookAt(v.look.x, v.look.y, v.look.z); C.fov = 55; C.updateProjectionMatrix(); C.updateMatrixWorld(); },
    free() { T.view = null; },
    // a direct talk (by the code: Baldino and Tolli are far away; the cell's talk without going to Zeelich)
    say(fn) { const n0 = T.said.length; fn(); P.settle(); return T.said.slice(n0); },
  };
  T.hookSay();
});
const load = () => ev(async () => {
  const G = game; G.testFreeze = false; G.startContinue();
  const t0 = performance.now();
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) { await new Promise((r) => setTimeout(r, 200)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); if (G.state === 'shop' || G.state === 'ending') break; }
  G.testFreeze = true; for (let i = 0; i < 6; i++) G.step(0.05);
  return { state: G.state, room: G.room?.id ?? 'citadel' };
});
const ready = async (who = ['chair', 'councilB', 'c17_envoy']) => {
  await page.waitForFunction(() => game.scene.getObjectByName('p68kits'), null, { timeout: 180000 }).catch(() => {});
  await page.waitForFunction((w) => w.every((id) => game.npcs.some((n) => n.def.id === id && n.present)), who, { timeout: 120000 }).catch(() => {});
  await ev(() => { const G = game; for (let i = 0; i < 4; i++) { if (G.state !== 'shop') P.settle(); for (let k = 0; k < 20; k++) G.step(0.25); } if (G.state !== 'shop') P.settle(); });
};
const MARKET = ['zoe', 'arthur', 'zbee1', 'ztri1', 'c17_esmer', 'zmole1', 'p68_hessa'];
const BASE = { prologueDone: true, intro: true, chapter: 16, chapterKey: 'home',
  c1_started: true, c1_done: true, c1_water: true, c1_radio: true, c1_veskGone: true, c1_plan: true, c2_shield: true, c2_veskDown: true,
  c4_pump: true, c4_notebook: true, c4_carving: true, c5_planned: true, c5_vent: true, c5_glider: true,
  c6_trip1: true, c6_trip2: true, c6_up: true, c7_vent: true,
  c8_home: true, c8_gilbert: true, c8_pippa: true, c8_farmer1: true, c8_farmer2: true, c8_farmer3: true, c8_zoeDone: true, c8_vesk: true,
  c9_heard: true, c9_dallan: true, c9_vote: true,
  c10_started: true, c10_okuAsk: true, c10_miraAsk: true, c10_pim: true, c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, c10_done: true,
  c3_turned: true, c3_done: true, c3_veskHelped: false, ep_dinner: true, ep_free: true,
  c17_flare: true, c17_morning: true, c17_letter: true, c17_arrived: true, c17_council_open: true, c17_cat: 6,
  c17_h1: true, c17_hv: 2, c17_h3: true, c17_heat: 4, c17_heat_done: true, c17_heat_told: true,
  c17_wl_intro: true, c17_wl_t: 13, c17_wl_done: true, c17_wl_by: 'isolt', c17_st_heard: true, c17_st_pick: 'a', c17_st_done: true,
  c17_ev_mw: true, c17_ev_card: true, c17_ev_bk: 7, c17_ev_halfA: true, c17_ev_halfB: true, c17_ev_route: 'order', c17_ev_press: true, c17_ev_solved: true, c17_ev_file: true, p68_hq_open: true, p68_sent: true, p68_met: true, p68_shelter: true, p68_told: true,
  c17_done: true };
const TRIAL = { c18_on: true, c18_open: true, c18_t: 7, c18_drill: 'guard', c18_paid: 'zoe', c18_file: 'all' };
const stage = (flags, room) => ev(async ({ B, room }) => {
  const G = game; P.settle();
  for (const k of Object.keys(G.flags)) if (/^(c17_|c18|p68_)/.test(k) || k === 'wk_awake' || k === 'ep_vcell') delete G.flags[k];
  Object.assign(G.flags, B); G.hero.hasBall = true;
  G.regions.ensure('p68', 'ch18fest');
  for (let i = 0; i < 600 && !G.regions.built('p68'); i++) await new Promise((r) => setTimeout(r, 200));
  G.enterRoom(room, null, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
  G.save(false);
  return localStorage.getItem('lba3_save_v1');
}, { B: flags, room });
const reopen = async (save, q = '?nocine') => { if (save) await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, q); await helpers(); return load(); };
const withFlags = (save, add) => { const o = JSON.parse(save); Object.assign(o.flags, add); return JSON.stringify(o); };
const explore = async () => { await page.click('#ending [data-act="explore"]'); return ev(() => { for (let i = 0; i < 10; i++) game.step(0.05); return { state: game.state, card: T.card() }; }); };
const market = (who = MARKET) => page.waitForFunction((w) => w.every((id) => game.npcs.some((n) => n.def.id === id && n.present)), who, { timeout: 120000 }).catch(() => {});

// ---------------------------------------------------------------- 1. prison
await open(page, '?nocine');
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
await helpers();
const SP = await stage({ ...BASE, ...TRIAL, c18_plea: 'accuse', c18_verdict: 'prison', c18_done: true }, 'p68_embassy');
is('a hall save after the verdict (prison) loads to play in the hall', await reopen(SP), (v) => v.state === 'play' && v.room === 'p68_embassy');
await ready();
const a1 = await ev(() => ({ look: T.look(), f: T.flags(), obj: T.obj(), j: T.journal(), hint: T.hint(), stars: T.stars(), exit: game.regions.built('p68_embassy').exits.find((e) => e.room === 'p68') }));
is('the celebration\'s look from the verdict alone: two more stalls shown (colliders on), the lanterns lit by day (level 1), the Library warm (its pipe run shown)', a1, (v) => v.look.built && v.look.on && v.look.visible && v.look.stalls === 2 && v.look.lanterns === 1 && v.look.lib && v.look.libVisible);
is('the step under the verdict ("find Zoé and Arthur at the market"); the journal line; the Hint (the market); a star on the hall\'s way out', a1, (v) => /find Zoé and Arthur at the market/.test(v.obj) && /stays in Zeelich/.test(v.obj) && v.j.keys.includes('c18f_j') && v.hint?.id === 'c18fest:z' && /old grounds/.test(v.hint.place) && !!v.hint.sol && v.stars.some(([x, z]) => Math.hypot(x - v.exit.x, z - v.exit.z) < 0.6));
const a2 = await ev(() => { const n0 = T.said.length; T.out(); T.run(2); P.settle(); const said = T.said.slice(n0); T.run(1); return { said, f: T.flags(), room: game.room?.id }; });
is('out of the hall: the narrated line, once (c18_fest)', a2, (v) => v.room === 'p68' && v.said.filter((k) => k === 'c18f_narr').length === 1 && v.f.fest);
await market();
const a3 = await ev(() => { const o = {}; for (const id of ['zoe', 'arthur', 'zbee1', 'ztri1', 'c17_esmer', 'zmole1', 'p68_hessa']) o[id] = T.near(id); return { o, stars: T.stars(), zoe: T.pos('zoe'), hint: T.hint() }; });
is('at the market: Zoé, Arthur, Bzizz, Mr Pelleck, Delegate Vatta, Grumm and Ondine, all present round the stalls; a star on Zoé; the Hint marks her', a3, (v) => Object.values(v.o).every(Boolean) && v.stars.some(([x, z]) => Math.hypot(x - v.zoe.x, z - v.zoe.z) < 0.9) && v.hint?.mark);
// pictures: the market, the lanterns
await ev(() => { const S = T.R().fest18.site; T.cam({ x: S.x + 1.5, y: S.y + 4.2, z: S.z - 12.5 }, { x: S.x, y: S.y + 1.2, z: S.z + 0.5 }); T.run(0.3); });
await shot('market.jpg');
await ev(() => { const S = T.R().fest18.site; T.cam({ x: S.x - 4.6, y: S.y + 2.4, z: S.z - 6.6 }, { x: S.x - 2.1, y: S.y + 2.4, z: S.z - 2.9 }); T.run(0.3); });
await shot('lanterns.jpg');
is('CH18-POLISH: by day the lit lanterns show their warm glow (one Points draw over every flame, not a light, casts no shadow)', await ev(() => { const p = game.scene.getObjectByName('p68flameHalos'); return { vis: !!p?.visible, op: p?.material.opacity ?? 0, n: p?.geometry.attributes.position.count ?? 0, cast: !!p?.castShadow, light: !!p?.isLight }; }), (v) => v.vis && v.op > 0.5 && v.n > 10 && !v.cast && !v.light);
await ev(() => T.free());
const a4 = await ev(() => ({ bz: T.talk('zbee1'), pe: T.talk('ztri1'), es: T.talk('c17_esmer'), gr: T.talk('zmole1'), on: T.talk('p68_hessa') }));
is('the market\'s lines: Bzizz, Mr Pelleck, Grumm, Ondine; Vatta\'s is the verdict\'s (prison)', a4, (v) => v.bz.said.includes('c18f_bz') && v.pe.said.includes('c18f_pe') && v.gr.said.includes('c18f_gr') && v.on.said.includes('c18f_on') && v.es.said.includes('c18f_es_p'));
const a5 = await ev(() => { game.enterRoom('p68', null, true, true); const d = T.R().embDoor; const h = game.hero; h.pos.set(d.x, game.physics.groundAt(d.x, d.z + 1.6, T.R ? game.regions.built('p68').H(d.x, d.z + 1.6) + 2.5 : 5), d.z + 1.6); h.prevPos?.copy?.(h.pos); for (let i = 0; i < 6; i++) game.step(0.05); const r = T.talk('zoe'); return { ...r, card: T.card(), f: T.flags() }; });
console.log('the walk from the embassy\'s door to Zoé, and the scene: game time', a5.t, 's');
is('Zoé (walked to from the embassy\'s door): Arthur\'s stalls, Zoé on the verdict (prison), stay a while; then the end card, once (c18_card)', a5, (v) => ['c18f_zoe_1', 'c18f_ar_1', 'c18f_zoe_p', 'c18f_tw'].every((k) => v.said.includes(k)) && v.state === 'ending' && v.card.shown && v.f.card);
is('the card (prison): the celebration\'s sentence, Vesk in his cell by the council\'s judgement (not "waits ... for the judgement")', a5, (v) => /lanterns are lit/.test(v.card.p) && /stays in a cell in Zeelich's council house\./.test(v.card.p) && !/waits/.test(v.card.p) && /Thanks for playing/.test(v.card.p));
await shot('card-prison.jpg');
const a6 = await explore();
const a7 = await ev(() => { const z = T.talk('zoe'), a = T.talk('arthur'); return { z, a, obj: T.obj(), j: T.journal(), hint: T.hint() }; });
is('Keep exploring: play; Zoé and Arthur again (one line each); the step ticked; the journal\'s line done; the Hint no longer the market\'s (CH19, on by default: the step is then chapter 19\'s first)', { a7, a6 }, (v) => v.a6.state === 'play' && v.a7.z.said.includes('c18f_zoe_again') && v.a7.a.said.includes('c18f_ar_again') && (/the island celebrates/.test(v.a7.obj) || /Arthur wants to sail his boat/.test(v.a7.obj)) && v.a7.j.keys.includes('c18f_j_done') && v.a7.hint?.id !== 'c18fest:z');
const a8 = await ev(() => { T.into('p68_embassy'); T.run(1); P.settle(); T.out(); T.run(2); P.settle(); return { state: game.state, card: T.card(), said: T.said.filter((k) => k === 'c18f_narr').length }; });
is('in and out of the hall again: no second card, no second narration', a8, (v) => v.state === 'play' && !v.card.shown && v.said === 1);
const SP2 = await ev(() => { game.save(false); return localStorage.getItem('lba3_save_v1'); });
await reopen(SP2);
await ready([]);
await market();
const a9 = await ev(() => { T.run(3); P.settle(); const o = {}; for (const id of ['zoe', 'arthur', 'zbee1', 'ztri1', 'c17_esmer', 'zmole1', 'p68_hessa']) o[id] = T.near(id); return { o, look: T.look(), f: T.flags(), card: T.card(), said: [...T.said] }; });
is('reloaded after the card: the look again (stalls, lanterns, Library), everyone at the market, no card, no narration again', a9, (v) => v.look.on && v.look.visible && v.look.lanterns === 1 && v.look.lib && Object.values(v.o).every(Boolean) && v.f.card && !v.card.shown && !v.said.includes('c18f_narr'));
const b1 = await ev(() => { T.into('p68_library'); T.run(1); const ms = []; for (let i = 0; i < 4; i++) { ms.push(T.talk('p68_merrow')); T.run(0.5); } return { said: ms.map((m) => m.said || []), look: T.look(), room: game.room?.id }; });
is('the Library warm: its pipe run shown; Merrow\'s line, and his own talk (chapter 17\'s word first, if still unsaid) in turn: not the celebration\'s line every time', b1, (v) => v.room === 'p68_library' && v.look.lib && v.look.libVisible && v.said.some((s) => s.includes('c18f_mw')) && v.said.some((s) => s.length && !s.includes('c18f_mw')));
await ev(() => { const L = game.regions.built('p68_library'), c = L.center || { x: 0, z: 0 }; const s = L.spawn; T.cam({ x: s.x - 2.5, y: 2.5, z: s.z - 6.0 }, { x: s.x - 0.5, y: 0.7, z: s.z + 1.2 }); T.run(0.3); });
await shot('library.jpg');
await ev(() => T.free());
// by the code: the cell after a prison verdict; Baldino and Tolli for each verdict
const c1 = await ev(() => {
  const E = T.epi(), f = game.flags, U = game.story.ulife, b = T.npc('baldino'), tl = T.npc('dp_tolli');
  const cell = T.say(() => E.cellVerdict()), again = T.say(() => E.cellVerdict()), j = T.journal().home;
  const out = { cell, again, vcell: !!f.c18_vcell, ep: !!f.ep_vcell, j };
  const staged = (add, fn) => { const keep = { ...f }; Object.assign(f, add); try { return fn(); } finally { for (const k of Object.keys(f)) delete f[k]; Object.assign(f, keep); } };
  const bal = (add) => (b ? staged(add, () => T.say(() => E.talk(b))) : null);
  const tol = (add) => (tl ? staged(add, () => { tl._dpN = -1; return T.say(() => U.talkFirst(tl)); }) : null);
  out.bal = { r: bal({ c18_verdict: 'repair', c3_veskHelped: false }), q: bal({ c18_verdict: 'partial', c3_veskHelped: true }), p: bal({ c18_verdict: 'prison', c3_veskHelped: true }), pn: bal({ c18_verdict: 'prison', c3_veskHelped: false }) };
  out.tol = { r: tol({ c18_verdict: 'repair' }), q: tol({ c18_verdict: 'partial', ep_vcell: true }), p: tol({ c18_verdict: 'prison', ep_vcell: true }) };
  return out;
});
console.log('by the code: Tolli', JSON.stringify(c1.tol));
is('the cell after a prison verdict (accuse, left to the guards, never visited): what Twinsen told the council, then the note on the second loop (ep_vcell); then one line; the journal line follows', c1, (v) => ['c18_vc_a1', 'c18_vc_tw_a', 'c18_vc_a2', 'ep_vc_l3', 'ep_vc_l4'].every((k) => v.cell.includes(k)) && v.again.includes('c18_vc_l_again') && v.vcell && v.ep && v.j.includes('c18_j_vcell_l'));
is('Baldino by the verdict: repair (at the shield under watch), partial (from Principal Island), prison pulled clear (from his cell, as before), prison left to the guards (nothing of Vesk)', c1, (v) => !!v.bal.r && v.bal.r.includes('c18_bal_r') && v.bal.q.includes('c18_bal_q') && v.bal.p.includes('ep_baldino_vesk') && !v.bal.pn.some((k) => /bal_|baldino_vesk/.test(k)));
is('Tolli by the verdict (where his talk is reachable by the code): repair, partial, prison', c1, (v) => !v.tol.r || (v.tol.r.includes('c18_tolli_r') && v.tol.q.includes('c18_tolli_q') && v.tol.p.includes('dp_tolli_home_helped')));

// ---------------------------------------------------------------- 2. repair (the cell visited before the hearing)
const SR = withFlags(SP, { c18_plea: 'repair', c18_verdict: 'repair', ep_vcell: true });
await reopen(SR);
await ready();
const r1 = await ev(() => { T.out(); T.run(2); P.settle(); return T.flags(); });
await market(['zoe', 'arthur']);
const r2 = await ev(() => { const r = T.talk('zoe'); return { ...r, card: T.card(), f: T.flags() }; });
is('repair: out of the hall, Zoé (her repair line), the card: Vesk works on the shield under both worlds\' eyes', { r1, r2 }, (v) => v.r1.fest && v.r2.said.includes('c18f_zoe_r') && v.r2.card.shown && /works on the shield every day, under the eyes of both worlds/.test(v.r2.card.p));
await shot('card-repair.jpg');
await explore();

// ---------------------------------------------------------------- 3. partial, the save made on Citadel
const SQ = await stage({ ...BASE, ...TRIAL, c18_plea: 'defend', c18_verdict: 'partial', c18_done: true }, 'house');
await reopen(SQ);
await ev(() => { T.run(2); P.settle(); });
const q1 = await ev(() => ({ room: game.room?.id ?? 'citadel', obj: T.obj(), hint: T.hint(), zoe: T.pos('zoe'), arthur: T.pos('arthur'), look: T.look(), f: T.flags() }));
is('partial, a save on Citadel (at home): the step and the Hint point to Principal Island\'s market (the ferry); Zoé and Arthur are not at home', q1, (v) => v.room === 'house' && /find Zoé and Arthur at the market/.test(v.obj) && v.hint?.id === 'c18fest:z' && /ferry/.test(v.hint.place) && !v.zoe && !v.arthur);
const q2 = await ev(async () => { game.regions.ensure('p68', 'ch18fest'); for (let i = 0; i < 600 && !game.regions.built('p68'); i++) await new Promise((r) => setTimeout(r, 200)); T.out(); T.run(2); P.settle(); return T.flags(); });
await market(['zoe', 'arthur']);
const q3 = await ev(() => { const r = T.talk('zoe'); return { ...r, card: T.card() }; });
is('over on the island: the narrated line, Zoé (partial), the card: free on conditions, the council will come back to it', { q2, q3 }, (v) => v.q2.fest && v.q3.said.includes('c18f_zoe_q') && v.q3.card.shown && /free on conditions/.test(v.q3.card.p) && /come back to his case/.test(v.q3.card.p));
await shot('card-partial.jpg');
await explore();

// after the card, at home on Citadel: Zoé and Arthur are the house's again; Bzizz is Zeelich's (the market lets them go)
const SH = await stage({ ...BASE, ...TRIAL, c18_plea: 'defend', c18_verdict: 'partial', c18_done: true, c18_fest: true, c18_card: true }, 'house');
await reopen(SH);
await ev(() => { T.run(2); P.settle(); });
const h1 = await ev(() => { const F = T.fest(); return { room: game.room?.id, away: F.away(), zoe: F.place('zoe'), arthur: F.place('arthur'), bz: F.place('zbee1'), tz: F.talk({ def: { id: 'zoe' } }), tb: F.talk({ def: { id: 'zbee1' } }), home: !!T.pos('zoe'), card: T.card() }; });
is('after the card, at home: Zoé and Arthur are home again (the market does not hold them or answer for them), Bzizz is not borrowed, no card', h1, (v) => v.room === 'house' && v.away && v.zoe === undefined && v.arthur === undefined && v.bz === undefined && v.tz === false && v.tb === false && !v.card.shown);

// ---------------------------------------------------------------- 4. an old save at c17_done, no chapter 18
const S0 = await stage({ ...BASE }, 'p68');
await reopen(S0);
await ready([]);
const o1 = await ev(() => { T.run(2); P.settle(); return { look: T.look(), obj: T.obj(), keys: T.c18keys(), zoe: T.near('zoe'), bz: T.near('zbee1'), said: T.said.includes('c18f_narr'), hint: T.hint() }; });
is('an old save at c17_done (no chapter 18): the stalls hidden, the lanterns at the night\'s level only, the Library as it was; no celebration step, no narration, nobody borrowed; no c18 flag written', o1, (v) => v.look.built && !v.look.on && !v.look.visible && v.look.lanterns === 0 && !v.look.halo && !v.look.lib && !/celebration/.test(v.obj) && !v.said && !v.zoe && !v.bz && Object.keys(v.keys).length === 0 && v.hint?.id !== 'c18fest:z');

// ---------------------------------------------------------------- 5. ?ch18=old on the partial save before its card
const before = JSON.parse(SQ).flags, keys0 = Object.fromEntries(Object.entries(before).filter(([k]) => /^c18/.test(k)).sort());
await reopen(withFlags(SQ, {}), '?nocine&ch18=old');
await ev(async () => { game.regions.ensure('p68', 'ch18fest'); for (let i = 0; i < 600 && !game.regions.built('p68'); i++) await new Promise((r) => setTimeout(r, 200)); T.out(); T.run(3); P.settle(); });
await page.waitForFunction(() => game.scene.getObjectByName('p68kits'), null, { timeout: 180000 }).catch(() => {});
const x1 = await ev(() => { T.run(2); P.settle(); const z = T.npc('zoe'); const r = z?.present ? T.talk('zoe') : null; game.save(false); const f = JSON.parse(localStorage.getItem('lba3_save_v1')).flags; return { look: T.look(), halo: !!game.scene.getObjectByName('p68flameHalos'), obj: T.obj(), r, card: T.card(), keys: Object.fromEntries(Object.entries(f).filter(([k]) => /^c18/.test(k)).sort()), said: T.said.includes('c18f_narr') }; });
is('?ch18=old: nothing of the celebration is built (no lantern glow made); no step, no narration, no card from Zoé; the save\'s c18 flags unchanged', { x1, keys0 }, (v) => !v.x1.look.built && v.x1.look.lanterns === null && !v.x1.look.halo && !v.x1.halo && !v.x1.look.lib && !/celebration/.test(v.x1.obj) && !v.x1.said && !v.x1.card.shown && JSON.stringify(v.x1.keys) === JSON.stringify(v.keys0));

await browser.close();
process.exitCode = done() ? 1 : 0;
