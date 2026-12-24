// CH17-COUNCIL (docs/lba-maturity/CH17-COUNCIL.md): chapter 17's opening, one probe. Automated runtime only (SwiftShader).
//   1. a save in the free roam after the ending, the morning come (the envoy at home, no letter): the envoy's new place
//      inside the front door (clear of the spawn, of the room's colliders, and apart from Twinsen on the game camera's
//      screen); on the island, the embassy in its scaffolding (and the far view from Citadel scaffolded)
//   2. the letter, then the ferry from Citadel harbour (travel.js travelTo, its film skipped by ?nocine): c17_arrived; the
//      scaffolding gone, the far view finished; the step and the star on the embassy's door; the envoy's pier line
//   3. into the hall by its door: the card, the council in session (twelve turns, each member's own), the members at
//      their chairs; after it c17_council_open, the two threads (the objective, the stars, the journal's section); a
//      member talked to again
//   4. a save made in the hall with the council not yet opened (a scene cut short): loads, and the council plays again
//   5. the council's save under ?ch1718=old and under ?principal68=old: nothing of it
// Pictures (deviceScaleFactor 1): captures/ch17council/. SERVE=1 answers this checkout's files by request routing.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/ch17council/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const shot = async (name) => (await ev(() => game.renderer.render()), page.screenshot({ path: OUT + name, type: 'jpeg', quality: 88 }));

const helpers = () => ev(() => {
  const G = window.game; G.testFreeze = true;
  window.T = {
    said: [],
    talkAll(max = 400) { for (let i = 0; i < max && (G.state === 'dialog' || G.cutscene); i++) { const s = document.querySelector('#dialog .text')?.textContent, w = document.querySelector('#dialog .name')?.textContent || ''; const l = T.said.at(-1); if (s && l?.w === w && (s.startsWith(l.s) || l.s.startsWith(s))) { if (s.length > l.s.length) l.s = s; } else if (s) T.said.push({ w, s }); if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.05); },
    npc: (id) => G.npcs.find((n) => n.def.id === id),
    obj: () => { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
    stars: () => G.story.markers().filter((m) => m.kind === 'star').map((m) => [Math.round(m.x * 10) / 10, Math.round(m.z * 10) / 10]),
    ep: () => G.story.chapters.find((c) => c.key === 'home'),
  };
});
// the title's Continue path over the save in hand (as tests/p68-saves.mjs load)
const load = () => ev(async () => {
  const G = game; G.testFreeze = false; G.startContinue();
  const t0 = performance.now();
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) {
    await new Promise((r) => setTimeout(r, 200));
    if (G.state === 'dialog' || G.cutscene) break;   // (a scene of the story's on the load: the caller reads it)
  }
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
  c3_turned: true, c3_done: true, c3_veskHelped: false, ep_dinner: true, ep_free: true, c17_flare: true, c17_morning: true };

// ---------------------------------------------------------------- 0. a save in the free roam, the morning come
await open(page, '?nocine');
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
await helpers();
await ev((B) => { const G = game; T.talkAll(); for (const k of Object.keys(G.flags)) if (/^c17_/.test(k)) delete G.flags[k]; Object.assign(G.flags, B); G.hero.hasBall = true; if (G.room) G.exitRoom({ x: -112, z: 45, a: -1.9 }, true, true); G.step(0.3); G.save(false); }, BASE);
await open(page, '?nocine');
await helpers();
is('the free-roam save (the morning come, no letter) loads to play', await load(), (v) => v.state === 'play');
await page.waitForFunction(() => T.npc('c17_envoy') && T.npc('c17_mayor'), null, { timeout: 60000 });
// (whatever greets a load (a line of Arthur's, the magic toasts) is read and let fade before the pictures)
await ev(() => { const G = game; for (let i = 0; i < 6; i++) { T.talkAll(); for (let k = 0; k < 20; k++) G.step(0.25); } T.talkAll(); });

// ---------------------------------------------------------------- 1a. the envoy at home: clear of the door's spawn
const door = await ev(async () => {
  const G = game; G.enterRoom('house', null, true, true); for (let i = 0; i < 30; i++) G.step(0.05);
  T.talkAll(); G.story.refreshCast(); for (let i = 0; i < 20; i++) G.frame(1 / 30, false);
  const n = T.npc('c17_envoy'), sp = G.rooms.house.spawn, h = G.hero;
  // the nearest of the room's colliders to his feet (0 inside one)
  let near = 99;
  for (const c of G.physics.colliders || G.physics.list || []) {
    if (c.type !== 'box' || Math.hypot(c.x - n.pos.x, c.z - n.pos.z) > 6 || (c.top ?? 9) < 0.15) continue;
    const dx = n.pos.x - c.x, dz = n.pos.z - c.z, cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0), lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
    near = Math.min(near, Math.hypot(Math.max(Math.abs(lx) - c.hw, 0), Math.max(Math.abs(lz) - c.hd, 0)));
  }
  // on the game's own camera: Twinsen on the spawn, the envoy, their heads apart on the screen (px)
  const C = G.camera, V = C.position.constructor, px = (p) => { const v = new V(p.x, p.y + 1.1, p.z).project(C); return [(v.x + 1) * 480, (1 - v.y) * 270]; };
  const a = px(h.pos), b = px(n.pos);
  return { room: G.room?.id, present: !!n.present, fromSpawn: +Math.hypot(n.pos.x - sp.x, n.pos.z - sp.z).toFixed(2), hero: +Math.hypot(h.pos.x - sp.x, h.pos.z - sp.z).toFixed(2), near: +near.toFixed(2), screen: +Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(0), heroPx: a.map(Math.round), envPx: b.map(Math.round) };
});
is('the envoy at home: 2 m or more from the door\'s spawn (it was 0.9 m), clear of the room\'s colliders, apart from Twinsen on the game camera', door, (v) => v.room === 'house' && v.present && v.fromSpawn >= 2 && v.hero < 0.3 && v.near >= 0.25 && v.screen >= 80);
await shot('envoy-door.jpg');   // (the game's own camera, Twinsen just in at the door)

