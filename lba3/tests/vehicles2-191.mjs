// (BOAT-BYE 14.12: Doran's boat line is off by default; this suite plays it with ?doranboat=old, tests/boat-bye.mjs checks it is gone)
// VEHICLES2-191 (P191 stage 2; docs/lba-maturity/VEHICLES2-191.md): Hesk's yacht line on Desert Island and Doran's boat
// on Citadel, by input (src/game/vehicles2.js the stops, src/game/story/vehicles2.js the service, src/game/travelfilm.js
// modes 'yacht' and 'boat', modelled on tests/cart-191.mjs).
//   A  the gates. The yacht: nothing at any stop in chapter 4 (after the rope), in chapter 5 before the plan and after
//      Hesk goes to the glider, in chapter 10 on Desert Island; in chapter 5 after the plan and after the story every
//      stop answers E with the line's other stops. The boat: nothing in chapter 1, in chapter 2 once Doran has gone to
//      the spaceport, as Zoé, in chapter 8, in chapter 10; in chapter 2 before and after the story both stops answer.
//      The Holomap's stop names only while a line runs. Every landing clear of the story's people and the residents'
//      round stops; the neighbours (Hesk, the yacht stop's board, the hall's buried door, Dallan at the gate, Doran)
//      keep their own prompts at their own spots.
//   B  rides by input with the journey films on: the yacht's round (Kesh → hall → stand → Kesh) and the boat both ways,
//      the stage walked onto and off by input; each lands him on the stop's landing, on the ground, in no collider,
//      nobody within 0.7 m, in play, nothing of the film left, the owner back as himself, the craft back at its berth;
//      the autosave holds the landing; no new save field (only the owners' first-line flags); the skip (hold E) in a
//      departure and in an arrival; the owner's line the first time from his berth
//   C  Save & quit (the pause menu) at a yacht stop he rode to → reload → Continue: at that stop, on Desert Island, in play
//   D  old saves (tests/fixtures/campaign, format 5) load and play by Continue's own path: chapter 2 (the boat offered),
//      chapter 5 with the yacht left at the camp (brought home to Kesh, the line offered), chapter 8 and chapter 10 on
//      Desert Island (neither line)
//   E  ?vehicles2=old: nothing of either built, no prompt, the yacht left where the save has it
// SHOTS=dir (default captures/vehicles2; 0: none): at deviceScaleFactor 2 each line's stop with its sign, the E list,
// the film, the arrival. SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const SHOTS = process.env.SHOTS === '0' ? null : process.env.SHOTS || 'captures/vehicles2';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const { browser, page } = await launch({ width: 960, height: 540, scale: SHOTS ? 2 : undefined });
const ev = (f, a) => page.evaluate(f, a);
const shot = async (name) => { if (!SHOTS) return; await ev(() => game.renderer.render()); await page.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 240000 }); log('shot ' + name); };

