// CH17-RESTORE (docs/lba-maturity/CH17-RESTORE.md): chapter 17's water list (A.2) and market stall (A.3), and the
// chapter's end gate on them, one probe. Automated runtime only (SwiftShader). People are talked to by P.talk (walked
// to, E) unless a line says otherwise; the stall's choice is picked by a click on the menu's button.
//   0. a save in the embassy's hall after the heat (c17_heat_done, told), the evidence thread at its start, made in a new
//      game WITHOUT Jory's wake (wk_awake): Mira's word on the book, the third witness Granny Isolt
//   1. Old Grumm on the bench: his testimony (1 of 3); again: his line; Mira before three: her wait line
//      → save S1 (one testimony), loaded again: the same count, the same steps (a save mid-way)
//   2. Granny Isolt by the old well, Ondine on the quay: 3 of 3; Ondine again: her own lines; the Hint: Mira
//   3. Mira at the table: the new list ("For every house, on the list or not."), the book open on the table, once
//   4. the stall, before: Grumm and Ondine at it; the argument, the choice (a: stripes), it stands; Grumm after
//      → (S2 kept: the list written, the stall not built)
//   5. the end gate: the restore done and no file: Amaru says only the file is left (once per walk in), no end
//   6. S2 with the survey file in hand (staged): in the hall Amaru names what is left (the stall), no c17_done; then the
//      stall by choice b (blue on top), in again: the end scene, c17_done, done exactly once
//   7. staged in the page: Jory woke (wk_awake): he is on the other bench; Mira's word names him; his testimony; with
//      three (two staged) the list names him (c17_wl_by jory); Isolt is not asked
//   8. an old save already at c17_done (no restore flag): loads done; no left line, no end again; the restore is open
//   9. S2 under ?ch1718=old: loads; no stall, no book; no restore step, item or star
// Also, by the code (staged flags, no input): Amaru's one line for each thing left.
// Pictures (deviceScaleFactor 1): captures/ch17restore/. SERVE=1 answers this checkout's files by request routing.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/ch17restore/', import.meta.url));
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
  const key = (s) => Object.keys(I18N.STR.en).find((k) => /^(c17_|h17|p68_|wl_)/.test(k) && I18N.t(k) === s) || s;
  window.T = {
    said: [],
    hookSay() { if (G._t17r) return; G._t17r = true; const s0 = G.say.bind(G); G.say = (name, text, ...r) => { T.said.push(...(Array.isArray(text) ? text : [text]).map(key)); return s0(name, text, ...r); }; },
    npc: (id) => G.npcs.find((n) => n.def.id === id),
    pos: (id) => { const n = T.npc(id); return n?.present ? { x: Math.round(n.pos.x * 100) / 100, z: Math.round(n.pos.z * 100) / 100, sit: n.anim === 'sit' || n.pose === 'sit' || undefined } : null; },
    obj: () => { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
    stars: () => G.story.markers().filter((m) => m.kind === 'star').map((m) => [Math.round(m.x * 10) / 10, Math.round(m.z * 10) / 10]),
    near: (a, p, r = 0.8) => !!p && a.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < r),
    R: () => G.regions.built('p68')?.p68,
    room: (id) => G.regions.built(id),
    rs: () => G.story.chapters.find((c) => c.key === 'home').c17.rs,
    flags: () => { const f = G.flags; return { t: f.c17_wl_t | 0, intro: !!f.c17_wl_intro, wl: !!f.c17_wl_done, by: f.c17_wl_by || null, heard: !!f.c17_st_heard, pick: f.c17_st_pick || null, st: !!f.c17_st_done, file: !!f.c17_ev_file, cat: f.c17_cat, done: !!f.c17_done }; },
    items: () => G.story.items().map((i) => i.id),
    look: () => { const S = T.R()?.stall17, b = (n) => G.scene.getObjectByName(n)?.visible ?? null; return { before: b('rs17stall0'), A: b('rs17stallA'), B: b('rs17stallB'), book: b('rs17list'), site: S ? { x: S.site.x, z: S.site.z, y: S.site.y } : null }; },
    stand(p, at) { const h = G.hero, y = G.physics.groundAt(p.x, p.z, (G.room && !G.room.outdoor ? 0 : G.regions.built('p68').H(p.x, p.z)) + 2.5); h.pos.set(p.x, y, p.z); h.prevPos?.copy?.(h.pos); h.vy = 0; h.onGround = true; if (at) h.angle = Math.atan2(at.x - p.x, at.z - p.z); G.camRig?.snap?.(); for (let i = 0; i < 6; i++) G.step(0.05); const it = G.findInteractable(); return it ? { kind: it.kind, label: it.label, id: it.npc?.def?.id } : null; },
    talk(id) { const n0 = T.said.length; const r = P.talk(id); P.settle(); for (let i = 0; i < 6; i++) G.step(0.1); P.settle(); return { r: r.r, said: T.said.slice(n0), state: G.state }; },
    run(s) { for (let i = 0; i < s * 10; i++) G.step(0.1); },
    cam(from, look) { T.view = { from, look }; },
    aim() { const v = T.view; if (!v) return; const C = G.renderer.camera || G.camera; C.position.set(v.from.x, v.from.y, v.from.z); C.lookAt(v.look.x, v.look.y, v.look.z); C.fov = 55; C.updateProjectionMatrix(); C.updateMatrixWorld(); },
    free() { T.view = null; },
    hint() { const H = G.story.h613, h = H.sync(); if (!h) return null; const tx = (l) => (Array.isArray(l) ? I18N.t(l[0], l[1]) : I18N.t(l)); return { id: h.id, dir: tx(h.dir), place: h.place ? tx(h.place) : null, sol: h.sol ? tx(h.sol) : null, mark: !!h.mark }; },
    into(id) { const d = id === 'p68_embassy' ? T.R().embDoor : null; if (!d) { G.enterRoom(id, null, true, true); for (let i = 0; i < 20; i++) G.step(0.05); return G.room?.id; } G.hero.pos.set(d.x, G.physics.groundAt(d.x, d.z, G.regions.built('p68').H(d.x, d.z) + 2.5), d.z); G.hero.prevPos?.copy?.(G.hero.pos); for (let i = 0; i < 30 && G.room?.id !== id; i++) G.step(0.1); return G.room?.id; },
    out() { G.enterRoom('p68', null, true, true); for (let i = 0; i < 20; i++) G.step(0.05); return G.room?.id; },
    // the hall walked into: what is said in the first seconds (the council's one line, Mira's word, the end)
    walkIn() { T.out(); T.run(0.5); P.settle(); const n0 = T.said.length; T.into('p68_embassy'); for (let i = 0; i < 60; i++) G.step(0.1); P.settle(); const said = T.said.slice(n0); T.run(4); P.settle(); return { said, all: T.said.slice(n0), room: G.room?.id, f: T.flags(), obj: T.obj() }; },
    // E on a person from a stance before them (the player's key: main.js tryInteract, the remarks' check included);
    // the lines then read until `until` is the line on screen, the text typed out
    e(id, until) { const n = T.npc(id), a = n.angle ?? 0, it = T.stand({ x: n.pos.x + Math.sin(a) * 1.2, z: n.pos.z + Math.cos(a) * 1.2 }, n.pos); const n0 = T.said.length; P.tap('KeyE', 0.1);
      for (let i = 0; i < 12 && G.state === 'dialog' && T.said[T.said.length - 1] !== until; i++) { P.tap('KeyE', 0.12); for (let k = 0; k < 4; k++) G.step(0.05); }
      for (let i = 0; i < 60; i++) G.step(0.05); return { it, n0 }; },
    // a placed camera on a person's face (fov 55)
    // (well to the side of Twinsen, who stands 1.2 m before them: he stays out of the line of sight)
    face(id, side = 1.7, h = 0.95) { const n = T.npc(id), a = n.angle ?? 0, sx = Math.sin(a), sz = Math.cos(a), y = n.pos.y; T.cam({ x: n.pos.x + sx * 1.9 + sz * side, y: y + h + 0.5, z: n.pos.z + sz * 1.9 - sx * side }, { x: n.pos.x, y: y + h, z: n.pos.z }); },
    // the stall's menu up (after the argument): its title and buttons
    menu: () => { const el = document.querySelector('#shop'); return el && !el.classList.contains('hidden') ? { state: G.state, title: el.querySelector('h2')?.textContent, items: [...el.querySelectorAll('.item span')].map((s) => s.textContent) } : null; },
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
// (everything on the island built and its people placed; what was said on the way is kept)
const ready = async (who = ['mira', 'zmole1']) => {
  await page.waitForFunction(() => game.scene.getObjectByName('p68kits') && (!window.__wantStall || game.scene.getObjectByName('rs17stall0')), null, { timeout: 180000 }).catch(() => {});
  await page.waitForFunction((w) => w.every((id) => game.npcs.some((n) => n.def.id === id && n.present)), who, { timeout: 120000 }).catch(() => {});
  await ev(() => { const G = game; for (let i = 0; i < 4; i++) { P.settle(); for (let k = 0; k < 20; k++) G.step(0.25); } P.settle(); });
};
const BASE = { prologueDone: true, intro: true, chapter: 16, chapterKey: 'home',
  c1_started: true, c1_done: true, c1_water: true, c1_radio: true, c1_veskGone: true, c1_plan: true, c2_shield: true, c2_veskDown: true,
  c4_pump: true, c4_notebook: true, c4_carving: true, c5_planned: true, c5_vent: true, c5_glider: true,
  c6_trip1: true, c6_trip2: true, c6_up: true, c7_vent: true,
  c8_home: true, c8_gilbert: true, c8_pippa: true, c8_farmer1: true, c8_farmer2: true, c8_farmer3: true, c8_zoeDone: true, c8_vesk: true,
  c9_heard: true, c9_dallan: true, c9_vote: true,
  c10_started: true, c10_okuAsk: true, c10_miraAsk: true, c10_pim: true, c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, c10_done: true,
  c3_turned: true, c3_done: true, c3_veskHelped: false, ep_dinner: true, ep_free: true,
  c17_flare: true, c17_morning: true, c17_letter: true, c17_arrived: true, c17_council_open: true, c17_cat: 1,
  c17_h1: true, c17_hv: 2, c17_h3: true, c17_heat: 4, c17_heat_done: true, c17_heat_told: true };
const stage = (flags, room) => ev(async ({ B, room }) => {
  const G = game; P.settle();
  for (const k of Object.keys(G.flags)) if (/^(c17_|p68_)/.test(k) || k === 'wk_awake') delete G.flags[k];
  Object.assign(G.flags, B); G.hero.hasBall = true;
  G.regions.ensure('p68', 'ch17restore');
  for (let i = 0; i < 600 && !G.regions.built('p68'); i++) await new Promise((r) => setTimeout(r, 200));
  G.enterRoom(room, null, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
  G.save(false);
  return localStorage.getItem('lba3_save_v1');
}, { B: flags, room });
const XQ = process.env.QUERY ? '&' + process.env.QUERY : '';   // (QUERY=ch1718polish=old: an A/B of one fix's switch)
const reopen = async (save, q = '?nocine' + XQ) => { if (save) await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, q); await helpers(); const L = await load(); return L; };

// ---------------------------------------------------------------- 0. the hall after the heat, no Jory
await open(page, '?nocine' + XQ);
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
await helpers();
const S0 = await stage({ ...BASE }, 'p68_embassy');
await ev(() => { window.__wantStall = true; });
is('the hall\'s save after the heat (no wk_awake) loads to play in the hall', await reopen(null), (v) => v.state === 'play' && v.room === 'p68_embassy');
await ev(() => { window.__wantStall = true; });
await ready();
const h0 = await ev(() => ({ said: [...T.said], f: T.flags(), obj: T.obj(), stars: T.stars(), grumm: T.pos('zmole1'), jory: T.pos('bl_jory'), hint: T.hint(), items: T.items(), look: T.look(), campaign: !!game.story.inCampaign?.('survey'), awake: !!game.flags.wk_awake }));
is('Mira\'s word on the Water Office\'s book, once, by herself (no Jory: Granny Isolt named); c17_wl_intro', h0, (v) => v.said.includes('c17_rs_mi1') && v.said.includes('c17_rs_mi2b') && !v.said.includes('c17_rs_mi2') && v.f.intro);
is('the step counts testimonies (0 of 3); a star on Grumm on his bench; Jory not in the hall; the Hint: Grumm in the hall', h0, (v) => /0 of 3/.test(v.obj) && T_near(v.stars, v.grumm, 1.0) && !v.jory && v.hint?.id === 'c17rs:g' && !!v.hint.sol);
is('the stall stands half built on the old grounds (before); no book on the table yet', h0, (v) => v.look.before === true && v.look.A === false && v.look.B === false && v.look.book === false);
function T_near(a, p, r = 0.8) { return !!p && a.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < r); }

