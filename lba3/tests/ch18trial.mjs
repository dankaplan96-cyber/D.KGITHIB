// CH18-TRIAL (docs/lba-maturity/CH18-TRIAL.md): chapter 18 part 1, the hearing, one probe. Automated runtime only
// (SwiftShader). People are talked to by P.talk (walked to, E) unless a line says otherwise; menus are picked by a click.
//   0. a hall save at "Tomorrow we hear him." (c17_done, no c18 flag: an old save), a new game (expanded campaign)
//      WITHOUT Jory's wake and with Vesk left to the guards, no cell visit: the rest step, the envoy's star, the Hint
//   1. the envoy: the rest's menu; the morning (card, the benches, Vesk between his guards, Zoé and Arthur seated)
//   2. Amaru before Vesk: "Vesk first"; Vesk: the morning talk, the hearing opened (c18_open), Vesk to his place
//      → save S1 reloaded (mid-chapter): the same step, nothing said again
//   3. the testimonies in another order than the opening names them: the figures (Sela), who paid (Zoé, the fallback),
//      the drill (the guard); Amaru between them names the next; with three: the last word's menu
//   4. Cancel, then Amaru again: the menu; → save S2 (all heard, no plea). Accuse: 'prison'; out of the hall: Vesk to
//      his cell, the cell's journal line kept
//   5. S2 + the cell visit staged (ep_vcell): repair asked: 'repair'; Vesk at the water counter after
//   6. S2 with the plea saved (defend) before a load: the verdict plays on walking in: 'partial'
//   7. staged: Jory woke and Vesk was pulled clear: Wenna and Jory on the front bench; their testimony; Vesk's own
//   8. S1 under ?ch18=old: loads; no benches, no hearing, Vesk not in the hall; the save's c18 flags untouched
// Also, by the code: verdictOf for every evidence and plea.
// Pictures (1280 x 720, deviceScaleFactor 1): captures/ch18trial/. SERVE=1 answers this checkout's files by request routing.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/ch18trial/', import.meta.url));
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
  const key = (s) => Object.keys(I18N.STR.en).find((k) => /^(c18_|c17_|h18|ep_)/.test(k) && I18N.t(k) === s) || s;
  window.T = {
    said: [], C18,
    hookSay() { if (G._t18) return; G._t18 = true; const s0 = G.say.bind(G); G.say = (name, text, ...r) => { T.said.push(...(Array.isArray(text) ? text : [text]).map(key)); return s0(name, text, ...r); }; },
    npc: (id) => G.npcs.find((n) => n.def.id === id),
    pos: (id) => { const n = T.npc(id); return n?.present ? { x: Math.round(n.pos.x * 100) / 100, z: Math.round(n.pos.z * 100) / 100, sit: n.forceAnim === 'sit' || undefined } : null; },
    obj: () => { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
    stars: () => G.story.markers().filter((m) => m.kind === 'star').map((m) => [Math.round(m.x * 10) / 10, Math.round(m.z * 10) / 10]),
    near: (a, p, r = 0.9) => !!p && a.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < r),
    R: () => G.regions.built('p68')?.p68,
    hall: () => G.regions.built('p68_embassy'),
    // the hall's frame (as story/ch18trial.js: x across, z from the table to the door)
    W(x, z) { const s = T.hall().npcSpots.speaker; return { x: s.x + x, z: s.z - 1.85 + z }; },
    c18: () => G.story.chapters.find((c) => c.key === 'home').c17.c18,
    flags: () => { const f = G.flags; return { on: !!f.c18_on, open: !!f.c18_open, t: f.c18_t | 0, plea: f.c18_plea || null, v: f.c18_verdict || null, done: !!f.c18_done, drill: f.c18_drill || null, paid: f.c18_paid || null, file: f.c18_file || null, hook: C18.c18Verdict(f) }; },
    benches: () => { const b = T.hall()?.c18benches, m = G.scene.getObjectByName('c18benches'); return { on: !!b?.on, mesh: !!m, visible: !!m?.visible, kids: m?.children.length || 0 }; },
    journal: () => { const J = G.story.journal(); const s = J.find((x) => /Judgement/.test(x.title)); return { title: s?.title || null, keys: s ? s.lines.map((l) => l.key) : [], home: (J.find((x) => x.chapter === 'home')?.lines || []).map((l) => l.key) }; },
    stand(p, at) { const h = G.hero, y = G.physics.groundAt(p.x, p.z, (G.room && !G.room.outdoor ? 0 : G.regions.built('p68').H(p.x, p.z)) + 2.5); h.pos.set(p.x, y, p.z); h.prevPos?.copy?.(h.pos); h.vy = 0; h.onGround = true; if (at) h.angle = Math.atan2(at.x - p.x, at.z - p.z); G.camRig?.snap?.(); for (let i = 0; i < 6; i++) G.step(0.05); const it = G.findInteractable(); return it ? { kind: it.kind, label: it.label, id: it.npc?.def?.id } : null; },
    talk(id) { const n0 = T.said.length; const r = P.talk(id); P.settle(); for (let i = 0; i < 6; i++) G.step(0.1); P.settle(); return { r: r.r, said: T.said.slice(n0), state: G.state }; },
    run(s) { for (let i = 0; i < s * 10; i++) G.step(0.1); },
    cam(from, look) { T.view = { from, look }; },
    aim() { const v = T.view; if (!v) return; const C = G.renderer.camera || G.camera; C.position.set(v.from.x, v.from.y, v.from.z); C.lookAt(v.look.x, v.look.y, v.look.z); C.fov = 55; C.updateProjectionMatrix(); C.updateMatrixWorld(); },
    free() { T.view = null; },
    // CH18-POLISH: the after-verdict picture. The shot, not the game, is moved: P.talk leaves Twinsen wherever his last
    // walk ended (in the repair and partial runs at (0.8, 1.36), between Vesk and the first guard, where no camera
    // shows all three past him); he is stood in the aisle where the morning put him, facing the table, and the camera
    // looks from the aisle's left over the lectern. A second of play, then what the picture is judged by: Vesk held
    // facing the table (Twinsen is within 3.2 m of him there), the objective panel up, no sightline through Twinsen
    verdictView() {
      T.stand(T.W(-0.6, 2.3), T.W(0, -1.4));
      const a = T.W(-1.9, 2.3), b = T.W(1.4, 0.5), from = { x: a.x, y: 2.6, z: a.z }; T.cam(from, { x: b.x, y: 1.0, z: b.z }); T.run(1.0);
      const v = T.npc('vesk'), h = G.hero.pos, d = Math.atan2(Math.sin(v.angle - v.targetAngle), Math.cos(v.angle - v.targetAngle));
      const hid = ['vesk', 'vc_guard', 'c18_guard'].filter((id) => { const n = T.npc(id); if (!n?.present) return false;
        const tx = n.pos.x - from.x, tz = n.pos.z - from.z, L = Math.hypot(tx, tz), u = ((h.x - from.x) * tx + (h.z - from.z) * tz) / (L * L);
        if (u <= 0 || u >= 1) return false;
        const side = Math.hypot(from.x + tx * u - h.x, from.z + tz * u - h.z), y = from.y + (n.pos.y + 1.2 - from.y) * u - h.y;
        return side < 0.45 && y < 1.85; });
      return { off: Math.round(d * 100) / 100, pinned: v.pinY != null, obj: !!G.hud.objShown, hid, hero: { x: Math.round(h.x * 100) / 100, z: Math.round(h.z * 100) / 100 } };
    },
    hint() { const H = G.story.h613, h = H.sync(); if (!h) return null; const tx = (l) => (Array.isArray(l) ? I18N.t(l[0], l[1]) : I18N.t(l)); return { id: h.id, dir: tx(h.dir), place: h.place ? tx(h.place) : null, sol: h.sol ? tx(h.sol) : null, mark: !!h.mark }; },
    into() { const d = T.R().embDoor; G.hero.pos.set(d.x, G.physics.groundAt(d.x, d.z, G.regions.built('p68').H(d.x, d.z) + 2.5), d.z); G.hero.prevPos?.copy?.(G.hero.pos); for (let i = 0; i < 30 && G.room?.id !== 'p68_embassy'; i++) G.step(0.1); return G.room?.id; },
    out() { G.enterRoom('p68', null, true, true); for (let i = 0; i < 20; i++) G.step(0.05); return G.room?.id; },
    // E on a person from a stance before them; the lines read until `until` is on screen
    e(id, until) { const n = T.npc(id), a = n.angle ?? 0, it = T.stand({ x: n.pos.x + Math.sin(a) * 1.2, z: n.pos.z + Math.cos(a) * 1.2 }, n.pos); const n0 = T.said.length; P.tap('KeyE', 0.1);
      for (let i = 0; i < 14 && G.state === 'dialog' && T.said[T.said.length - 1] !== until; i++) { P.tap('KeyE', 0.12); for (let k = 0; k < 4; k++) G.step(0.05); }
      for (let i = 0; i < 50; i++) G.step(0.05); return { it, n0 }; },
    // a placed camera on a person's face (well to the side of Twinsen, who stands 1.2 m before them)
    face(id, side = 1.7, h = 0.95) { const n = T.npc(id), a = n.angle ?? 0, sx = Math.sin(a), sz = Math.cos(a), y = n.pos.y; T.cam({ x: n.pos.x + sx * 1.9 + sz * side, y: y + h + 0.5, z: n.pos.z + sz * 1.9 - sx * side }, { x: n.pos.x, y: y + h, z: n.pos.z }); },
    menu: () => { const el = document.querySelector('#shop'); return el && !el.classList.contains('hidden') ? { state: G.state, title: el.querySelector('h2')?.textContent, items: [...el.querySelectorAll('.item span')].map((s) => s.textContent) } : null; },
    // read the lines on screen to the end (a menu after them stays up)
    read() { const n0 = T.said.length; P.settle(); for (let i = 0; i < 10; i++) G.step(0.1); P.settle(); return T.said.slice(n0); },
  };
  T.hookSay();
});
const load = () => ev(async () => {
  const G = game; G.testFreeze = false; G.startContinue();
  const t0 = performance.now();
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) { await new Promise((r) => setTimeout(r, 200)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); if (G.state === 'shop') break; }
  G.testFreeze = true; for (let i = 0; i < 6; i++) G.step(0.05);
  return { state: G.state, room: G.room?.id ?? 'citadel' };
});
// (until: a flag; the stepping stops once it is set, so a picture after it is taken as soon after as the others are:
//  CH18-POLISH, verdict-partial.jpg had stepped 20 s on, past the objective panel's 5 s)
const ready = async (who = ['chair', 'councilB', 'c17_envoy', 'mira'], until = null) => {
  await page.waitForFunction(() => game.scene.getObjectByName('p68kits'), null, { timeout: 180000 }).catch(() => {});
  await page.waitForFunction((w) => w.every((id) => game.npcs.some((n) => n.def.id === id && n.present)), who, { timeout: 120000 }).catch(() => {});
  await ev((u) => { const G = game, stop = () => u && G.flags[u]; for (let i = 0; i < 4 && !stop(); i++) { if (G.state !== 'shop') P.settle(); for (let k = 0; k < 20 && !stop(); k++) G.step(0.25); } if (G.state !== 'shop') P.settle(); }, until);
};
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
  c17_ev_mw: true, c17_ev_card: true, c17_ev_bk: 7, c17_ev_halfA: true, c17_ev_halfB: true, c17_ev_route: 'order', c17_ev_press: true, c17_ev_solved: true, c17_ev_file: true, p68_hq_open: true,
  c17_done: true };