// the chapter states (the flags each needs on top of a new game's)
const ST = {
  ch1: ['well', {}],
  ch2: ['project', { c1_water: true }],
  ch2gone: ['project', { c1_water: true, c1_radio: true, c1_ship: true, c1_errand: true }],
  ch4: ['dig', { c1_water: true, c1_ship: true, c4_started: true, c4_trust: true, c4_rope: true, c4_yacht: 'village' }],
  ch5pre: ['steam', { c1_water: true, c1_ship: true, c4_done: true, c4_rope: true, c4_notebook: true, c4_yacht: 'village', dt_v: 1 }],
  ch5: ['steam', { c1_water: true, c1_ship: true, c4_done: true, c4_rope: true, c4_notebook: true, c4_yacht: 'village', dt_v: 1, c5_planned: true, c5_ferryTaken: true }],
  ch5gl: ['steam', { c1_water: true, c1_ship: true, c4_done: true, c4_rope: true, c4_notebook: true, c4_yacht: 'village', dt_v: 1, c5_planned: true, c5_ferryTaken: true, c5_dug: true, c5_routed: true, c5_radio: true, c5_glider: true }],
  ch8: ['evacuation', { c1_water: true, c1_ship: true, c4_done: true, c5_planned: true, c5_glider: true }],
  ch10: ['network', { c1_water: true, c1_ship: true, c4_done: true, c5_planned: true, c5_glider: true }],
  home: ['home', { c1_water: true, c1_ship: true, c4_done: true, c4_yacht: 'village', c5_planned: true, c5_glider: true, ep_free: true, ep_dinner: true, w4r_found: true }],
};
const helpers = () => {
  const G = game;
  window.VT = {
    // (each state from the same start: the flags a state set before it are taken off first)
    to(key, extra = {}, place = null) {
      const f = G.flags; P.settle();
      if (G.hero.body !== 'twinsen') G.hero.swapBody('twinsen');
      window._f0 ??= { ...f };
      for (const k of Object.keys(f)) if (!(k in window._f0)) delete f[k];
      Object.assign(f, window._f0, { prologueDone: true, intro: true, chapterKey: key, ...extra }); f.chapter = G.story.chapters.findIndex((c) => c.key === key);
      G.hero.hasBall = true;
      if (place === 'desert') { if (G.room?.id !== 'desert') G.enterRoom('desert', { x: 3376, z: 8, a: 0 }, true); }
      else if (place === 'citadel' && G.room) G.exitRoom({ x: -112, z: 41, a: 0 }, true);
      G.story.applyFlags(); G.story.refreshCast(); G.rooms.desert?.ruins?.setDrift?.(!f.c5_dug); G.updateObjective(); G.step(0.3); P.settle();
      return f.chapterKey;
    },
    L: () => G.story.lines,
    stop: (line, id) => G.story.lines.stops(line).find((s) => s.id === id),
    put(x, z, a) { G.hero.pos.set(x, G.physics.groundAt(x, z, G.hero.pos.y + 3), z); G.hero.angle = a; G.step(0.1); P.settle(5); },
    // what E offers standing on a stop's landing, facing its way
    at(line, id) {
      const s = VT.stop(line, id), l = s.landing;
      VT.put(l.x, l.z, l.a);
      const it = G.findInteractable();
      return it?.kind === 'lineStop' ? line + ':' + it.stop.id : (it?.kind ?? null);
    },
    list(line, id) {
      if (VT.at(line, id) !== line + ':' + id) return null;
      window._menuItems = null; P.tap('KeyE', 0.1);
      const title = document.querySelector('#shop h2')?.textContent || null, items = (window._menuItems || []).map((it) => it.stop?.id ?? it.id);
      document.querySelector('#shop .leave')?.click(); G.step(0.2); P.settle();
      return { title, items };
    },
    watch() {
      const R = window._ride, c = G.scene.getObjectByName('filmCraft'), h = G.hero; if (!R) return;
      if (!R.states.includes(G.state)) R.states.push(G.state);
      if (c && G.cine) {
        const hp = h.rig.root.position, cp = c.position;
        if (h.rig.root.visible && Math.hypot(hp.x - cp.x, hp.z - cp.z) < 2.0 && hp.y > cp.y + 0.2) R.seated = true;
        let sk = 0; c.traverse((o) => { if (o.isSkinnedMesh) sk++; }); if (sk) R.crew = true;
        const n = G.npcs.find((q) => q.def.id === R.owner); if (n && n.rig.root.visible) R.ownerSeen = true;
      }
    },
    save: () => { try { return JSON.parse(localStorage.getItem('lba3_save_v1')); } catch { return null; } },
  };
  if (!G._menuSpy) { G._menuSpy = true; const om = G.openMenu; G.openMenu = function (k, items, cb, o) { window._menuItems = items; return om.call(this, k, items, cb, o); }; }
};
await open(page, '?nocine&doranboat=old'); await menu(page, 'new'); await ev(helpers);
const IDS = await ev(() => ({ yacht: VT.L().yacht.map((s) => s.id), boat: VT.L().boat.map((s) => s.id) }));
log('stops', IDS);

// ---------------------------------------------------------------- A: the gates
const offers = (line) => ev(([line, ids]) => Object.fromEntries(ids.map((id) => [id, VT.at(line, id)])), [line, IDS[line]]);
const lists = (line) => ev(([line, ids]) => Object.fromEntries(ids.map((id) => [id, VT.list(line, id)])), [line, IDS[line]]);
const G1 = {};
for (const k of ['ch4', 'ch5pre', 'ch5gl', 'ch10']) { await ev(([k, s]) => VT.to(s[0], s[1], 'desert'), [k, ST[k]]); G1['y_' + k] = await offers('yacht'); }
for (const k of ['ch1', 'ch2gone', 'ch8', 'ch10']) { await ev(([k, s]) => VT.to(s[0], s[1], 'citadel'), [k, ST[k]]); G1['b_' + k] = await offers('boat'); }
await ev(([s]) => { VT.to(s[0], s[1], 'citadel'); game.hero.swapBody('zoe'); }, [ST.ch2]); G1.b_zoe = await offers('boat'); await ev(() => game.hero.swapBody('twinsen'));
const none = (o) => Object.values(o).every((v) => !String(v).startsWith('yacht:') && !String(v).startsWith('boat:') && v !== 'lineStop');
check('A1 nothing offered: the yacht in chapter 4 (after the rope), chapter 5 before the plan and after Hesk goes to the glider, chapter 10; the boat in chapter 1, chapter 2 once Doran has gone, as Zoé, chapter 8, chapter 10',
  Object.values(G1).every(none), G1);