// ---------------------------------------------------------------- 1. Grumm; Mira before three; the save mid-way
const gr = await ev(() => { const a = T.talk('zmole1'); const f = T.flags(), obj = T.obj(), items = T.items(); const b = T.talk('zmole1'); const m = T.talk('mira'); return { a, b, m, f, obj, items, hint: T.hint() }; });
is('Grumm, talked to: Twinsen asks, Grumm\'s testimony (the west end of Zeelich); 1 of 3; the testimonies in the pocket', gr, (v) => v.a.said.includes('c17_rs_ask') && v.a.said.includes('c17_rs_gr1') && v.a.said.includes('c17_rs_gr2') && v.f.t === 1 && /1 of 3/.test(v.obj) && v.items.includes('c17wl'));
is('Grumm again: one line, nothing changes; Mira before three: her wait line; the Hint moves on (Isolt)', gr, (v) => v.b.said.includes('c17_rs_gr_again') && !v.b.said.includes('c17_rs_gr1') && v.m.said.includes('c17_rs_mi_wait') && v.hint?.id === 'c17rs:i');
const S1 = await ev(() => { game.save(false); return localStorage.getItem('lba3_save_v1'); });
const L1 = await reopen(S1);
await ready();
const r1 = await ev(() => ({ said: [...T.said], f: T.flags(), obj: T.obj(), hint: T.hint(), grumm: T.pos('zmole1') }));
is('the save mid-way (one testimony) loads to the same: in the hall, 1 of 3, Mira says nothing again, the Hint on Isolt', { L1, ...r1 }, (v) => v.L1.state === 'play' && v.L1.room === 'p68_embassy' && v.f.t === 1 && /1 of 3/.test(v.obj) && !v.said.includes('c17_rs_mi1') && v.hint?.id === 'c17rs:i' && !!v.grumm);

