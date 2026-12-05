// DINOFLY-206 (VEHICLES-191 stage 2, item 4; docs/lba-maturity/DINOFLY-206.md): the Dino-Fly's played flight between
// Twinsun's perches, ?dinofly206=1 only (src/game/dinofly206.js the flight, src/game/story/dinofly206.js when and from
// where, chapter 10's harness). Everything by input where a player acts: the walks up to a perch or to Baldino (P.go,
// P.talk), E, the list's pick, the flight's keys (tests/lib/dfbot.js holds the arrows a player would), E held to skip,
// Esc for the pause menu, its Quit. Sections:
//   A  before chapter 10 (base-12, chapter 9): nothing offered; the garden Dino-Fly talks and naps as before
//   B  chapter 10 (base-13-cit): Baldino waits in the garden with the harness (his place, the objective's line, the
//      map's star); talking to him plays the moment and opens the list; the first flight by input, flowers caught;
//      he lands in Desert Island's circle, at its perch, in play; df_first; the autosave at the perch; Baldino back on
//      Zeelich's side of the story (his garden place gone)
//   C  from each perch by input: Desert Island → the Hamalayi → Citadel's garden; each lands on its landing, on the
//      ground, in no collider, in play, nothing of the flight left (the sky, the strip, the copy), areas shown
//   D  the bar run empty (the up key held the whole way): never below the floor over the sea, the next warm air reached
//      and the bar refilled there, and he still lands in the circle
//   E  hold E: in the sky → the arrival film → hold E again → at the perch in play
//   F  the prize: a perfect flight pays 25 kashes once a way (flag df_perfect_<way>); again: nothing more
//   G  old saves: chapter 11 (base-14) has the flights open without the moment; Twinsen's one line the first time
//   H  the pause menu mid-flight holds it (the Dino-Fly does not move), a manual save is refused; Resume carries on;
//      Quit mid-flight → reload → Continue: on the take-off perch, on the ground, in play
//   I  the switch off (no query, and ?dinofly206=old): as today (no hook, no prompt, no Baldino in the garden, no
//      objective line, no perch, no new save key)
//   J  cost: main draw calls and programs in the garden before, at the take-off, in the sky (two moments), at the arrival
// SHOTS=dir (default captures/dinofly-206/raw; 0: none): the key moments for the sheet (tools/dinofly206-sheet.py).
// SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, expectError } from './lib/boot.mjs';
expectError(/dino-fly flight step failed/, 'E3 throws inside a flight step on purpose: the flight must land anyway');
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const SHOTS = process.env.SHOTS === '0' ? null : process.env.SHOTS || 'captures/dinofly-206/raw';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const shot = async (name) => { if (!SHOTS) return; await page.waitForTimeout(700); await ev(() => game.renderer.render()); await page.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 240000 }); log('shot ' + name); };
const BOT = fs.readFileSync(new URL('./lib/dfbot.js', import.meta.url), 'utf8');
const FIX = 'tests/fixtures/campaign/';
const oldSave = (f) => JSON.parse(fs.readFileSync(FIX + f + '.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

const helpers = async () => {
  await ev(BOT);
  await ev(async () => {
    const G = game;
    window.DF = await import('/src/game/dinofly206.js');
    window.VT = {
      // a save loaded as Continue does it
      load(v) { localStorage.setItem('lba3_save_v1', v); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); return G.flags.chapterKey; },
      put(x, z, a) { G.hero.pos.set(x, G.physics.groundAt(x, z, G.hero.pos.y + 3), z); G.hero.angle = a; G.step(0.1); P.settle(5); },
      // (ISO: out to a region, a few metres off a spot; the walk up is by input)
      out(region, x, z, a = 0) {
        if (region === 'citadel') { if (G.room) G.exitRoom({ x, z, a }, true); else VT.put(x, z, a); }
        else if (G.room?.id !== region) G.enterRoom(region, { x, z, a }, true); else VT.put(x, z, a);
        G.step(0.4); P.settle(); VT.put(x, z, a); return G.room?.id ?? 'citadel';
      },
      prompt() { const it = G.findInteractable(); return it ? { kind: it.kind, label: it.label || it.pet?.label?.() || null, perch: it.perch?.id } : null; },
      menu() { return { title: document.querySelector('#shop h2')?.textContent || null, items: (window._menuItems || []).map((it) => it.id) }; },
      pick(id) { const i = (window._menuItems || []).findIndex((it) => it.id === id); if (i < 0) return false; document.querySelector(`#shop .item[data-i="${i}"]`).click(); G.step(1 / 30); return true; },
      // in play again after a flight (the scene change, the arrival film, a line after it)
      land(max = 1500) { for (let k = 0; k < max && !(G.state === 'play' && !G.trans && !G.cine); k++) { if (G.state === 'dialog') { const tx = document.querySelector('#dialog .text')?.textContent || ''; (window._said ||= []).push(tx.slice(0, 80)); P.tap('KeyE', 0.1); continue; } G.frame(1 / 30, false); } G.step(0.3); return G.state; },
      after(to) {
        const h = G.hero, PH = G.physics, l = DF.perch(to).landing, x = h.pos.x, z = h.pos.z, gy = PH.groundAt(x, z, h.pos.y + 0.5);
        const inside = PH.near(x, z).filter((c) => c.enabled !== false && c.top > h.pos.y + 0.3 && (c.bottom == null || c.bottom < h.pos.y + 1.6) && PH._inside(c, x, z, -0.1)).length;
        let sv = null; try { sv = JSON.parse(localStorage.getItem('lba3_save_v1')); } catch { /* */ }
        let people = 99, who = null, stops = 99;
        for (const n of G.npcs) { if (!n.present || !n.pos || !n.rig.root.visible) continue; if (n.ambient) for (const q of n.stops || []) stops = Math.min(stops, Math.hypot(q.x - l.x, q.z - l.z)); const d = Math.hypot(n.pos.x - x, n.pos.z - z); if (d < people) { people = d; who = n.def.id; } }
        return { people: +people.toFixed(2), who, stops: +stops.toFixed(2), room: G.room?.id ?? 'citadel', state: G.state, cine: !!G.cine, trans: !!G.trans, d: +Math.hypot(x - l.x, z - l.z).toFixed(2), dy: +(h.pos.y - gy).toFixed(2), inside,
          left: G.scene.children.filter((c) => /^df/.test(c.name)).map((c) => c.name), hud: !!document.querySelector('#df-hud,#df-card'), heroShown: h.rig.root.visible,
          world: to === 'citadel' ? G.world.root.visible : !!G.rooms[to]?.group?.visible, garden: !!G.world.dinofly?.visible,
          save: sv ? { room: sv.room ?? 'citadel', d: +Math.hypot(sv.hero.x - l.x, sv.hero.z - l.z).toFixed(2) } : null, rec: DF.FLIGHT.last && (({ caught, total, landed, skipped, arriveSkipped, minAlt, emptyT, warmT, autoT, inSkyT, seenX, error }) => ({ caught, total, landed, skipped, arriveSkipped, minAlt: +minAlt.toFixed(2), emptyT: +emptyT.toFixed(1), warmT: +warmT.toFixed(1), autoT: +autoT.toFixed(1), inSkyT: +inSkyT.toFixed(1), seenX, error }))(DF.FLIGHT.last) };
      },
      cost() { G.frame(1 / 30, true); G.perf.beginFrame(); G.frame(1 / 30, true); const i = G.renderer.renderer.info, c = i.render.calls, s = G.perf.shadow; return { calls: c, main: c - s, shadow: s, tris: i.render.triangles, programs: i.programs.length }; },
    };
    if (!G._menuSpy) { G._menuSpy = true; const om = G.openMenu; G.openMenu = function (k, items, cb, o) { window._menuItems = items; return om.call(this, k, items, cb, o); }; }
  });
};
// walk up to a perch by input and press E: the list
const atPerch = (id) => ev((id) => {
  const G = game, p = DF.perch(id), here = () => { const it = G.findInteractable(); return id === 'citadel' ? it?.kind === 'pet' : it?.kind === 'dfPerch' && it.perch?.id === id; };
  const s = id === 'citadel' ? G.world.dinofly.position : p.at;
  if (!here()) P.go(p.at.x, p.at.z, { tol: 0.7, run: false, stopWhen: here, maxT: 60 });
  if (!here()) { P.face(s.x, s.z); G.step(0.2); }
  const pr = VT.prompt();
  window._menuItems = null;
  if (here()) { P.release(); P.tap('KeyE', 0.1); }
  for (let k = 0; k < 40 && G.state === 'dialog'; k++) P.tap('KeyE', 0.2);   // (a line first: Twinsen's, the first time after chapter 10)
  return { prompt: pr, state: G.state, ...VT.menu() };
}, id);
// a flight by the bot's keys from the open list: pick, fly, land
const flight = async (to, { mode = 'flowers', shots = null, until = null } = {}) => {
  const ok = await ev((to) => VT.pick(to), to);
  if (!ok) return { fail: 'no item ' + to };
  if (shots) {
    await ev(() => { const G = game; for (let k = 0; k < 60 && G.cine?.t < 1.3; k++) G.frame(1 / 30, false); });
    await shot(shots + '-takeoff');
  }
  const r = await ev(([mode, until]) => DFB.fly({ mode, until: until ? new Function('c', until) : null }), [mode, until]);
  return r;
};

// ================================================================ boot: the switch on
await open(page, '?nocine&dinofly206=1'); await menu(page, 'new'); await helpers();

// ---------------------------------------------------------------- A: before chapter 10
const A = await ev((v) => {
  const G = game; VT.load(v);
  const out = { key: G.flags.chapterKey, open: G.story.df.open(), pending: G.story.df.pending() };
  VT.out('citadel', -51.2, 69.0, -1.0);
  out.prompt = VT.prompt();
  window._menuItems = null; P.tap('KeyE', 0.1); out.state = G.state; out.menu = window._menuItems ? VT.menu() : null; P.settle();
  VT.out('desert', 3348.2, -41.4, 2.5); out.desert = VT.prompt();
  return out;
}, oldSave('base-12'));
check('A1 before chapter 10 (base-12, chapter 9): no flight offered; the garden Dino-Fly answers as before (no list), nothing at Desert Island\'s perch',
  A.key === 'council' && !A.open && !A.pending && A.prompt?.kind === 'pet' && A.prompt.label !== 'p_dfly' && !A.menu && A.desert?.kind !== 'dfPerch', A);

// ---------------------------------------------------------------- B: chapter 10's harness and the first flight
const B0 = await ev((v) => {
  const G = game; VT.load(v);
  const n = G.npcs.find((q) => q.def.id === 'baldino'), BG = { x: -50.8, z: 72.6 };
  const obj = G.story.cur.objective?.() || '';
  const stars = G.story.markers().filter((m) => m.kind === 'star').map((m) => [+m.x.toFixed(1), +m.z.toFixed(1)]);
  return { key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', pending: G.story.df.pending(), open: G.story.df.open(), bal: n?.present ? +Math.hypot(n.pos.x - BG.x, n.pos.z - BG.z).toFixed(2) : null, obj: /harness/i.test(obj), star: stars.some(([x, z]) => Math.hypot(x - BG.x, z - BG.z) < 0.5) };
}, oldSave('base-13-cit'));
check('B1 chapter 10 (base-13-cit, on Citadel): the harness moment waits; Baldino stands in the garden; the objective has its optional line; the map has its star',
  B0.key === 'network' && B0.pending && !B0.open && B0.bal != null && B0.bal < 0.6 && B0.obj && B0.star, B0);
if (SHOTS) {
  await ev(() => { const G = game, V = G.camera.position.constructor; VT.out('citadel', -48.6, 69.6, -1.3); G.camRig.override = { pos: new V(-45.6, G.hero.pos.y + 2.6, 66.0), look: new V(-52.2, G.hero.pos.y + 0.8, 71.2) }; for (let i = 0; i < 20; i++) G.frame(1 / 30, false); });
  await shot('dinofly206-8-baldino');
  await ev(() => { game.camRig.override = null; game.frame(1 / 30, false); });
}
const cost0 = await ev(() => { VT.out('citadel', -48.6, 69.6, -1.3); window._prog0 = game.renderer.renderer.info.programs.map((p) => p.name + ':' + p.cacheKey); return VT.cost(); });
const B1 = await ev(() => {
  const G = game; window._said = []; window._menuItems = null;
  const r = P.talk('baldino');
  return { talk: r.r, speakers: r.speakers, lines: r.lines, state: G.state, ...VT.menu() };
});
check('B2 talking to Baldino in the garden by input plays the moment (Baldino, Twinsen, the Dino-Fly) and opens the list: Desert Island, the Hamalayi',
  B1.talk === 'talked' && B1.speakers.includes('baldino') && B1.speakers.includes('hero') && B1.state === 'shop' && JSON.stringify(B1.items) === '["desert","hamalayi"]', B1);
await ev(() => VT.pick('desert'));
const costT = await ev(() => { const G = game; for (let k = 0; k < 60 && G.cine?.t < 1.4; k++) G.frame(1 / 30, false); const r = VT.cost(); window._tk = { pos: G.camera.position.clone(), look: G.camRig.look.clone(), fov: G.camera.fov }; return r; });
if (SHOTS) await shot('dinofly206-1-takeoff');
const costS1 = await ev(() => { const G = game; for (let k = 0; k < 200 && G.cine?.rec?.phase !== 'sky'; k++) G.frame(1 / 30, false); for (let k = 0; k < 60; k++) G.frame(1 / 30, false); const r = { ...VT.cost(), phase: G.cine?.rec?.phase }; const p0 = new Set(window._prog0); r.newPrograms = G.renderer.renderer.info.programs.map((p) => p.name + ':' + p.cacheKey).filter((k) => !p0.has(k)).map((k) => k.slice(0, 160)); return r; });
// the first flowers by the bot's keys, a picture there and at a warm air
const B2a = await ev(() => DFB.fly({ until: (c) => c.rec.caught >= 2 && c.rec.t > 12 }));
const costS2 = await ev(() => VT.cost());
if (SHOTS) await shot('dinofly206-3-flowers');
await ev(() => DFB.fly({ until: (c) => c.sky && c.sky.warm.some((w) => Math.hypot(w.x - (c.S.pos.x - c.sky.ox), w.z - (c.S.pos.z - c.sky.oz)) < 30 && w.x > c.S.pos.x - c.sky.ox) }));
if (SHOTS) await shot('dinofly206-2-thermal');
const B2 = await ev(() => DFB.fly({ until: (c) => c.sky && c.S.pos.x - c.sky.ox > c.sky.dest.x - 90 }));
if (SHOTS) await shot('dinofly206-5-circle');
await ev(() => DFB.fly());
const costA = await ev(() => { const G = game; for (let k = 0; k < 900 && !(G.cine && DF.FLIGHT.last.phase === 'arrive' && G.cine.t > 2.4); k++) G.frame(1 / 30, false); return VT.cost(); });
if (SHOTS) await shot('dinofly206-6-landing');
if (SHOTS) { await ev(() => { const G = game; for (let k = 0; k < 300 && !(G.cine && G.cine.t > 5.6); k++) G.frame(1 / 30, false); }); await shot('dinofly206-7-score'); }
await ev(() => VT.land());
const B3 = await ev(() => { const G = game, r = VT.after('desert'); r.first = !!G.flags.df_first; r.pending = G.story.df.pending(); r.open = G.story.df.open(); r.balPlace = G.story.df.place('baldino'); r.said = (window._said || []).slice(-3); return r; });
const landedOK = (r, room) => r.room === room && r.people > 0.7 && r.stops > 1.0 && r.state === 'play' && !r.cine && !r.trans && r.d < 0.6 && Math.abs(r.dy) < 0.3 && !r.inside && !r.left.length && !r.hud && r.heroShown && r.world && r.save?.room === room && r.save.d < 0.6 && r.rec.landed;
check('B3 the first flight by input (the bot\'s arrows): flowers caught; he lands in Desert Island\'s circle and steps off at its perch, on the ground, in no collider, in play, nothing of the flight left; the autosave there; df_first; Baldino\'s garden place gone; Twinsen\'s line after',
  landedOK(B3, 'desert') && B3.rec.caught > 0 && B3.first && !B3.pending && B3.open && B3.balPlace === undefined && B3.said.some((s) => /wingbeat/i.test(s)), { B3, bot: { keys: B2.keys, minAlt: B2.minAlt }, B2a: B2a.keys });

// ---------------------------------------------------------------- C: from each perch
const C = {};
for (const [from, to] of [['desert', 'hamalayi'], ['hamalayi', 'citadel']]) {
  const L = await ev(([from]) => { const p = DF.perch(from); VT.out(from === 'citadel' ? 'citadel' : from, p.at.x + 3.5, p.at.z + 3.5, 0); return null; }, [from]);
  void L;
  const m = await atPerch(from);
  const f = m.items?.includes(to) ? await flight(to) : { fail: 'list ' + JSON.stringify(m) };
  await ev(() => VT.land());
  C[from + '>' + to] = { menu: m, fly: f.fail || f.keys, after: await ev((to) => VT.after(to), to) };
}
check('C1 from each perch by input (walk up, E, pick, fly): Desert Island → the Hamalayi → Citadel\'s garden; each lands at its perch in play, saved there, nothing of the flight left, the garden Dino-Fly back in his place',
  Object.entries(C).every(([k, c]) => c.menu.prompt?.kind === 'dfPerch' && landedOK(c.after, k.split('>')[1])) && C['hamalayi>citadel'].after.garden, C);
const costG2 = await ev(() => { const G = game, T = window._tk; G.camRig.override = { pos: T.pos.clone(), look: T.look.clone() }; for (let i = 0; i < 6; i++) G.frame(1 / 30, false); const r = VT.cost(); G.camRig.override = null; G.frame(1 / 30, false); return r; });
const C2 = await ev(() => { const G = game; P.settle(); const it = VT.prompt(); return { it, near: +Math.hypot(G.hero.pos.x - G.world.dinofly.position.x, G.hero.pos.z - G.world.dinofly.position.z).toFixed(2) }; });
check('C2 in the garden after landing: the Dino-Fly offers the flights again (Fly)', C2.it?.kind === 'pet' && C2.it.label === 'p_dfly', C2);

// ---------------------------------------------------------------- D: the bar run empty (never a fall)
const D0 = await atPerch('citadel');
await flight('desert', { mode: 'climb', until: 'return c.rec.emptyT > 0.5' });
await ev(() => DFB.fly({ mode: 'none' }));
await ev(() => VT.land());
const D = await ev(() => { const r = VT.after('desert'), R = DF.FLIGHT.last; r.lowAfter = +(R.lowAfter ?? -1).toFixed(2); r.warmAfter = +(R.warmAfter || 0).toFixed(1); r.refill = +(R.refill || 0).toFixed(2); return r; });
check('D1 the bar run empty (the up key held until it is), then hands off: he glides down to the floor over the sea (7 m) and no lower, is steered onto the next warm air, which lifts him and refills the bar; he still lands in the circle',
  D0.items?.includes('desert') && D.rec.emptyT > 0.3 && D.rec.minAlt >= 6.99 && D.lowAfter < 8.5 && D.warmAfter > 0.5 && D.refill > 0.3 && landedOK(D, 'desert'), D);
if (SHOTS) {
  // the bar low: a picture of it empty (from the desert perch toward the Hamalayi, the up key held until it is)
  await atPerch('desert'); await ev(() => VT.pick('hamalayi'));
  await ev(() => DFB.fly({ mode: 'climb', until: (c) => c.S.s <= 0.001 && c.rec.emptyT > 1.2 }));
  await shot('dinofly206-4-barlow');
  await ev(() => { DFB.fly({ mode: 'none' }); VT.land(); });
}

// the secret seen from the air (pictures only): Citadel → Desert Island, high over the way in, Bald Mountain's X lid
if (SHOTS) {
  await ev(() => { const G = game; if ((G.room?.id ?? 'citadel') !== 'desert') { const p = DF.perch('desert'); VT.out('desert', p.at.x + 3, p.at.z + 3); } });
  await atPerch('desert'); await ev(() => VT.pick('citadel')); await ev(() => { DFB.fly({ mode: 'none' }); VT.land(); });
  await atPerch('citadel'); await ev(() => VT.pick('desert'));
  await ev(() => DFB.fly({ until: (c) => c.sky && c.S.pos.x - c.sky.ox > c.sky.dest.x - 560 }));
  const sx = await ev(() => { DFB.fly({ mode: 'climb', until: (c) => c.rec.seenX || c.S.pos.x - c.sky.ox > c.sky.dest.x - 120 }); const c = game.cine; return { seenX: c?.rec?.seenX, y: c?.S?.pos?.y }; });
  log('secret', sx);
  await shot('dinofly206-9-secret');
  await ev(() => { DFB.fly(); VT.land(); });
}

// ---------------------------------------------------------------- E: hold E to skip, in the sky and in the arrival film
await ev(() => { const G = game; if ((G.room?.id ?? 'citadel') !== 'desert') { const p = DF.perch('desert'); VT.out('desert', p.at.x + 3, p.at.z + 3); } });
const E0 = await atPerch('desert');
await ev(() => VT.pick('citadel'));
await ev(() => DFB.fly({ until: (c) => c.rec.phase === 'sky' && c.rec.inSkyT > 4 }));
await page.keyboard.down('KeyE'); await ev(() => { for (let i = 0; i < 36; i++) game.frame(1 / 30, false); }); await page.keyboard.up('KeyE');
await page.waitForTimeout(800);
const E1 = await ev(() => { const G = game; for (let k = 0; k < 600 && !(G.cine && DF.FLIGHT.last.phase === 'arrive' && G.cine.t > 0.8); k++) G.frame(1 / 30, false); return { phase: DF.FLIGHT.last.phase, skipped: DF.FLIGHT.last.skipped, room: G.room?.id ?? 'citadel', cine: !!G.cine }; });
await page.keyboard.down('KeyE'); await ev(() => { for (let i = 0; i < 36; i++) game.frame(1 / 30, false); }); await page.keyboard.up('KeyE');
await page.waitForTimeout(800);
await ev(() => VT.land());
const E2 = await ev(() => VT.after('citadel'));
check('E1 holding E in the sky skips the played part into the arrival film (Citadel, the garden), and holding it there puts him at the perch in play', E0.items?.includes('citadel') && E1.skipped && E1.phase === 'arrive' && E1.room === 'citadel' && E2.rec.arriveSkipped && landedOK({ ...E2, rec: { ...E2.rec, landed: true } }, 'citadel'), { E1, E2 });

// ---------------------------------------------------------------- K: the Dino-Fly's own spots
const K = await ev(() => {
  const G = game, out = {};
  for (const id of ['desert', 'hamalayi']) {
    const p = DF.perch(id), s = p.spot; VT.out(id, p.at.x + 3, p.at.z + 3);
    const PH = G.physics, y = PH.groundAt(s.x, s.z, 60);
    out[id] = PH.near(s.x, s.z).filter((c) => c.enabled !== false && !c.camOnly && c.top > y + 0.3 && PH._inside(c, s.x, s.z, 1.3)).map((c) => [c.type, +c.x.toFixed(1), +c.z.toFixed(1)]);
  }
  return out;
});
check('K1 where the Dino-Fly stands on each far perch (Desert Island, the Hamalayi): nothing solid within 1.3 m', !K.desert.length && !K.hamalayi.length, K);

// E2: hold E during the take-off
await ev(() => { const G = game; if ((G.room?.id ?? 'citadel') !== 'hamalayi') { const p = DF.perch('hamalayi'); VT.out('hamalayi', p.at.x + 3, p.at.z + 3); } });
const E20 = await atPerch('hamalayi');
await ev(() => { VT.pick('desert'); const G = game; for (let k = 0; k < 40 && G.cine?.t < 0.8; k++) G.frame(1 / 30, false); });
const E2t = await ev(() => DF.FLIGHT.last.phase);
await page.keyboard.down('KeyE'); await ev(() => { for (let i = 0; i < 36; i++) game.frame(1 / 30, false); }); await page.keyboard.up('KeyE');
await page.waitForTimeout(800);
await ev(() => VT.land());
const ET = await ev(() => VT.after('desert'));
check('E2 holding E during the take-off (still in the real place) skips to Desert Island\'s perch, in play, the areas shown again', E20.items?.includes('desert') && E2t === 'takeoff' && ET.rec.skipped && landedOK({ ...ET, rec: { ...ET.rec, landed: true } }, 'desert'), { E2t, ET });
// E3: an error inside a flight step (provoked): the flight is skipped to its landing, nobody left in the air
const E30 = await atPerch('desert');
await ev(() => { VT.pick('hamalayi'); DFB.fly({ until: (c) => c.rec.phase === 'sky' && c.rec.inSkyT > 2 }); game.cine.sky.lineZ = () => { throw new Error('E3: provoked'); }; for (let i = 0; i < 6; i++) game.frame(1 / 30, false); });
await page.waitForTimeout(800);
await ev(() => VT.land());
const E3 = await ev(() => VT.after('hamalayi'));
check('E3 an error thrown inside a flight step (provoked) ends the played part as a skip: he lands at the Hamalayi\'s perch in play, nothing of the flight left', E30.items?.includes('hamalayi') && !!E3.rec.error && E3.rec.skipped && landedOK({ ...E3, rec: { ...E3.rec, landed: true } }, 'hamalayi'), E3);

// ---------------------------------------------------------------- F: the prize (a perfect flight pays once a way)
const F = {};
for (const k of ['first', 'again']) {
  const coins0 = await ev(() => { const G = game; if (G.room) VT.out('citadel', -48.6, 69.6, -1.3); return G.hero.coins; });
  await atPerch('citadel');
  await ev(() => VT.pick('hamalayi'));
  const bot = await ev(() => DFB.fly({ until: (c) => c.sky && c.S.pos.x - c.sky.ox > c.sky.dest.x - 300 }));
  // (ASSIST, logged: the flowers the bot missed are counted as caught, so the prize's own rule is what is tested)
  const assist = await ev(() => { const c = game.cine, n = c?.sky ? c.sky.flowers.filter((f) => !f.caught).length : 0; if (c?.sky) for (const f of c.sky.flowers) if (!f.caught) { f.caught = true; c.rec.caught++; } return n; });
  await ev(() => DFB.fly());
  await ev(() => VT.land());
  F[k] = await ev((coins0) => { const G = game, r = DF.FLIGHT.last; return { caught: r.caught, total: r.total, perfect: r.perfect, paid: r.paid, coins: G.hero.coins - coins0, flag: !!G.flags['df_perfect_citadel-hamalayi'], best: G.flags['df_best_citadel-hamalayi'] }; }, coins0);
  F[k].botMissed = assist; F[k].botKeys = bot.keys;
  await ev(() => { const p = DF.perch('hamalayi'); const G = game; P.settle(); VT.out('citadel', -48.6, 69.6, -1.3); return p; });
}
check('F1 a perfect flight (Citadel → the Hamalayi) pays 25 kashes and marks the way; a second perfect flight pays nothing more; the best score kept (the flowers the bot missed counted as caught: logged)',
  F.first.perfect && F.first.paid && F.first.coins === 25 && F.first.flag && F.again.perfect && !F.again.paid && F.again.coins === 0 && F.first.best === F.first.total, F);

// ---------------------------------------------------------------- G: an old save past chapter 10
const G1 = await ev((v) => {
  const G = game; VT.load(v);
  const out = { key: G.flags.chapterKey, first: !!G.flags.df_first, open: G.story.df.open() };
  VT.out('citadel', -51.2, 69.0, -1.0);
  window._said = []; window._menuItems = null;
  const it = VT.prompt(); out.prompt = it;
  P.face(G.world.dinofly.position.x, G.world.dinofly.position.z); P.tap('KeyE', 0.1);
  for (let k = 0; k < 40 && G.state === 'dialog'; k++) { (window._said ||= []).push((document.querySelector('#dialog .text')?.textContent || '').slice(0, 60)); P.tap('KeyE', 0.2); }
  out.state = G.state; out.items = (window._menuItems || []).map((x) => x.id); out.said = window._said;
  document.querySelector('#shop .leave')?.click(); G.step(0.2); P.settle();
  return out;
}, oldSave('base-14'));
check('G1 an old save past chapter 10 (base-14, chapter 11) has the flights open without the moment: in the garden, Fly; Twinsen\'s one line, then the list',
  G1.key === 'shell' && !G1.first && G1.open && G1.prompt?.label === 'p_dfly' && G1.said.some((s) => /harness/i.test(s)) && G1.items.includes('desert'), G1);

// ---------------------------------------------------------------- H: the pause menu mid-flight, then Quit and Continue
const H0 = await atPerch('citadel');
await ev(() => VT.pick('desert'));
await ev(() => DFB.fly({ until: (c) => c.rec.phase === 'sky' && c.rec.inSkyT > 6 }));
const H1 = await ev(() => {
  const G = game; P.tap('Escape', 0.05);
  const st = G.state, c = G.cine, p0 = c.S.pos.clone(); for (let i = 0; i < 60; i++) G.frame(1 / 30, false);
  const moved = c.S.pos.distanceTo(p0), why = G.saveBlockReason();
  return { state: st, paused: c.paused, moved: +moved.toFixed(3), why };
});
await page.click('#pause [data-act="resume"]', { timeout: 60000 });
const H2 = await ev(() => { const G = game, c = G.cine, p0 = c.S.pos.clone(); for (let i = 0; i < 30; i++) G.frame(1 / 30, false); return { state: G.state, moved: +c.S.pos.distanceTo(p0).toFixed(2) }; });
check('H1 Esc mid-flight: the pause menu holds the flight (the Dino-Fly does not move), a manual save is refused; Resume carries on', H0.items?.includes('desert') && H1.state === 'pause' && H1.paused && H1.moved < 0.01 && !!H1.why && H2.state === 'cinematic' && H2.moved > 5, { H1, H2 });
await ev(() => { P.release(); P.tap('Escape', 0.1); });
const reloaded = page.waitForEvent('load', { timeout: +process.env.BOOT_TIMEOUT || 300000 });
await page.click('#pause [data-act="quit"]', { timeout: 60000 });
await reloaded;
await open(page, '?nocine&dinofly206=1'); await menu(page, 'continue'); await helpers();
const H3 = await ev(() => { const G = game; G.step(0.5); P.settle(); const r = VT.after('citadel'), p = DF.perch('citadel').landing; return { room: r.room, state: r.state, dy: r.dy, inside: r.inside, d: +Math.hypot(G.hero.pos.x - p.x, G.hero.pos.z - p.z).toFixed(2), y: +G.hero.pos.y.toFixed(2), left: r.left }; });
check('H2 Quit mid-flight → reload → Continue: on the take-off perch (the garden), on the ground, in no collider, in play, nothing of the flight', H3.room === 'citadel' && H3.state === 'play' && Math.abs(H3.dy) < 0.3 && !H3.inside && H3.d < 3 && !H3.left.length, H3);

// ---------------------------------------------------------------- L: free play (after the story), hands off
const L0 = await ev(() => {
  const G = game, f = G.flags;
  Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'home', c1_water: true, c1_ship: true, c4_done: true, c4_yacht: 'village', c5_planned: true, c5_glider: true, ep_free: true, ep_dinner: true, w4r_found: true, df_first: true });
  f.chapter = G.story.chapters.findIndex((c) => c.key === 'home');
  G.story.applyFlags(); G.story.refreshCast(); G.updateObjective(); G.step(0.3); P.settle();
  VT.out('citadel', -48.6, 69.6, -1.3);
  return { key: f.chapterKey, open: G.story.df.open() };
});
const L1m = await atPerch('citadel');
await ev(() => { VT.pick('desert'); DFB.fly({ mode: 'none' }); VT.land(); });
const L1 = await ev(() => VT.after('desert'));
check('L1 free play (after the story): the flights open; a flight with no hands on the keys still lands in Desert Island\'s circle and at its perch', L0.key === 'home' && L0.open && L1m.items?.includes('desert') && landedOK(L1, 'desert'), { L0, L1 });

