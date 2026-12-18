// BU-70: a pre-flight probe (not a suite) for ?bu70=new on Desert Island. Automated runtime only (SwiftShader, headless
// Chromium). Nobody played this. Chapter 4 is reached by flags (as tests/desert-life.mjs does); the later part by flags.
//   SERVE=1 node tools/bu70-probe.mjs            (with the switch; SWITCH=off for the base: nothing built, the stones' hash)
// Checks, by input where it says so (A* over the game's collision, the player harness steering, Classic controls):
//   A  the two places built; the hall's door offered; the reads; Dunya and Tobi on the pad; no blocking stone on either
//      place; the island's other stones the same as without the switch (compare the STONES lines of the two runs)
//   B  the walk from the ferry's pier to the hall's door; in by it; Odo and Vera there; both answer; the tour map and the
//      stair read (the stair shut in chapter 4: no way down)
//   C  Save & quit → Continue inside the hall: back in it with its people; out by its door, before the front
//   D  the walk from the hall to the pad; Tobi asks; the ball at the beacon's mast lights it; Dunya's thanks (kashes);
//      the journal; a death on the pad → Retry: back from the save with the lamp lit and the thanks kept
//   E  chapter 5 by flags (chapter 4 behind us, the lower temple opened): the hall's stair cleared, down into the lower
//      temple by it, up again by the temple's west stair (INPUT); Vera gone, her note read
//   F  the save made inside the hall, loaded without the switch: in the room, out to Desert Island, no page error
import { launch, open, menu, checker, quitAndKeep } from '../tests/lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const ON = process.env.SWITCH !== 'off';
const { browser, context, page } = await launch();
page.setDefaultTimeout(0);
const ev = (f, a) => page.evaluate(f, a);
const Q = '?nocine' + (ON ? '&bu70=new' : '');
await open(page, Q); await menu(page, 'new');
await ev(() => { const G = game;
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); });
// ---------------------------------------------------------------- A
const A = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, rel = (p) => p && [+(p.x - o.x).toFixed(1), +(p.z - o.z).toFixed(1)];
  return { room: G.room?.id, ch: G.flags.chapterKey, bu: !!D.bu70, door: rel(D.bu70?.door), pad: rel(D.bu70?.pad), reads: D.reads.map((r) => r.id).filter((r) => /^bu_/.test(r)),
    doors: G.story.doors().filter((d) => d.room === 'buhall').length, npc: ['bu_dunya', 'bu_tobi'].map((id) => { const n = P.npc(id); return n ? [id, n.present, ...rel(n.pos), +n.pos.y.toFixed(2)] : [id, null]; }) }; });
check('chapter 4 on Desert Island', A.room === 'desert' && A.ch === 'dig', A);
const RK = await ev(() => { const G = game, D = G.rooms.desert, ox = D.group.position.x, oz = D.group.position.z;
  const st = G.physics.colliders.filter((c) => c.type === 'cyl' && c.block && Math.abs(c.x - ox) < 160 && Math.abs(c.z - oz) < 160).map((c) => [c.x - ox, c.z - oz, c.r]);
  const pd = D.bu70?.pad ? [D.bu70.pad.x - ox, D.bu70.pad.z - oz] : [92, -20];   // (ESMERBASE-202, the default: the pad is on the mesa's top)
  const near = ([x, z]) => Math.hypot(x - pd[0], z - pd[1]) < 9 || (x > 29 && x < 41 && z > 50 && z < 58.5);
  const far = st.filter((q) => !near(q)); let h = 0; for (const [x, z, r] of far) h = (h * 31 + Math.round(x * 10) * 7 + Math.round(z * 10) * 13 + Math.round(r * 100)) % 1000000007;
  const onPlace = st.filter(([x, z, r]) => Math.hypot(x - pd[0], z - pd[1]) < 4.8 + r || (x + r > 31 && x - r < 39 && z + r > 52 && z - r < 56.8));
  return { n: far.length, hash: h, onPlace: onPlace.map((q) => q.map((v) => +v.toFixed(1))) }; });
console.log('STONES', JSON.stringify(RK));
if (!ON) { check('switch off: nothing of BU-70 built or offered', !A.bu && !A.doors && !A.reads.length && A.npc.every((n) => n[1] === null), A); await done(); await browser.close(); process.exit(); }
check('no blocking stone on the pad or before the hall\'s front', !RK.onPlace.length, RK);
check('both places built, the hall\'s door offered, the four reads, Dunya and Tobi on the pad', A.bu && A.doors === 1 && A.reads.length >= 3 && A.npc.every((n) => n[1] === true && n[4] > 3.0), A);

// ---------------------------------------------------------------- B: pier → the hall, in, the people, the reads
const W1 = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, d = D.bu70.door, t0 = G.time;
  const r = P.go(d.x, d.z - 2.0, { tol: 0.8, maxT: 400 });
  return { r: r?.r ?? r, secs: +(G.time - t0).toFixed(0), at: [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)], d: +Math.hypot(G.hero.pos.x - d.x, G.hero.pos.z - (d.z - 2.0)).toFixed(2) }; });
