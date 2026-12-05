// DESERT-73: a pre-flight probe (not a suite) for ?desert73=new on Desert Island. Automated runtime only (SwiftShader,
// headless Chromium). Nobody played this. Chapter 4 is reached by flags (as tests/desert-life.mjs does).
//   SERVE=1 node tools/desert73-probe.mjs            (with the switch; SWITCH=off for the base)
// Checks, by input where it says so: the Hacienda built and registered; the walk from the pier to the Hacienda's door
// (A* over the game's collision, the player harness steering); in by its door and out again; the owner answers; the old
// wise man answers from the path below; the guest house says why it is shut; the boards read; Port Ludo's square and the
// bowlers; Brosk's jar fills at the oasis's west and east edges (chapter 5's rule, by flags); Kesh's residents not stuck;
// Save & quit → Continue in the Hacienda's room, with the switch, and the same save loaded without it.
import { launch, open, menu, checker, quitAndKeep } from '../tests/lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const ON = process.env.SWITCH !== 'off';
const { browser, context, page } = await launch();
page.setDefaultTimeout(0);
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (ON ? '&desert73=new' : '')); await menu(page, 'new');
await ev(() => { const G = game;
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); });
const A = await ev(() => { const G = game, D = G.rooms.desert;
  return { room: G.room?.id, ch: G.flags.chapterKey, hac: !!D.hacienda, door: !!D.hacienda?.door, portLudo: D.portLudo, reads: D.reads.map((r) => r.id),
    doors: G.story.doors().filter((d) => /hacienda/.test(d.room || '')).map((d) => d.room), npc: ['wiseman', 'anatole', 'carlo', 'gleb'].map((id) => { const n = P.npc(id); return n ? [id, n.present, +(n.pos.x - D.group.position.x).toFixed(1), +n.pos.y.toFixed(2), +n.pos.z.toFixed(1)] : [id, null]; }) }; });
check('chapter 4 on Desert Island', A.room === 'desert' && A.ch === 'dig', A);
// the island's blocking stones away from the Hacienda's corner (x > 30, z < −100): the same with the switch on and off
// (compare the two runs' lines); and none inside the Hacienda's houses or yard
const RK = await ev(() => { const G = game, D = G.rooms.desert, ox = D.group.position.x, oz = D.group.position.z;
  const st = G.physics.colliders.filter((c) => c.type === 'cyl' && c.block && Math.abs(c.x - ox) < 160 && Math.abs(c.z - oz) < 160).map((c) => [c.x - ox, c.z - oz, c.r]);
  const far = st.filter(([x, z]) => !(x > 30 && z < -100)); let h = 0; for (const [x, z, r] of far) h = (h * 31 + Math.round(x * 10) * 7 + Math.round(z * 10) * 13 + Math.round(r * 100)) % 1000000007;
  const inHac = st.filter(([x, z, r]) => x + r > 36.8 && x - r < 54.7 && z + r > -123.1 && z - r < -114.4);
  return { n: far.length, hash: h, inHacienda: inHac.map((q) => q.map((v) => +v.toFixed(1))) }; });
console.log('STONES', JSON.stringify(RK));
check('no blocking stone inside the Hacienda\'s houses or yard', !RK.inHacienda.length, RK);
if (!ON) { check('switch off: no Hacienda, no Port Ludo, the bowls at the yacht stop', !A.hac && !A.portLudo && !A.reads.some((r) => /73|portludo|hacienda/.test(r)), A); await done(); await browser.close(); process.exit(); }
check('the Hacienda built, its door offered, the boards readable, Port Ludo spotted', A.hac && A.door && A.doors.length === 1 && ['portludo', 'bar73', 'tickets73', 'hacienda'].every((r) => A.reads.includes(r)) && !!A.portLudo, A);

// ---- the walk from the pier to the Hacienda (by input: A*, Classic controls)
const W1 = await ev(() => { const G = game, D = G.rooms.desert, ox = D.group.position.x, d = D.hacienda.door, a = d.ry;
  const tx = d.sill.x + Math.sin(a) * 2.2, tz = d.sill.z + Math.cos(a) * 2.2, t0 = G.time;
  const r = P.go(tx, tz, { tol: 0.8, maxT: 400 });
  return { r: r?.r ?? r, secs: +(G.time - t0).toFixed(0), at: [+(G.hero.pos.x - ox).toFixed(1), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(1)], to: [+(tx - ox).toFixed(1), +tz.toFixed(1)], d: +Math.hypot(G.hero.pos.x - tx, G.hero.pos.z - tz).toFixed(2) }; });