const L2 = {};
for (const [k, s, place, line] of [['y_ch5', ST.ch5, 'desert', 'yacht'], ['y_home', ST.home, 'desert', 'yacht'], ['b_ch2', ST.ch2, 'citadel', 'boat'], ['b_home', ST.home, 'citadel', 'boat']]) {
  await ev(([s, place]) => VT.to(s[0], s[1], place), [s, place]);
  L2[k] = await lists(line);
}
const listOK = (L, line) => IDS[line].every((id) => L[id] && L[id].title && JSON.stringify(L[id].items) === JSON.stringify(IDS[line].filter((x) => x !== id)));
check('A2 open: the yacht in chapter 5 after the plan and after the story, the boat in chapter 2 and after the story: every stop answers E at its landing with the line\'s other stops',
  listOK(L2.y_ch5, 'yacht') && listOK(L2.y_home, 'yacht') && listOK(L2.b_ch2, 'boat') && listOK(L2.b_home, 'boat'), L2);
// the Holomap's names
const mapN = (s, place, region, key) => ev(async ([s, place, region, key]) => { VT.to(s[0], s[1], place); const M = await import('/src/game/mapdraw.js'), { t } = await import('/src/game/i18n.js'); return M.regionPlaces(game, region).filter((p) => p.label === t(key)).length; }, [s, place, region, key]);
const maps = { yCh5: await mapN(ST.ch5, 'desert', 'desert', 'mp_yacht'), yCh4: await mapN(ST.ch4, 'desert', 'desert', 'mp_yacht'), bCh2: await mapN(ST.ch2, 'citadel', 'citadel', 'mp_boat'), bCh8: await mapN(ST.ch8, 'citadel', 'citadel', 'mp_boat') };
check('A0 the Holomap names the stops while a line runs (3 yacht stops in chapter 5, 2 boat stops in chapter 2), none in chapter 4 or chapter 8', maps.yCh5 === 3 && maps.yCh4 === 0 && maps.bCh2 === 2 && maps.bCh8 === 0, maps);
// the landings clear of people and of the residents' round stops
const clearOf = {};
for (const [k, s, place, line] of [['y_ch5', ST.ch5, 'desert', 'yacht'], ['y_home', ST.home, 'desert', 'yacht'], ['b_ch2', ST.ch2, 'citadel', 'boat'], ['b_home', ST.home, 'citadel', 'boat']]) {
  await ev(([s, place]) => VT.to(s[0], s[1], place), [s, place]);
  clearOf[k] = await ev((line) => {
    const G = game, out = {};
    for (const s of VT.L().stops(line)) {
      const l = s.landing; let people = Infinity, stops = Infinity, who = null;
      for (const n of G.npcs) {
        if (!n.present || !n.pos) continue;
        if (n.ambient) for (const q of n.stops || []) stops = Math.min(stops, Math.hypot(q.x - l.x, q.z - l.z));
        else { const d = Math.hypot(n.pos.x - l.x, n.pos.z - l.z); if (d < people) { people = d; who = n.def.id; } }
      }
      const PH = G.physics, inside = PH.near(l.x, l.z).filter((c) => c.enabled !== false && !c.camOnly && c.top > PH.groundAt(l.x, l.z, 5) + 0.3 && PH._inside(c, l.x, l.z, 0.35)).length;
      out[s.id] = { people: +people.toFixed(2), who, stops: +stops.toFixed(2), inside };
    }
    return out;
  }, line);
}
check('A3 every landing clear of the story\'s people and the residents\' round stops (over 1 m) and of colliders (0.35 m round it), with the line open',
  Object.values(clearOf).every((o) => Object.values(o).every((v) => v.people > 1.0 && v.stops > 1.0 && !v.inside)), clearOf);