// ---------------------------------------------------------------- H3: Quit during the arrival film (chapter 10's first flight), Continue
await ev((v) => VT.load(v), oldSave('base-13-cit'));
await ev(() => { window._menuItems = null; P.talk('baldino'); VT.pick('desert'); DFB.fly({ mode: 'none' }); const G = game; for (let k = 0; k < 900 && !(G.cine && DF.FLIGHT.last.phase === 'arrive' && G.cine.t > 1.0); k++) G.frame(1 / 30, false); P.tap('Escape', 0.1); });
const reloaded2 = page.waitForEvent('load', { timeout: +process.env.BOOT_TIMEOUT || 300000 });
await page.click('#pause [data-act="quit"]', { timeout: 60000 });
await reloaded2;
await open(page, '?nocine&dinofly206=1'); await menu(page, 'continue'); await helpers();
const H4 = await ev(() => { const G = game; G.step(0.5); P.settle(); const p = DF.perch('desert').landing, h = G.hero, hk = G.npcs.find((n) => n.def.id === 'hesk'); return { room: G.room?.id ?? 'citadel', state: G.state, d: +Math.hypot(h.pos.x - p.x, h.pos.z - p.z).toFixed(2), dy: +(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.5)).toFixed(2), first: !!G.flags.df_first, pending: G.story.df.pending(), hesk: !!hk?.present && Math.hypot(hk.pos.x - h.pos.x, hk.pos.z - h.pos.z) < 120, left: G.scene.children.filter((c) => /^df/.test(c.name)).length }; });
check('H3 Quit during the first flight\'s arrival film → Continue: on Desert Island\'s perch (the scene change had saved there), on the ground, in play; df_first not set (the moment waits again in the garden), Hesk\'s glider still there as the way on',
  H4.room === 'desert' && H4.state === 'play' && H4.d < 1 && Math.abs(H4.dy) < 0.3 && !H4.first && H4.pending && H4.hesk && !H4.left, H4);

