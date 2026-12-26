// ESMER-613 (DEADENDS-613 C1/C3, the user's pick 8.12 "Puzzle + exit"): the old Esmer base under the desert mesa.
// By INPUT (A* over the game's collision, Classic controls, E to use, the arrows and E in the keys' list):
//   the yard first, through its old gate gap: the iron door is bolted from the other side; in by the round door; the
//   watch desk's console: two wrong threes (the keys spring back, nothing lost; the hint from the second), a half-pressed
//   try left (reset), then square, circle, lamp (the dormitory's chalk drawing): 15 kashes once, the word copied (an
//   inventory note, a journal line); the console again: a read, no second pay; the drawing read; the bulkhead's bolts
//   drawn; out by the passage into the yard; out of the yard on foot; back in by the yard's iron door; save → Continue
//   (kept, the passage still open); Neska at the Esmer trading house reads the word ("back soon"), once.
// ?esmer613=old: the base as before (the console a read, the welded bulkhead, no yard door, the yard shut in, Neska
// says nothing of it even with the new flags in the save). Chapter 4 by flags; the trip to Citadel is placed (staged),
// not sailed. Automated runtime only (SwiftShader, headless Chromium). Nobody played this.
//   SERVE=1 node tests/esmer613.mjs        (SHOTS=<dir>: four pictures for the review sheet)
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
// (in the Hacienda's yard, in the island's frame: HACIENDA.yard, inside its walls)
let yardSave = null;   // (a save made in the yard under the default: loaded with the switches at the end)
const inYard = (a) => a[0] === 'desert' && a[1] > 43.6 && a[1] < 50.1 && a[3] > -122 && a[3] < -115.4;

// chapter 4 on Desert Island by flags (as tools/esmer202-probe.mjs), and the page's helpers
const setup = (page) => page.evaluate(() => {
  const G = game;
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  G.settings.controls = 'classic';
  const D = G.rooms.desert, o = D.group.position, h = G.hero;
  h.pos.set(o.x - 10, G.physics.groundAt(o.x - 10, o.z - 51, 40), o.z - 51); h.angle = Math.PI; h.onGround = true; h.vy = 0; G.lastSafe = { x: h.pos.x, z: h.pos.z }; G.step(0.5);
});
const helpers = (page) => page.evaluate(() => {
  const G = game;
  window.said = []; const sv = G.say; G.say = function (n, lines, ...a) { window.said.push({ n, lines: [...lines] }); return sv.call(this, n, lines, ...a); };
  window.__heard = () => window.said.map((s) => (s.n ? s.n + ': ' : '') + s.lines.join(' '));
  // where he is: the scene, and his place in its own frame (the island's group, a room's centre)
  window.__at = () => { const h = G.hero, R = G.room; const o = R?.outdoor ? R.group.position : R?.center || { x: 0, z: 0 }; return [G.room?.id ?? 'citadel', +(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)]; };
  // a key in the console's list, by the keyboard (as a player: down to its row, E), then whatever it says
  window.__pick = (label) => {
    if (G.state !== 'shop') return 'state ' + G.state;
    const btns = [...document.querySelectorAll('#shop button')], i = btns.findIndex((b) => b.classList.contains('item') && b.textContent.includes(label));
    if (i < 0) return 'no ' + label;
    for (let n = 0; (G.hud.shopSel ?? 0) !== i && n < 10; n++) P.tap('ArrowDown', 0.05);
    P.tap('KeyE', 0.1); G.step(0.2); P.settle();
    return 'ok';
  };
  window.__keys = () => [...document.querySelectorAll('#shop .item')].map((b) => b.textContent + (b.disabled ? ' [off]' : ''));
  window.__inv = () => G.inventory.items().map((i) => i.id).filter((id) => /^e613/.test(id));
  // the inventory by its key, the note selected by the arrows; its name and line as shown; shut by the key again
  window.__invShow = () => {
    const r = {}; P.tap('KeyI', 0.1); r.open = G.state;
    const items = G.inventory.items(); r.want = items.findIndex((i) => /^e613/.test(i.id));
    for (let n = 0; G.inventory.sel !== r.want && n < 40; n++) P.tap('ArrowRight', 0.05);
    r.sel = G.inventory.sel; const el = document.querySelector('#inventory');
    r.name = el.querySelector('.inv-name')?.textContent || ''; r.desc = el.querySelector('.inv-desc')?.textContent || '';
    P.tap('KeyI', 0.1); G.step(0.2); r.closed = G.state; return r;
  };
  // draw calls of one frame as the game draws it (the renderer's own count; three frames, the last kept)
  window.__calls = () => { let c = 0; for (let i = 0; i < 3; i++) { G.renderer.renderer.info.reset(); G.renderer.render(); c = G.renderer.renderer.info.render.calls; } return c; };
  window.__journal = () => G.story.journal().flatMap((s) => s.lines || []).filter((l) => l.key === 'sh_j_e613');
});