// the neighbours keep their own prompts at their own spots
await ev(([s]) => VT.to(s[0], s[1], 'desert'), [ST.ch5]);
const nb = await ev(() => {
  const G = game, D = G.rooms.desert, out = {}, face = (x, z, tx, tz, d) => { const a = Math.atan2(tx - x, tz - z); VT.put(tx - Math.sin(a) * d, tz - Math.cos(a) * d, a); const it = G.findInteractable(); return it?.kind === 'npc' ? 'npc:' + it.npc?.def?.id : it?.kind === 'dl_read' ? 'read:' + it.id : it?.kind ?? null; };
  const hk = G.npcs.find((n) => n.def.id === 'hesk'); out.hesk = face(hk.pos.x - 2, hk.pos.z, hk.pos.x, hk.pos.z, 1.3);
  const b = D.kesh.board; out.board = face(b.x - 3, b.z - 1.3, b.x - 0.91 * 1.4, b.z - 0.41 * 1.4, 0.3);
  const dr = D.ruins.door; out.door = face(dr.x, dr.z + 3, dr.x, dr.z, 1.6);
  const dl = G.npcs.find((n) => n.def.id === 'dallan'); out.dallan = face(dl.pos.x - 2, dl.pos.z, dl.pos.x, dl.pos.z, 1.3);
  return out;
});
await ev(([s]) => VT.to(s[0], s[1], 'citadel'), [ST.ch2]);
nb.doran = await ev(() => { const G = game, n = G.npcs.find((q) => q.def.id === 'doran'); VT.put(n.pos.x, n.pos.z - 1.3, 0); const it = G.findInteractable(); return it?.kind === 'npc' ? 'npc:' + it.npc?.def?.id : it?.kind ?? null; });
check('A4 the neighbours keep their prompts: Hesk, the yacht stop\'s board, the hall\'s buried door, Dallan at the post, Doran at his harbour',
  nb.hesk === 'npc:hesk' && nb.board === 'read:board' && nb.door === 'c5drift' && nb.dallan === 'npc:dallan' && nb.doran === 'npc:doran', nb);