// ---------------------------------------------------------------- 1b. the island before the landing: the embassy scaffolded
const scaf = await ev(async () => {
  const G = game; G.regions.ensure('p68', 'ch17council');
  for (let i = 0; i < 300 && !G.regions.built('p68'); i++) await new Promise((r) => setTimeout(r, 200));
  const R = G.regions.built('p68'), d = R.p68.embDoor;
  G.enterRoom('p68', { x: d.x + 6, z: d.z + 9, a: Math.PI + 0.5 }, true, true); for (let i = 0; i < 40; i++) G.step(0.05);
  G.story.decorate(); for (let i = 0; i < 10; i++) G.step(0.05); T.talkAll();
  const m = G.scene.getObjectByName('embassy17scaffold'), far = G.scene.getObjectByName('embassy17');
  return { room: G.room?.id, has: !!m, vis: !!m?.visible, tris: m ? m.geometry.attributes.position.count / 3 : 0, cols: R.colliders.length, farTris: far ? far.geometry.attributes.position.count / 3 : 0 };
});
is('on the island before the landing: the embassy in scaffolding (one mesh, shown); the far view from Citadel scaffolded too', scaf, (v) => v.room === 'p68' && v.has && v.vis && v.tris > 200 && v.tris < 2000 && v.farTris > 800);
await page.waitForFunction(() => game.scene.getObjectByName('p68kits'), null, { timeout: 120000 }).catch(() => {});
await ev(() => { const G = game, R = G.regions.built('p68'), d = R.p68.embDoor, V = G.camera.position.constructor, y = R.H(d.x, d.z);
  G.camRig.override = { pos: new V(d.x + 11, y + 5.2, d.z + 13.5), look: new V(d.x + 0.8, y + 2.6, d.z - 3.2) };
  for (let i = 0; i < 40; i++) G.frame(1 / 30, false); });
await shot('embassy-scaffold.jpg');
await ev(() => { game.camRig.override = null; });