// ---------------------------------------------------------------- 2. Isolt by the well; Ondine on the quay
await ev(() => { T.out(); T.run(0.5); const n = T.npc('p68_isolt'); if (n?.present) T.stand({ x: n.pos.x + 2.5, z: n.pos.z + 2.5 }, n.pos); });
await page.waitForFunction(() => T.npc('p68_isolt')?.present, null, { timeout: 60000 }).catch(() => {});
const isoStars = await ev(() => ({ stars: T.stars(), isolt: T.pos('p68_isolt'), hint: T.hint() }));
is('outside: a star on Granny Isolt (she walks her rounds by the old well); the Hint marks her', isoStars, (v) => T_near(v.stars, v.isolt, 1.0) && v.hint?.id === 'c17rs:i' && v.hint.mark);
// (Isolt's testimony: her own dialogue camera, as the player sees it; then the lines read through)
const isE = await ev(() => { const n = T.npc('p68_isolt'); T.stand({ x: n.pos.x + 1.6, z: n.pos.z + 1.6 }, n.pos); for (let i = 0; i < 4; i++) game.step(0.05); const n1 = T.npc('p68_isolt'), r = T.e('p68_isolt', 'c17_rs_is1'); window.__n0 = r.n0; T.face('p68_isolt'); return r.it; });
console.log('Isolt by E: the prompt', JSON.stringify(isE));
await shot('testimony-isolt.jpg');
const is1 = await ev(() => { T.free(); P.settle(); for (let i = 0; i < 6; i++) game.step(0.1); P.settle(); return { said: T.said.slice(window.__n0), f: T.flags(), obj: T.obj(), rsHint: T.rs().hint()?.id }; });
is('Granny Isolt, talked to: her square\'s dry tap; 2 of 3; the restore\'s Hint on Ondine (on the quay; outdoors the nearer thread\'s Hint shows)', is1, (v) => v.said.includes('c17_rs_is1') && v.said.includes('c17_rs_is2') && (v.f.t & 8) && /2 of 3/.test(v.obj) && v.rsHint === 'c17rs:q');
await page.waitForFunction(() => T.npc('p68_hessa')?.present, null, { timeout: 60000 }).catch(() => {});
const on = await ev(() => { const n = T.npc('p68_hessa'); T.stand({ x: n.pos.x + 1.5, z: n.pos.z + 2.5 }, n.pos); const a = T.talk('p68_hessa'); const f = T.flags(), obj = T.obj(), hint = T.hint(), stars = T.stars(); const b = T.talk('p68_hessa'); return { a, b, f, obj, hint, stars, embDoor: T.R().embDoor }; });
is('Ondine, talked to: Doran\'s twelve families; 3 of 3, Twinsen: "That\'s three."; the step: bring them to Mira; a star on the hall\'s door', on, (v) => v.a.said.includes('c17_rs_on1') && v.a.said.includes('c17_rs_on2') && v.a.said.includes('c17_rs_tw_three') && v.f.t === (1 | 8 | 4) && /bring the three testimonies to Mira/.test(v.obj) && T_near(v.stars, v.embDoor, 1.0) && v.hint?.id === 'c17rs:m');
is('Ondine again: her own lines (none of the testimony again)', on, (v) => v.b.said.length > 0 && !v.b.said.includes('c17_rs_on1') && !v.b.said.some((k) => /^c17_rs_/.test(k)));