// ---------------------------------------------------------------- B: rides by input, the films on
// where he walks up to each stop from (world metres): its land side
await ev(() => { window.APP = { yacht: { kesh: [3372.5, 5.5], hall: [3419.0, 52.0], stand: [3422.5, -10.0] }, boat: { harbour: [-124.3, 46.5], light: [-87.0, 93.0] } }; });
const ride = async (line, from, to, { hold = null, shots = null } = {}) => {
  const r0 = await ev(([line, from, to]) => {
    const G = game, s = VT.stop(line, from), here = () => { const it = G.findInteractable(); return it?.kind === 'lineStop' && it.stop.id === from; };
    // (ISO: put a few metres off the stop on its land side; then the walk up to the stop by input)
    if (!here()) {
      const A = APP[line][from], x = A[0], z = A[1];
      VT.put(x, z, Math.atan2(s.at.x - x, s.at.z - z));
      P.go(s.at.x, s.at.z, { tol: 0.8, run: false, stopWhen: here, maxT: 60 });
    }
    if (!here()) { P.release(); return { fail: 'no prompt at ' + from, near: G.findInteractable()?.kind ?? null, at: [G.hero.pos.x, G.hero.pos.z].map((v) => +v.toFixed(1)) }; }
    window._menuItems = null; P.tap('KeyE', 0.1);
    const i = (window._menuItems || []).findIndex((it) => it.stop?.id === to);
    return { ok: true, i, items: (window._menuItems || []).map((it) => it.stop?.id) };
  }, [line, from, to]);
  if (r0.fail || r0.i < 0) return { ...r0, fail: r0.fail || 'no item ' + to };
  if (shots) { await page.mouse.move(0, 0); await shot(shots + '-2-list'); }
  await ev(([i, owner]) => { window._ride = { n0: game.travel.films.n || 0, kids: game.scene.children.length, states: [], seated: false, crew: false, owner, ownerSeen: false, said: [] }; document.querySelector(`#shop .item[data-i="${i}"]`).click(); }, [r0.i, line === 'yacht' ? 'hesk' : 'doran']);
  // (the owner's first line: answered as a player does, E, noted)
  await ev(() => { const G = game; for (let k = 0; k < 300 && (G.state === 'dialog' || k < 3); k++) { const tx = (document.querySelector('#dialog .text')?.textContent || '').slice(0, 120); if (G.state === 'dialog' && tx && !window._ride.said.includes(tx)) window._ride.said.push(tx); if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } });
  if (shots) {
    await ev(() => { const G = game, F = G.travel.films; for (let k = 0; k < 900; k++) { const e = F.log.at(-1); if (G.cine && e?.part === 'depart' && G.cine.t >= 1.5) break; G.step(1 / 30); VT.watch(); } });
    await shot(shots + '-3-film');
    await ev(() => { const G = game, F = G.travel.films; for (let k = 0; k < 900; k++) { const e = F.log.at(-1); if (G.cine && e?.part === 'arrive' && G.cine.t >= 3.3) break; G.step(1 / 30); VT.watch(); } });
    await shot(shots + '-4-arrival');
  }
  if (hold) {
    await ev((hold) => { const G = game, F = G.travel.films; for (let k = 0; k < 2000; k++) { const e = F.log.at(-1); if (G.cine && e?.part === hold.at && G.cine.t >= hold.t && (F.n || 0) > window._ride.n0) break; G.step(1 / 30); } }, hold);
    await page.keyboard.down('KeyE');
    await ev(() => { for (let i = 0; i < 36; i++) game.frame(1 / 30, false); });
    await page.keyboard.up('KeyE');
    await page.waitForTimeout(700);
  }
  return ev(([line, from, to]) => {
    const G = game, F = G.travel.films, s = VT.stop(line, to), h = G.hero, PH = G.physics, R = window._ride, L = s.landing;
    for (let k = 0; k < 1500 && !(G.state === 'play' && !G.trans && !G.cine); k++) { G.step(1 / 30); VT.watch(); }
    G.step(0.3);
    const parts = F.log.filter((e) => e.n > R.n0), x = h.pos.x, z = h.pos.z, gy = PH.groundAt(x, z, h.pos.y + 0.5);
    const inside = PH.near(x, z).filter((c) => c.enabled !== false && c.top > h.pos.y + 0.3 && (c.bottom == null || c.bottom < h.pos.y + 1.6) && PH._inside(c, x, z, -0.1)).map((c) => [c.type, +c.x.toFixed(1), +c.z.toFixed(1)]);
    let nearest = Infinity, who = null;
    for (const n of G.npcs) { if (!n.present || !n.pos || n === h || !n.rig.root.visible) continue; const d = Math.hypot(n.pos.x - x, n.pos.z - z); if (d < nearest) { nearest = d; who = n.def.id; } }
    const sv = VT.save();
    // (away from its home the craft goes on home after the film, in play, and goes once out of view)
    let k = 0; for (; k < 600 && G.scene.getObjectByName('lineAway'); k++) G.step(1 / 30);
    const owner = G.npcs.find((n) => n.def.id === R.owner), craft = line === 'yacht' ? G.rooms.desert?.yacht?.group : G.world.fishingBoat;
    return {
      away: { s: +(k / 30).toFixed(1), gone: !G.scene.getObjectByName('lineAway') },
      parts: parts.map((e) => ({ part: e.part, mode: e.mode, from: e.from, to: e.to, len: e.length, t: e.t, skipped: e.skipped })),
      room: G.room?.id ?? 'citadel', state: G.state, trans: !!G.trans, cine: !!G.cine,
      d: +Math.hypot(x - L.x, z - L.z).toFixed(2), dy: +(h.pos.y - gy).toFixed(2), inside, nearest: +nearest.toFixed(2), who,
      heroShown: h.rig.root.visible, hud: !document.querySelector('#hud').classList.contains('hidden'),
      left: ['filmCraft', 'lineAway'].filter((n) => G.scene.getObjectByName(n)), kids: G.scene.children.length - R.kids,
      seated: R.seated, crew: R.crew, ownerSeenInFilm: R.ownerSeen, said: R.said, states: R.states, prompt: G.findInteractable()?.kind ?? null,
      owner: { shown: !!owner?.rig.root.visible, held: !!owner?.controlled, present: !!owner?.present },
      craft: { shown: !!craft?.visible, rope: line === 'boat' ? !G.world.mooring?.hidden : true },
      save: sv ? { d: +Math.hypot(sv.hero.x - L.x, sv.hero.z - L.z).toFixed(2), room: sv.room ?? null, keys: Object.keys(sv).sort().join(','), flags: Object.keys(sv.flags || {}) } : null,
    };
  }, [line, from, to]);
};
const landedOK = (r, room) => !r.fail && r.room === room && r.state === 'play' && !r.trans && !r.cine && r.d < 1.0 && Math.abs(r.dy) < 0.3 && !r.inside.length && r.nearest > 0.7
  && r.heroShown && r.hud && !r.left.length && r.save && r.save.d < 0.6 && (r.save.room ?? 'citadel') === room && r.away.gone && r.owner.shown && !r.owner.held && r.craft.shown && r.craft.rope;
