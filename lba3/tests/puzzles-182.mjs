// P182 PUZZLES-182 (docs/lba-maturity/PUZZLES-182.md): the four puzzles a pilot tester could not solve, each played by
// input where it says INPUT (tests/lib/player.js: walking, E, K, F, the inventory, menu picks), asserting that the new
// hint or prompt appears at the moment it should and that the solution then works:
//   1 the cellar's boarded coal chute: a bare-fist punch only thuds, then Twinsen thinks of the miners' gloves "made for
//     punching rock" (the journal says so too); the glove taken in the old Wannie mine (the lantern lit) is followed by how
//     to wear it; back in the cellar, a bare-fist punch with the glove owned says to wear it; worn (the inventory), it
//     breaks the boards;
//   2 Arthur's boat: after the first race Twinsen means to look under Lulu's boat; the keel fitted and the sail never set:
//     the boat stays upright and loses, and Twinsen says the sail is what is left (not "Lulu's has something under it");
//     the flags' line while unread; after two losses with the keel, the plainer word; half out wins;
//   3 Tali's third game: three misses, her hint; six, her second and Twinsen's thought about the board; her talk repeats
//     it; off the board: the surprise. After her way (c3b), six misses: her plain hint; off the board: the surprise;
//   4 the Esmer line bought at Nara's case: its tip at once (Nara or her card), the toast, the description's first
//     sentence says how; the test step's sign before the pack; Baldino's lilac tin under the Whispering Cliffs looked at
//     from below (Baldino might know); the line cast at it: the cord slips off (the toast), nothing taken; Baldino's word.
// ISO (logged): chapter 4 by its flags (as tests/equip2b.mjs); journeys by the room switch the ferry/shuttle use; the
// lantern given; the glove set aside between its two uses; magic topped up between Tali's throws; the boat's hook set.
// SHOTS=dir (default captures/p182): one play-camera picture of the Citadel tin stack. SERVE=1. Automated runtime only.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const SHOTS = process.env.SHOTS || 'captures/p182';
const ONLY = process.env.ONLY || '1234';   // (parts, e.g. ONLY=3)
fs.mkdirSync(SHOTS, { recursive: true });
const said = () => ev(() => { const s = window._said.slice(); window._said.length = 0; return s; });
const toasts = () => ev(() => { const s = window._toasts.slice(); window._toasts.length = 0; return s; });
const has = (l, re) => l.some((x) => re.test(x));

await open(page, '?nocine'); await menu(page, 'new');
await ev(async () => {
  const G = game;
  window._said = []; const sv = G.say; G.say = function (n, lines, ...a) { window._said.push(...[].concat(lines)); return sv.call(this, n, lines, ...a); };
  window.said = () => window._said.splice(0); window.toasts = () => window._toasts.splice(0);   // (page side: clear before a step)
  window._toasts = []; const st = G.hud.toast.bind(G.hud); G.hud.toast = (k, ...a) => { window._toasts.push(k); return st(k, ...a); };
  window.T = {
    useItem(id) { P.tap('KeyI', 0.1); if (G.state !== 'inventory') return 'no inventory'; const items = G.inventory.items(), i = items.findIndex((x) => x.id === id); if (i < 0) { P.tap('KeyI', 0.1); return 'not carried'; } const n = items.length, cur = G.inventory.sel ?? 0; for (let k = 0; k < (i - cur + n) % n; k++) P.tap('ArrowRight', 0.05); const sel = G.inventory.items()[G.inventory.sel]?.id; P.tap('KeyE', 0.1); P.settle(); return sel === id ? 'used' : 'selected ' + sel; },
    punch(x, z) { P.face(x, z); P.tap('KeyK', 0.6); for (let i = 0; i < 20 && G.state === 'play'; i++) G.step(0.1); P.settle(); },
    toCit(x, z, a = 0) { if (G.room) G.exitRoom({ x, z, a }, true); P.settle(); G.story.refreshCast(); G.step(0.3); P.settle(); },
    toRegion(id, at) { G.regions.ensure(id, 'test'); const R = G.rooms[id]; G.enterRoom(id, at || R.spawn, true); P.settle(); G.story.refreshCast(); G.step(0.5); P.settle(); },
  };
  P.settle(); Object.assign(G.flags, { prologueDone: true, intro: true, opening: true, c1_started: true, c1_radio: true, c1_veskGone: true, c1_done: true, c1_plan: true, c2_shield: true, c2_done: true, chapter: 2, chapterKey: 'zeelich' });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); P.settle();
});
iso('chapter 4 (The Dig) by its flags; 100 kashes given for the purchases');
await ev(() => { game.hero.coins = 100; });