const stage = (flags, room) => ev(async ({ B, room }) => {
  const G = game; P.settle();
  for (const k of Object.keys(G.flags)) if (/^(c17_|c18_|p68_)/.test(k) || k === 'wk_awake' || k === 'ep_vcell') delete G.flags[k];
  Object.assign(G.flags, B); G.hero.hasBall = true;
  G.regions.ensure('p68', 'ch18trial');
  for (let i = 0; i < 600 && !G.regions.built('p68'); i++) await new Promise((r) => setTimeout(r, 200));
  G.enterRoom(room, null, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
  G.save(false);
  return localStorage.getItem('lba3_save_v1');
}, { B: flags, room });
const reopen = async (save, q = '?nocine') => { if (save) await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, q); await helpers(); return load(); };
// a save string with some flags changed (the save is plain JSON: main.js snapshot)
const withFlags = (save, add) => { const o = JSON.parse(save); Object.assign(o.flags, add); return JSON.stringify(o); };
const W = (x, z) => ev(({ x, z }) => T.W(x, z), { x, z });

// CH18-POLISH: each verdict's picture: Vesk faces the table, the objective panel is on screen, nobody is hidden by Twinsen
const verdictLook = (v, r) => is(`the ${v} verdict's picture: Vesk held facing the council table; the objective panel up; Vesk and both guards in sight past Twinsen`, r, (x) => x.pinned && Math.abs(x.off) < 0.25 && x.obj && x.hid.length === 0);