const run = async (q) => {
  const { browser, context, page } = await launch({ width: 1280, height: 720 });
  page.setDefaultTimeout(0);
  const ev = (f, a) => page.evaluate(f, a);
  const shot = async (name) => { if (!SHOTS) return; await ev(() => { game.step(0.1); game.renderer.render?.(); }); await page.screenshot({ path: `${SHOTS}/${name}.png` }); };
  await open(page, '?nocine' + q); await menu(page, 'new');
  await setup(page); await helpers(page);
  return { browser, context, page, ev, shot };
};

// ================================================================ the default
{
  const { browser, page, ev, shot } = await run('');
  const A = await ev(() => { const D = game.rooms.desert; return { ch: game.flags.chapterKey, room: game.room?.id, yard: !!D.e202?.yard, doors: game.story.doors().filter((d) => d.room === 'esmerbase').length }; });
  check('chapter 4 on Desert Island; the yard\'s iron door built; one way into the hall (the round door)', A.ch === 'dig' && A.room === 'desert' && A.yard && A.doors === 1, A);

  // ---- the yard, from outside, before the bolts: through the old gate gap to the iron door
  const Y1 = await ev(() => { const G = game, y = G.rooms.desert.e202.yard; window.said.length = 0;
    const r = P.use(y.x, y.z, { kind: 'e613_yard', near: 1.0 });
    return { r: r.r, tg: r.target?.kind, label: r.target?.label, heard: window.__heard(), at: window.__at(), doors: G.story.doors().filter((d) => d.room === 'esmerbase').length, bolt: !!G.flags.e613_bolt }; });
  check('C1: walked from the camp into the Hacienda\'s yard by its gate gap (INPUT, A*); E at the iron door: "bolted from the other side"; no way in there yet', Y1.tg === 'e613_yard' && Y1.at[0] === 'desert' && Y1.heard.some((l) => /bolted from the other side/.test(l)) && Y1.doors === 1 && !Y1.bolt, Y1);
  await shot('yard-door');

  // ---- in by the round door; the console on the guard post
  const W1 = await ev(() => { const G = game, t0 = G.time, r = P.enter('esmerbase'); G.step(0.5); P.settle(); return { r: r.r, secs: +(G.time - t0).toFixed(0), at: window.__at(), calls: window.__calls() }; });
  console.log('info: draw calls in the hall at the round door\'s landing (the default):', W1.calls);
  check('from the yard up the mesa and in by the round door (INPUT, A*)', W1.at[0] === 'esmerbase', W1);
  const K0 = await ev(() => { const G = game, c = G.room.e202.console; window.said.length = 0; const c0 = G.hero.coins;
    const r = P.use(c.x, c.z, { kind: 'e613_console' });
    return { r: r.r, tg: r.target?.kind, label: r.target?.label, state: G.state, keys: window.__keys(), heard: window.__heard(), y: +G.hero.pos.y.toFixed(2), coins0: c0 }; });
  check('C3: up the rubble ramp to the watch desk; E: the console\'s line names its four keys, then the keys\' list (INPUT)', K0.tg === 'e613_console' && K0.label === 'p_e613_keys' && K0.state === 'shop' && K0.keys.length === 4 && K0.heard.some((l) => /four worn keys: a square, a circle, a wave and a lamp/.test(l)) && K0.y > 2.4, K0);
  const coins0 = K0.coins0;

  // ---- wrong three, once: the keys come back up, nothing lost, no hint yet
  const K1 = await ev(() => { const G = game; window.said.length = 0; const p = [window.__pick('The wave')]; const mid = window.__keys(); p.push(window.__pick('The circle'), window.__pick('The lamp'));
    return { p, mid, state: G.state, miss: G.flags.e613_miss, solved: !!G.flags.e613_solved, heard: window.__heard(), coins: G.hero.coins }; });
  check('a wrong three (wave, circle, lamp; by the keys): a pressed key stays down (greyed); then all spring back up with a line; nothing lost; no hint yet (INPUT)', K1.p.every((x) => x === 'ok') && K1.mid.some((k) => /wave.*\[off\]/i.test(k)) && K1.state === 'play' && K1.miss === 1 && !K1.solved && K1.heard.some((l) => /spring back up/.test(l)) && !K1.heard.some((l) => /^n_hero/.test(l)) && K1.coins === coins0, K1);
  // ---- wrong three, twice: his hint toward the drawing
  const K2 = await ev(() => { const G = game, c = G.room.e202.console; window.said.length = 0; P.use(c.x, c.z, { kind: 'e613_console' }); const p = ['The lamp', 'The square', 'The circle'].map((k) => window.__pick(k));
    return { p, state: G.state, miss: G.flags.e613_miss, solved: !!G.flags.e613_solved, heard: window.__heard(), coins: G.hero.coins }; });
  check('a second wrong three: the keys spring back, and Twinsen\'s hint: the drawing in the dormitory had arrows (INPUT)', K2.p.every((x) => x === 'ok') && K2.miss === 2 && !K2.solved && K2.heard.some((l) => /^n_hero: .*dormitory had arrows/.test(l)) && K2.coins === coins0, K2);
  // ---- left half pressed: the keys reset (nothing kept, nothing lost)
  const K3 = await ev(() => { const G = game, c = G.room.e202.console; P.use(c.x, c.z, { kind: 'e613_console' }); const p = window.__pick('The square'); const mid = window.__keys(); P.tap('Escape', 0.1); P.settle(); const st = G.state;
    P.use(c.x, c.z, { kind: 'e613_console' }); const again = window.__keys();
    return { p, mid, st, again, miss: G.flags.e613_miss }; });
  check('leaving the list with one key down (Esc): back to play; the next go starts with all four keys up; no miss counted (INPUT)', K3.p === 'ok' && K3.mid.some((k) => /square.*\[off\]/i.test(k)) && K3.st === 'play' && K3.again.length === 4 && !K3.again.some((k) => /\[off\]/.test(k)) && K3.miss === 2, K3);
  // ---- the drawing's order: square, circle, lamp
  const K4 = await ev(() => { const G = game; window.said.length = 0; const p = ['The square', 'The circle', 'The lamp'].map((k) => window.__pick(k));
    return { p, state: G.state, solved: !!G.flags.e613_solved, heard: window.__heard(), inv: window.__inv(), journal: window.__journal(), label: G.findInteractable()?.label }; });
  const paid1 = await ev((c0) => game.hero.coins - c0, coins0);
  check('square, circle, lamp (the drawing\'s order, by the keys): solved; the drawer\'s 15 kashes; the word copied: an inventory note and a journal line (INPUT)', K4.p.every((x) => x === 'ok') && K4.state === 'play' && K4.solved && paid1 === 15 && K4.heard.some((l) => /fifteen kashes/.test(l)) && K4.heard.some((l) => /^n_hero: .*copy the word down/.test(l)) && K4.inv.join() === 'e613word' && K4.journal.length === 1 && !K4.journal[0].done, { ...K4, paid1 });
  await shot('console-solved');
  const K5 = await ev((c0) => { const G = game, c = G.room.e202.console; window.said.length = 0; const r = P.use(c.x, c.z, { kind: 'e613_console' });
    return { label: r.target?.label, state: G.state, heard: window.__heard(), paid: G.hero.coins - c0 }; }, coins0);
  check('the console again: a read ("you have it copied"), no list, no second pay (INPUT)', K5.label === 'p_read' && K5.state === 'play' && K5.heard.some((l) => /copied down/.test(l)) && K5.paid === 15, K5);

  // ---- the clue on the main route of the base: the drawing in the dormitory
  const DR = await ev(() => { const G = game; P.enter('esmerdorm'); G.step(0.5); P.settle(); const d = G.room.e202.reads.find((r) => /drawing/.test(r.id)); window.said.length = 0;
    const r = P.use(d.x, d.z, { kind: 'e202_read' }); const out = { id: d.id, tg: r.target?.kind, heard: window.__heard(), at: window.__at() };
    P.enter('esmerbase'); G.step(0.5); P.settle(); out.back = window.__at(); return out; });
  check('the dormitory\'s chalk drawing reads its order: the pad, an arrow up to the ship, an arrow on to the lamp (INPUT)', DR.id === 'e613_drawing' && DR.tg === 'e202_read' && DR.heard.some((l) => /arrow up to a round ship, and an arrow on to a lamp/.test(l)) && DR.back[0] === 'esmerbase', DR);

  // ---- the bulkhead: bolted from this side; drawn; out by the passage into the yard
  const B1 = await ev(() => { const G = game, R = G.room, s = R.e202.seal; window.said.length = 0; const before = R.exits.some((e) => e.to === 'e613-yard');
    const r = P.use(s.x, s.z, { kind: 'e613_bolt' }); for (let i = 0; i < 20; i++) G.step(0.1);
    return { before, label: r.target?.label, flag: !!G.flags.e613_bolt, heard: window.__heard(), exit: R.exits.some((e) => e.to === 'e613-yard'), prompt: G.findInteractable()?.kind ?? null }; });
  check('C1: the hall\'s bulkhead, "Draw the bolts" (E): bolted from this side, drawn; the plate slides aside; its exit is there (INPUT)', !B1.before && B1.label === 'p_e613_bolt' && B1.flag && B1.heard.some((l) => /^Bolted from this side/.test(l)) && B1.exit && B1.prompt !== 'e613_bolt', B1);
  await shot('bulkhead-open');
  const X1 = await ev(() => { const G = game, r = P.exitTo('e613-yard'); G.step(0.5); P.settle(); const D = G.rooms.desert, y = D.e202.yard;
    return { r: r.r, at: window.__at(), fromDoor: +Math.hypot(G.hero.pos.x - y.x, G.hero.pos.z - y.z).toFixed(2), doors: G.story.doors().filter((d) => d.room === 'esmerbase').length, prompt: G.findInteractable()?.kind ?? null }; });
  check('through the passage: out in the Hacienda\'s yard by the iron door, outside its zone; the yard\'s door is now a way in (INPUT)', X1.at[0] === 'desert' && inYard(X1.at) && X1.fromDoor > 1.0 && X1.doors === 2 && X1.prompt !== 'e613_yard', X1);
  const X2 = await ev(() => { const G = game, o = G.rooms.desert.group.position, h = G.hero, hp = h.hp; const r = P.go(o.x + 45.5, o.z - 112.6, { tol: 0.6, maxT: 60 }); return { r: r.r, at: window.__at(), hurt: hp - h.hp }; });
  check('out of the yard on foot through its gate gap (INPUT, A*): nobody shut in', X2.r === 'arrived' && X2.at[3] > -114 && X2.hurt <= 0, X2);
  await shot('yard-gate');
  const X3 = await ev(() => { const G = game, r = P.enter('esmerbase'); G.step(0.5); P.settle(); return { r: r.r, at: window.__at() }; });
  check('back in by the yard\'s iron door: in the hall before the open bulkhead (INPUT)', X3.at[0] === 'esmerbase' && Math.abs(X3.at[1] + 7.45) < 0.8 && Math.abs(X3.at[3] - 0.5) < 0.8, X3);

  // ---- save → Continue: all kept, the passage open
  const S0 = await ev(() => { const G = game; G.save(false); return { coins: G.hero.coins, f: { s: !!G.flags.e613_solved, b: !!G.flags.e613_bolt, m: G.flags.e613_miss } }; });
  await open(page, '?nocine'); await menu(page, 'continue'); await helpers(page);
  await ev(() => { game.step(1); P.settle(); });
  const S1 = await ev(() => { const G = game, R = G.room; G.step(0.3);
    return { at: window.__at(), coins: G.hero.coins, f: { s: !!G.flags.e613_solved, b: !!G.flags.e613_bolt, m: G.flags.e613_miss }, exit: !!R?.exits?.some((e) => e.to === 'e613-yard'), inv: window.__inv(), bolts: G.findInteractable()?.kind ?? null }; });
  check('save → Continue: back in the hall; the kashes, the solved keys, the drawn bolts and the note kept; the passage still open (no bolts to draw)', S1.at[0] === 'esmerbase' && S1.coins === S0.coins && JSON.stringify(S1.f) === JSON.stringify(S0.f) && S1.exit && S1.inv.join() === 'e613word' && S1.bolts !== 'e613_bolt', { S0, S1 });
  const S2 = await ev(() => { const G = game, r = P.exitTo('e613-yard'); G.step(0.5); P.settle(); return { r: r.r, at: window.__at() }; });
  check('after the load, out by the passage again into the yard (INPUT)', S2.at[0] === 'desert' && inYard(S2.at), S2);

  // ---- the note in the inventory, opened by its key (I), the note selected by the arrows: shown, named, no page error
  const I1 = await ev(() => window.__invShow());
  check('the inventory (I): the console\'s word is there; selected, its name and its line shown (not yet read) (INPUT)', I1.open === 'inventory' && I1.sel === I1.want && /word/i.test(I1.name) && I1.desc.length > 10 && !/back soon/.test(I1.desc) && I1.closed === 'play', I1);

  // ---- a save made standing in the yard (the default), kept for the switches' loads below
  yardSave = await ev(() => { const G = game; G.step(0.2); G.save(false); return { s: localStorage.getItem('lba3_save_v1'), at: window.__at() }; });
  check('a save made in the yard (the default)', inYard(yardSave.at) && !!yardSave.s, yardSave.at);

  // ---- the yard by the stuck sweep's flood fill (tests/lib/stucksweep.js) seeded inside it: the walk reaches well
  //      beyond its walls (the gate gap), and no trapped spot in or by the yard (its posts, the plank leaf, the well)
  await page.addScriptTag({ path: fileURLToPath(new URL('./lib/stucksweep.js', import.meta.url)) });
  const F1 = await ev(() => { const G = game, o = G.rooms.desert.group.position, h = G.hero, back = [h.pos.x, h.pos.y, h.pos.z];
    const r = SW.area('desert', { at: { x: back[0], y: back[1], z: back[2] }, maxR: 16, confirm: 40 });   // (seeded where he stands: the yard's middle is its well)
    h.pos.set(...back); h.vy = 0; G.step(0.2);
    const by = (t) => t.local ? t.local[0] > 42.6 && t.local[0] < 51.1 && t.local[1] > -123 && t.local[1] < -114.4 : true;
    return { err: r.err || null, cells: r.cells, samples: r.samples, capped: r.capped, trapped: (r.trapped || []).length, trappedByYard: (r.trapped || []).filter(by), ms: r.ms }; });
  check('the flood fill from inside the yard: it walks out (cells far beyond the yard\'s ~170), and nothing trapped in or by the yard (staged: the sweep\'s own walk)', !F1.err && F1.cells > 600 && !F1.trappedByYard.length, F1);

  // ---- Neska reads the word (the trip to Citadel placed: staged; the talk by input)
  const N1 = await ev(() => { const G = game; G.exitRoom({ x: -84, z: 38.5, a: 0 }, true, true); G.step(0.5); P.settle(); window.said.length = 0; const r = P.talk('sefa'); const st = G.state; if (G.state === 'shop') { P.tap('Escape', 0.1); P.settle(); }
    return { r: r.r, st, heard: window.__heard(), read: !!G.flags.e613_read, inv: window.__inv(), journal: window.__journal() }; });
  check('Neska at the Esmer trading house reads the word: "back soon", a very long lunch; the note now says so; the journal line done (INPUT: talk)', N1.r === 'talked' && N1.heard.some((l) => /^n_sefa: .*back soon/.test(l)) && N1.heard.some((l) => /^n_sefa: .*long lunch/.test(l)) && N1.read && N1.inv.join() === 'e613wordr' && N1.journal[0]?.done === true, N1);
  const N2 = await ev(() => { const G = game; window.said.length = 0; const r = P.talk('sefa'); if (G.state === 'shop') { P.tap('Escape', 0.1); P.settle(); } return { r: r.r, heard: window.__heard() }; });
  check('Neska again: the word is not read twice (INPUT: talk)', N2.r === 'talked' && !N2.heard.some((l) => /back soon/.test(l)), N2);
  const I2 = await ev(() => window.__invShow());
  check('the inventory (I) after Neska: the note says what it reads ("back soon") (INPUT)', I2.open === 'inventory' && I2.sel === I2.want && /back soon/.test(I2.desc) && I2.closed === 'play', I2);
  await browser.close();
}