if (ONLY.includes('1')) {
// ================================================================ 1 · the cellar's boarded coal chute
const c1 = await ev(() => { const G = game, B = G.story.arsenal; T.toCit(-52.5, 82.5, Math.PI / 2); G.regions.ensure('cellar', 'test'); P.enter('house'); P.enter('cellar');
  const b = B.boards; const u = P.use(b.x, b.z, { kind: 'a_boards', near: 1.0 }); said(); toasts();
  G.hero.combat.equip('fists', true); T.punch(b.x, b.z);
  return { room: G.room?.id, u: u.r, ch: G.flags.chapterKey, broken: !!G.flags.a_boards, j: G.story.journal().flatMap((s) => s.lines.map((l) => l.key)) }; });
const c1l = await said(), c1t = await toasts();
check('1 INPUT: the boarded chute (E), then a bare-fist punch (K): a thud, then Twinsen: the Wannie miners\' gloves "made for punching rock"; the journal says a miner\'s glove would do', c1.room === 'cellar' && c1.u === 'used' && !c1.broken && c1t.includes('a_boards_thud') && has(c1l, /made for punching rock/) && c1.j.includes('p182_j_boards'), { c1, c1l, c1t });
const c2 = await ev(() => { const G = game, h = G.hero; h.arms.lantern = true; T.toRegion('isle_undergas'); const lt = T.useItem('lantern');
  const N = G.story.arsenal.nooks.find((n) => n.id === 'ug'); said(); toasts(); const u = P.use(N.x, N.z, { kind: 'a_nook', near: 1.0 }); P.settle(); for (let i = 0; i < 30; i++) G.step(0.1); P.settle();
  return { lt, u: u.r, glove: h.arms.glove, found: (G.foundObj?.shown || []).includes('glove') }; });
const c2l = await said(), c2t = await toasts();
check('1 INPUT: the old Wannie mine (lantern lit, E): the glove\'s line, its found box, then how to wear it (the toast with the keys)', c2.glove && c2.found && has(c2l, /glove/) && c2t.includes('zo_toast_glove'), { c2, c2l, c2t });
const c3 = await ev(() => { const G = game, b = G.story.arsenal.boards; T.toCit(-52.5, 82.5, Math.PI / 2); P.enter('house'); P.enter('cellar'); P.go(b.x, b.z + 1.3, { tol: 0.5 }); said(); toasts();
  G.hero.combat.equip('fists', true); T.punch(b.x, b.z); const mid = { broken: !!G.flags.a_boards, j: G.story.journal().flatMap((s) => s.lines.map((l) => l.key)) };
  const w = T.useItem('glove'); const c0 = G.hero.coins; P.go(b.x, b.z + 1.3, { tol: 0.5 }); T.punch(b.x, b.z);
  return { mid, w, weapon: G.hero.combat.weapon, broken: !!G.flags.a_boards, coins: G.hero.coins - c0 }; });
const c3l = await said(), c3t = await toasts();
check('1 INPUT: back in the cellar with the glove not worn, a bare-fist punch: "That\'s what my Wannie glove is for" and the toast how to wear it; the journal: put it on', !c3.mid.broken && has(c3l, /Wannie glove is for/) && c3t.includes('zo_toast_glove') && c3.mid.j.includes('p182_j_boards_glove'), { c3, c3l, c3t });
check('1 INPUT: the glove worn (the inventory, E), a punch (K) breaks the boards: the purse behind them', c3.w === 'used' && c3.weapon === 'glove' && c3.broken && c3.coins > 0, c3);

}
if (ONLY.includes('4')) {
// ================================================================ 4 · the Esmer line, the test step, Baldino's tins
const l1 = await ev(() => { const G = game, h = G.hero; T.toRegion('zeelich'); const C = G.story.arsenal.case; said(); toasts();
  P.use(C.x, C.z, { kind: 'a_case', near: 1.2 }); for (let i = 0; i < 40 && G.state === 'dialog'; i++) P.tap('KeyE', 0.12);
  const shop = G.state; const i = [...document.querySelectorAll('#shop .item')].findIndex((e) => /Esmer line/.test(e.textContent)); const pick = i >= 0 ? P.menuPick(i) : { r: 'no line' };
  if (G.state === 'shop') P.tap('Escape', 0.2); P.settle(); G.step(0.5); P.settle();
  return { shop, pick: pick.r, line: h.arms.line, tip: !!G.flags.e2b_tip, nara: !!P.npc('nara')?.present }; });
const l1l = await said(), l1t = await toasts();
const desc = await ev(async () => { const { t } = await import('/src/game/i18n.js'); return t('itd_line'); });
check('4 INPUT: the Esmer line bought at Nara\'s case: on leaving, how to use it (the toast) and where to try it at once (Nara by her case, or her card by the jar): the cloud canal', l1.line && l1.tip && l1t.includes('e2b_toast_linehow') && has(l1l, /cloud canal|CLOUD CANAL/), { l1, l1l, l1t });
// (TEXT-613: the card opens with what the line does; how to take it in hand is the inventory's one shared line,
//  inv_how_wheel, at the end of every wheel weapon's card. ?text613=old (QUERY=text613=old): the old card)
const OLD613 = /text613=old/.test(process.env.QUERY || '');
check(OLD613 ? '4: the line\'s description begins with how to use it (take it in hand, attack to cast at a cord ring)' : '4: the line\'s description begins with what it does (cast at a cord ring, reels you across)',
  OLD613 ? /^Use it here .* attack to cast it at a cord ring/.test(desc) : /^Cast it at a cord ring and it reels you/.test(desc), desc);
const s1 = await ev(() => { const G = game, S = G.story.arsenal.step; if (!S) return { none: true }; said(); const u = P.use(S.sign.x, S.sign.z, { kind: 'a_jetsign', near: 0.9 }); return { u: u.r, pack: !!G.hero.arms.jetpack }; });
const s1l = await said();
check('4 INPUT: Baldino\'s test step\'s sign (E) before the pack: not a climb', s1.none || (s1.u === 'used' && has(s1l, /isn't my climbing/)), { s1, s1l });
const t1 = await ev(async () => { const G = game; const { W5 } = await import('/src/game/wave5world.js'); window.W5 = W5;
  T.toCit(-60, -20, Math.PI); const S = W5.tins[1]; if (!S) return { none: true }; P.go(S.x + 3, S.z + 3, { tol: 0.6 }); said(); toasts();
  const u = P.use(S.x, S.z, { kind: 'w5t_low', near: 1.4, match: 2 }); P.settle();
  return { u: u.r, seen: !!G.flags.w5t_seen, at: [S.x, S.z] }; });
const t1l = await said();
check('4 INPUT: the lilac tin on its rock under the Whispering Cliffs, looked at from below (E) without the pack: too high, nothing for a line, Baldino might know', t1.u === 'used' && t1.seen && has(t1l, /lilac tin/) && has(t1l, /Baldino might know/), { t1, t1l });
// (the picture before the cast, so no toast covers the stack's top)
await ev(() => { const S = W5.tins[1]; P.go(S.x + 3.0, S.z + 3.2, { tol: 0.5 }); P.face(S.x, S.z); game.camRig.lba && (game.camRig.lba.init = false); game.step(1.2); game.renderer.render(); });
await page.screenshot({ path: path.join(SHOTS, 'tin-citadel.jpg'), type: 'jpeg', quality: 75, timeout: 240000 }).catch((e) => console.log('  shot failed ' + e.message));
console.log('  capture ' + path.join(SHOTS, 'tin-citadel.jpg') + ' (the Citadel tin stack, play camera, for the tester to confirm these are the "purple secrets")');
const t2 = await ev(() => { const G = game, S = W5.tins[1], h = G.hero; const w = T.useItem('line'); P.go(S.x + 2.6, S.z + 2.6, { tol: 0.5 }); P.face(S.x, S.z); toasts();
  const TL = G.gadgets.tools; TL.castCool = 0; P.tap('KeyK', 0.03); for (let i = 0; i < 90 && (TL.cord || TL.zip); i++) G.step(1 / 30); G.step(0.3); P.settle();
  return { w, weapon: h.combat.weapon, taken: !!G.flags.w5t_1, vis: S.tin.visible }; });
const t2t = await toasts();
check('4 INPUT: the line (inventory) cast (K) at the tin: the cord slips off, the toast says someone has to go up there; the tin stays', t2.weapon === 'line' && !t2.taken && t2.vis && t2t.includes('p182_toast_tintied'), { t2, t2t });
const t3 = await ev(() => { const G = game; T.toRegion('zeelich'); G.regions.ensure('workshop', 'test'); G.story.refreshCast(); G.step(0.3); const n = P.npc('baldino'); if (!n?.present) return { absent: true }; said(); const k = P.talk('baldino'); const a = said_(); const k2 = P.talk('baldino'); return { k: k.r, k2: k2.r, early: !!G.flags.w5t_balEarly, a };
  function said_() { const s = window._said.slice(); window._said.length = 0; return s; } });
const t3l = await said();
if (t3.absent) console.log('  INFO Baldino not present in chapter 4 here: his word not checked');
else check('4 INPUT: Baldino (TALK) after the tin was seen: his lilac tins are bits of his first flying prototype, to fetch once the new one is ready; said once', t3.early && has(t3.a, /flying prototype/) && !has(t3l, /flying prototype/), { t3, t3l });

}
if (ONLY.includes('2')) {
// ================================================================ 2 · Arthur's boat
const a0 = await ev(async () => { const G = game; const W4m = await import('/src/game/wave4world.js'); window.W4 = W4m.W4; window.W = () => G.story.w4;
  T.toCit(-52.5, 82.5, Math.PI / 2); Object.assign(G.flags, { w4b_hook: 1 }); G.story.applyFlags(); G.story.refreshCast({ walk: false }); G.step(0.5); P.settle();
  const P0 = W4.pond; P.go(P0.x + 1.6, P0.z + 2.4, { tol: 0.5 }); said(); const k = P.talk('lulu'); P.settle(); return { k: k.r, seen: !!G.flags.w4b_seen }; });
const a0l = await said();
iso('the boat\'s hook set by its flag (Arthur\'s own hook talk is tests/wave4.mjs\'s)');
check('2 INPUT: the first race watched (TALK Lulu): Arthur loses; Twinsen now wants a closer look under Lulu\'s boat', a0.seen && has(a0l, /closer look at what's under it/), { a0, a0l });
const probe = await ev(() => { const G = game, h = G.hero, L = W4.boats.lulu.pos, P0 = W4.pond, x0 = h.pos.x, z0 = h.pos.z, out = {};
  for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18; for (const r of [2.1, 2.5]) { const x = P0.x + Math.sin(a) * r, z = P0.z + Math.cos(a) * r; if (Math.hypot(x - L.x, z - L.z) > 1.35) continue; h.pos.x = x; h.pos.z = z; h.angle = Math.atan2(L.x - x, L.z - z); const tg = P.target(); out[tg?.kind ?? 'none'] = (out[tg?.kind ?? 'none'] || 0) + 1; } }
  h.pos.x = x0; h.pos.z = z0; return out; });
console.log('  INFO the prompt facing Lulu\'s boat from the spots round the rim within its reach: ' + JSON.stringify(probe));
const race = () => ev(() => { const G = game; const k = P.talk('lulu'); const m = G.state === 'shop' ? P.menuPick(0) : { r: 'no menu' }; for (let i = 0; i < 200 && (G.state === 'cutscene' || W().race); i++) G.step(0.1); P.settle(); return { k: k.r, m: m.r, won: !!G.flags.w4b_won }; });
const fix = (id) => ev((id) => { const A = W4.boats.arthur.pos; const u = P.use(A.x, A.z, { kind: 'w4b_aboat', near: 1.0, match: 2.2 }); const items = [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span').textContent); const i = { keel: 'Fit a keel weight', half: 'Sail: half out' }[id]; const n = items.indexOf(i); const p = n >= 0 ? P.menuPick(n) : { r: 'no item' }; P.settle(); return { u: u.r, pick: p.r }; }, id);
const a1 = await ev(() => { const G = game, L = W4.boats.lulu.pos; const u = P.use(L.x, L.z, { kind: 'w4b_lboat', near: 0.9, match: 2 }); return { u: u.r, keelSeen: !!G.flags.w4b_keelSeen }; });
const a1f = await fix('keel'); await said();
check('2 INPUT: Lulu\'s boat (E, its prompt): the keel weight seen; Arthur\'s boat (E): the keel fitted', a1.keelSeen && a1f.pick === 'picked' && (await ev(() => !!game.flags.w4b_keel)), { a1, a1f });
const r1 = await race(); const r1l = await said();
check('2 INPUT: a race with the keel on and the sail never set: lost, upright; "The weight works. Now the sail"; not "Lulu\'s has something under it"; the harbour flags\' line (unread)', !r1.won && has(r1l, /weight works/) && !has(r1l, /something under it/) && has(r1l, /harbour flags/), { r1, r1l });
const fl = await ev(() => { const F = W4.flags[1]; const u = P.use(F.x, F.z, { kind: 'w4b_flag', near: 1.0, match: 2 }); P.settle(); const P0 = W4.pond; P.go(P0.x + 1.6, P0.z + 2.4, { tol: 0.5 }); return { u: u.r, wind: !!game.flags.w4b_wind }; });
await said();
const r2 = await race(); const r2l = await said();
check('2 INPUT: the flags read (E); a second loss with the keel on: the plainer word (tight turns, all out flaps: somewhere in between)', fl.wind && !r2.won && has(r2l, /Somewhere in between/), { fl, r2, r2l });
const a2 = await fix('half'); const r3 = await race(); const r3l = await said();
check('2 INPUT: the sail half out (E, the menu), a race: Arthur wins', a2.pick === 'picked' && r3.won && has(r3l, /I won/), { a2, r3, r3l });

}
if (ONLY.includes('3')) {
// ================================================================ 3 · Tali's third game
await ev(async () => {
  const { flight, OWC } = await import('/src/game/offwall.js'); const G = game;
  window.OWC = OWC; window.OW = () => G.story.offwall; window.CT = () => G.rooms.desert.offwall;
  window.Ct = (x, z) => ({ x: +(x + OWC.shift.x).toFixed(3), z: +(z + OWC.shift.z).toFixed(3) });
  window.Dl = (p) => ({ x: 3400 + p.x, z: p.z });
  window.aim = (want) => { const h = G.hero, C = CT(), bw = C.W(C.bell.x, C.bell.z), g = OWC.g; const hit = (x, y, z) => Math.hypot(x - bw.x, z - bw.z) < 0.45 && y > g + 0.1 && y < g + 1.9; const runs = []; let run = [];
    for (let d = -180; d <= 180; d += 0.5) { const a = d * Math.PI / 180, r = flight(G, h.pos.x, h.pos.z, a, { beh: h.behaviour, hit }); const walls = r.hit ? r.contacts.filter((c) => c.kind === 'wall') : []; const ok = !!r.hit && want({ walls: walls.length, board: walls.some((c) => c.c === C.boardCol) }); if (ok) run.push(a); else if (run.length) { runs.push(run); run = []; } }
    if (run.length) runs.push(run); runs.sort((p, q) => q.length - p.length); return runs.length ? runs[0][runs[0].length >> 1] : null; };
  window.faceA = (a) => { const h = G.hero, K = G.input.keys, norm = (x) => Math.atan2(Math.sin(x), Math.cos(x)); for (let i = 0; i < 400; i++) { const d = norm(a - h.angle); if (Math.abs(d) < 0.006) break; K.delete('ArrowLeft'); K.delete('ArrowRight'); K.add(d > 0 ? 'ArrowLeft' : 'ArrowRight'); G.step(Math.max(1 / 240, Math.min(1 / 30, Math.abs(d) / (Math.PI / 2) * 0.8))); K.delete('ArrowLeft'); K.delete('ArrowRight'); G.step(1 / 60); } P.release(); G.step(0.2); };
  window.throwF = () => { G.hero.mp = G.hero.mpMax; P.tap('KeyF', 0.05); for (let i = 0; i < 60 && G.state === 'play' && G.ball.state !== 'idle'; i++) G.step(0.1); for (let i = 0; i < 10 && G.state === 'play'; i++) G.step(0.1); P.settle(); };
  window.walkTo = (p) => { const w = Dl(p); return P.go(w.x, w.z, { tol: 0.25, maxT: 120 }).r; };
  // (misses until the count has grown by n: a throw that did not count is thrown again, 3 at most)
  window.miss = (n) => { const want = (G.flags.dx_ow_miss | 0) + n; for (let i = 0; i < n + 3 && (G.flags.dx_ow_miss | 0) < want; i++) { faceA(Math.PI); throwF(); } return G.flags.dx_ow_miss | 0; };
  window.setOw = (o) => { const f = G.flags; for (const k of Object.keys(f)) if (k.startsWith('dx_ow_')) delete f[k]; Object.assign(f, o); G.story.applyFlags(); G.step(0.3); P.settle(); };
});
iso('Desert Island by the room switch; games 1 and 2 won by their flags (tests/off-the-wall.mjs plays them); magic topped up before each throw');
const o1 = await ev(() => { const G = game; T.toRegion('desert', { ...Dl(Ct(-76, -82)), a: 0 }); setOw({ dx_ow_met: true, dx_ow_c1: true, dx_ow_c2: true }); const w = walkTo(OWC.ring3); window._said.length = 0; const n3 = miss(3); const a = window._said.splice(0); const n6 = miss(3); const b = window._said.splice(0);
  return { w, stage: OW().stage(), n3, n6, a, b, tali: !!OW().tali()?.present }; });
check('3 INPUT: game 3 from her ring, three misses (F): her hint (past the end of the board)', o1.tali && o1.stage === 'c3' && o1.n3 === 3 && has(o1.a, /past the end of the board/), o1);
check('3 INPUT: six misses: her second word, and Twinsen thinks of the board: it stops a ball just as well as the wall', o1.n6 === 6 && has(o1.b, /Joss gave up/) && has(o1.b, /board stops a ball/), o1);
const o2 = await ev(() => { window._said.length = 0; const k = P.talk('ow_tali'); const l = window._said.splice(0); return { k: k.r, l }; });
check('3 INPUT: Tali (TALK) while stuck: the same two lines again (her word, his thought)', o2.k === 'talked' && has(o2.l, /board stops a ball/), o2);
const o3 = await ev(() => { walkTo(Ct(-80.0, -78.6)); const a = aim((o) => o.walls >= 1 && o.board); if (a == null) return { none: true }; faceA(a); window._said.length = 0; throwF(); for (let i = 0; i < 200 && (OW().mv || OW().seq); i++) { if (game.state === 'dialog') P.settle(); else game.step(0.1); } P.settle(); return { moved: !!game.flags.dx_ow_moved, c3: game.flags.dx_ow_c3, l: window._said.splice(0) }; });
check('3 INPUT: off the board from by the slope (F): "Off my board!", the board moves, recorded as the board', o3.moved && o3.c3 === 'board' && has(o3.l, /Off my board/), o3);
const o4 = await ev(() => { setOw({ dx_ow_met: true, dx_ow_c1: true, dx_ow_c2: true, dx_ow_c3: 'hers' }); walkTo(OWC.ring3); window._said.length = 0; const n = miss(6); const l = window._said.splice(0);
  walkTo(Ct(-80.0, -78.6)); const a = aim((o) => o.walls >= 1 && o.board); faceA(a); throwF(); for (let i = 0; i < 200 && (OW().mv || OW().seq); i++) { if (game.state === 'dialog') P.settle(); else game.step(0.1); } P.settle();
  return { n, l, stage: OW().stage(), moved: !!game.flags.dx_ow_moved }; });
check('3 INPUT: after her way (c3b), six misses: her plain second hint (by the slope, the bell between you and the board, aim beside it); then off the board: done', o4.n === 6 && has(o4.l, /bell between you and my board/) && o4.moved && o4.stage === 'court', o4);

}
await browser.close();
done();