// ---------------------------------------------------------------- 0. an old save at c17_done, in the hall
await open(page, '?nocine');
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
await helpers();
const S0 = await stage({ ...BASE }, 'p68_embassy');
is('an old save at c17_done (no c18 flag) loads to play in the hall', await reopen(null), (v) => v.state === 'play' && v.room === 'p68_embassy');
await ready();
const h0 = await ev(() => ({ f: T.flags(), obj: T.obj(), stars: T.stars(), env: T.pos('c17_envoy'), vesk: T.pos('vesk'), hint: T.hint(), b: T.benches(), j: T.journal(), campaign: !!game.story.inCampaign?.('survey') }));
is('the rest step under chapter 17\'s head ("hears Vesk tomorrow" + tell Envoy Zuri); a star on the envoy; the Hint: the envoy; nothing of the trial yet', h0, (v) => /hears Vesk tomorrow/.test(v.obj) && /tell Envoy Zuri/.test(v.obj) && T_near(v.stars, v.env) && v.hint?.id === 'c18:z' && !!v.hint.sol && !v.f.on && !v.b.visible);
is('the journal: a section "6. The Judgement" with the rest line; Vesk is not in the hall', h0, (v) => /^6\. The Judgement/.test(v.j.title || '') && v.j.keys[0] === 'c18_j_rest' && (!v.vesk || Math.hypot(v.vesk.x - v.env.x, v.vesk.z - v.env.z) > 30));
function T_near(a, p, r = 0.9) { return !!p && a.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < r); }