// ---------------------------------------------------------------- 3. Mira writes the new list
await ev(() => { T.into('p68_embassy'); T.run(1); P.settle(); });
await page.waitForFunction(() => T.npc('mira')?.present, null, { timeout: 60000 }).catch(() => {});
// (stood before her, E; the lines read until her new first line, its own dialogue camera; then the rest)
const miE = await ev(() => { const r = T.e('mira', 'c17_rs_mi_l2'); window.__n0 = r.n0; return r.it; });
console.log('Mira by E: the prompt', JSON.stringify(miE));
await shot('mira-new-list.jpg');
const li = await ev(() => { P.settle(); for (let i = 0; i < 6; i++) game.step(0.1); P.settle(); return { said: T.said.slice(window.__n0), f: T.flags(), obj: T.obj(), items: T.items(), look: T.look(), grumm: T.pos('zmole1'), hint: T.hint() }; });
is('Mira at the table with three: the new first line, "For every house, on the list or not." (c17_wl_done, by Isolt); the book open on the table', li, (v) => ['c17_rs_tw_give', 'c17_rs_mi_l1b', 'c17_rs_mi_l2', 'c17_rs_my_l', 'c17_rs_mi_l3', 'c17_rs_es_l'].every((k) => v.said.includes(k)) && v.f.wl && v.f.by === 'isolt' && v.look.book === true && !v.items.includes('c17wl'));
is('the step after the list: the stall (Grumm and Ondine\'s argument); Grumm still on his bench while Twinsen is in the hall; the Hint: the stall', li, (v) => /settle Grumm and Ondine/.test(v.obj) && !!v.grumm && v.hint?.id === 'c17rs:s');
await ev(() => { const c = T.room('p68_embassy').center; T.stand({ x: c.x + 1.8, z: c.z + 1.2 }); T.cam({ x: c.x - 1.6, y: 2.2, z: c.z + 0.4 }, { x: c.x - 0.6, y: 0.8, z: c.z - 2.2 }); T.run(0.3); });
await shot('list-on-table.jpg');
const gh = await ev(() => { T.free(); const r = T.talk('zmole1'); return { r, menu: T.menu(), f: T.flags() }; });
is('Grumm still on his bench after the list: one line pointing to the old grounds; no argument, no choice in the hall', gh, (v) => v.r.said.includes('c17_rs_gr_go') && !v.r.said.includes('c17_rs_tw_st') && !v.menu && v.r.state === 'play' && !v.f.pick && !v.f.heard);
const m2 = await ev(() => { T.free(); return T.talk('mira'); });
is('Mira after: one line; the list is written once', { m2, f: await ev(() => T.flags()) }, (v) => v.m2.said.includes('c17_rs_mi_after') && !v.m2.said.includes('c17_rs_mi_l2') && v.f.wl);

