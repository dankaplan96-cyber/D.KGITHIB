// HQ-613 (docs/lba-maturity/HQ-613.md; story/p68.js, hq613.js): FunFrock's old headquarters gate on Principal Island
// opens, late, with the key Brannoc makes. By input (tests/lib/player.js: P.talk, P.use, P.enter: walked, faced, E
// pressed, the doors walked through); the test only sets the stage: the save loaded, the island entered (the ferry is
// not this test's), the hero stood on a door's own landing before the walk, and the chapter-8 flags of the families'
// story (p68_met, p68_shelter, p68_told) where a step needs them.
//   A  not late (a chapter-9 save, the families in): Brannoc keeps his old lines, the gate has its shut line
//   B  late (a chapter-14 save): the gate refuses; Brannoc keeps his old lines until the families are in; then the
//      exchange, the wait (no key in the same visit), the key after he has been out, the pocket; Tull's lines; the gate
//      unlocked, the leaves swung, the door in; the guardroom entered by its door; the drawer read once (+40 kashes
//      once); the looks; Save → reload → Continue inside the room; out by its exit to the gate; Tull relieved; Brannoc's
//      closing line; a second reload keeps all of it
//   QS='&hq613=old': the same saves with every HQ-613 flag set show the game as before: no prompt at the gate, no door,
//      no key in the pocket, Brannoc's and Tull's old lines only
// SHOTS=dir: the two pictures (the gate open from outside, the guardroom). ONLY=A|B. Automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures/campaign');
const QS = process.env.QS || '', ONLY = process.env.ONLY || '', SHOTS = process.env.SHOTS || '';
const OLD = /hq613=old/.test(QS);
const { check, done } = checker({ info: 'always' });
const fx = (f) => JSON.parse(fs.readFileSync(path.join(FIX, f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
page.setDefaultTimeout(1800000);

// the title's Continue over the save in hand, to play; what is said is kept (window.__said)
const cont = async () => {
  await open(page, '?nocine' + QS);
  return ev(async () => {
    const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) { await new Promise((r) => setTimeout(r, 150)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle();
    window.__said = []; const say0 = G.say.bind(G);
    G.say = (name, text, ...r) => { window.__said.push(...(Array.isArray(text) ? text : [text])); return say0(name, text, ...r); };
    window.I18N = await import('/src/game/i18n.js');
    // the lines said since `n0`, as their keys where the text is one of ours
    window.saidKeys = (n0) => window.__said.slice(n0).map((s) => Object.keys(I18N.STR.en).find((k) => /^p68_/.test(k) && I18N.t(k) === s) || s);
    // stood on a spot (a door's own landing), still: the stage, not the play
    window.stand = (p) => { const h = G.hero, y = G.physics.groundAt(p.x, p.z, 60); h.pos.set(p.x, y, p.z); h.prevPos?.copy(h.pos); h.vy = 0; h.onGround = true; if (p.a != null) h.angle = p.a; G.camRig?.snap?.(); G.doorCool = 0; for (let i = 0; i < 6; i++) G.step(0.05); };
    window.readFound = () => { for (let i = 0; i < 40 && G.state !== 'play'; i++) { if (G.state === 'found') P.tap('KeyE', 0.2); P.settle(); } };
    return { state: G.state, room: G.room?.id ?? 'citadel', key: G.flags.chapterKey };
  });
};
const load = async (fixture, flags = {}) => {
  await open(page, '?nocine' + QS);
  await ev(({ v, flags }) => { const s = JSON.parse(v); Object.assign(s.flags, flags); localStorage.setItem('lba3_save_v1', JSON.stringify(s)); }, { v: fx(fixture), flags });
  return cont();
};
// the island entered at its pier (the stage), its people out (the old guard's model is fetched on the first visit)
const island = () => ev(async () => {
  const G = game;
  if (!String(G.room?.id).startsWith('p68')) { G.testFreeze = false; await G.buildAreas(['p68']); G.testFreeze = true; G.enterRoom('p68', null, true, true); }
  for (let i = 0; i < 20; i++) G.step(0.05);
  P.settle();   // (a line of the chapter's that opens on arriving anywhere: read)
  let w = 0; while (w < 90 && !(G.npcs.find((q) => q.def.id === 'p68_guard')?.present)) { await new Promise((r) => setTimeout(r, 1000)); G.step(0.2); w++; }
  for (let i = 0; i < 20; i++) G.step(0.05);
  return { room: G.room?.id, guard: !!G.npcs.find((q) => q.def.id === 'p68_guard')?.present };
});
const flagsNow = () => ev(() => Object.fromEntries(Object.entries(game.flags).filter(([k]) => /^p68_/.test(k))));
// Brannoc in his shop: in by its door from the landing before it if he is outside, talked to
const brannoc = () => ev(() => {
  const G = game, R = G.regions.built('p68'); let e = { r: 'here' };
  if (G.room?.id !== 'p68_lock') { if (G.room?.id !== 'p68') return { err: 'in ' + G.room?.id }; stand(R.entries.p68_lock); const d = R.p68.lockDoor, r0 = P.through(d.x, d.z); e = { r: G.room?.id === 'p68_lock' ? 'entered' : 'failed:' + r0.r }; }
  const n0 = __said.length, c0 = G.hero.coins, r = P.talk('p68_lock'); readFound();
  return { enter: e.r, room: G.room?.id, talk: r.r, said: saidKeys(n0), coins: G.hero.coins - c0, items: G.story.items().map((i) => i.id), state: G.state };
});
const outOfShop = () => ev(() => { const r = P.enter('p68'); for (let i = 0; i < 10; i++) game.step(0.05); return { r: r.r, room: game.room?.id }; });
// at the gate: out of the room he is in by its door if need be, then stood on the gate's landing
const toGate = () => ev(() => {
  const G = game; if (G.room?.id !== 'p68') P.enter('p68');
  const R = G.regions.built('p68'); stand(R.entries.p68_hq);
  return { room: G.room?.id, at: [G.hero.pos.x, G.hero.pos.z].map((v) => +v.toFixed(1)) };
});
const tull = () => ev(() => { const n0 = __said.length, r = P.talk('p68_guard'); return { talk: r.r, said: saidKeys(n0), state: game.state }; });
// the gate itself: what is offered there, E pressed, what is said; then walked into
const gate = (press = true) => ev((press) => {
  const G = game, R = G.regions.built('p68'), q = R.p68.hqDoor, h = G.hero;
  stand({ x: q.x, z: q.z + 1.2, a: Math.PI });
  const it = G.findInteractable(), o = { kind: it?.kind ?? null, label: it?.label ?? null, npc: it?.npc?.def?.id ?? null };
  if (press && it?.kind === 'hq_gate') { const n0 = __said.length; P.tap('KeyE', 0.1); o.state = G.state; P.settle(); o.said = saidKeys(n0); o.after = G.state; }
  o.door = G.story.doors().filter((d) => d.room === 'p68_hq').length; o.items = G.story.items().map((i) => i.id); o.open = !!R.p68.gateOpen?.();
  return o;
}, press);
const walkIn = () => ev(() => {
  const G = game, R = G.regions.built('p68'), q = R.p68.hqDoor;
  stand({ x: q.x, z: q.z + 1.6, a: Math.PI });
  P.holdFor(['ArrowUp'], 2.5); let t = 0; while (G.trans && t < 5) { G.step(0.1); t += 0.1; } P.settle();
  return { room: G.room?.id, z: +(G.hero.pos.z - q.z).toFixed(2) };
});
const shot = async (name, f, a) => { if (!SHOTS) return; await ev(f, a); await page.waitForTimeout(300); await ev(() => game.renderer.render()); await page.screenshot({ path: `${SHOTS}/${name}.jpg`, quality: 90, timeout: 600000 }); console.log('  picture', `${SHOTS}/${name}.jpg`); };

const EN = { ask: ['p68_hq_lk_ask', 'p68_hq_tw_tell', 'p68_hq_lk_tell1', 'p68_hq_lk_tell2'], orders: ['p68_hq_ord1', 'p68_hq_ord2', 'p68_hq_ord3', 'p68_hq_ord4', 'p68_hq_ord5', 'p68_hq_tw_read'], relief: ['p68_hq_tw_gd', 'p68_hq_gd_ask', 'p68_hq_tw_relief', 'p68_hq_gd_rel'] };
const OLD_LK = ['p68_lk_0', 'p68_lk_1', 'p68_lk_2', 'p68_lk_evac'], OLD_GD = ['p68_gd_0', 'p68_gd_tw', 'p68_gd_1', 'p68_gd_2', 'p68_gd_3', 'p68_gd_night'];
const isOld = (said, list) => said.length === 1 && list.includes(said[0]);
const FAMILIES = { p68_met: true, p68_shelter: true, p68_told: true };
const ALLHQ = { p68_hq_told: true, p68_hq_filed: true, p68_hq_key: true, p68_hq_open: true, p68_hq_read: true, p68_hq_done: true };

if (OLD) {
  // ---------------------------------------------------------------- ?hq613=old: the game as before, whatever the save holds
  for (const [name, flags] of [['the families in, late', FAMILIES], ['every HQ-613 flag set (a save from the new game)', { ...FAMILIES, ...ALLHQ }]]) {
    const L = await load('base-13', flags), I = await island();
    check(`old, ${name}: loads to play, on the island with its guard`, L.state === 'play' && I.room === 'p68' && I.guard, { L, I });
    await toGate();
    const g = await gate();
    check(`old, ${name}: nothing is offered at the gate, no door in, no key in the pocket, the bars shut`, g.kind !== 'hq_gate' && g.door === 0 && !g.items.includes('p68_hq_key') && !g.open, g);
    const w = await walkIn();
    check(`old, ${name}: walking at the gate leaves him outside it`, w.room === "p68" && w.z > -0.3, w);   // (z from the door spot, 0.6 m before the bars: stopped by them)
    await toGate();
    const t = await tull();
    check(`old, ${name}: Tull says one of his old lines`, t.talk === 'talked' && isOld(t.said, OLD_GD), t);
    const b = await brannoc();
    check(`old, ${name}: Brannoc says one of his old lines, gives nothing`, b.talk === 'talked' && isOld(b.said, OLD_LK) && !b.items.includes('p68_hq_key'), b);
    const f = await flagsNow();
    check(`old, ${name}: no HQ-613 flag is set by any of it`, Object.keys(f).filter((k) => /^p68_hq_/.test(k) && !flags[k]).length === 0, f);
  }
} else {
  if (ONLY !== 'B') {
    // -------------------------------------------------------------- A: not late (chapter 9), the families in
    const L = await load('base-12', FAMILIES), I = await island();
    check('A: a chapter-9 save loads to play; on the island, its guard out', L.state === 'play' && L.key === 'council' && I.room === 'p68' && I.guard, { L, I });
    const b = await brannoc();
    check('A: Brannoc says one of his old lines (the gate\'s story has not begun)', b.talk === 'talked' && isOld(b.said, OLD_LK), b);
    const f = await flagsNow();
    check('A: no HQ-613 flag', !Object.keys(f).some((k) => /^p68_hq_/.test(k)), f);
    await outOfShop(); await toGate();
    const g = await gate();
    check('A: the gate is offered (Open), says its shut line, stays shut', g.kind === 'hq_gate' && g.label === 'p_door' && g.said?.join() === 'p68_hq_gate_shut' && g.after === 'play' && g.door === 0 && !g.open, g);
  }
  if (ONLY !== 'A') {
    // -------------------------------------------------------------- B: late (chapter 14)
    const L = await load('base-13'), I = await island();
    check('B: a chapter-14 save loads to play; on the island, its guard out', L.state === 'play' && L.key === 'network' && I.room === 'p68' && I.guard, { L, I });
    await toGate();
    let g = await gate();
    check('B: before: the gate is offered (Open) and refuses with its line; no door, the bars shut', g.kind === 'hq_gate' && g.label === 'p_door' && g.said?.join() === 'p68_hq_gate_shut' && g.after === 'play' && g.door === 0 && !g.open, g);
    let w = await walkIn();
    check('B: before: walking at the gate leaves him outside it', w.room === "p68" && w.z > -0.3, w);   // (z from the door spot, 0.6 m before the bars: stopped by them)
    let b = await brannoc();
    check('B: the families not in yet: Brannoc says one of his old lines', b.enter === 'entered' && b.talk === 'talked' && isOld(b.said, OLD_LK), b);
    check('B: … and no HQ-613 flag', !Object.keys(await flagsNow()).some((k) => /^p68_hq_/.test(k)));
    await ev((F) => { Object.assign(game.flags, F); game.story.applyFlags?.(); game.step(0.2); }, FAMILIES);
    b = await brannoc();
    check('B: the families in, late: the exchange (Brannoc asks, Twinsen tells him, two lines back)', b.talk === 'talked' && b.said.join() === EN.ask.join(), b);
    let f = await flagsNow();
    check('B: p68_hq_told; no key yet, not filed while he stays in the shop', f.p68_hq_told === true && !f.p68_hq_key && !f.p68_hq_filed && !b.items.includes('p68_hq_key'), f);
    b = await brannoc();
    check('B: asked again in the same visit: still filing, no key', b.said.join() === 'p68_hq_lk_wait' && !b.items.includes('p68_hq_key'), b);
    const o = await outOfShop();
    f = await flagsNow();
    check('B: out by the shop\'s door: the key is filed (p68_hq_filed)', o.room === 'p68' && f.p68_hq_filed === true && !f.p68_hq_key, { o, f });
    b = await brannoc();
    f = await flagsNow();
    check('B: back in: Brannoc\'s line and the key (found, in the pocket; p68_hq_key)', b.enter === 'entered' && b.said.join() === 'p68_hq_lk_key' && b.state === 'play' && b.items.includes('p68_hq_key') && f.p68_hq_key === true, { b, f });
    b = await brannoc();
    check('B: asked again: he sends him up the hill; one key only', b.said.join() === 'p68_hq_lk_go' && b.items.filter((i) => i === 'p68_hq_key').length === 1, b);
    await outOfShop(); await toGate();
    let t = await tull();
    check('B: Tull, the key in Twinsen\'s hand: his line about the key', t.talk === 'talked' && t.said.join() === 'p68_hq_gd_key', t);
    g = await gate(false);
    check('B: the gate is offered as Unlock', g.kind === 'hq_gate' && g.label === 'p_kc_unlock' && g.door === 0, g);
    g = await gate();
    f = await flagsNow();
    check('B: unlocked: Tull\'s line, p68_hq_open, the key spent, a door in, back in play', g.said?.join() === 'p68_hq_gd_open' && g.after === 'play' && f.p68_hq_open === true && !g.items.includes('p68_hq_key') && g.door === 1 && g.open, { g, f });
    const sw = await ev(() => { for (let i = 0; i < 50; i++) game.step(0.05); const L = []; game.regions.built('p68').group.traverse((q) => { if (q.name === 'hq613-leaf') L.push(+q.rotation.y.toFixed(2)); }); return L; });
    check('B: the two leaves have swung in', sw.length === 2 && sw.every((a) => Math.abs(a) > 1.2) && sw[0] * sw[1] < 0, sw);
    await shot('01-gate-open', () => { const G = game, R = G.regions.built('p68'), q = R.p68.hqDoor, h = G.hero; stand({ x: q.x - 0.4, z: q.z + 4.2, a: Math.PI }); G.doorCool = 999; for (let t = 0; t < 2.5; t += 0.05) { h.angle = Math.PI; G.step(0.05); } G.doorCool = 0; });
    await toGate();
    g = await gate(false);
    check('B: open: the gate offers nothing more', g.kind !== 'hq_gate', g);
    t = await tull();
    check('B: Tull, the gate open: he will not go in', t.said.join() === 'p68_hq_gd_in', t);
    await toGate();
    let e = await ev(() => { const r = P.enter('p68_hq'); for (let i = 0; i < 10; i++) game.step(0.05); const G = game, h = G.hero; return { r: r.r, room: G.room?.id, y: +h.pos.y.toFixed(2), gnd: +G.physics.groundAt(h.pos.x, h.pos.z, 3).toFixed(2) }; });
    check('B: walked in through the gate: the guardroom, on its floor', e.r === 'entered' && e.room === 'p68_hq' && Math.abs(e.y - e.gnd) < 0.1, e);
    await shot('02-guardroom', () => { const G = game, h = G.hero, c = G.room.center; h.pos.set(c.x - 0.2, 0, c.z + 0.6); h.angle = Math.PI * 0.9; G.camRig?.snap?.(); for (let t = 0; t < 2; t += 0.05) G.step(0.05); });
    const use = (what) => ev((what) => {
      const G = game, H = G.room.hq613, p = what === 'drawer' ? H.drawer : H.looks.find((l) => l.key === what), n0 = __said.length, c0 = G.hero.coins;
      const r = P.use(p.x, p.z, { kind: what === 'drawer' ? 'hq_drawer' : 'hq_look', near: 0.9 });
      return { r: r.r, target: r.target, said: saidKeys(n0), coins: G.hero.coins - c0, state: G.state };
    }, what);
    let d = await use('drawer');
    f = await flagsNow();
    check('B: the drawer: the orders (five lines) and Twinsen\'s, +40 kashes, p68_hq_read', d.r === 'used' && d.target?.label === 'p_open' && d.said.join() === EN.orders.join() && d.coins === 40 && f.p68_hq_read === true && d.state === 'play', { d, f });
    d = await use('drawer');
    check('B: the drawer again: one line, no kashes', d.target?.label === 'p_look' && d.said.join() === 'p68_hq_drawer_again' && d.coins === 0, d);
    for (const k of ['board', 'cot']) { const l = await use(k); check(`B: the ${k}: its line`, l.r === 'used' && l.said.join() === 'p68_hq_look_' + k && l.state === 'play', l); }
    // Save → reload → Continue, inside the room
    await ev(() => game.save(false));
    let C = await cont(); f = await flagsNow();
    const dr = await ev(() => ({ room: game.room?.id, coins: game.hero.coins, hq: !!game.room?.hq613, y: +game.hero.pos.y.toFixed(2) }));
    check('B: Save → reload → Continue in the guardroom: in it, in play, the flags kept', C.state === 'play' && dr.room === 'p68_hq' && Math.abs(dr.y) < 0.1 && ['p68_hq_told', 'p68_hq_filed', 'p68_hq_key', 'p68_hq_open', 'p68_hq_read'].every((k) => f[k] === true) && !f.p68_hq_done, { C, dr, f });
    d = await use('drawer');
    check('B: after the reload the drawer is read already: no second reward', d.said.join() === 'p68_hq_drawer_again' && d.coins === 0, d);
    e = await ev(async () => {
      const G = game, r = P.enter('p68'); for (let i = 0; i < 10; i++) G.step(0.05);
      let w = 0; while (w < 90 && !(G.npcs.find((q) => q.def.id === 'p68_guard')?.present)) { await new Promise((r2) => setTimeout(r2, 1000)); G.step(0.2); w++; }
      const R = G.regions.built('p68'), L = R.entries.p68_hq, h = G.hero;
      return { r: r.r, room: G.room?.id, off: +Math.hypot(h.pos.x - L.x, h.pos.z - L.z).toFixed(2), y: +h.pos.y.toFixed(2), gnd: +G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 2).toFixed(2), open: !!R.p68.gateOpen?.(), door: G.story.doors().filter((q) => q.room === 'p68_hq').length };
    });
    check('B: out by the room\'s exit: before the gate, on the ground, the gate open (after the reload too)', e.r === 'entered' && e.room === 'p68' && e.off < 2.5 && Math.abs(e.y - e.gnd) < 0.3 && e.open && e.door === 1, e);
    t = await tull(); f = await flagsNow();
    check('B: Tull hears his orders and is relieved (four lines; p68_hq_done)', t.said.join() === EN.relief.join() && f.p68_hq_done === true && t.state === 'play', { t, f });
    t = await tull();
    check('B: Tull afterwards: one of his closing lines', t.said.length === 1 && ['p68_hq_gd_after', 'p68_hq_gd_after2', 'p68_gd_night'].includes(t.said[0]), t);
    b = await brannoc();
    check('B: Brannoc\'s closing line', b.enter === 'entered' && b.said.join() === 'p68_hq_lk_after', b);
    b = await brannoc();
    check('B: Brannoc afterwards: never again "I won\'t make its key"', b.said.length === 1 && ['p68_hq_lk_after', 'p68_lk_evac'].includes(b.said[0]), b);
    await ev(() => game.save(false));
    C = await cont(); f = await flagsNow();
    const I2 = await ev(() => ({ room: game.room?.id, j: game.story.journal().filter((s) => s.title === I18N.t('p68_j_hq_title')).length }));
    check('B: a second reload (in the shop): every flag kept, the journal has the gate\'s entry', C.state === 'play' && I2.room === 'p68_lock' && Object.keys({ p68_hq_told: 1, p68_hq_filed: 1, p68_hq_key: 1, p68_hq_open: 1, p68_hq_read: 1, p68_hq_done: 1 }).every((k) => f[k] === true) && I2.j === 1, { C, I2, f });
  }
}
await browser.close();
done();