const playedOK = (r, mode) => { const dep = r.parts.find((e) => e.part === 'depart'), arr = r.parts.find((e) => e.part === 'arrive'); return !!dep && !!arr && dep.mode === mode && arr.mode === mode && !dep.skipped && !arr.skipped && dep.t >= dep.len - 0.05 && arr.t >= arr.len - 0.05 && r.seated && r.crew && !r.ownerSeenInFilm; };

// the yacht (chapter 5 after the plan): a stop with its sign, then the round
await ev(([s]) => { VT.to(s[0], s[1], 'desert'); game.travel.films.on = true; game.travel.films.log.length = 0; }, [ST.ch5]);
if (SHOTS) {
  await ev(() => { const G = game, s = VT.stop('yacht', 'hall'), l = s.landing, V = G.camera.position.constructor; VT.put(l.x - 0.4, l.z + 0.9, 2.2);
    G.camRig.override = { pos: new V(l.x - 2.8, G.hero.pos.y + 2.2, l.z + 4.4), look: new V(s.post.x - 0.9, G.hero.pos.y + 1.2, s.post.z) }; for (let i = 0; i < 30; i++) G.frame(1 / 30, false); });
  await shot('vehicles2-yacht-1-stop');
  await ev(() => { game.camRig.override = null; for (let i = 0; i < 10; i++) game.frame(1 / 30, false); });
}
const snap = () => ev(() => { game.save(false); const s = VT.save(); return { keys: Object.keys(s).sort().join(','), flags: Object.keys(s.flags || {}) }; });
const saveY0 = await snap();
const rides = [];
for (const [a, b, first] of [['kesh', 'hall', true], ['hall', 'stand', false], ['stand', 'kesh', false]]) {
  const r = await ride('yacht', a, b, { shots: SHOTS && a === 'kesh' ? 'vehicles2-yacht' : null });
  const ok = landedOK(r, 'desert') && playedOK(r, 'yacht') && (!first || (r.said.some((s) => /flag/i.test(s))));
  rides.push({ a, b, ok, said: r.said });
  log(`yacht ${a}>${b} ${ok ? 'ok' : 'FAIL'}`, ok ? { d: r.d, nearest: r.nearest, who: r.who, len: r.parts.map((e) => e.len), away: r.away.s } : r);
}
check('B1 the yacht\'s round by input (walk up, E, pick): Kesh → hall → stand → Kesh. The films played (he aboard, Hesk at the helm as a copy, the real Hesk unseen meanwhile); he lands on the landing, on the ground, in no collider, nobody within 0.7 m, in play, nothing of the film left, Hesk himself back, the yacht back at its berth; the autosave holds the landing on Desert Island; Hesk\'s first line on the first ride from Kesh',
  rides.every((x) => x.ok), rides);
const saveY1 = await snap();
const sk1 = await ride('yacht', 'kesh', 'stand', { hold: { at: 'depart', t: 0.8 } });
check('B3 skip: holding E as the yacht pulls away ends the journey\'s film; he lands at the stand\'s stop, in play, Hesk and the yacht back', landedOK(sk1, 'desert') && sk1.parts.length === 1 && sk1.parts[0].skipped, sk1);
const sk2 = await ride('yacht', 'stand', 'kesh', { hold: { at: 'arrive', t: 1.0 } });
check('B4 skip: holding E as the yacht comes in to Kesh puts him on its stop at once, in play, Hesk on his own place', landedOK(sk2, 'desert') && sk2.parts.length === 2 && sk2.parts[1].skipped, sk2);

// ---------------------------------------------------------------- C: Save & quit at a yacht stop, Continue
const rc = await ride('yacht', 'kesh', 'hall');
check('C0 the ride to the hall (before Save & quit)', landedOK(rc, 'desert'), rc);
await ev(() => { P.release(); P.settle(); P.tap('Escape', 0.1); });
const reloaded = page.waitForEvent('load', { timeout: +process.env.BOOT_TIMEOUT || 300000 });
await page.click('#pause [data-act="quit"]', { timeout: 60000 });
await reloaded;
await open(page, '?nocine&doranboat=old'); await menu(page, 'continue'); await ev(helpers);
await ev(() => { window.APP = { yacht: { kesh: [3372.5, 5.5], hall: [3419.0, 52.0], stand: [3422.5, -10.0] }, boat: { harbour: [-124.3, 46.5], light: [-87.0, 93.0] } }; });
const cont = await ev(() => { const G = game, l = VT.stop('yacht', 'hall').landing; G.step(0.5); P.settle(); return { room: G.room?.id ?? 'citadel', state: G.state, d: +Math.hypot(G.hero.pos.x - l.x, G.hero.pos.z - l.z).toFixed(2), key: G.flags.chapterKey, prompt: G.findInteractable()?.kind ?? null }; });
check('C1 Save & quit (the pause menu) after a yacht ride → reload → Continue: at the hall\'s stop on Desert Island, in play, the yacht offered there', cont.room === 'desert' && cont.state === 'play' && cont.d < 0.6 && cont.prompt === 'lineStop', cont);