// ---------------------------------------------------------------- 4. the stall
const st0 = await ev(() => { T.out(); T.run(1); P.settle(); return { stars: T.stars(), look: T.look(), grumm: T.pos('zmole1'), ondine: T.pos('p68_hessa'), hint: T.hint() }; });
is('outside: Grumm and Ondine at the half-built stall; a star on it; the Hint marks it', st0, (v) => v.look.before && v.look.site && T_near(v.stars, v.look.site, 0.8) && v.grumm && v.ondine && Math.hypot(v.grumm.x - v.look.site.x, v.grumm.z - v.look.site.z) < 3 && Math.hypot(v.ondine.x - v.look.site.x, v.ondine.z - v.look.site.z) < 3 && v.hint?.id === 'c17rs:s' && v.hint.mark);
await ev(() => { const s = T.look().site; T.stand({ x: s.x - 2.6, z: s.z - 2.6 }, s); T.cam({ x: s.x + 2.2, y: s.y + 2.3, z: s.z - 6.2 }, { x: s.x, y: s.y + 0.8, z: s.z }); T.run(0.4); });
await shot('stall-before.jpg');
const S2 = await ev(() => { T.free(); game.save(false); return localStorage.getItem('lba3_save_v1'); });
const disp = await ev(() => { const r = T.talk('zmole1'); return { ...r, menu: T.menu(), f: T.flags() }; });
is('Grumm at the stall: the argument over the awning (both sides, once in full); then the choice: two answers', disp, (v) => ['c17_rs_tw_st', 'c17_rs_on_st1', 'c17_rs_gr_st1', 'c17_rs_on_st2', 'c17_rs_gr_st2'].every((k) => v.said.includes(k)) && v.f.heard && v.menu?.items?.length === 2 && /awning/i.test(v.menu.title));
await page.click('#shop .leave');
const cx = await ev(() => { T.run(0.5); const st = game.state, f = T.flags(), r = T.talk('zmole1'); return { st, f, r, menu: T.menu() }; });
is('Cancel leaves it as it was (back to play, nothing picked); asked again: Grumm\'s short word, then the choice again', cx, (v) => v.st === 'play' && !v.f.pick && !v.f.st && v.r.said.includes('c17_rs_gr_st_again') && !v.r.said.includes('c17_rs_on_st1') && v.menu?.items?.length === 2);
const na = await ev(() => T.said.length);
await page.click('#shop .item[data-i="0"]');
const pa = await ev((n0) => { P.settle(); for (let i = 0; i < 40 && (game.hero.actT > 0 || game.state !== 'play'); i++) { game.step(0.1); P.settle(); } T.run(1); P.settle(); return { said: T.said.slice(n0), f: T.flags(), look: T.look(), obj: T.obj(), stars: T.stars(), hint: T.hint() }; }, na);
is('choice a (stripes): both settle it; Twinsen lends a hand, the stall stands striped (c17_st_done, pick a)', pa, (v) => v.said.includes('c17_rs_on_a') && v.said.includes('c17_rs_gr_a') && v.said.includes('c17_rs_tw_built') && v.f.st && v.f.pick === 'a' && v.look.A === true && v.look.B === false && v.look.before === false && /market stall stands/.test(v.obj));
await ev(() => { const s = T.look().site; T.stand({ x: s.x - 2.6, z: s.z - 2.6 }, s); T.cam({ x: s.x + 2.2, y: s.y + 2.3, z: s.z - 6.2 }, { x: s.x, y: s.y + 0.8, z: s.z }); T.run(0.4); });
await shot('stall-after-a.jpg');
const ga = await ev(() => { T.free(); return { g: T.talk('zmole1'), o: T.talk('p68_hessa'), grumm: T.pos('zmole1'), site: T.look().site }; });
is('after: Grumm and Ondine behind the counter, each their line', ga, (v) => v.g.said.includes('c17_rs_gr_after') && v.o.said.includes('c17_rs_on_after') && v.grumm && Math.hypot(v.grumm.x - v.site.x, v.grumm.z - v.site.z) < 2);

