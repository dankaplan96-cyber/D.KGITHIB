// CH17-ENTRY (docs/lba-maturity/CH17-ENTRY.md): the way into chapter 17, one probe. Automated runtime only (SwiftShader).
//   1. the ending dinner from the epilogue's start (the chapters before set by flags, as tests/ending-film.mjs), the film
//      skipped: the lights flicker twice (the frame measured darker), Zoé, the flare outside (the evening pinned), the end
//      card; Keep Exploring: free play, the objective's step under the free roam's headline
//   2. out of the house and back in: the knock, the envoy by the door; his talk: the letter's words, the star on the ferry,
//      the ferry to Principal Island open, the envoy at the harbour
//   3. an old save past the ending (no CH17 flags), saved at the harbour: relaunch, Continue: the flare in the dark, back
//      to play; a minute of play: the morning (the envoy waiting at home)
//   4. the embassy's scaffolding seen from the harbour (pictures)
//   5. the same save under ?ch1718=old: nothing of it; a save with the letter under ?principal68=old: the harbour's line
// Pictures (deviceScaleFactor 1): captures/ch17entry/. SERVE=1 answers this checkout's files by request routing.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/ch17entry/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const shot = async (name) => (await ev(() => game.renderer.render()), page.screenshot({ path: OUT + name, type: 'jpeg', quality: 88 }));
const luma = (a, b) => JSON.parse(execFileSync('python3', ['-c', 'import sys,json\nfrom PIL import Image, ImageStat\nprint(json.dumps([round(ImageStat.Stat(Image.open(p).convert("L")).mean[0],1) for p in sys.argv[1:]]))', OUT + a, OUT + b]).toString());