// the boat (after the story; Raph at the lighthouse): its stop and sign, both ways, the stage walked by input
await ev(([s]) => { VT.to(s[0], s[1], 'citadel'); game.travel.films.on = true; }, [ST.home]);
if (SHOTS) {
  await ev(() => { const G = game, s = VT.stop('boat', 'light'), l = s.landing, V = G.camera.position.constructor; VT.put(l.x + 0.1, l.z + 2.6, 2.6);
    G.camRig.override = { pos: new V(l.x + 1.8, G.hero.pos.y + 2.0, l.z - 1.8), look: new V(s.post.x, G.hero.pos.y + 0.9, s.post.z) }; for (let i = 0; i < 30; i++) G.frame(1 / 30, false); });
  await shot('vehicles2-boat-1-stop');
  await ev(() => { game.camRig.override = null; for (let i = 0; i < 10; i++) game.frame(1 / 30, false); });
}
const saveB0 = await snap();
const bRides = [];
for (const [a, b, first] of [['harbour', 'light', true], ['light', 'harbour', false]]) {
  const r = await ride('boat', a, b, { shots: SHOTS && a === 'harbour' ? 'vehicles2-boat' : null });
  const ok = landedOK(r, 'citadel') && playedOK(r, 'boat') && (!first || r.said.some((s) => /nets/i.test(s)));
  bRides.push({ a, b, ok, said: r.said });
  log(`boat ${a}>${b} ${ok ? 'ok' : 'FAIL'}`, ok ? { d: r.d, nearest: r.nearest, who: r.who, len: r.parts.map((e) => e.len), away: r.away.s } : r);
  if (a === 'light') {
    // (Doran by his boat on the leg's tip; back on his own place once he and it are out of view: Twinsen walks off up the
    //  pier and turns his back, the camera with him)
    bRides.at(-1).doran = await ev(() => {
      const G = game, n = G.npcs.find((q) => q.def.id === 'doran'), at0 = [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)], shown0 = n.rig.root.visible;
      VT.put(-125.0, 43.6, Math.PI); for (let k = 0; k < 60; k++) G.step(1 / 30);
      const d = Math.hypot(n.pos.x - n.placed.x, n.pos.z - n.placed.z);
      return { at0, shown0, d: +d.toFixed(2), y: +n.pos.y.toFixed(2) };
    });
  }
}
check('B5 the boat by input both ways (harbour → lighthouse stage → harbour): the films played (he aboard, Doran at the helm as a copy, the real Doran unseen meanwhile), he lands on the landing in play with nothing of the film left, Doran himself back (at the harbour by his boat, then on his own place once out of view), the boat and her bow line back; Doran\'s first line',
  bRides.every((x) => x.ok) && bRides[1].doran?.shown0 && bRides[1].doran?.d < 0.3, bRides);