// ---------------------------------------------------------------- 1. the envoy, the rest, the morning
const r1 = await ev(() => { const r = T.talk('c17_envoy'); return { ...r, menu: T.menu() }; });
is('Envoy Zuri: the bunk upstairs, then a menu "The hearing" with one choice (Cancel is "not yet")', r1, (v) => v.said.includes('c18_env_ask') && v.menu?.items?.length === 1 && /hearing/i.test(v.menu.title));
const nm = await ev(() => T.said.length);
await page.click('#shop .item[data-i="0"]');
await page.waitForFunction(() => game.npcs.some((n) => n.def.id === 'vesk' && n.present) && game.npcs.some((n) => n.def.id === 'c18_guard' && n.present), null, { timeout: 120000 }).catch(() => {});
const m1 = await ev((n0) => { const s = T.read(); return { said: T.said.slice(n0), f: T.flags(), obj: T.obj(), b: T.benches(), vesk: T.pos('vesk'), g1: T.pos('vc_guard'), g2: T.pos('c18_guard'), zoe: T.pos('zoe'), arthur: T.pos('arthur'), stars: T.stars(), hint: T.hint(), card: document.querySelector('#chapter h2')?.textContent, num: document.querySelector('#chapter small')?.textContent, M: T.W(0.9, 2.5), room: game.room?.id }; }, nm);
is('the morning: the small card "The Judgement" (BIGCH-2412: a part of the sixth), the narrator, Zoé (no Jory: she will say what the list did); c18_on', m1, (v) => v.f.on && v.card === 'The Judgement' && !v.num && v.said.includes('c18_narr') && v.said.includes('c18_zoe_mb') && v.room === 'p68_embassy');
is('the second row of benches shown, colliders on; Vesk inside the door between two council guards; Zoé and Arthur on the front bench, seated', m1, (v) => v.b.on && v.b.visible && v.b.kids > 0 && v.vesk && Math.hypot(v.vesk.x - v.M.x, v.vesk.z - v.M.z) < 0.6 && v.g1 && v.g2 && v.zoe?.sit && v.arthur?.sit);
is('the step: speak with Vesk; a star on him; the Hint: Vesk', m1, (v) => /Speak with Vesk/.test(v.obj) && T_near(v.stars, v.vesk) && v.hint?.id === 'c18:v');
await ev(() => { const a = T.W(0.4, -0.6), b = T.W(0.2, 3.2); T.cam({ x: a.x, y: 2.3, z: a.z }, { x: b.x, y: 0.9, z: b.z }); T.run(0.3); });
await shot('morning.jpg');
await ev(() => T.free());