// ================================================================ ?esmer613=old: as before
{
  const { browser, ev } = await run('&esmer613=old');
  const O1 = await ev(() => { const G = game, D = G.rooms.desert; return { yard: !!D.e202?.yard, doors: G.story.doors().filter((d) => d.room === 'esmerbase').length }; });
  const O2 = await ev(() => { const G = game; P.enter('esmerbase'); G.step(0.5); P.settle(); const calls = window.__calls(); const R = G.room, log = R.e202.reads.find((r) => r.id === 'e202_log'); window.said.length = 0;
    const r = log ? P.use(log.x, log.z, { kind: 'e202_read' }) : { r: 'no log' };
    const out = { calls, at: window.__at(), r: r.r, tg: r.target?.kind, state: G.state, heard: window.__heard(), console: !!R.e202.console, seal: !!R.e202.seal, exit: R.exits.some((e) => e.to === 'e613-yard') };
    P.enter('esmerdorm'); G.step(0.5); P.settle(); out.drawing = G.room.e202.reads.map((x) => x.id); return out; });
  check('?esmer613=old: one way into the hall; the console is the old read (no keys), no bulkhead bolts, no passage; the drawing the old read (INPUT)', !O1.yard && O1.doors === 1 && O2.at[0] === 'esmerbase' && O2.tg === 'e202_read' && O2.state === 'play' && O2.heard.some((l) => /one word nobody here can read\.$/.test(l)) && !O2.console && !O2.seal && !O2.exit && O2.drawing.includes('e202_drawing') && !O2.drawing.includes('e613_drawing'), { O1, O2 });
  console.log('info: draw calls in the hall at the round door\'s landing (?esmer613=old):', O2.calls);
  const O3 = await ev(() => { const G = game; P.enter('esmerbase'); G.step(0.5); P.settle(); P.exitTo('e202-out'); G.step(0.5); P.settle(); const o = G.rooms.desert.group.position, h = G.hero; const r = P.go(o.x + 45.0, o.z - 118.0, { tol: 0.5, maxT: 90 }); return { r: r.r, at: window.__at() }; });
  check('?esmer613=old: the yard is shut in as before (a walk to its iron door ends outside its wall)', O3.at[0] === 'desert' && !(O3.at[1] > 43.6 && O3.at[1] < 50.1 && O3.at[3] > -122 && O3.at[3] < -115.4), O3);
  // a save from the default (the new flags, standing in the yard) loaded with the switch: outside the gate's place, and
  // Neska says nothing of a word this build has no note for (placed: staged)
  const O4 = await ev(() => { const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero; Object.assign(G.flags, { e613_solved: true, e613_bolt: true, e613_miss: 1 });
    h.pos.set(o.x + 45.0, G.physics.groundAt(o.x + 45.0, o.z - 118.0, 40), o.z - 118.0); h.vy = 0; G.step(0.3); const at = window.__at();
    G.exitRoom({ x: -84, z: 38.5, a: 0 }, true, true); G.step(0.5); P.settle(); window.said.length = 0; const r = P.talk('sefa'); if (G.state === 'shop') { P.tap('Escape', 0.1); P.settle(); }
    return { at, r: r.r, heard: window.__heard(), inv: window.__inv(), journal: window.__journal(), read: !!G.flags.e613_read }; });
  check('?esmer613=old with a newer save\'s flags: one standing in the yard is put outside its gate\'s place; no note, no journal line, Neska says nothing of it (staged)', O4.at[0] === 'desert' && O4.at[3] > -115.2 && O4.r === 'talked' && !O4.heard.some((l) => /back soon/.test(l)) && !O4.inv.length && !O4.journal.length && !O4.read, O4);
  await browser.close();
}