const helpers = () => ev(() => {
  const G = window.game; G.testFreeze = true;
  window.T = {
    said: [],
    talkAll(max = 160) { for (let i = 0; i < max && G.state === 'dialog'; i++) { const s = document.querySelector('#dialog .text')?.textContent; if (s && T.said.at(-1) !== s) T.said.push(s); G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.05); },
    npc: (id) => G.npcs.find((n) => n.def.id === id),
    flags: { prologueDone: true, intro: true, chapter: 11, chapterKey: 'core',
      c1_started: true, c1_done: true, c1_water: true, c1_radio: true, c1_veskGone: true, c1_plan: true, c2_shield: true, c2_veskDown: true,
      c4_pump: true, c4_notebook: true, c4_carving: true, c5_planned: true, c5_vent: true, c5_glider: true,
      c6_trip1: true, c6_trip2: true, c6_up: true, c7_vent: true,
      c8_home: true, c8_gilbert: true, c8_pippa: true, c8_farmer1: true, c8_farmer2: true, c8_farmer3: true, c8_zoeDone: true, c8_vesk: true,
      c9_heard: true, c9_dallan: true, c9_vote: true,
      c10_started: true, c10_okuAsk: true, c10_miraAsk: true, c10_pim: true, c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, c10_done: true,
      c3_turned: true, c3_done: true, c3_veskHelped: false },
    obj: () => { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
    stars: () => G.story.markers().filter((m) => m.kind === 'star').map((m) => [Math.round(m.x * 10) / 10, Math.round(m.z * 10) / 10]),
  };
});
const playTo = (tt) => ev((tt) => { const G = game, c = G.cine; let n = 0; while (G.cine === c && c && c.state === 'run' && c.t < tt && n++ < 2000) G.step(1 / 30, 1 / 30); return c ? +c.t.toFixed(2) : -1; }, tt);

// ---------------------------------------------------------------- 1. the dinner, the flicker, the flare, the card
await open(page, '');
await menu(page, 'new');
await page.waitForFunction(() => game.cine && game.cine.state === 'run', null, { timeout: 300000 });
await ev(() => game.cine.skip());   // (the opening)
await page.waitForFunction(() => !game.cine && game.state === 'play', null, { timeout: 120000 });
await helpers();
// ---------------------------------------------------------------- 0. chapter 16 (core): the hint window, Joe's hint once
const hint = await ev(async () => { const G = game; G.step(0.5); T.talkAll(); Object.assign(G.flags, T.flags); G.hero.hasBall = true;
  const { hintWindow } = await import('/src/game/ch1718.js');
  const out = { key: G.story.cur?.key, win: hintWindow(G.story), said: [] }, joe = T.npc('joe');
  out.joe = !!joe?.present;
  if (out.joe) for (let k = 0; k < 2; k++) { T.said = []; G.story.talk(joe); T.talkAll(); out.said.push(T.said.filter((x) => x.length > 2).join(' / ')); }
  out.flag = !!G.flags.c17_h_joe; return out; });
is('chapter 16: inside the hint window; Joe (if he is about) says the council hint once, then his usual line', hint, (v) => v.key === 'core' && v.win === true && (!v.joe || (v.flag && /both worlds/.test(v.said[0]) && v.said[1] && !/both worlds/.test(v.said[1]))));
await ev(() => { const G = game; G.story.nextChapter();
  for (let i = 0; i < 80 && !G.cine; i++) { if (G.state === 'dialog') T.talkAll(1); else G.step(0.1); } });
await page.waitForFunction(() => game.cine && game.cine.state === 'run' && game.cine.ending, null, { timeout: 300000 });
await ev(() => game.cine.skip());   // (the ending film: its own test is ending-film.mjs)
await page.waitForFunction(() => game.cine && game.cine.c17 && game.cine.state === 'run', null, { timeout: 60000 });
const sc = await ev(() => ({ mode: game.cine.c17.mode, len: game.cine.def.length, subs: game.cine.def.subs.map((s) => s.who + ': ' + s.text) }));
is('after the film: the dinner scene (13 s), Zoé "Did you see that?", Arthur, Twinsen, Zoé', sc, (v) => v.mode === 'dinner' && v.subs[0].endsWith('Did you see that?') && v.subs.length === 4);
await playTo(0.35); await ev(() => { window.__lamp0 = game.rooms.house.lights.map((l) => l.intensity); window.__base0 = game.rooms.house.lights.map((l) => l.userData.base); }); await shot('dinner-lit.jpg');
await playTo(0.6); await shot('dinner-flicker.jpg');
const fl1 = await ev(() => ({ exp: game.renderer.renderer.toneMappingExposure, lamp: Math.max(...game.rooms.house.lights.map((l, i) => l.intensity / (window.__lamp0[i] || 1))) }));
await playTo(0.8); await shot('dinner-lit2.jpg');
await playTo(1.0); const fl2 = await ev(() => game.renderer.renderer.toneMappingExposure); await shot('dinner-flicker2.jpg');
const [lit, dark] = luma('dinner-lit.jpg', 'dinner-flicker.jpg'), [lit2, dark2] = luma('dinner-lit2.jpg', 'dinner-flicker2.jpg');
is('the lights flicker twice: the room\'s lamps at 5 %, the frame measured darker both times', { lit, dark, lit2, dark2, fl1, fl2 }, (v) => v.dark < v.lit * 0.6 && v.dark2 < v.lit2 * 0.6 && v.fl1.lamp < 0.1 && v.fl2 < 0.5);
await playTo(8.6); await shot('flare-dinner.jpg');
const out = await ev(() => { const G = game, F = G.cine.c17.flare; return { room: G.room?.id ?? 'citadel', y: +F.y.toFixed(1), sky: window.LSKY_STATE ?? null, sub: document.querySelector('#cine-sub.show')?.textContent || '' }; });
is('outside: Citadel, the flare high over the sea (from the far island), Twinsen names it', out, (v) => v.room === 'citadel' && v.y > 50 && /distress flare/i.test(v.sub));
await playTo(99);
await page.waitForFunction(() => game.state === 'ending', null, { timeout: 20000 });
const card = await ev(() => ({ state: game.state, flare: game.flags.c17_flare, room: game.room?.id, flareObj: !!game.scene.getObjectByName('c17flare'), exp: game.renderer.renderer.toneMappingExposure, lamps: game.rooms.house.lights.every((l, i) => l.userData.base === window.__base0[i] && (l.intensity > 0 || !window.__lamp0[i])), card: document.querySelector('#ending p')?.textContent.slice(0, 30) }));
is('then the end card as before; flag c17_flare; the flare gone, the house as it was', card, (v) => v.state === 'ending' && v.flare === true && v.room === 'house' && !v.flareObj && v.exp === 1 && v.lamps && /bore still turns/.test(v.card));
const free = await ev(() => { const b = [...document.querySelectorAll('#ending button')].find((x) => x.offsetParent && /explor/i.test(x.textContent)); b?.click(); game.step(0.5); T.talkAll(); return { state: game.state, obj: T.obj(), stars: T.stars() }; });
is('Keep Exploring: free play; the objective keeps "everyone" and adds the step home', free, (v) => v.state === 'play' && /everyone/i.test(v.obj) && /Go home/.test(v.obj));
is('the free roam after the ending is outside the hint window (the hints belong to chapters 9-16)', await ev(async () => { const { hintWindow } = await import('/src/game/ch1718.js'); return { key: game.story.cur?.key, win: hintWindow(game.story) }; }), (v) => v.key === 'home' && v.win === false);

// ---------------------------------------------------------------- 2. the morning, the envoy, the letter, the star
const morning = await ev(() => {
  const G = game, h = G.hero, e = G.room.exits.find((x) => !x.room) || G.room.exits[0];
  h.pos.set(e.x, h.pos.y, e.z); G.step(1.6); T.talkAll();
  const outRoom = G.room?.id ?? 'citadel', d = G.world.houses[0].door;
  h.pos.set(d.x, G.physics.groundAt(d.x, d.z, 5), d.z); for (let i = 0; i < 12 && G.room?.id !== 'house'; i++) { G.step(0.2); T.talkAll(); }
  for (let i = 0; i < 6; i++) G.step(0.2);
  const n = T.npc('c17_envoy'), sp = G.rooms.house.spawn;
  return { outRoom, room: G.room?.id, morning: G.flags.c17_morning, toast: document.querySelector('#toast')?.textContent || [...document.querySelectorAll('.toast')].map((x) => x.textContent).join('|'), envoy: !!n?.present, char: n?.def.char, nearDoor: n ? +Math.hypot(n.pos.x - sp.x, n.pos.z - sp.z).toFixed(2) : -1, obj: T.obj(), stars: T.stars() };
});
is('out of the house and back in: the knock, the envoy (p68Envoy) inside the door', morning, (v) => v.outRoom === 'citadel' && v.room === 'house' && v.morning === true && v.envoy && v.char === 'p68Envoy' && v.nearDoor < 3 && /door at home/.test(v.obj));
await ev(() => { const G = game, n = T.npc('c17_envoy'), f = Math.atan2(n.pos.x - G.hero.pos.x, n.pos.z - G.hero.pos.z);
  const fx = Math.sin(n.angle), fz = Math.cos(n.angle);
  for (let i = 0; i < 6; i++) G.frame(1 / 30, false); void f;
  // (the room's camera rig ignores the override: the camera is set directly, and shot() renders it before any frame runs)
  //  From the room's middle toward him (he stands inside the front door); Twinsen, on the spawn beside him, kept out of the
  //  picture for it and put back after.
  const R = G.rooms.house, dx = R.center.x - n.pos.x, dz = R.center.z - n.pos.z, l = Math.hypot(dx, dz) || 1; void fx; void fz;
  G.hero.rig.root.visible = false;
  const C = G.camera; C.position.set(n.pos.x + (dx / l) * 2.7 - (dz / l) * 0.6, n.pos.y + 1.5, n.pos.z + (dz / l) * 2.7 + (dx / l) * 0.6); C.lookAt(n.pos.x, n.pos.y + 0.95, n.pos.z); window.__fov0 = C.fov; C.fov = 50; C.updateProjectionMatrix(); C.updateMatrixWorld();
  window.__view = ({ fov0: window.__fov0, d: +C.position.distanceTo(n.pos).toFixed(2), scale: +n.rig?.root?.scale?.y?.toFixed?.(2), cen: [R.center.x, R.center.z], at: [+n.pos.x.toFixed(2), +n.pos.z.toFixed(2)] }); });
await shot('envoy-door.jpg'); console.log('envoy-door view', JSON.stringify(await ev(() => window.__view)));
await ev(() => { game.hero.rig.root.visible = true; const C = game.camera; C.fov = window.__fov0; C.updateProjectionMatrix(); });
await ev(() => { game.camRig.override = null; for (let i = 0; i < 4; i++) game.frame(1 / 30, false); });
const letter = await ev(() => {
  const G = game; T.said = []; G.story.talk(T.npc('c17_envoy')); T.talkAll();
  const n = T.npc('c17_envoy'), p = G.travel.points.citadel_ferry, r = G.travel.routes.find((x) => (x.a === 'citadel_ferry' && x.b === 'p68_pier') || (x.b === 'citadel_ferry' && x.a === 'p68_pier'));
  return { said: T.said, letter: G.flags.c17_letter, obj: T.obj(), stars: T.stars(), ferry: [p.x, p.z], route: !!r && r.gate(G.story), envoyAt: n?.present ? [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)] : null, journal: G.story.journal().flatMap((s) => s.lines).filter((l) => /^c17_/.test(l.key)).map((l) => [l.key, l.done]) };
});
is('his talk: the two seals, the letter\'s exact words, why the island went dark, Zoé and Arthur', letter.said, (v) => v.some((s) => s.includes('The council cannot sit in the cold. They ask for the one who was there.')) && v.some((s) => /never joined/.test(s)) && v.some((s) => /be back for dinner/.test(s)) && v.some((s) => /Can I come/.test(s)));
is('after it: c17_letter; the objective and the star on the ferry at Citadel harbour; the ferry to Principal Island open; the envoy at the harbour', letter, (v) => v.letter === true && /Take the ferry/.test(v.obj) && v.stars.some(([x, z]) => Math.hypot(x - v.ferry[0], z - v.ferry[1]) < 0.5) && v.route && v.envoyAt && Math.hypot(v.envoyAt[0] + 111.6, v.envoyAt[1] - 46.4) < 1.5);
const keepLetter = await ev(() => { const G = game; G.save(false); return JSON.stringify(Object.fromEntries(Object.entries(G.flags).filter(([k]) => k.startsWith('c17_')))); });