check('walked from the pier to before the hall\'s front (INPUT, A*)', W1.d < 1.2, W1);
const E1 = await ev(() => { const r = P.enter('buhall'); const G = game; G.step(1); P.settle();
  return { r: r.r, room: G.room?.id, odo: !!P.npc('bu_odo')?.present, vera: !!P.npc('bu_vera')?.present, y: +G.hero.pos.y.toFixed(2) }; });
check('in by the hall\'s door; Odo and Vera there (INPUT)', E1.room === 'buhall' && E1.odo && E1.vera && Math.abs(E1.y) < 0.3, E1);
const T1 = await ev(() => { const a = P.talk('bu_odo'), b = P.talk('bu_vera'); return { odo: a?.r, vera: b?.r, said: P.trace.slice(-4) }; });
check('Odo and Vera answer (INPUT)', T1.odo === 'talked' && T1.vera === 'talked', T1);
const R1 = await ev(() => { const G = game, out = {};
  const offer = (id) => { const r = G.room.reads.find((q) => q.id === id); const g = P.go(r.x, r.z, { tol: 0.3, maxT: 90 }); const it = G.findInteractable(); return { go: g?.r ?? g, it: it ? it.kind + ':' + (it.id || '') : null }; };
  out.map = offer('bu_map'); out.stair = offer('bu_stair'); out.down = G.room.down.open; out.exits = G.room.exits.map((e) => e.to || e.room);
  return out; });
check('the tour map and the stair read; the stair shut in chapter 4, no way down (INPUT)', R1.map.it === 'bu70_read:bu_map' && R1.stair.it === 'bu70_read:bu_stair' && !R1.down && !R1.exits.includes('butemple'), R1);

// ---------------------------------------------------------------- C: Save & quit → Continue inside; out
const STATE = (process.env.TMPDIR || '/tmp') + '/bu70-state.json';
await quitAndKeep(page, context, STATE);
await open(page, Q); await menu(page, 'continue'); await ev(() => { game.step(1); P.settle(); });
const S1 = await ev(() => ({ room: game.room?.id, odo: !!P.npc('bu_odo')?.present, vera: !!P.npc('bu_vera')?.present }));
check('Save & quit → Continue: back in the hall with Odo and Vera', S1.room === 'buhall' && S1.odo && S1.vera, S1);
const X1 = await ev(() => { const G = game, e = G.room.exits.find((q) => q.to === 'bu70-out'); const r = P.through(e.x, e.z); G.step(0.5); P.settle();
  const D = G.rooms.desert, d = D.bu70.door; return { r: r?.r, room: G.room?.id, fromDoor: +Math.hypot(G.hero.pos.x - d.x, G.hero.pos.z - d.z).toFixed(2), y: +G.hero.pos.y.toFixed(2) }; });
check('out by the door, before the front (INPUT)', X1.room === 'desert' && X1.fromDoor < 3.0 && X1.fromDoor > 1.0, X1);

// ---------------------------------------------------------------- D: the pad: Tobi, the beacon, Dunya, a death and Retry
const W2 = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, p = D.bu70.pad, t0 = G.time;
  const r = P.go(p.x - 1.5, p.z + 1.0, { tol: 0.8, maxT: 400 });
  return { r: r?.r ?? r, secs: +(G.time - t0).toFixed(0), at: [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)], d: +Math.hypot(G.hero.pos.x - p.x + 1.5, G.hero.pos.z - p.z - 1.0).toFixed(2) }; });
check('walked from the hall to the pad, up onto it (INPUT, A*)', W2.d < 1.2 && W2.at[1] > 3.2, W2);
const T2 = await ev(() => { const r = P.talk('bu_tobi'); return { r: r?.r, ask: !!game.flags.bu70_ask }; });
check('Tobi asks for the beacon (INPUT)', T2.r === 'talked' && T2.ask, T2);
const B1 = await ev(() => { const G = game, b = G.rooms.desert.bu70.beacon; const out = [];
  for (let i = 0; i < 4 && !G.flags.bu70_lit; i++) { P.go(b.x - 3.0, b.z + 1.5 + i * 0.4, { tol: 0.4, maxT: 60 }); P.throwAt(b.x, b.z); G.step(1.5); P.settle(); out.push(!!G.flags.bu70_lit); }
  return { tries: out, lit: !!G.flags.bu70_lit, on: G.rooms.desert.bu70.beaconOn }; });