// ---------------------------------------------------------------- 2. Amaru first, then Vesk: the hearing opened
const o1 = await ev(() => { const a = T.talk('chair'); const b = T.talk('vesk'); T.run(3); P.settle(); return { a, b, f: T.flags(), obj: T.obj(), vesk: T.pos('vesk'), D: T.W(1.35, 0.5), hint: T.hint(), stars: T.stars(), g1: T.pos('vc_guard') }; });
is('Amaru before Vesk: "Vesk first, Twinsen."; nothing opens', o1, (v) => v.a.said.includes('c18_ch_wait') && !v.a.said.includes('c18_ch_o1'));
is('Vesk: the morning talk (left to the guards: his collar), Amaru opens on three matters, Sela on the survey; c18_open', o1, (v) => ['c18_tw_m1', 'c18_vk_m1l', 'c18_tw_m2', 'c18_vk_m2', 'c18_ch_o1', 'c18_ch_o2', 'c18_se_o'].every((k) => v.b.said.includes(k)) && v.f.open);
is('Vesk at his place before the table; the three matters in the step (the drill: the guard; who paid: Zoé; the figures: Sela); the Hint: the guard; a star on the guard', o1, (v) => v.vesk && Math.hypot(v.vesk.x - v.D.x, v.vesk.z - v.D.z) < 0.8 && /the council guard who brought him up/.test(v.obj) && /Zoé, who saw the list/.test(v.obj) && /Councillor Sela/.test(v.obj) && v.hint?.id === 'c18:dg' && T_near(v.stars, v.g1));
const S1 = await ev(() => { game.save(false); return localStorage.getItem('lba3_save_v1'); });
const L1 = await reopen(S1);
await ready(['chair', 'councilB', 'vesk', 'zoe']);
const s1 = await ev(() => ({ said: [...T.said], f: T.flags(), obj: T.obj(), vesk: T.pos('vesk'), D: T.W(1.35, 0.5), zoe: T.pos('zoe'), b: T.benches() }));
is('the save mid-chapter (the hearing open, nothing heard) loads to the same: Vesk at his place, Zoé on her bench, the benches up, nothing said again', { L1, ...s1 }, (v) => v.L1.state === 'play' && v.L1.room === 'p68_embassy' && v.f.open && v.f.t === 0 && v.vesk && Math.hypot(v.vesk.x - v.D.x, v.vesk.z - v.D.z) < 0.8 && !!v.zoe && v.b.visible && !v.said.some((k) => /^c18_(narr|ch_o1|vk_m)/.test(k)));

// ---------------------------------------------------------------- 3. the testimonies: the figures, who paid, the drill
const fE = await ev(() => { const r = T.e('councilB', 'c18_se_f2'); window.__n0 = r.n0; T.face('councilB', 1.6, 1.0); return r.it; });
console.log('Sela by E: the prompt', JSON.stringify(fE));
await shot('testimony-figures.jpg');
const f1 = await ev(() => { T.free(); const s = T.read(); const said = T.said.slice(window.__n0); const c = T.talk('chair'); return { said, c, f: T.flags(), obj: T.obj() }; });
is('the figures first (Sela): page for page, his copy stops at "Not both."; Vesk: figures, not opinions; Mira: the only line about people', f1, (v) => ['c18_tw_f', 'c18_se_f1', 'c18_se_f2', 'c18_vk_f', 'c18_mi_f'].every((k) => v.said.includes(k)) && v.f.t === 4 && v.f.file === 'all');
is('Amaru between testimonies: the next matter and who can speak to it (the drill: the guard beside him)', f1, (v) => v.c.said.includes('c18_ch_left_dg'));
const zE = await ev(() => { const r = T.e('zoe', 'c18_zoe_p1'); window.__n0 = r.n0; T.face('zoe', -1.6, 0.75); return r.it; });
console.log('Zoé by E: the prompt', JSON.stringify(zE));
await shot('testimony-paid.jpg');
const z1 = await ev(() => { T.free(); T.read(); return { said: T.said.slice(window.__n0), f: T.flags(), j: T.journal() }; });
is('who paid (Zoé, where Jory did not wake): the ships took only the list; Vesk: someone had to choose; Sela notes it', z1, (v) => ['c18_tw_pz', 'c18_zoe_p1', 'c18_zoe_p2', 'c18_vk_pz', 'c18_se_pz'].every((k) => v.said.includes(k)) && v.f.t === 6 && v.f.paid === 'zoe' && v.j.keys.includes('c18_j_pz') && v.j.keys.includes('c18_j_f'));
const gE = await ev(() => { const r = T.e('vc_guard', 'c18_gd_d1'); window.__n0 = r.n0; T.face('vc_guard', 1.6, 1.0); return r.it; });
console.log('the guard by E: the prompt', JSON.stringify(gE));
await shot('testimony-drill.jpg');
const g1 = await ev(() => { T.free(); P.settle(); for (let i = 0; i < 10 && game.state !== 'shop'; i++) { game.step(0.1); if (game.state === 'dialog') P.settle(); } return { said: T.said.slice(window.__n0), f: T.flags(), menu: T.menu() }; });
is('the drill (the guard, no cell visit): the coil, the soup, Sela notes no question about the shield; then Amaru asks for the last word; the menu: three choices', g1, (v) => ['c18_tw_dg', 'c18_gd_d1', 'c18_gd_d2', 'c18_se_dg', 'c18_ch_del1'].every((k) => v.said.includes(k)) && !v.said.includes('c18_gd_d2v') && v.f.t === 7 && v.f.drill === 'guard' && v.menu?.items?.length === 3 && /last word/i.test(v.menu.title));
await shot('choice-menu.jpg');

