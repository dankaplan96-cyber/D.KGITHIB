// CH17-HEAT (docs/lba-maturity/CH17-HEAT.md): the heat to the harbour row, one probe. Automated runtime only (SwiftShader).
//   0. a save on Principal Island after the council has opened (c17_council_open, c17_heat 1), made in a new game
//   1. the first break, the column's joint: the star on it, its step; before the joint, the junction's wheel turns and
//      the pipe is cold (one line), turned back; then the joint lined up by the player's own E: c17_h1, c17_heat 2, the
//      broken piece swapped for the mended, the covers' front runs down to the junction, the star and the step move on,
//      the Hint's three tiers for the new step
//   2. the junction, the wrong orders: the harbour wheel first (the heat goes up the vent: a line, no flow on), turned
//      back; the vent shut first (dammed: a line, the gauge in the red); a save made there and loaded again resumes
//      dammed; then the harbour wheel opens it: c17_heat 3, the front runs on to the row's gap
//   3. the gap looked at without the length (a line, nothing changes), the length taken from the quay (the pocket, the
//      star to the gap), fitted: c17_heat_done once, c17_heat 4, the posts and the row's panes warm, the step to the hall,
//      the journal's line; nothing at the breaks offers itself any more; Mira's word at the table, once
//   4. the draw calls at one fixed camera on the junction (on), and under ?ch1718=old on the same save: none of it
// Pictures (deviceScaleFactor 1): captures/ch17heat/. SERVE=1 answers this checkout's files by request routing.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/ch17heat/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
page.setDefaultTimeout(1800000);
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const shot = async (name) => (await ev(() => game.renderer.render()), page.screenshot({ path: OUT + name, type: 'jpeg', quality: 88 }));