// ================================================================ the default's yard save, loaded with a switch (Continue)
// The real path: the save made in the yard above, put back in storage, the page opened with the switch, Continue
// (applySave's own spot checks, then the game's frames): he must not stay in a yard the old walls shut in.
for (const q of ['&esmer613=old', '&esmer202=old']) {
  if (!yardSave?.s) { check(`${q}: the yard save loaded (no save was made)`, false); continue; }
  const { browser, page } = await launch({ width: 1280, height: 720 });
  page.setDefaultTimeout(0);
  await open(page, '?nocine' + q);
  await page.evaluate((s) => localStorage.setItem('lba3_save_v1', s), yardSave.s);
  await open(page, '?nocine' + q); await menu(page, 'continue');
  const L = await page.evaluate(() => { const G = game; G.step(1); P.settle(); G.step(0.5); const h = G.hero, R = G.room, o = R?.outdoor ? R.group.position : { x: 0, z: 0 };
    const at = [R?.id ?? 'citadel', +(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)];
    const go = P.go(o.x - 10, o.z - 51, { tol: 1.0, maxT: 150 });   // (back to the camp, where the walk in began)
    return { at, state: G.state, ch: G.flags.chapterKey, walk: go.r, after: [+(h.pos.x - o.x).toFixed(2), +(h.pos.z - o.z).toFixed(2)] }; });
  check(`${q}: the default's yard save, Continue: on Desert Island, not in the shut yard (put outside its gate's place); he walks back to the camp (INPUT, A*)`, L.at[0] === 'desert' && !inYard(L.at) && L.state === 'play' && L.ch === 'dig' && L.walk === 'arrived', L);
  await browser.close();
}
process.exit(done() ? 1 : 0);