// ---------------------------------------------------------------- 5. the restore done, no file yet
const wf = await ev(() => T.walkIn());
is('in the hall with the restore done and no file: Amaru says only the file is left, once per walk in; no end', wf, (v) => v.said.includes('c17_rs_left_f') && v.all.filter((k) => k === 'c17_rs_left_f').length === 1 && !v.f.done && !v.said.includes('c17_ev_end1'));

// ---------------------------------------------------------------- 6. S2 with the file in hand: the gate, then choice b, the end
await ev((v) => localStorage.setItem('lba3_save_v1', v), S2);
await reopen(null);
await ready(['mira', 'zmole1', 'p68_hessa']);
// (staged: the evidence thread at its last step, the file in hand, as its own probe leaves it)
await ev(() => { Object.assign(game.flags, { c17_cat: 5, c17_ev_mw: true, c17_ev_card: true, c17_ev_bk: 7, c17_ev_halfA: true, c17_ev_halfB: true, c17_ev_route: 'order', c17_ev_press: true, c17_ev_solved: true, c17_ev_file: true, p68_hq_key: false, p68_hq_open: true }); game.story.applyFlags?.(); game.updateObjective(); });
const g1 = await ev(() => T.walkIn());
is('S2 (list written, stall not built) with the file: in the hall Amaru names what is left (the stall), once; no c17_done; the step says so', g1, (v) => v.said.includes('c17_rs_left_s') && v.all.filter((k) => k === 'c17_rs_left_s').length === 1 && !v.f.done && v.f.file && /market stall first/.test(v.obj));
const ch1 = await ev(() => T.talk('chair'));
is('Amaru talked to: the same one line (nobody is held)', ch1, (v) => v.said.includes('c17_rs_left_s') && game_state_ok(v.state));
function game_state_ok(s) { return s === 'play'; }
const pb0 = await ev(() => { T.out(); T.run(1); P.settle(); const s = T.look().site; const it = T.stand({ x: s.x + 0.2, z: s.z - 1.4 }, s); const n0 = T.said.length; P.tap('KeyE', 0.1); P.settle(); return { it, said: T.said.slice(n0), menu: T.menu(), f: T.flags() }; });
is('the stall looked at by E (S2 was saved before the argument: it plays in full), then the choice', pb0, (v) => (v.it?.kind === 'c17r_stall' || v.it?.kind === 'npc') && v.menu?.items?.length === 2 && v.said.includes('c17_rs_on_st1') && v.f.heard);
const nb = await ev(() => T.said.length);
await page.click('#shop .item[data-i="1"]');
const pb = await ev((n0) => { P.settle(); for (let i = 0; i < 40 && (game.hero.actT > 0 || game.state !== 'play'); i++) { game.step(0.1); P.settle(); } T.run(1); P.settle(); return { said: T.said.slice(n0), f: T.flags(), look: T.look(), obj: T.obj() }; }, nb);
is('choice b (blue on top, brown under): both settle it; the stall stands in those colours (pick b)', pb, (v) => v.said.includes('c17_rs_gr_b') && v.said.includes('c17_rs_on_b') && v.f.st && v.f.pick === 'b' && v.look.B === true && v.look.A === false && /Lay the survey before the council in the embassy/.test(v.obj));
await ev(() => { const s = T.look().site; T.stand({ x: s.x - 2.6, z: s.z - 2.6 }, s); T.cam({ x: s.x + 2.2, y: s.y + 2.3, z: s.z - 6.2 }, { x: s.x, y: s.y + 0.8, z: s.z }); T.run(0.4); });
await shot('stall-after-b.jpg');
await ev(() => T.free());
const e1 = await ev(() => { const r = T.walkIn(); const again = T.walkIn(); return { ...r, again: again.all, head: T.obj() }; });
is('with heat, list, stall and file: the end scene ("Tomorrow we hear him."), c17_done; done exactly once (in again: no end, no left line)', e1, (v) => v.said.includes('c17_ev_end1') && v.said.includes('c17_ev_end6') && v.f.done && v.f.cat === 6 && !v.again.includes('c17_ev_end1') && !v.again.some((k) => /^c17_rs_left/.test(k)) && /hears Vesk tomorrow/.test(v.head));