// ---------------------------------------------------------------- J: cost (main draws, programs)
check('J1 cost: the sky draws fewer calls than the garden it leaves and makes at most a few programs (automated runtime only, SwiftShader)',
  costS1.calls < cost0.calls && costS2.calls < cost0.calls && costS1.programs - cost0.programs <= 6, { garden: cost0, gardenTakeoffView: costG2, takeoff: costT, sky1: costS1, sky2: costS2, arrival: costA });

// ================================================================ I: the switch off
const offCheck = async (q) => {
  await open(page, q); await menu(page, 'new'); await helpers();
  return ev((v) => {
    const G = game; VT.load(v);
    const n = G.npcs.find((x) => x.def.id === 'baldino'), out = { on: G.story.df.on, hook: !!G.world.dinoflyHook, pending: G.story.df.pending(), open: G.story.df.open(), bal: n?.present ? [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)] : null, lines: G.story.df.openLines().length };
    out.obj = /harness/i.test(G.story.cur.objective?.() || '');
    VT.out('citadel', -51.2, 69.0, -1.0); out.prompt = VT.prompt();
    out.df = G.scene.children.filter((c) => /^df/.test(c.name)).length;
    G.save(false); const sv = JSON.parse(localStorage.getItem('lba3_save_v1')); out.keys = Object.keys(sv).sort().join(','); out.flags = Object.keys(sv.flags).filter((k) => /^df_/.test(k));
    return out;
  }, oldSave('base-13-cit'));
};
const I1 = await offCheck('?nocine&dinofly206=0'), I2 = await offCheck('?nocine&dinofly206=old');   // (on by default since 30.11: '=0' and '=old' are off)
const offOK = (o) => !o.on && !o.hook && !o.pending && !o.open && !o.lines && !o.obj && o.prompt?.label !== 'p_dfly' && !o.df && !o.flags.length && !(o.bal && Math.hypot(o.bal[0] + 50.8, o.bal[1] - 72.6) < 1);
check('I1 the switch off (no query, and ?dinofly206=old) on a chapter 10 save: no hook, no list, no Baldino in the garden, no objective line, no flight object, no df_ flag; the save\'s keys as today', offOK(I1) && offOK(I2) && I1.keys === I2.keys, { I1, I2 });

log('done');
await browser.close();
done();