// ---------------------------------------------------------------- 4. the embassy from the harbour (the same session)
const emb = await ev(() => {
  const G = game, h = G.hero, P = G.travel.points.citadel_ferry;
  if (G.room) { G.exitRoom({ x: P.landing.x, z: P.landing.z, a: -1.9 }, true, true); G.step(0.5); }   // (out of the house first)
  h.pos.set(P.landing.x, G.physics.groundAt(P.landing.x, P.landing.z, 5), P.landing.z); h.angle = -1.9; G.step(0.3);
  const m = G.scene.getObjectByName('embassy17');
  for (let i = 0; i < 30; i++) G.frame(1 / 30, false);
  return { has: !!m, vis: !!m?.visible, tris: m ? m.geometry.attributes.position.count / 3 : 0, room: G.room?.id ?? 'citadel' };
});
is('the far embassy: one mesh, shown in the free roam (chapter 9 on), under 1,200 triangles', emb, (v) => v.has && v.vis && v.tris < 1200 && v.room === 'citadel');
await shot('embassy-harbour-play.jpg');   // (the game's own camera on the quay, looking west)
await ev(() => { const G = game, V = G.camera.position.constructor;
  G.camRig.override = { pos: new V(-117.5, 4.2, 44.5), look: new V(-228, 9, 2) };
  for (let i = 0; i < 30; i++) G.frame(1 / 30, false); });