// ---------------------------------------------------------------- 7. Jory woke (staged in the page)
await ev(() => { const f = game.flags; for (const k of Object.keys(f)) if (/^c17_(wl|st)_/.test(k)) delete f[k]; delete f.c17_done; f.c17_cat = 1; for (const k of ['c17_ev_file', 'c17_ev_solved', 'c17_ev_press']) delete f[k]; f.wk_awake = true; game.story.applyFlags?.(); game.story.refreshCast(); T.out(); T.run(0.5); P.settle(); });
const jIn = await ev(() => { const n0 = T.said.length; T.into('p68_embassy'); return n0; });
await page.waitForFunction(() => T.npc('bl_jory')?.present, null, { timeout: 120000 }).catch(() => {});
const jy = await ev((n0) => { for (let i = 0; i < 40; i++) game.step(0.1); P.settle(); return { said: T.said.slice(n0), jory: T.pos('bl_jory'), grumm: T.pos('zmole1'), obj: T.obj(), f: T.flags(), stars: T.stars(), campaign: !!game.story.inCampaign?.('survey') }; }, jIn);
is('Jory woke (staged wk_awake, the expanded campaign): Jory on the other bench; Mira\'s word names him and Grumm', jy, (v) => v.campaign && !!v.jory && !!v.grumm && v.said.includes('c17_rs_mi2') && !v.said.includes('c17_rs_mi2b') && T_near(v.stars, v.jory, 1.0));
const joE = await ev(() => { const r = T.e('bl_jory', 'c17_rs_jo1'); window.__n0 = r.n0; T.face('bl_jory', -1.7, 0.7); return r.it; });
console.log('Jory by E: the prompt', JSON.stringify(joE));
await shot('testimony-jory.jpg');
const jt = await ev(() => { T.free(); P.settle(); for (let i = 0; i < 6; i++) game.step(0.1); P.settle(); return { said: T.said.slice(window.__n0), f: T.flags(), obj: T.obj() }; });
is('Jory\'s testimony (Ballastra\'s bottom row): 1 of 3', jt, (v) => v.said.includes('c17_rs_jo1') && v.said.includes('c17_rs_jo2') && v.f.t === 2 && /1 of 3/.test(v.obj));
const jl = await ev(() => { game.flags.c17_wl_t = 1 | 2 | 4; game.updateObjective(); const iso = (() => { T.out(); T.run(0.5); const n = T.npc('p68_isolt'); if (!n?.present) return null; T.stand({ x: n.pos.x + 0.9, z: n.pos.z + 1.2 }, n.pos); const n0 = T.said.length; game.story.talk(n); P.settle(); return T.said.slice(n0); })();
  T.into('p68_embassy'); T.run(1); P.settle(); const m = T.talk('mira'); return { iso, m, f: T.flags() }; });