check('the ball at the beacon\'s mast lights it (INPUT)', B1.lit && B1.on, B1);
const T3 = await ev(() => { const c0 = game.hero.coins; const r = P.talk('bu_dunya'); P.settle(); return { r: r?.r, paid: !!game.flags.bu70_paid, coins: game.hero.coins - c0, journal: game.story.journal().filter((s) => /lamp|פנס/i.test(s.title || '')).map((s) => s.lines.map((l) => l.key + (l.done ? '+' : '-'))) }; });
check('Dunya thanks him (10 kashes); the journal has both steps done (INPUT)', T3.r === 'talked' && T3.paid && T3.coins === 10 && JSON.stringify(T3.journal).includes('bu70_j_2+'), T3);
await ev(() => { game.save(false); });
await ev(() => { const h = game.hero; h.clovers = 0; h.invuln = 0; h.hp = 1; h.damage(5, null); for (let i = 0; i < 200 && game.state !== 'gameover'; i++) game.step(1 / 30); });
const reloaded = page.waitForEvent('load', { timeout: 300000 }).catch(() => null);
await page.click('#gameover [data-act="retry"]', { timeout: 60000 });
await Promise.race([reloaded, page.waitForTimeout(8000)]);
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state !== 'gameover', null, { timeout: 300000 });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/player.js', import.meta.url)) }).catch(() => {});
await ev(() => { game.testFreeze = true; game.step(1); P.settle(); });
const D1 = await ev(() => { const G = game, D = G.rooms.desert; return { state: G.state, room: G.room?.id, lit: !!G.flags.bu70_lit, on: D?.bu70?.beaconOn, paid: !!G.flags.bu70_paid, hp: G.hero.hp }; });
check('death on the pad → Retry: back from the save, the lamp lit, the thanks kept', D1.state === 'play' && D1.lit && D1.on && D1.paid && D1.hp > 0, D1);

// ---------------------------------------------------------------- E: chapter 5 by flags: the stair between the halls
const E2 = await ev(() => { const G = game, f = G.flags;
  Object.assign(f, { c4_trust: true, c4_ilka: true, c4_notebook: true, c4_digOpen: true, c4_seal0: true, c4_seal1: true, c4_seal2: true, c4_seals3: true, c4_templeSeen: true, c4_carving: true, c4_done: true });
  G.story.nextChapter(); P.settle(); G.step(1); P.settle();
  Object.assign(f, { c5_planned: true }); G.story.refreshCast(); G.step(0.5); P.settle();
  return { ch: f.chapterKey, room: G.room?.id }; });
const E3 = await ev(() => { const G = game; if (G.room?.id !== 'desert') { const e = G.room.exits[0]; P.through(e.x, e.z); }
  const r = P.enter('buhall'); G.step(1); P.settle(); const R = G.room;
  return { r: r.r, ch: G.flags.chapterKey, room: R?.id, down: R?.down?.open, exits: R?.exits.map((e) => e.to || e.room), vera: !!P.npc('bu_vera')?.present }; });
check('chapter 5 (after the order): in the hall, the stair cleared, Vera gone (INPUT)', E3.room === 'buhall' && E3.down && E3.exits.includes('butemple') && !E3.vera, { E2, E3 });
const N1 = await ev(() => { const G = game, r = G.room.reads.find((q) => q.id === 'bu_table'); P.go(r.x, r.z, { tol: 0.3, maxT: 60 }); const it = G.findInteractable(); return it ? it.kind + ':' + it.id : null; });
check('her note on the table is read (INPUT)', N1 === 'bu70_read:bu_table', N1);
const E4 = await ev(() => { const G = game, R = G.room, e = R.exits.find((q) => q.room === 'butemple'); const r = P.through(e.x, e.z); G.step(0.5); P.settle(); const T = G.room;
  const at = T?.id === 'butemple' ? [+(G.hero.pos.x - T.center.x).toFixed(1), +(G.hero.pos.z - T.center.z).toFixed(1)] : null; return { r: r.r, room: T?.id, at, up: T?.up?.open }; });
check('down the stair into the lower temple (INPUT)', E4.room === 'butemple' && E4.up, E4);
const E5 = await ev(() => { const G = game, e = G.room.exits.find((q) => q.room === 'buhall'); const r = P.through(e.x, e.z); G.step(0.5); P.settle(); return { r: r.r, room: G.room?.id }; });
check('and back up by the temple\'s west stair into the hall (INPUT)', E5.room === 'buhall', E5);

// ---------------------------------------------------------------- F: the hall's save without the switch
{
  const ctx2 = await browser.newContext({ viewport: { width: 960, height: 540 }, storageState: STATE });
  if (process.env.SERVE) { const { serveLocal } = await import('../tests/lib/serve.mjs'); await serveLocal(ctx2); }
  const p2 = await ctx2.newPage(); p2.setDefaultTimeout(0);
  const errs = []; p2.on('pageerror', (e) => errs.push(e.message));
  await open(p2, '?nocine'); await menu(p2, 'continue'); await p2.evaluate(() => game.step(1));
  const S2 = await p2.evaluate(() => { const G = game, in0 = G.room?.id; const e = G.room?.exits?.find((q) => q.to === 'bu70-out'); if (e) { P.through(e.x, e.z); G.step(0.5); }
    const D = G.rooms.desert; return { loadedIn: in0, room: G.room?.id, bu: !!D?.bu70, odo: P.npc('bu_odo') ? 'listed' : 'none' }; });
  check('the save made in the hall, loaded without the switch: in the room, out to Desert Island (nothing of BU-70 there), no page error', S2.loadedIn === 'buhall' && S2.room === 'desert' && !S2.bu && S2.odo === 'none' && !errs.length, { ...S2, errs });
  await ctx2.close();
}
await done();
await browser.close();