await shot('embassy-harbour.jpg');
await ev(() => { game.camRig.override = null; for (let i = 0; i < 4; i++) game.frame(1 / 30, false); });

// ---------------------------------------------------------------- 3. an old save past the ending, at the harbour
await ev(() => { const G = game; for (const k of Object.keys(G.flags)) if (k.startsWith('c17_')) delete G.flags[k];
  const h = G.hero; h.pos.set(-112, G.physics.groundAt(-112, 45, 5), 45); G.step(0.3); G.save(false); });
await open(page, '');
await page.click('#btn-continue', { timeout: 180000 });
await helpers();
const old1 = await ev(() => { const G = game; let started = -1; for (let i = 0; i < 120; i++) { G.step(0.1); if (G.state === 'dialog') T.talkAll(); if (G.cine?.c17) { started = +(i * 0.1).toFixed(1); break; } } return { started, flags: Object.keys(G.flags).filter((k) => k.startsWith('c17_')), ck: G.flags.chapterKey, room: G.room?.id ?? 'citadel' }; });
is('old save (no CH17 flags) loads at the harbour: after a few seconds of play, the flare scene', old1, (v) => v.started >= 2 && v.flags.length === 0 && v.ck === 'home' && v.room === 'citadel');
await page.waitForFunction(() => game.cine && game.cine.c17 && game.cine.state === 'run', null, { timeout: 60000 });
await playTo(4.6); await shot('flare-harbour.jpg');
const old2 = await ev(() => ({ mode: game.cine.c17.mode, y: +game.cine.c17.flare.y.toFixed(1), cap: document.querySelector('#cine-cap')?.textContent || '' }));
is('in the dark (the night pinned): the flare over the sea, the caption, no night word', old2, (v) => v.mode === 'night' && v.y > 50 && /Later, in the dark/.test(v.cap));
await ev(() => game.cine.skip());   // (skipped mid-scene: the same end state as played out)
await page.waitForFunction(() => !game.cine && game.state === 'play', null, { timeout: 20000 });
const old3 = await ev(() => { const G = game; for (let i = 0; i < 4; i++) G.step(0.1);
  const a = { state: G.state, flare: G.flags.c17_flare, morning: !!G.flags.c17_morning, hud: !G.hud.el.classList.contains('hidden'), obj: T.obj() };
  for (let i = 0; i < 130 && !G.flags.c17_morning; i++) G.step(0.5);
  a.after = { morning: G.flags.c17_morning, envoy: !!T.npc('c17_envoy')?.present, obj: T.obj(), stars: T.stars(), door: [G.world.houses[0].door.x, G.world.houses[0].door.z] };
  return a; });