// ---------------------------------------------------------------- 2. the letter, the ferry, the landing
const arrive = await ev(async () => {
  const G = game; G.exitRoom({ x: -112, z: 45, a: -1.9 }, true, true); for (let i = 0; i < 10; i++) G.step(0.05);
  G.flags.c17_letter = true; G.story.refreshCast(); G.updateObjective();
  const TR = await import('/src/game/travel.js'), P = G.travel.points;
  G.testFreeze = false; TR.travelTo(G, P.p68_pier, P.citadel_ferry);
  const t0 = performance.now();
  while ((G.trans || G.cine || G._loadingAreas || G.room?.id !== 'p68' || G.state !== 'play') && performance.now() - t0 < 120000) { await new Promise((r) => setTimeout(r, 200)); if (G.cine) G.cine.skip?.(); if (G.state === 'dialog') G.input.taps.add('KeyE'); }
  const st = { state: G.state, trans: !!G.trans };
  G.testFreeze = true; for (let i = 0; i < 20; i++) G.step(0.05);
  const R = G.regions.built('p68'), m = G.scene.getObjectByName('embassy17scaffold'), far = G.scene.getObjectByName('embassy17');
  return { st, room: G.room?.id, arrived: !!G.flags.c17_arrived, scaffold: !!m?.visible, farTris: far ? far.geometry.attributes.position.count / 3 : 0, obj: T.obj(), stars: T.stars(), door: [Math.round(R.p68.embDoor.x * 10) / 10, Math.round(R.p68.embDoor.z * 10) / 10] };
});
is('the ferry from Citadel harbour lands on the island: c17_arrived; the scaffolding gone, the far view finished', arrive, (v) => v.room === 'p68' && v.arrived && !v.scaffold && v.farTris > 0 && v.farTris < scaf.farTris);
is('then the step "the joint council sits in the embassy\'s hall" and the star on its door', arrive, (v) => /embassy's hall/.test(v.obj) && v.stars.some(([x, z]) => Math.hypot(x - v.door[0], z - v.door[1]) < 0.5));
await page.waitForFunction(() => T.npc('c17_envoy')?.present, null, { timeout: 30000 }).catch(() => {});
const pier = await ev(() => { const G = game, n = T.npc('c17_envoy'); T.said = []; if (n?.present) { G.story.talk(n); T.talkAll(); } return { said: T.said.map((x) => x.s), at: n ? [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)] : null }; });
is('the envoy on the pier points to the embassy\'s hall', pier, (v) => v.said.some((s) => /embassy's hall/.test(s)));
await ev(() => { const G = game; G.save(false); window.__arrived = localStorage.getItem('lba3_save_v1'); });

// ---------------------------------------------------------------- 3. into the hall: the council
const inside = await ev(() => {
  const G = game, R = G.regions.built('p68'), d = R.p68.embDoor, h = G.hero;
  h.pos.set(d.x, G.physics.groundAt(d.x, d.z, 10), d.z); h.prevPos?.copy?.(h.pos);
  for (let i = 0; i < 30 && G.room?.id !== 'p68_embassy'; i++) G.step(0.1);
  return { room: G.room?.id };
});
is('walking in at the embassy\'s door: the hall', inside, (v) => v.room === 'p68_embassy');
await page.waitForFunction(() => ['c17_envoy', 'c17_mayor', 'c17_esmer', 'mira', 'chair', 'councilB'].every((id) => T.npc(id)?.present), null, { timeout: 60000 }).catch(() => {});
const seated = await ev(() => {
  const G = game, E = G.regions.built('p68_embassy'), out = {};
  for (let i = 0; i < 12 && G.state === 'play'; i++) G.step(0.1);
  for (const [id, k] of [['c17_mayor', 'seat0'], ['mira', 'seat1'], ['chair', 'seat2'], ['councilB', 'seat3'], ['c17_esmer', 'seat4'], ['c17_envoy', 'seat5']]) {
    const n = T.npc(id), s = E.npcSpots[k];
    out[id] = n ? { present: !!n.present, d: +Math.hypot(n.pos.x - s.x, n.pos.z - s.z).toFixed(2), anim: n.placed?.anim ?? null, y: +n.pos.y.toFixed(2) } : null;
  }
  return { seats: out, card: document.querySelector('#chapter')?.textContent.replace(/\s+/g, ' ').trim(), state: G.state, cut: !!G.cutscene };
});
is('the six at the table: seated on their chairs (Mira, the mayor, Sela, the envoy), the two in robes to the ground standing behind theirs', seated, (v) => Object.values(v.seats).every((s) => s && s.present && s.d < 0.9) && ['mira', 'c17_mayor', 'councilB', 'c17_envoy'].every((id) => v.seats[id].anim === 'sit') && ['chair', 'c17_esmer'].every((id) => v.seats[id].anim == null));
is('the chapter\'s card: "Chapter 6 / Two Worlds, One Table / The Joint Council" (BIGCH-2412)', seated, (v) => /Chapter 6/.test(v.card) && /Two Worlds, One Table/.test(v.card) && /The Joint Council/.test(v.card));
// the first line, after the card (game time), and a picture of the council in session
await ev(() => { const G = game; for (let i = 0; i < 90 && G.state !== 'dialog'; i++) G.step(0.05); });
await ev(() => { const G = game; for (let i = 0; i < 6; i++) G.frame(1 / 30, false); });
await shot('council-first-line.jpg');
await ev(() => { const G = game, E = G.regions.built('p68_embassy'), c = E.npcSpots.seat2, sp = E.npcSpots.speaker, V = G.camera.position.constructor;
  window.__ov = G.camRig.override; G.camRig.override = { pos: new V(sp.x + 3.6, 3.1, sp.z + 2.2), look: new V(c.x, 0.9, c.z + 0.6) };
  for (let i = 0; i < 20; i++) G.frame(1 / 30, false); });
await shot('council-session.jpg');
await ev(() => { game.camRig.override = window.__ov || null; });
const council = await ev(() => { const G = game; T.said = []; T.talkAll(); for (let i = 0; i < 10; i++) G.step(0.05);
  const sec = G.story.journal().find((s) => /Joint Council/.test(s.title));
  return { said: T.said, open: !!G.flags.c17_council_open, heat: G.flags.c17_heat, cat: G.flags.c17_cat, obj: T.obj(), state: G.state, section: sec ? { title: sec.title, lines: sec.lines.map((l) => [l.key, l.done]) } : null }; });
console.log('council lines', council.said.length, JSON.stringify(council.said.map((x) => x.w + ': ' + x.s.slice(0, 48))));
is('the council in session: twelve turns, each of the six speaks, Twinsen asks for the first break', council, (v) => v.said.length === 12 && ['Mayor Bertol', 'Councillor Sela', 'Delegate Vatta', 'Councillor Amaru', 'Mira', 'Envoy Zuri'].every((w) => v.said.some((x) => x.w === w)) && v.said.some((x) => /first break/.test(x.s)));
is('it names both threads: the Library\'s heat column (the first break) and Merrow\'s catalogue; and why Vesk waits', council.said, (v) => v.some((x) => /heat column/.test(x.s)) && v.some((x) => /catalogue/.test(x.s)) && v.some((x) => /hear Vesk/.test(x.s)));
is('after it: c17_council_open, the threads at their first step, the council\'s objective with both, the journal\'s "6. The Joint Council"', council, (v) => v.open && v.heat === 1 && v.cat === 1 && v.state === 'play' && /harbour row/.test(v.obj) && /catalogue/.test(v.obj) && v.section?.title === '6. The Joint Council' && v.section.lines.length === 3);
const again = await ev(() => { const G = game, out = {}; for (const id of ['mira', 'c17_mayor']) { T.said = []; G.story.talk(T.npc(id)); T.talkAll(); out[id] = T.said.map((x) => x.s); }
  const R = G.regions.built('p68');
  { const e = G.room.exits.find((x) => x.room === 'p68') || G.room.exits[0]; G.hero.pos.set(e.x, 0, e.z); G.hero.prevPos?.copy?.(G.hero.pos); for (let i = 0; i < 30 && G.room?.id === 'p68_embassy'; i++) G.step(0.1); }
  for (let i = 0; i < 10; i++) G.step(0.05);
  return { ...out, room: G.room?.id, stars: T.stars(), break1: [Math.round(R.p68.break1.x * 10) / 10, Math.round(R.p68.break1.z * 10) / 10], lib: [Math.round(R.p68.libDoor.x * 10) / 10, Math.round(R.p68.libDoor.z * 10) / 10] }; });
is('a member talked to again: one line of their own (Mira: the heat column; the mayor: his promise)', again, (v) => v.mira.length === 1 && /heat column/.test(v.mira[0]) && v.c17_mayor.length === 1 && /promised/.test(v.c17_mayor[0]));
is('outside again: the stars on the pipe\'s first break and on the Library\'s door', again, (v) => v.room === 'p68' && v.stars.some(([x, z]) => Math.hypot(x - v.break1[0], z - v.break1[1]) < 0.5) && v.stars.some(([x, z]) => Math.hypot(x - v.lib[0], z - v.lib[1]) < 0.5));
const keepOpen = await ev(() => { game.save(false); return localStorage.getItem('lba3_save_v1'); });

// ---------------------------------------------------------------- 4. a save in the hall, the council not opened yet
await ev(() => { const G = game; const R = G.regions.built('p68'), d = R.p68.embDoor; delete G.flags.c17_council_open; delete G.flags.c17_heat; delete G.flags.c17_cat;
  G.hero.pos.set(d.x, G.physics.groundAt(d.x, d.z, 10), d.z); for (let i = 0; i < 30 && G.room?.id !== 'p68_embassy'; i++) G.step(0.1);
  G.ch17test = true; G.save(false); });
await open(page, '?nocine');
await helpers();
const L4 = await load();
await page.waitForFunction(() => game.state === 'dialog' || game.cutscene || game.flags.c17_council_open, null, { timeout: 90000 }).catch(() => {});
const resume = await ev(() => { const G = game; for (let i = 0; i < 200 && G.state === 'play' && !G.cutscene; i++) G.step(0.1); T.said = []; T.talkAll(); return { room: G.room?.id, said: T.said.length, open: !!G.flags.c17_council_open, state: G.state }; });
is('a save in the hall before the council had opened loads there, and the council plays again to its end', { L4, ...resume }, (v) => v.L4.room === 'p68_embassy' && v.room === 'p68_embassy' && v.said === 12 && v.open && v.state === 'play');

// ---------------------------------------------------------------- 5. the switches, on the council's save
for (const [qs, label] of [['?nocine&ch1718=old', '?ch1718=old'], ['?nocine&principal68=old', '?principal68=old']]) {
  await ev((v) => localStorage.setItem('lba3_save_v1', v), keepOpen);
  await open(page, qs);
  await helpers();
  const L = await load();
  const off = await ev(() => { const G = game; for (let i = 0; i < 20; i++) G.step(0.1);
    const ep = T.ep(), mira = T.npc('mira'), hall = G.regions.built('p68_embassy');
    return { state: G.state, room: G.room?.id ?? 'citadel', mayor: !!T.npc('c17_mayor')?.present, miraPlace: ep.c17.place('mira'), miraInHall: !!(mira?.present && hall && Math.hypot(mira.pos.x - hall.center.x, mira.pos.z - hall.center.z) < 8),
      scaffold: !!G.scene.getObjectByName('embassy17scaffold'), obj: T.obj(), section: G.story.journal().some((s) => /Joint Council/.test(s.title)), cine: !!G.cine }; });
  is(`${label}: the council's save loads; no council (no mayor, Mira where the game had her), no scaffolding made, no council objective or journal section`, { L, ...off }, (v) => (v.state === 'play' || v.state === 'dialog') && !v.mayor && v.miraPlace === undefined && !v.miraInHall && !/catalogue|harbour row/.test(v.obj) && !v.section && !v.scaffold);
}

await browser.close();
process.exitCode = done() ? 1 : 0;