// ---------------------------------------------------------------- 4. Cancel; Amaru again; S2; accuse → prison
await page.click('#shop .leave');
const c1 = await ev(() => { T.run(0.5); return { st: game.state, f: T.flags(), obj: T.obj(), stars: T.stars(), chair: T.pos('chair'), hint: T.hint() }; });
is('Cancel: back to play, no plea; the step: give Amaru your last word; a star on him; the Hint: Amaru', c1, (v) => v.st === 'play' && !v.f.plea && /last word/.test(v.obj) && T_near(v.stars, v.chair) && v.hint?.id === 'c18:l');
const S2 = await ev(() => { game.save(false); return localStorage.getItem('lba3_save_v1'); });
const c2 = await ev(() => { const r = T.talk('chair'); return { ...r, menu: T.menu() }; });
is('Amaru talked to: "Your last word, Twinsen." and the menu again', c2, (v) => v.said.includes('c18_ch_del2') && v.menu?.items?.length === 3);
const np = await ev(() => T.said.length);
await page.click('#shop .item[data-i="1"]');
const p1 = await ev((n0) => { const s = T.read(); return { said: T.said.slice(n0), f: T.flags(), obj: T.obj(), vesk: T.pos('vesk'), j: T.journal() }; }, np);
is('accuse: Sela "He chose which one", Amaru: he stays in Zeelich\'s council house; c18_verdict prison, c18_done; the hook reads prison', p1, (v) => ['c18_tw_accuse', 'c18_se_vp', 'c18_ch_vp', 'c18_my_vp', 'c18_vk_vp'].every((k) => v.said.includes(k)) && v.f.plea === 'accuse' && v.f.v === 'prison' && v.f.done && v.f.hook === 'prison' && /stays in Zeelich/.test(v.obj));
const vs0 = await ev(() => T.verdictView());
verdictLook('prison', vs0);
await shot('verdict-prison.jpg');
const p2 = await ev(() => { T.free(); const inHall = T.pos('vesk'); const a = T.talk('vesk'); T.out(); T.run(1); P.settle(); const c18 = T.c18(); return { inHall, a, place: c18.place('vesk'), zoe: c18.place('zoe'), j: T.journal(), stars: T.stars(), hint: T.hint() }; });
is('after: Vesk in the hall until Twinsen leaves (his line); out of the hall he is the epilogue\'s again (his cell); the audience home; the journal: the verdict, the cell visit still asked (part 2: the verdict\'s cell line); the Hint (if the coda has none left) is the celebration\'s (part 2) or says where Vesk is now', p2, (v) => !!v.inHall && v.a.said.includes('c18_vk_after_p') && v.place === undefined && v.zoe === undefined && v.j.keys.includes('c18_j_v_prison') && (v.j.home.includes('ep_j_vcell') || v.j.home.includes('c18_j_vcell')) && (!v.hint?.id?.startsWith('c18') || v.hint.id === 'c18fest:z' || (v.hint.id === 'c18:eprison' && /his cell/.test(v.hint.place))));