// the stage walked by input: from the cove's sand onto it and back to the lighthouse's path
const walk = await ev(() => {
  const G = game, s = VT.stop('boat', 'light'), l = s.landing, out = {};
  VT.put(-88.5, 95.5, Math.PI);
  const a = P.go(l.x, l.z + 0.2, { tol: 0.5, run: false, maxT: 40 }); P.release();
  out.on = { r: a?.r, at: [G.hero.pos.x, G.hero.pos.y, G.hero.pos.z].map((v) => +v.toFixed(2)), prompt: G.findInteractable()?.kind ?? null };
  const b = P.go(-100, 97, { tol: 0.8, run: false, maxT: 40 }); P.release();
  out.off = { r: b?.r, at: [G.hero.pos.x, G.hero.pos.y, G.hero.pos.z].map((v) => +v.toFixed(2)) };
  return out;
});
check('B6 the stage by input: from the cove\'s sand onto the stage (the boat offered there, on its deck) and back to the lighthouse\'s path', walk.on.r === 'arrived' && walk.on.prompt === 'lineStop' && walk.on.at[1] > 0.45 && walk.off.r === 'arrived', walk);
const sb = await ride('boat', 'light', 'harbour', { hold: { at: 'arrive', t: 1.0 } });
check('B7 skip: holding E as the boat comes in to the harbour puts him on the pier\'s leg at once; Doran on his own place', landedOK(sb, 'citadel') && sb.parts.length === 2 && sb.parts[1].skipped, sb);
const saveB1 = await snap();
// (c17_flare is CH17-ENTRY's, not the rides': this fixture is past the ending, and an old save past the ending gets the
//  flare the first time he is out by the harbour, which the boat brings him to)
const NOT_RIDES = ['c17_flare'];
const addY = saveY1.flags.filter((k) => !saveY0.flags.includes(k) && !NOT_RIDES.includes(k)), addB = saveB1.flags.filter((k) => !saveB0.flags.includes(k) && !NOT_RIDES.includes(k));
check('B2 no new save field: the save\'s keys the same before and after each line\'s rides; the only flag the rides add is the owner\'s first line (v2_yacht, v2_boat)',
  saveY0.keys === saveY1.keys && saveB0.keys === saveB1.keys && addY.join() === 'v2_yacht' && addB.join() === 'v2_boat', { keys: saveY0.keys, addY, addB });

// ---------------------------------------------------------------- D: old saves load (Continue's own path)
const FIX = 'tests/fixtures/campaign/';
const oldSave = (f) => JSON.parse(fs.readFileSync(FIX + f, 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const olds = {};
for (const f of ['base-04.save.json', 'base-07.save.json', 'new-08-routed.save.json', 'base-11-town.save.json', 'base-13-desert.save.json']) {
  olds[f] = await ev((v) => {
    const G = game; localStorage.setItem('lba3_save_v1', v); G.startContinue();
    for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
    P.settle();
    const L = G.story.lines, st = { v: JSON.parse(v).v, key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', state: G.state, yacht: L.yachtRuns(), boat: L.boatRuns(), c4: G.flags.c4_yacht };
    if (st.state === 'play' && st.room === 'desert') { const Y = G.rooms.desert.yacht; st.parked = [+(Y.x - 3400).toFixed(1), +Y.z.toFixed(1)]; st.offer = VT.at('yacht', 'kesh'); }
    if (st.state === 'play' && st.room === 'citadel') st.offer = VT.at('boat', 'harbour');
    return st;
  }, oldSave(f));
}
check('D1 old saves (format 5) load and play: chapter 2 (the boat offered), chapter 5 with the yacht left at the camp (brought home to Kesh, offered there), chapter 8 and chapter 10 on Desert Island (neither line)',
  Object.values(olds).every((o) => o.state === 'play') && olds['base-04.save.json'].offer === 'boat:harbour'
  && ['base-07.save.json', 'new-08-routed.save.json'].every((f) => olds[f].offer === 'yacht:kesh' && olds[f].c4 === 'village' && olds[f].parked?.[0] === -24)
  && !olds['base-11-town.save.json'].boat && !olds['base-13-desert.save.json'].yacht && !String(olds['base-13-desert.save.json'].offer).startsWith('yacht'), olds);

// ---------------------------------------------------------------- E: the switch off
await open(page, '?nocine&vehicles2=old'); await menu(page, 'new'); await ev(helpers);
const off = await ev(([s5]) => {
  const G = game; VT.to(s5[0], { ...s5[1], c4_yacht: 'camp' }, 'desert');
  const Y = G.rooms.desert.yacht, l = { x: 3375.2, z: 9.4 };
  G.hero.pos.set(l.x, G.physics.groundAt(l.x, l.z), l.z); G.step(0.2);
  return { yacht: G.story.lines.yacht.length, boat: G.story.lines.boat.length, stage: !!G.world.boatStage || !!G.scene.getObjectByName('boatStage'), posts: !!G.scene.getObjectByName('yachtStops'), runs: G.story.lines.yachtRuns(), prompt: G.findInteractable()?.kind ?? null, c4: G.flags.c4_yacht, parked: [+(Y.x - 3400).toFixed(1), +Y.z.toFixed(1)] };
}, [ST.ch5]);
check('E1 ?vehicles2=old: no stop, nothing built (no stage, no posts), no prompt, and the yacht left where the save has it (the camp)', off.yacht === 0 && off.boat === 0 && !off.stage && !off.posts && !off.runs && off.prompt !== 'lineStop' && off.c4 === 'camp' && off.parked[0] === -8, off);

const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