const helpers = () => ev(async () => {
  const G = window.game; G.testFreeze = true;
  const I18N = await import('/src/game/i18n.js');
  const key = (s) => Object.keys(I18N.STR.en).find((k) => /^(c17_|h17_)/.test(k) && I18N.t(k) === s) || s;
  window.T = {
    said: [],
    // what is said, as its keys where it is one of ours (the box's text read whole, once per line)
    hookSay() { if (G._t17) return; G._t17 = true; const s0 = G.say.bind(G); G.say = (name, text, ...r) => { T.said.push(...(Array.isArray(text) ? text : [text]).map(key)); return s0(name, text, ...r); }; },
    npc: (id) => G.npcs.find((n) => n.def.id === id),
    obj: () => { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
    stars: () => G.story.markers().filter((m) => m.kind === 'star').map((m) => [Math.round(m.x * 10) / 10, Math.round(m.z * 10) / 10]),
    L: () => G.regions.built('p68')?.p68?.heat,
    ep: () => G.story.chapters.find((c) => c.key === 'home'),
    near: (a, p, r = 0.6) => !!p && a.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < r),
    flags: () => { const f = G.flags; return { h: f.c17_heat, h1: !!f.c17_h1, hv: f.c17_hv, sec: !!f.c17_hsec, h3: !!f.c17_h3, done: !!f.c17_heat_done, told: !!f.c17_heat_told }; },
    // stood on a spot, turned toward a point, still (the stage); then what the game offers there
    stand(p, at) { const h = G.hero, y = G.physics.groundAt(p.x, p.z, G.regions.built('p68').H(p.x, p.z) + 2.5); h.pos.set(p.x, y, p.z); h.prevPos?.copy?.(h.pos); h.vy = 0; h.onGround = true; if (at) h.angle = Math.atan2(at.x - p.x, at.z - p.z); G.camRig?.snap?.(); for (let i = 0; i < 6; i++) G.step(0.05); const it = G.findInteractable(); return it ? { kind: it.kind, label: it.label } : null; },
    // the player's own E on what is offered, the act played out, every line read
    // (CLOSEUP-613 wave 2: E at a junction wheel opens the close-up on it: that wheel turned there by the screen's key, its
    //  caption counted as said (its key), then Esc; a set junction closes it itself and the line is said in play)
    press() { const n0 = T.said.length; P.tap('KeyE', 0.1); if (G.closeup613) { const c = P.cu(); if (c.caption) T.said.push(c.caption[1]); P.cuClose(); } for (let i = 0; i < 24 && G.hero.actT > 0; i++) G.step(0.1); P.settle(); for (let i = 0; i < 4; i++) G.step(0.1); return T.said.slice(n0); },
    run(s) { for (let i = 0; i < s * 10; i++) G.step(0.1); },
    cam(from, look) { const V = G.camera.position.constructor; G.camRig.override = { pos: new V(from.x, from.y, from.z), look: new V(look.x, look.y, look.z) }; for (let i = 0; i < 20; i++) G.frame(1 / 30, false); },
    calls() { const r = G.renderer.renderer; r.info.autoReset = false; r.info.reset(); G.renderer.render(); const c = r.info.render.calls; r.info.autoReset = true; return c; },
    hint() { const H = G.story.h613, h = H.sync(); if (!h) return null; const tx = (l) => (Array.isArray(l) ? I18N.t(l[0], l[1]) : I18N.t(l)); return { id: h.id, dir: tx(h.dir), place: h.place ? tx(h.place) : null, sol: h.sol ? tx(h.sol) : null, mark: h.mark }; },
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
  await page.waitForFunction(() => game.scene.getObjectByName('p68kits') && game.scene.getObjectByName('heat17joint_broken'), null, { timeout: 180000 }).catch(() => {});
  await ev(() => { const G = game; for (let i = 0; i < 6; i++) { P.settle(); for (let k = 0; k < 20; k++) G.step(0.25); } P.settle(); T.said = []; });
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

// ---------------------------------------------------------------- 0. the council's save, on the island by the column
await open(page, '?nocine');
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
await helpers();
await ev(async (B) => {
  const G = game; P.settle();
  for (const k of Object.keys(G.flags)) if (/^c17_/.test(k)) delete G.flags[k];
  Object.assign(G.flags, B); G.hero.hasBall = true;
  G.regions.ensure('p68', 'ch17heat');
  for (let i = 0; i < 600 && !G.regions.built('p68'); i++) await new Promise((r) => setTimeout(r, 200));
  const b = G.regions.built('p68').p68.break1;
  G.enterRoom('p68', { x: b.x + 0.5, z: b.z + 3.5, a: Math.PI }, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
  G.save(false);
}, BASE);
await open(page, '?nocine');
await helpers();
is('the council\'s save on the island loads to play', await load(), (v) => v.state === 'play' && v.room === 'p68');
await ready();
const s0 = await ev(() => { const G = game, L = T.L(), S = L?.sites;
  return { has: !!L, covers: L?.covers ?? 0, posts: L?.posts.length ?? 0, westOnly: !!L && L.posts.every((p) => p.x < 5200 - 12) && (() => { const m = L.meshes.panes; if (!m) return false; m.geometry.computeBoundingBox(); return m.geometry.boundingBox.max.x < -12; })(), st: L?.state(), broken: !!G.scene.getObjectByName('heat17joint_broken')?.visible, mended: !!G.scene.getObjectByName('heat17joint_mended')?.visible, obj: T.obj(), stars: T.stars(), j: S && { x: S.jointAt.x, z: S.jointAt.z }, f: T.flags() }; });
is('the line is built with the island: the covers, a post by each west-row door (the row the line reaches; its panes there only), the junction; the joint broken, the heat at the joint only', s0, (v) => v.has && v.covers >= 20 && v.posts >= 3 && v.westOnly && v.broken && !v.mended && v.st.reach === 1 && v.st.front[0] === 0);
is('step 1: the step names the column\'s joint, a star on it', s0, (v) => /first break is at the Library's heat column/.test(v.obj) && T_near(v.stars, v.j));
function T_near(a, p) { return !!p && a.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 0.6); }

// ---------------------------------------------------------------- 1. the first break (and a cold wheel before it)
const cold = await ev(() => { const S = T.L().sites, it = T.stand(S.harbour, S.harbourAt), said = it?.kind === 'c17h_harb' ? T.press() : [], after = T.flags().hv;
  const it2 = T.stand(S.harbour, S.harbourAt), back = it2?.kind === 'c17h_harb' ? T.press() : []; return { it, said, after, back, hv: T.flags().hv, st: T.L().state() }; });
is('before the joint: the junction\'s harbour wheel turns, the pipe is cold (one line, once); turned back, as found', cold, (v) => v.it?.kind === 'c17h_harb' && v.it.label === 'p_valve' && v.said.includes('c17_ht_cold') && v.after === 3 && !v.back.includes('c17_ht_cold') && v.hv === 1 && v.st.reach === 1);
await ev(() => { const S = T.L().sites; T.stand(S.joint, S.jointAt); T.cam({ x: S.jointAt.x + 2.4, y: S.jointAt.y + 1.4, z: S.jointAt.z + 2.6 }, { x: S.jointAt.x - 0.2, y: S.jointAt.y - 0.1, z: S.jointAt.z }); T.run(1.2); });
await shot('break1-before.jpg');
const b1 = await ev(() => { const G = game, S = T.L().sites; G.camRig.override = null; const it = T.stand(S.joint, S.jointAt); let cuJ = null; P.tap('KeyE', 0.1); if (G.closeup613) { cuJ = { title: document.querySelector('#closeup613, .closeup613, [class*=closeup]')?.textContent?.slice(0, 80) ?? true }; P.cu(0, 1); }   // (CH1718-POLISH: the joint's close-up first; its one turn is the act)
  const n0 = T.said.length; for (let i = 0; i < 24 && G.hero.actT > 0; i++) G.step(0.1); P.settle(); for (let i = 0; i < 4; i++) G.step(0.1); const said = T.said.slice(n0); T.run(7);
  return { it, said, cuJ, f: T.flags(), st: T.L().state(), broken: !!G.scene.getObjectByName('heat17joint_broken')?.visible, mended: !!G.scene.getObjectByName('heat17joint_mended')?.visible, obj: T.obj(), stars: T.stars(), jn: { x: S.junction.x, z: S.junction.z },
    // (CH1718-POLISH: with both threads open the Hint is the nearer thread's (epilogue.js hint, CH17-EVIDENCE): at the joint,
    //  by the Library's wall, that is the catalogue's; the heat's own is read where a player would ask for it, at the junction)
    hintAtJoint: T.hint(), hint: (T.stand({ x: S.junction.x + 1.6, z: S.junction.z + 0.6 }, S.junction), T.hint()) }; });
is('the joint lined up by E: c17_h1, c17_heat 2, the mended piece in the broken one\'s place, Twinsen\'s line', b1, (v) => v.it?.kind === 'c17h_joint' && v.said.includes('c17_ht_1') && v.f.h1 && v.f.h === 2 && !v.broken && v.mended);
is('the heat runs down the covers to the junction (the front at its end), and stops there (the vent open)', b1, (v) => v.st.reach === 2 && v.st.front[0] > 60 && v.st.front[1] === 0);
is('step 2: the step names the junction, the star moved to it; at the junction the Hint\'s tiers are for it (at the joint by the Library: the nearer thread\'s, the heat\'s or the catalogue\'s)', b1, (v) => /junction below the upper terrace/.test(v.obj) && T_near(v.stars, v.jn, 1.0) && v.hint?.id === 'c17heat:2' && /vent/.test(v.hint.sol) && /brass/.test(v.hint.sol) && v.hint.mark && ['c17heat:2', 'c17ev:1'].includes(v.hintAtJoint?.id));
await ev(() => { const S = T.L().sites; T.cam({ x: S.jointAt.x + 2.4, y: S.jointAt.y + 1.4, z: S.jointAt.z + 2.6 }, { x: S.jointAt.x - 0.2, y: S.jointAt.y - 0.1, z: S.jointAt.z }); T.run(0.5); });
await shot('break1-after.jpg');

// ---------------------------------------------------------------- 2. the junction: the wrong orders, a save, the right one
const camJ = () => ev(() => { const S = T.L().sites, J = S.junction, y = game.regions.built('p68').H(J.x, J.z); T.cam({ x: J.x - 4.6, y: y + 2.6, z: J.z + 4.2 }, { x: J.x, y: y + 1.0, z: J.z }); });
await ev(() => { const S = T.L().sites; T.stand(S.vent, S.ventAt); for (let i = 0; i < 30; i++) game.step(0.1); });
await camJ(); await ev(() => T.run(1.5)); await camJ();
await shot('break2-before.jpg');
// the draw calls at this camera with the line's meshes shown and hidden, in the same scene (the line's own cost)
const draws = await ev(() => { const hs = []; game.scene.traverse((o) => { if (/^heat17/.test(o.name) && o.visible) hs.push(o); }); const on = T.calls(); hs.forEach((o) => { o.visible = false; }); const off = T.calls(); hs.forEach((o) => { o.visible = true; }); return { on, off, meshes: hs.map((o) => o.name) }; });
console.log('draw calls at the junction camera:', JSON.stringify(draws));
check('the line\'s own draw calls at the junction camera: a handful (at most 12, shadows included)', draws.on - draws.off <= 12, draws);
const w1 = await ev(() => { game.camRig.override = null; const S = T.L().sites, it = T.stand(S.harbour, S.harbourAt), said = T.press(); T.run(3); const a = { it, said, f: T.flags(), st: T.L().state() };
  const it2 = T.stand(S.harbour, S.harbourAt), said2 = T.press(); T.run(1); return { a, back: { it: it2, said: said2, f: T.flags(), st: T.L().state() } }; });
is('wrong order 1: the harbour wheel first, the vent still open: the heat goes up the vent (a line), nothing runs on, the step stays', w1.a, (v) => v.it?.kind === 'c17h_harb' && v.said.includes('c17_ht_vent') && v.f.hv === 3 && v.f.h === 2 && v.st.front[1] === 0);
is('turned back by the same wheel: as found (vent open, line shut)', w1.back, (v) => v.f.hv === 1 && v.f.h === 2 && v.st.reach === 2);
const w2 = await ev(() => { const S = T.L().sites, it = T.stand(S.vent, S.ventAt), said = T.press(); T.run(2); const L = T.L(); return { it, said, f: T.flags(), st: L.state(), needle: +L.meshes.needle.rotation.x.toFixed(2) }; });
is('wrong order 2: the vent shut first, the line still shut: dammed (a line, the gauge toward the red), nothing runs on', w2, (v) => v.it?.kind === 'c17h_vent' && v.said.includes('c17_ht_dam') && v.f.hv === 0 && v.f.h === 2 && v.st.front[1] === 0 && v.needle < -0.8);
// a save made here, dammed, loaded again (kept for ?ch1718=old below)
const keepMid = await ev(() => { game.save(false); return localStorage.getItem('lba3_save_v1'); });
await open(page, '?nocine');
await helpers();
const L2 = await load();
await ready();
const resumed = await ev(() => { const L = T.L(); T.run(1); return { f: T.flags(), st: L?.state(), mended: !!game.scene.getObjectByName('heat17joint_mended')?.visible, broken: !!game.scene.getObjectByName('heat17joint_broken')?.visible, obj: T.obj(), front: L?.state().front }; });
is('a save made at the junction, dammed, loads to the same: the joint mended, both wheels shut, the heat at the junction', { L2, ...resumed }, (v) => v.L2.state === 'play' && v.f.h === 2 && v.f.h1 && v.f.hv === 0 && v.mended && !v.broken && v.st.reach === 2 && v.front[0] > 60 && v.front[1] === 0 && /junction/.test(v.obj));
const b2 = await ev(() => { const S = T.L().sites, it = T.stand(S.harbour, S.harbourAt), said = T.press(); T.run(4); const L = T.L(); return { it, said, f: T.flags(), st: L.state(), needle: +L.meshes.needle.rotation.x.toFixed(2), obj: T.obj(), stars: T.stars(), len: { x: S.length.x, z: S.length.z }, hint: T.hint() }; });
is('the harbour wheel opened, the vent shut: on its way (a line), c17_heat 3, the front runs on toward the row', b2, (v) => v.it?.kind === 'c17h_harb' && v.said.includes('c17_ht_2') && v.f.hv === 2 && v.f.h === 3 && v.st.reach === 3 && v.st.front[1] > 25 && Math.abs(v.needle) < 0.2);
is('step 3: the missing length, the star on it where it lies; the Hint\'s tiers for it', b2, (v) => /length of pipe is missing|missing length of pipe on the quay/.test(v.obj) && T_near(v.stars, v.len) && v.hint?.id === 'c17heat:3' && /quay/.test(v.hint.place) && /fit/.test(v.hint.sol));
await camJ(); await ev(() => T.run(0.6)); await camJ();
await shot('break2-after.jpg');

// ---------------------------------------------------------------- 3. the gap, the length, the row warm
const camG = () => ev(() => { const S = T.L().sites, G0 = S.gapAt; T.cam({ x: G0.x + 3.8, y: G0.y + 1.9, z: G0.z + 3.6 }, { x: G0.x - 0.2, y: G0.y - 0.1, z: G0.z + 1.2 }); });
await ev(() => { const S = T.L().sites; T.stand(S.gap, S.gapAt); T.run(1.5); });
await camG(); await ev(() => T.run(0.8)); await camG();
await shot('break3-before.jpg');
const b3 = await ev(() => { game.camRig.override = null; const S = T.L().sites;
  const it0 = T.stand(S.gap, S.gapAt), look = T.press(), f0 = T.flags();
  const it1 = T.stand({ x: S.length.x + 0.9, z: S.length.z }, S.length), take = T.press(), f1 = T.flags(), items = game.story.items().map((i) => i.id), stars = T.stars(), hint = T.hint();
  const it2 = T.stand(S.gap, S.gapAt), fit = T.press(); T.run(1);
  return { it0, look, f0, it1, take, f1, items, stars, gap: { x: S.gap.x, z: S.gap.z }, hint, it2, fit, f: T.flags(), obj: T.obj() }; });
is('the gap looked at without the length: a line, nothing changes', b3, (v) => v.it0?.kind === 'c17h_gap' && v.it0.label === 'p_look' && v.look.includes('c17_ht_gap') && !v.f0.sec && !v.f0.h3);
is('the length taken from the quay: in the pocket, the star to the gap, the Hint for fitting it', b3, (v) => v.it1?.kind === 'c17h_take' && v.take.includes('c17_ht_take') && v.f1.sec && v.items.includes('c17pipe') && T_near(v.stars, v.gap) && v.hint?.id === 'c17heat:3b');
is('fitted by E: c17_heat_done once, c17_heat 4, a neighbour or Twinsen says it, the step sends him to the council\'s hall', b3, (v) => v.it2?.kind === 'c17h_gap' && v.it2.label === 'p_fit' && v.f.h3 && v.f.done && v.f.h === 4 && v.fit.includes('c17_ht_done') && /tell the council/.test(v.obj));
const warm = await ev(() => { const G = game, L = T.L(); T.run(8); const st = L.state(), S = L.sites;
  const offered = []; for (const p of [S.vent, S.harbour, S.joint, S.gap]) { const it = T.stand(p, p); if (it && /^c17h_/.test(it.kind)) offered.push(it.kind); }
  const n0 = T.said.length; G.story.chapters.find((c) => c.key === 'home').c17.heat.changed(); P.settle(); const again = T.said.slice(n0);
  const sec = G.story.journal().find((s) => /Joint Council/.test(s.title));
  return { st, gems: +L.meshes.gems.material.emissiveIntensity.toFixed(2), panes: !!L.meshes.panes?.visible, paneI: +(L.meshes.panes?.material.emissiveIntensity ?? 0).toFixed(2), offered, again, items: G.story.items().map((i) => i.id), lines: sec?.lines.map((l) => [l.key, l.done]), f: T.flags() }; });
is('the row warm: the posts\' crystals glow, the row\'s windows lit by day, the front at the row', warm, (v) => v.st.reach === 4 && v.st.row > 0.9 && v.gems > 1 && v.panes && v.paneI > 0.9);
is('done exactly once: nothing at the breaks offers itself, a second change says nothing, the length out of the pocket, the journal\'s line', warm, (v) => v.offered.length === 0 && v.again.length === 0 && !v.items.includes('c17pipe') && v.f.done && v.lines?.some(([k, d]) => k === 'c17_j_heat_done' && d) && v.lines?.some(([k, d]) => k === 'c17_j_heat' && d));
await ev(() => { const L = T.L(), H = game.regions.built('p68').H, c = { x: 5200 - 22, z: -2400 + 58.5 };
  const p = L.posts.slice().sort((a, b) => Math.hypot(a.x - L.sites.length.x, a.z - L.sites.length.z) - Math.hypot(b.x - L.sites.length.x, b.z - L.sites.length.z))[0];
  const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  T.stand({ x: p.x + ux * 2.2 + uz * 1.5, z: p.z + uz * 2.2 - ux * 1.5 }, p); T.run(1);
  const y = H(p.x, p.z); T.cam({ x: p.x + ux * 6.5 - uz * 2.5, y: y + 3.0, z: p.z + uz * 6.5 + ux * 2.5 }, { x: p.x - ux * 1.0, y: y + 1.5, z: p.z - uz * 1.0 }); T.run(0.5); });
await shot('harbour-row-warm.jpg');
await camG(); await ev(() => T.run(0.4)); await camG();
await shot('break3-after.jpg');
await ev(() => { const G = game, d = G.regions.built('p68').p68.embDoor; G.camRig.override = null; window.__n0 = T.said.length;
  G.hero.pos.set(d.x, G.physics.groundAt(d.x, d.z, G.regions.built('p68').H(d.x, d.z) + 2.5), d.z); G.hero.prevPos?.copy?.(G.hero.pos); for (let i = 0; i < 30 && G.room?.id !== 'p68_embassy'; i++) G.step(0.1); });
await page.waitForFunction(() => T.npc('mira')?.present, null, { timeout: 60000 }).catch(() => {});
const mira = await ev(() => { const G = game, n0 = window.__n0;
  for (let i = 0; i < 80 && G.state === 'play'; i++) G.step(0.1); P.settle(); const said = T.said.slice(n0); T.run(2); P.settle();
  // (CH1718-POLISH: after her word the water list opens by itself (CH17-RESTORE: Mira on the book, c17_rs_*): that is not her
  //  word said twice. `twice` counts only her word again, or a line that is not the list's opening)
  const more = T.said.slice(n0 + said.length), twice = more.filter((k) => k === 'c17_ht_mira' || !/^c17_rs_/.test(k)).length + said.filter((k) => k === 'c17_ht_mira').length - 1;
  return { room: G.room?.id, said, twice, f: T.flags(), obj: T.obj(), mira: (() => { const n1 = T.said.length; G.story.talk(T.npc('mira')); P.settle(); return T.said.slice(n1); })() }; });
is('back at the table: Mira\'s word, once (c17_heat_told); the step done; talked to, her line follows', mira, (v) => v.room === 'p68_embassy' && v.said.includes('c17_ht_mira') && v.twice === 0 && v.f.told && /The harbour row is warm/.test(v.obj) && (v.mira.includes('c17_rt_mira3') || v.mira.includes('c17_rs_mi_wait')));   // (CH1718-POLISH: with the water list open, CH17-RESTORE's own line for her: she waits for the three families)
await ev((v) => localStorage.setItem('lba3_save_v1', v), keepMid);
await open(page, '?nocine&ch1718=old');
await helpers();
const Lo = await load();
await page.waitForFunction(() => game.scene.getObjectByName('p68kits'), null, { timeout: 180000 }).catch(() => {});
const off = await ev(async () => { const G = game; if (G.room?.id !== 'p68') { G.enterRoom('p68', null, true, true); for (let i = 0; i < 20; i++) G.step(0.05); }
  for (let i = 0; i < 40; i++) G.step(0.1); P.settle();
  const J = { x: 5200 - 16.4, z: -2400 + 16.8 }, y = G.regions.built('p68').H(J.x, J.z); T.cam({ x: J.x - 4.6, y: y + 2.6, z: J.z + 4.2 }, { x: J.x, y: y + 1.0, z: J.z }); T.run(1.5); T.cam({ x: J.x - 4.6, y: y + 2.6, z: J.z + 4.2 }, { x: J.x, y: y + 1.0, z: J.z });
  return { state: G.state, heat: !!G.regions.built('p68')?.p68?.heat, junction: !!G.scene.getObjectByName('heat17junction'), covers: !!G.scene.getObjectByName('heat17covers'), joint: !!G.scene.getObjectByName('heat17joint_broken'), obj: T.obj() }; });
is('?ch1718=old: the save loads; no line, no junction, no covers, no joint of its own (the kit\'s stays in the merge), no council objective', { Lo, ...off }, (v) => (v.state === 'play' || v.state === 'dialog') && !v.heat && !v.junction && !v.covers && !v.joint && !/harbour row/.test(v.obj));
await shot('old-junction.jpg');

await browser.close();
process.exitCode = done() ? 1 : 0;