// ---------------------------------------------------------------- 5. S2 + the cell visit: repair
await reopen(withFlags(S2, { ep_vcell: true }));
await ready(['chair', 'councilB', 'vesk']);
await page.waitForFunction(() => T.menu(), null, { timeout: 60000 }).catch(() => {});
const r5 = await ev(() => ({ menu: T.menu(), said: [...T.said] }));
is('S2 loaded in the hall (all heard, no plea): Amaru asks for the last word by himself; the menu', r5, (v) => v.said.includes('c18_ch_del1') && v.menu?.items?.length === 3);
const nr = await ev(() => T.said.length);
await page.click('#shop .item[data-i="2"]');
const rp = await ev((n0) => { const s = T.read(); return { said: T.said.slice(n0), f: T.flags(), obj: T.obj() }; }, nr);
is('repair (he wrote the coolant-loop note in his cell: ep_vcell): Sela, Mira, Amaru: he works on the shield under both worlds\' eyes; c18_verdict repair', rp, (v) => ['c18_tw_repair', 'c18_se_vr', 'c18_mi_vr', 'c18_ch_vr', 'c18_vk_vr'].every((k) => v.said.includes(k)) && v.f.v === 'repair' && v.f.done && v.f.hook === 'repair' && /under both worlds/.test(v.obj));
const vs1 = await ev(() => T.verdictView());
verdictLook('repair', vs1);
await shot('verdict-repair.jpg');
const rq = await ev(() => { T.free(); T.out(); T.run(1); P.settle(); T.into(); T.run(1); P.settle(); return { vesk: T.pos('vesk'), R: T.W(5.55, 0.6), a: T.talk('vesk'), zoe: T.pos('zoe'), j: T.journal(), hint: T.hint() }; });
is('repair, back in the hall: Vesk behind the water counter with the readings; his line; the audience gone home; the cell visit no longer asked for', rq, (v) => v.vesk && Math.hypot(v.vesk.x - v.R.x, v.vesk.z - v.R.z) < 0.8 && v.a.said.includes('c18_vk_after_r') && (!v.zoe || Math.hypot(v.zoe.x - v.R.x, v.zoe.z - v.R.z) > 30) && v.j.keys.includes('c18_j_v_repair') && !v.j.home.includes('ep_j_vcell'));
is('after the verdict the Hint is not the generic one: the coda\'s if any is left, else where Vesk is now', rq, (v) => !!v.hint && !/^gen:/.test(v.hint.id) && (v.hint.id !== 'c18:erepair' || /water counter/.test(v.hint.place)));

// ---------------------------------------------------------------- 6. S2 with the plea saved before a load: partial
await reopen(withFlags(S2, { c18_plea: 'defend' }));
await ready(['chair', 'councilB', 'vesk', 'c17_esmer'], 'c18_done');
await page.waitForFunction(() => game.flags.c18_done, null, { timeout: 60000 }).catch(() => {});
const q1 = await ev(() => { P.settle(); return { said: [...T.said], f: T.flags(), obj: T.obj(), j: T.journal() }; });
is('a plea saved before a load (defend): the verdict plays on walking in: the council cannot agree, released on conditions; c18_verdict partial; the cell visit (never made) no longer asked for', q1, (v) => ['c18_tw_defend', 'c18_es_vq', 'c18_ch_vq', 'c18_ch_vq2', 'c18_env_vq', 'c18_vk_vq'].every((k) => v.said.includes(k)) && !v.said.includes('c18_ch_del1') && v.f.v === 'partial' && v.f.hook === 'partial' && /released on conditions/.test(v.obj) && v.j.keys.includes('c18_j_v_partial') && !v.j.home.includes('ep_j_vcell'));
const vs2 = await ev(() => T.verdictView());
verdictLook('partial', vs2);
await shot('verdict-partial.jpg');
await ev(() => T.free());

// ---------------------------------------------------------------- 7. staged: Jory woke, Vesk pulled clear
const S3 = withFlags(S1, { wk_awake: true, c3_veskHelped: true });
await reopen(S3);
await ready(['chair', 'councilB', 'vesk']);
await page.waitForFunction(() => ['bl_wenna', 'bl_jory'].every((id) => game.npcs.some((n) => n.def.id === id && n.present)), null, { timeout: 180000 }).catch(() => {});
const j1 = await ev(() => ({ wenna: T.pos('bl_wenna'), jory: T.pos('bl_jory'), grumm: T.pos('zmole1'), obj: T.obj(), hint: T.hint(), F: T.W(2.7, 2.88), campaign: !!game.story.inCampaign?.('survey') }));
is('staged (wk_awake, the expanded campaign; c3_veskHelped): Wenna and Jory on the front bench right of the aisle; the steps name them and Vesk himself; the Hint: Vesk', j1, (v) => v.campaign && v.wenna && v.jory && Math.abs(v.wenna.z - v.F.z) < 0.6 && v.wenna.x > v.F.x - 1.2 && /Wenna and Jory/.test(v.obj) && /let Vesk speak to it himself/.test(v.obj) && v.hint?.id === 'c18:dh');
const j2 = await ev(() => { const w = T.talk('bl_wenna'); const v = T.talk('vesk'); return { w, v, f: T.flags(), j: T.journal() }; });
is('Wenna and Jory: no regulators, the lower row (not the cradles: not his doing); Vesk: one hand on the heat. Vesk himself on the drill: he reads the shield every morning', j2, (v) => ['c18_tw_pj', 'c18_we_p1', 'c18_jo_p1', 'c18_vk_pj', 'c18_se_pj'].every((k) => v.w.said.includes(k)) && ['c18_tw_dh', 'c18_vk_d1', 'c18_vk_d2', 'c18_ch_dh'].every((k) => v.v.said.includes(k)) && v.f.t === 3 && v.f.paid === 'jory' && v.f.drill === 'vesk' && v.j.keys.includes('c18_j_dh'));