is('skipped, back to play (HUD shown), the step home; a minute later the morning: the envoy at home, the star on the house door', old3, (v) => v.state === 'play' && v.flare === true && !v.morning && v.hud && /Go home/.test(v.obj) && v.after.morning === true && /door at home/.test(v.after.obj) && v.after.stars.some(([x, z]) => Math.hypot(x - v.after.door[0], z - v.after.door[1]) < 0.5));

// ---------------------------------------------------------------- 5. the switches
await ev((f) => { const G = game; Object.assign(G.flags, JSON.parse(f)); G.save(false); }, keepLetter);
await open(page, '?ch1718=old');
await page.click('#btn-continue', { timeout: 180000 });
await helpers();
const offOld = await ev(() => { const G = game; let cine = false; for (let i = 0; i < 80; i++) { G.step(0.1); if (G.cine) cine = true; if (G.state === 'dialog') T.talkAll(); }
  return { state: G.state, cine, envoy: !!T.npc('c17_envoy'), emb: !!G.scene.getObjectByName('embassy17'), obj: T.obj(), stars: T.stars().length }; });
is('?ch1718=old: the same save loads; no scene, no envoy, no far embassy, the objective as before', offOld, (v) => v.state === 'play' && !v.cine && !v.envoy && !v.emb && !/ferry|door at home/.test(v.obj));
await open(page, '?principal68=old');
await page.click('#btn-continue', { timeout: 180000 });
await helpers();
await ev(() => { const G = game; for (let i = 0; i < 40; i++) { G.step(0.1); if (G.state === 'dialog') T.talkAll(); } });
// (the envoy's body loads asynchronously: let the page's own loop resolve it, as in play)
await page.waitForFunction(() => T.npc('c17_envoy')?.present, null, { timeout: 30000 }).catch(() => {});
const offP68 = await ev(() => { const G = game;
  const p = G.travel.points.citadel_ferry, h = G.hero; h.pos.set(p.x + 1, G.physics.groundAt(p.x + 1, p.z, 5), p.z); for (let i = 0; i < 6; i++) G.step(0.2);
  const toast = [...document.querySelectorAll('#toast, .toast')].map((x) => x.textContent).join('|');
  T.said = []; const n = T.npc('c17_envoy'); if (n?.present) { G.story.talk(n); T.talkAll(); }
  return { state: G.state, obj: T.obj(), stars: T.stars(), ferry: [p.x, p.z], toast, said: T.said, p68: !!G.travel.points.p68_pier }; });
is('?principal68=old: no island; the star at the harbour, its "isn\'t running yet" line, the envoy says so too', offP68, (v) => v.state === 'play' && !v.p68 && /isn't running yet/.test(v.obj) && v.stars.some(([x, z]) => Math.hypot(x - v.ferry[0], z - v.ferry[1]) < 0.5) && v.said.some((s) => /isn't running yet/.test(s)));

await browser.close();
process.exitCode = done() ? 1 : 0;