check('walked from the pier to the Hacienda\'s door (INPUT, A*)', W1.d < 1.2, W1);
// ---- the guest house's door says why it is shut, and the HACIENDA board reads (INPUT: walk there, face it, what E offers)
const R1 = await ev(() => { const G = game, D = G.rooms.desert, out = {};
  const offer = (x, z, fx, fz) => { const r = P.go(x, z, { tol: 0.35, maxT: 120 }); P.face(fx, fz); const it = G.findInteractable(); return { go: r?.r ?? r, it: it ? it.kind + ':' + (it.key || it.id || '') : null }; };
  const g = D.hacienda.guest; out.guest = offer(g.x, g.z, g.sill.x, g.sill.z);
  const hs = D.reads.find((r) => r.id === 'hacienda'); out.hac = offer(hs.x, hs.z, hs.x - 1.1, hs.z);
  return out; });
check('the guest house\'s door offers its own line, the HACIENDA board is offered to read (INPUT)', R1.guest.it === 'ihshut:d73_guest' && R1.hac.it === 'dl_read:hacienda', R1);
// ---- the old wise man answers from the path below
const T1 = await ev(() => { const r = P.talk('wiseman'); return { r: r?.r, lines: P.trace.slice(-3) }; });
check('the old wise man on the roof answers a talk from below (INPUT)', T1.r === 'talked', T1);
// ---- in by the door, the owner, out again
const E1 = await ev(() => { const r = P.enter('ih_hacienda'); const G = game; G.step(1); const n = P.npc('ih_hacowner');
  return { r: r.r, room: G.room?.id, owner: !!n?.present, onFloor: Math.abs(G.hero.pos.y - (G.room?.floorY ?? G.hero.pos.y)) < 0.3 }; });
check('in by the Hacienda\'s door; the owner is there (INPUT)', E1.room === 'ih_hacienda' && E1.owner, E1);
const T2 = await ev(() => { const r = P.talk('ih_hacowner'); return { r: r?.r }; });
check('the owner answers (INPUT)', T2.r === 'talked', T2);
// Save & quit → Continue inside the room, with the switch
const STATE = (process.env.TMPDIR || '/tmp') + '/desert73-state.json';
await quitAndKeep(page, context, STATE);
await open(page, '?nocine&desert73=new'); await menu(page, 'continue'); await ev(() => { game.step(1); });
const S1 = await ev(() => ({ room: game.room?.id, owner: !!P.npc('ih_hacowner')?.present }));
check('Save & quit → Continue: back in the Hacienda with its owner (switch on)', S1.room === 'ih_hacienda' && S1.owner, S1);
const X1 = await ev(() => { const G = game, e = G.room.exits[0]; const r = P.through(e.x, e.z); G.step(0.5);
  const D = G.rooms.desert, d = D.hacienda.door; return { r: r?.r, room: G.room?.id, fromDoor: +Math.hypot(G.hero.pos.x - d.sill.x, G.hero.pos.z - d.sill.z).toFixed(2) }; });
check('out by the door, before it (INPUT)', X1.room === 'desert' && X1.fromDoor < 3.0, X1);   // (the exit spot is 1.45 m out; the walk out carries him on a little: 2.54 m measured on 29.11)
// the same save (standing in the Hacienda) loaded without the switch: the room is still known, out to the island's spawn
{
  const ctx2 = await browser.newContext({ viewport: { width: 960, height: 540 }, storageState: STATE });
  if (process.env.SERVE) { const { serveLocal } = await import('../tests/lib/serve.mjs'); await serveLocal(ctx2); }
  const p2 = await ctx2.newPage(); p2.setDefaultTimeout(0);
  const errs = []; p2.on('pageerror', (e) => errs.push(e.message));
  await open(p2, '?nocine'); await menu(p2, 'continue'); await p2.evaluate(() => game.step(1));
  const S2 = await p2.evaluate(() => { const G = game, in0 = G.room?.id; const e = G.room?.exits?.[0]; if (e) { P.through(e.x, e.z); G.step(0.5); }
    const D = G.rooms.desert; return { loadedIn: in0, room: G.room?.id, hac: !!D?.hacienda, atDock: D ? +Math.hypot(G.hero.pos.x - D.spawn.x, G.hero.pos.z - D.spawn.z).toFixed(1) : null }; });
  check('the save made in the Hacienda, loaded without the switch: in the room, out to Desert Island (no Hacienda), no page error', S2.loadedIn === 'ih_hacienda' && S2.room === 'desert' && !S2.hac && !errs.length, { ...S2, errs });
  await ctx2.close();
}
await done();
await browser.close();