// ---------------------------------------------------------------- 9. an old c17_done save with the list never written (the
//    coda optional there, ch17restore.mjs): through the hearing to the verdict; then the list is reachable again
await reopen(withFlags(S2, { c17_wl_intro: false, c17_wl_t: 0, c17_wl_done: false, c17_wl_by: null, c17_st_heard: false, c17_st_pick: null, c17_st_done: false, c18_plea: 'accuse' }));
await ready(['chair', 'councilB', 'vesk', 'mira']);
await page.waitForFunction(() => game.flags.c18_done, null, { timeout: 60000 }).catch(() => {});
const k1 = await ev(() => { P.settle(); const n0 = T.said.length; const a = T.talk('mira'); return { said: T.said.slice(0, n0), a, f: T.flags(), obj: T.obj() }; });
const k2 = await ev(() => { T.free(); T.out(); T.run(1); P.settle(); T.into(); T.run(2); P.settle(); const n0 = T.said.length; const m = T.talk('mira'); return { m, auto: T.said.slice(0, n0), f: T.flags(), obj: T.obj(), hint: T.hint(), stars: T.stars(), wl: !!game.flags.c17_wl_intro }; });
is('an old save with the list never written: the verdict plays (prison) with no coda line breaking in; after it the step "the water list" is back and Mira, talked to, gives her own word on the book', { k1 }, (v) => v.k1.f.v === 'prison' && v.k1.f.done && /water list: hear three families/.test(v.k1.obj) && !v.k1.said.includes('c17_rs_mi1') && v.k1.a.said.includes('c17_rs_mi1'));
is('... walking out and in: Mira\'s word on the book (by herself or talked to), not a hearing line; the Hint and a star are the list\'s, not the generic', k2, (v) => v.wl && ![].concat(v.m?.said || []).some((k) => /^c18_/.test(k)) && /water list/.test(v.obj) && !!v.hint && !/^gen:|^c18:/.test(v.hint.id) && v.stars.length > 0);
await ev(() => T.free());

// ---------------------------------------------------------------- 8. ?ch18=old on S1 (mid-trial)
const Lo = await reopen(S1, '?nocine&ch18=old');
await page.waitForFunction(() => game.scene.getObjectByName('p68kits'), null, { timeout: 180000 }).catch(() => {});
const off = await ev(() => { T.run(2); P.settle(); const h = T.hall(); const sp = h?.npcSpots?.speaker; const v = T.pos('vesk'); return { state: game.state, room: game.room?.id, benches: !!game.scene.getObjectByName('c18benches') || !!h?.c18benches, vesk: v && sp ? Math.hypot(v.x - sp.x, v.z - sp.z) : null, g2: T.pos('c18_guard'), obj: T.obj(), on: game.flags.c18_on, open: game.flags.c18_open, j: T.journal(), hint: T.hint() }; });
is('?ch18=old: the mid-trial save loads; no benches, no hearing, Vesk not in the hall; the step and the Hint are chapter 17\'s end; the save\'s c18 flags untouched', { Lo, ...off }, (v) => (v.state === 'play' || v.state === 'dialog') && !v.benches && (v.vesk === null || v.vesk > 30) && !v.g2 && !/Judgement|Speak with Vesk|Envoy Zuri/.test(v.obj) && /hears Vesk tomorrow/.test(v.obj) && v.on === true && v.open === true && !v.j.title && !v.hint?.id?.startsWith('c18'));

// ---------------------------------------------------------------- by the code: verdictOf
const tab = await ev(() => { const V = T.C18.verdictOf, out = {};
  for (const file of [0, 1]) for (const help of [0, 1]) for (const cell of [0, 1]) for (const plea of ['defend', 'accuse', 'repair']) out[`${file}${help}${cell}${plea}`] = V({ c17_ev_file: !!file, c3_veskHelped: !!help, ep_vcell: !!cell }, plea);
  return out; });
is('verdictOf: without the file always partial; defend partial; accuse prison; repair: repair if he minds the shield (pulled clear, or the cell note), else prison', tab, (v) => Object.entries(v).every(([k, r]) => { const [file, help, cell] = [k[0] === '1', k[1] === '1', k[2] === '1'], plea = k.slice(3);
  if (!file || plea === 'defend') return r === 'partial'; if (plea === 'accuse') return r === 'prison'; return r === (help || cell ? 'repair' : 'prison'); }));

await browser.close();
process.exitCode = done() ? 1 : 0;