is('with three (Grumm and Ondine staged): Isolt is not asked (her own lines); Mira\'s list names Jory (c17_wl_by jory)', jl, (v) => (v.iso === null || !v.iso.some((k) => /^c17_rs_is/.test(k))) && v.m.said.includes('c17_rs_mi_l1') && !v.m.said.includes('c17_rs_mi_l1b') && v.f.wl && v.f.by === 'jory');

// ---------------------------------------------------------------- the one line for each thing left (by the code)
const keys = await ev(() => { const f = game.flags, rs = T.rs(), keep = { ...f }, out = {};
  for (const [n, h, l, s] of [['hls', 0, 0, 0], ['h', 0, 1, 1], ['ls', 1, 0, 0], ['l', 1, 0, 1], ['s', 1, 1, 0], ['none', 1, 1, 1]]) { f.c17_heat_done = !!h; f.c17_wl_done = !!l; f.c17_st_done = !!s; out[n] = [rs.leftKey(), rs.complete()]; }
  for (const k of ['c17_heat_done', 'c17_wl_done', 'c17_st_done']) f[k] = keep[k];
  const h = game.hero.pos, at = { x: h.x, y: h.y, z: h.z }, room = game.room; out.here = [rs.place('zmole1') !== undefined, rs.place('bl_jory') !== undefined];
  game.room = null; h.set(2400, 0, 0); out.away = [rs.place('zmole1'), rs.place('bl_jory')]; game.room = room; h.set(at.x, at.y, at.z); return out; });
is('by the code (staged flags): Amaru\'s line names what is left; complete only with heat, list and stall; Grumm and Jory placed on the island, left to their own chapters with Twinsen away (Zeelich)', keys, (v) => v.hls[0] === 'c17_rs_left_hls' && v.h[0] === 'c17_ev_heatfirst' && v.ls[0] === 'c17_rs_left_ls' && v.l[0] === 'c17_rs_left_l' && v.s[0] === 'c17_rs_left_s' && v.none[1] === true && !v.s[1] && v.here[0] && v.here[1] && v.away[0] === undefined && v.away[1] === undefined);

// ---------------------------------------------------------------- 8. an old save already at c17_done
const SD = await stage({ ...BASE, c17_cat: 6, c17_ev_file: true, c17_ev_solved: true, c17_done: true }, 'p68');
await ev(() => { window.__wantStall = true; });
const Ld = await reopen(null);
await ready(['zmole1']);
const od = await ev(() => { const w = T.walkIn(); return { ...w, items: T.items() }; });
is('an old save at c17_done (no restore flag): loads done; in the hall no left line and no end again; the list is open to do', { Ld, od }, (v) => v.Ld.state === 'play' && v.od.f.done && !v.od.all.some((k) => /^c17_rs_left|^c17_ev_end/.test(k)) && v.od.all.includes('c17_rs_mi1') && /hears Vesk tomorrow/.test(v.od.obj) && /0 of 3/.test(v.od.obj));

// ---------------------------------------------------------------- 9. ?ch1718=old on S2
const Lo = await reopen(S2, '?nocine&ch1718=old');
await page.waitForFunction(() => game.scene.getObjectByName('p68kits'), null, { timeout: 180000 }).catch(() => {});
const off = await ev(() => { T.run(2); P.settle(); return { state: game.state, look: T.look(), stall: !!game.scene.getObjectByName('rs17stall0'), book: !!game.scene.getObjectByName('rs17list'), items: T.items().filter((i) => /^c17/.test(i)), obj: T.obj() }; });
is('?ch1718=old: the save loads; no stall, no book; no restore item or step', { Lo, ...off }, (v) => (v.state === 'play' || v.state === 'dialog') && !v.stall && !v.book && v.items.length === 0 && !/water list|market stall/i.test(v.obj));

await browser.close();
process.exitCode = done() ? 1 : 0;
