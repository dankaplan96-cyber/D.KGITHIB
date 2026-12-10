// FLOW-613 (the owner's design, docs/lba-maturity/QUEST-GUIDANCE.he.md; docs/lba-maturity/FLOW-613.md): the journal's
// one Hint button and its three levels, the map's mark only by request, the one offer on evidence (the same thing tried
// again and again), and the well's rope named at the harbour once it is needed. Each case sets the chapter and the flags
// of a state (as tests/objhead613.mjs does), opens the journal as a player does (J) and presses Space for each hint.
// The yard's tap and barrels are tests/tutor-targets.mjs's; the stations' headline tests/objhead613.mjs's.
// Run: SERVE=1 node tests/flow613.mjs   (QS='&flow613=old': no Hint button, no offer, the rope's old star)
// Automated runtime only (SwiftShader): the journal and the panel are read off the page, nobody has played these states.
import { launch, open, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const OLD = /flow613=old/.test(process.env.QS || '');
const CAP = fileURLToPath(new URL('../captures/flow613/', import.meta.url));
mkdirSync(CAP, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
await open(page, '?nocine' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
const ev = (f, a) => page.evaluate(f, a);
const ORDER = ['well', 'project', 'zeelich', 'dig', 'steam', 'pass', 'observatory', 'evacuation', 'council', 'throttle', 'ballastra', 'balances', 'survey', 'network', 'shell', 'core', 'home'];
await ev(() => { const G = game; G.testFreeze = true; Object.assign(G.flags, { hasBall: true, wellSeen: true }); G.hero.hasBall = true; G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 20; i++) G.step(0.05); G.updateObjective(); G.step(0.1);
  window.F0 = { ...G.flags }; window.ROOM0 = G.room; });

// a state (chapter, flags over the first frame's); then the journal by I and Tab, `presses` Spaces, read, shut by J
const state = (key, flags) => ev(({ key, flags, i }) => {
  const G = game, f = G.flags;
  for (const k of Object.keys(f)) delete f[k];
  Object.assign(f, window.F0, key === 'well' ? { pr_yardOk: true } : { prologueDone: true, intro: true, chapterKey: key, chapter: i }, flags);
  G.room = window.ROOM0; G.updateObjective(); G.step(0.1);
  return { cur: G.story.cur.key, head: document.querySelector('#objective b')?.textContent || '', next: document.querySelector('#objective .s.next')?.textContent || '',
    stars: G.story.markers().filter((m) => m.kind === 'star' && !m.quiet).map((m) => [+m.x.toFixed(1), +m.z.toFixed(1), m.label || '']) };
}, { key, flags, i: ORDER.indexOf(key) });
const journal = (presses, shot) => ev(async ({ presses, shot }) => {
  const G = game, txt = () => document.querySelector('#inventory .h613')?.textContent || '', lines = () => [...document.querySelectorAll('#inventory .h613 li')].map((e) => e.textContent);
  P.settle(); const st0 = G.state;
  P.tap('KeyI', 0.2); if (G.inventory.tab !== 'journal') P.tap('Tab', 0.2);   // (the inventory key, then Tab: the journal)
  const out = { st0, st: G.state, tab: G.inventory.tab, open: G.state === 'inventory', at: [txt()] };
  for (let i = 0; i < presses; i++) { P.tap('Space', 0.2); out.at.push(txt()); }
  out.lines = lines(); out.btn = document.querySelector('#inventory .h613-btn')?.textContent || '';
  out.stars = G.story.markers().filter((m) => m.kind === 'star' && !m.quiet).map((m) => [+m.x.toFixed(1), +m.z.toFixed(1), m.label || '', !!m.asked]);
  if (shot) G.renderer.render();
  return out;
}, { presses, shot });
const shut = () => ev(() => { P.tap('KeyI', 0.2); P.settle(); game.step(0.2); return game.state; });
const pic = async (n) => page.screenshot({ path: CAP + n + '.jpg', type: 'jpeg', quality: 82, timeout: 180000 });

// ============================================================ the well (example 2): Mira while locked; the rope once needed
let s = await state('well', {});
if (OLD) {
  check('W0 old: the rope from the first look, by Xil\'s name, his star', /rope from Xil/.test(s.head) && s.stars.some((m) => m[2] === 'Xil'), s);
  const j = await journal(1); await shut();
  check('W0 old: no Hint in the journal', j.at[0] === '' && j.lines.length === 0, j);
} else {
  check('W1 the well seen, locked: the headline is Mira\'s key only; no rope, no harbour star yet', s.head === 'Get the lid key from Mira at the water office' && !s.stars.some((m) => /Xil|Harbour|Doran/.test(m[2])), s);
  let j = await journal(0);
  check('W2 the journal: one Hint button and nothing told yet (the default is a clean page)', j.tab === 'journal' && j.open && /^Hint/.test(j.btn) && j.lines.length === 0, j);
  j = await ev(async () => { const lines = () => [...document.querySelectorAll('#inventory .h613 li')].map((e) => e.textContent); const r = []; P.tap('Space', 0.2); r.push(lines()); P.tap('Space', 0.2); r.push(lines()); const b = document.querySelector('#inventory .h613-btn')?.textContent || ''; game.renderer.render(); return { r, b }; });
  await pic('w-journal-hint-2');
  check('W3 first press: a direction (the padlock, Mira has the key); second: the place (Mira by the well) and the mark; Show solution waits on its own button', /padlocked/.test(j.r[0].join(' ')) && j.r[0].length === 1 && /Mira .* by the well/.test(j.r[1].join(' ')) && /Marked on your map/.test(j.r[1].join(' ')) && !j.r[1].some((x) => /ask her for the lid key/.test(x)) && /Show solution/.test(j.b), j);
  const sol = await ev(() => { document.querySelector('#inventory .h613-sol')?.click(); return [...document.querySelectorAll('#inventory .h613 li')].map((e) => e.textContent); });
  check('W4 Show solution: the exact action (talk to Mira, ask for the key)', sol.some((x) => /Talk to Mira and ask her for the lid key/.test(x)), sol);
  await shut();
  s = await state('well', { key: true, pr_lidOpen: true });
  check('W5 the key, the lid open, not looked down: no rope yet; climb down', s.head === 'Climb down the well' && !s.stars.some((m) => /Xil|Harbour/.test(m[2])), s);
  s = await state('well', { key: true, pr_lidOpen: true, pr_deep: true });
  check('W6 looked down (too deep): "Find a rope at the harbour", the star on the harbour, not by Xil\'s name', s.head === 'Find a rope at the harbour' && s.stars.some((m) => m[2] === 'Harbour') && !s.stars.some((m) => m[2] === 'Xil'), s);
  j = await journal(2);
  const sol2 = await ev(() => { document.querySelector('#inventory .h613-sol')?.click(); return [...document.querySelectorAll('#inventory .h613 li')].map((e) => e.textContent); });
  await shut();
  check('W7 its hint: too deep / the harbour; then the quay; Xil\'s name only in the solution', /too deep/.test(j.at[1]) && !/Xil/.test(j.at[1]) && /quay/.test(j.at[2]) && !/Xil/.test(j.at[2]) && sol2.some((x) => /Ask Xil at the harbour for a rope/.test(x)), { j, sol2 });
  s = await state('well', { key: true, pr_lidOpen: true, pr_deep: true, metXil: true });
  check('W8 Xil met: his name in the headline and on the star', /rope from Xil/.test(s.head) && s.stars.some((m) => m[2] === 'Xil' || m[2] === 'Doran'), s);
  s = await state('well', { key: true, pr_lidOpen: true, rope: true });
  j = await journal(2); await shut();
  check('W9 the rope in hand: the hint is the well again (the way back), the mark on the well', /way down is the well/.test(j.at[1]) && j.stars.some((m) => m[3] && m[2] === 'The well'), j);
}

// ============================================================ the five stations (example 3)
s = await state('network', { c10_started: true, c10_valves: true, c10_light: true, c10_mill: true });
if (!OLD) {
  check('S1 3/5 after a load: the headline counts, no step picked (no "Next:" line at all, not even the optional garden errand)', s.head === "Set Baldino's relays at the five stations (3/5)" && !s.next, s);
  const j = await journal(2, true);
  await pic('s-journal-stations');
  await shut();
  check('S2 the hint: any order; then the two left (the bore, the dome) and the way between islands; no solution', /Any order/.test(j.at[1]) && /bore/.test(j.at[2]) && /dome/.test(j.at[2]) && !/old mill/.test(j.at[2]) && !/Show solution/.test(j.at[2]), j);
} else check('S0 old: the nearest station in the headline', /Nearest left/.test(s.head), s);

// ============================================================ a chapter with no hint of its own: the generic one
s = await state('zeelich', { c2_started: true, zt_v: 1 });
{
  const j = await journal(2); await shut();
  if (!OLD) check('G1 a step with no hint of its own: the open step, then where (the map\'s star or the people)', /^Hint/.test(j.at[0]) && j.at[1].length > 10 && j.at[2].length > j.at[1].length, j);
}

// ============================================================ the offer: evidence, not time
if (!OLD) {
  await state('well', { key: false });
  const o = await ev(() => {
    const G = game, log0 = (G.hud.toastLog || []).length;
    G.step(60);   // (a minute of play, nothing tried: no offer)
    const idle = (G.hud.toastLog || []).slice(log0).filter((x) => /journal/.test(x));
    // the locked lid, tried three times
    const W = G.world.well; P.go(W.x + 1.6, W.z, { tol: 0.5 }); P.settle();
    const tries = [];
    for (let i = 0; i < 3; i++) { P.face(W.x, W.z); const r = P.use(W.x, W.z, { near: 2.2, kind: 'well' }); tries.push(r?.r); P.settle(); G.step(0.3); }
    const after = (G.hud.toastLog || []).slice(log0).filter((x) => /journal/.test(x));
    for (let i = 0; i < 3; i++) { P.use(W.x, W.z, { near: 2.2, kind: 'well' }); P.settle(); G.step(0.3); }
    const again = (G.hud.toastLog || []).slice(log0).filter((x) => /journal/.test(x));
    return { idle, tries, after, again };
  });
  check('O1 a minute of play with nothing tried: no offer (time is not being stuck)', o.idle.length === 0, o);
  check('O2 the locked lid tried three times: one offer to open the journal\'s hint, once only', o.after.length === 1 && /Stuck\? The journal \(J\) has a hint/.test(o.after[0]) && o.again.length === 1, o);
}
// ============================================================ wave 2: the lift and the bench (chapter 3), the wind-pump (chapter 4)
// (QS='&flow613b=old': LIFTGUIDE-613's star on each thing, the dial row ticked by the right setting, the joint's star)
const W2 = !OLD && !/flow613b=old/.test(process.env.QS || '');
const lift = (flags, at, dial) => ev(({ flags, at, dial }) => {
  const G = game, f = G.flags;
  for (const k of Object.keys(f)) if (/^(c10_|zt_|c2_|c4_)/.test(k)) delete f[k];
  Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'zeelich', chapter: 2, c2_started: true, zt_v: 1, zt_brel: true }, flags);
  if (G.room?.id !== 'zeelich') { G.enterRoom('zeelich', null, true); G.step(0.5); }
  const C = G.story.chapters.find((c) => c.key === 'zeelich'); C.applyFlags?.(); G.step(0.1);
  const L = G.regions.built('zeelich').lift; if (dial != null) { C.lift.dial = dial; L.setState({ ...L.state, dial }); }
  const h = G.hero; if (at === 'far') { h.pos.x = L.deck.x + 40; h.pos.z = L.deck.z + 25; } else { h.pos.x = L.deck.x + 3; h.pos.z = L.deck.z + 2; h.pos.y = L.y0; }
  G.updateObjective(); G.step(0.05);
  const all = G.story.markers().filter((m) => m.kind === 'star'), near = (m, p) => p && Math.hypot(m.x - p.x, m.z - p.z) < 0.6;
  const d = (m) => (near(m, L.deck) ? 'deck' : near(m, L.hook) ? 'hook' : near(m, L.bell) ? 'bell' : near(m, L.spots.stairFoot) ? 'stairFoot' : near(m, L.dial) ? 'dial' : 'other');
  return { head: document.querySelector('#objective b')?.textContent || '', rows: [...document.querySelectorAll('#objective .s')].map((e) => [e.textContent, e.classList.contains('ok')]),
    drawn: all.filter((m) => !m.quiet).map(d), quiet: all.filter((m) => m.quiet).map(d) };
}, { flags, at, dial });
s = await lift({ zt_kell: true }, 'far');
if (W2) check('L1 Kell met, away from the lift: one star, on the lift itself (the place), none on its levers', s.drawn.length === 1 && s.drawn[0] === 'deck', s);
else if (!OLD) check('L0 old (flow613b): the next thing\'s own star (the stair or the hook)', s.drawn.some((x) => x === 'stairFoot' || x === 'hook'), s);
s = await lift({ zt_kell: true }, 'near');
if (W2) {
  check('L2 at the lift: nothing drawn; the hook keeps a quiet star (E\'s pick)', s.drawn.length === 0 && s.quiet.includes('hook'), s);
  const j = await journal(3); await shut();
  check('L3 the Hint: why from up there, then the stair and the hand wheel (and its mark), then the action', /upper landing/.test(j.at[1]) && /stair is round the back/.test(j.at[2]) && j.stars.some((m) => m[3]) && /Turn the hand wheel/.test(j.at[3]), j);
  s = await lift({ zt_kell: true, zt_hook: true }, 'near');
  check('L4 the chain hooked: the quiet star moves to the bell; still nothing drawn', s.drawn.length === 0 && s.quiet.includes('bell'), s);
}
const bench = { zt_kell: true, zt_hook: true, zt_bell: true, zt_feed: true, zt_ride: true, zt_shove: true, zt_water: true, zt_irsa: true, zt_irsa2: true };
s = await lift(bench, 'near', 2);
if (W2) {
  check('B1 the dial at the right setting, not cranked: its row is not ticked, still "Next:" (the panel does not read out the answer)', /dial/.test(s.rows[0]?.[0] || '') && !s.rows[0][1], s);
  const j = await journal(2); await shut();
  check('B2 the bench\'s Hint: the strip and the needle; the setting only behind "Show solution"', /record/.test(j.at[1]) && /needle/.test(j.at[2]) && !/THREE AND REST/.test(j.at[2]) && /Show solution/.test(j.at[2]), j);
} else if (!OLD) check('B0 old (flow613b): the right setting ticks the dial row ("Next:" moves on to the crank)', /Crank/.test(s.rows[0]?.[0] || ''), s);
s = await ev(() => {
  const G = game, f = G.flags;
  for (const k of Object.keys(f)) if (/^(zt_|c2_)/.test(k)) delete f[k];
  Object.assign(f, { chapterKey: 'dig', chapter: 3, c4_started: true, c4_pumpTask: true, c4_gear1: true });
  G.enterRoom('desert', G.rooms.desert?.dock, true, true); G.step(0.5);
  const C = G.story.chapters.find((c) => c.key === 'dig'); C.applyFlags?.(); G.updateObjective(); G.step(0.1);
  const D = G.regions.built('desert'), all = G.story.markers().filter((m) => m.kind === 'star'), at = (m, p) => Math.hypot(m.x - p.x, m.z - p.z) < 0.6;
  return { state: D.pump.state, drawn: all.filter((m) => !m.quiet).map((m) => (at(m, D.pump.joint) ? 'joint' : at(m, D.pump) ? 'pump' : 'other')), quiet: all.filter((m) => m.quiet).map((m) => (at(m, D.pump.joint) ? 'joint' : 'other')) };
});
if (W2) {
  check('P1 the wind-pump leaking: the star on the pump (the place); the spraying joint keeps a quiet one', s.state === 'leak' && s.drawn.length === 1 && s.drawn[0] === 'pump' && s.quiet.includes('joint'), s);
  const j = await journal(3); await shut();
  check('P2 the pump\'s Hint: the water not reaching the basin, the low joint, then push it home', /basin/.test(j.at[1]) && /low joint/.test(j.at[2]) && /Push the loose joint/.test(j.at[3]), j);
} else if (!OLD) check('P0 old (flow613b): the star on the joint', s.drawn.includes('joint'), s);

// ============================================================ wave 3: chapters 5-8, no hint on a timer (?flow613c=old: as before)
const W3 = !OLD && !/flow613c=old/.test(process.env.QS || '');
// the depot gap known (chapter 8): a minute outdoors; the toast "Tim and Lulu could fit" came at 45 s
s = await ev(() => {
  const G = game, f = G.flags;
  for (const k of Object.keys(f)) if (/^(c10_|zt_|c2_|c4_|c6_|c8_)/.test(k)) delete f[k];
  if (G.room) { G.exitRoom?.(G.world.houses[0].door, true); G.step(0.3); }
  Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'evacuation', chapter: 7, c8_started: true, c8_home: true, c8_gilbert: true, c8_gap: true });
  G.updateObjective(); G.step(0.1);
  const pre = P.settle();   // (a talk left open by an earlier stage would hold the game in 'dialog': no nudge counts there)
  G.hud.toastLog = []; const log0 = 0;   // (the log keeps 12: emptied, not counted from)
  for (let i = 0; i < 60 * 4; i++) G.step(0.25);
  const log = (G.hud.toastLog || []).slice(log0);
  const C = G.story.cur;
  return { pre, cur: C.key, st: G.state, trans: !!G.trans, room: G.room?.id ?? null, sq: !!C.squeeze, N: { ...(C._nudges || {}) }, live: [...(G.story.h613?.live?.keys() || [])], kids: log.filter((x) => /Tim and Lulu/.test(x)), offer: log.filter((x) => /journal/.test(x)) };
});
if (W3) {
  check('N1 (chapter 8) the depot gap known, a minute outdoors: no "Tim and Lulu" toast, no offer (time alone is not evidence; its time did run out)', s.cur === 'evacuation' && s.st === 'play' && s.N.c8gap === -1 && s.kids.length === 0 && s.offer.length === 0, s);
  const put = (x, z) => ev(({ x, z }) => { const G = game, h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.reanchor = true; G.step(0.1); return G.story.h613?.current?.()?.id; }, { x, z });
  let id = await put(-86, -72);   // (by the depot's door)
  let j = await journal(3); await shut();
  check('N2 by the depot: its own Hint (the bar inside, someone smaller), the "Tim and Lulu" line its solution, on request', id === 'c8:gap' && /bar is down/.test(j.at[1]) && /small enough/.test(j.at[2]) && /Tim and Lulu could fit/.test(j.at[3]), { id, j });
  id = await put(-36, -70);   // (by the fortress's lever: that step's generic hint does not borrow the depot's line)
  j = await journal(3); await shut();
  check('N2b by the fortress lever: the generic hint, and not the depot\'s line', /^gen:/.test(id || '') && !j.at.some((x) => /Tim and Lulu/.test(x)), { id, j });
} else if (!OLD) check('N0 old (flow613c): the "Tim and Lulu" toast after its time', s.kids.length === 1, s);
// the gorge (chapter 6): the tree rocked by the ball and still standing; the pole's line came 40 s later
s = await ev(() => {
  const G = game, f = G.flags;
  for (const k of Object.keys(f)) if (/^(c8_)/.test(k)) delete f[k];
  Object.assign(f, { chapterKey: 'pass', chapter: 5, c6_started: true, c6_rocked: true });
  G.enterRoom('hamalayi', null, true); G.step(0.5); G.updateObjective(); G.step(0.1);
  const pre = P.settle();
  G.hud.toastLog = []; const log0 = 0;   // (the log keeps 12: emptied, not counted from)
  for (let i = 0; i < 70 * 4; i++) G.step(0.25);
  const log = (G.hud.toastLog || []).slice(log0);
  const C = G.story.cur;
  return { pre, cur: C.key, room: G.room?.id, st: G.state, trans: !!G.trans, N: { ...(C._nudges || {}) }, treeAt: C.treeAt ?? null, rocked: !!f.c6_rocked, bridge: !!f.c6_bridge, pole: log.filter((x) => /old pole props/.test(x)), offer: log.filter((x) => /journal/.test(x)) };
});
if (W3) {
  check('N3 (chapter 6) the tree rocked, still standing, 70 s: neither the pole\'s line nor an offer (time alone is not evidence; its time did run out)', s.cur === 'pass' && s.st === 'play' && s.N.c6prop === -1 && s.pole.length === 0 && s.offer.length === 0, s);
  // three more balls at the tree (staged: the identity Story.ballHit gives the Hint, without the throw): the one offer
  const o = await ev(() => { const G = game, T = G.regions.built('hamalayi').gorge.tree; G.hud.toastLog = []; for (let i = 0; i < 3; i++) { G.story.h613.tried('ball:' + Math.round(T.x / 1.5) + ',' + Math.round(T.z / 1.5)); G.step(0.25); } for (let i = 0; i < 8; i++) G.step(0.25); return { offer: (G.hud.toastLog || []).filter((x) => /journal/.test(x)), bridge: !!G.flags.c6_bridge }; });
  check('N3b three balls at the tree: the one offer of the journal\'s hint, nothing solved', o.offer.length === 1 && !o.bridge, o);
  const j = await journal(3); await shut();
  check('N4 the gorge\'s Hint: the leaning tree, the pole under it, then the ball', /leans out over the water/.test(j.at[1]) && /old pole/.test(j.at[2]) && /Knock the pole out/.test(j.at[3]), j);
} else if (!OLD) check('N0 old (flow613c): the pole\'s line after its time', s.pole.length === 1, s);

// chapters 9-16 (staged: the chapter's real nudge() run with each id's own condition held true for 50 s): the dam's
// wheels (og_bleed) quiet, its line the Hint's; the core fight's pylons (P258) as before, on its timer
const W5 = !OLD && !/flow613d=old/.test(process.env.QS || '');
s = await ev(() => {
  const G = game, C = G.story.cur; G.hud.toastLog = []; delete (C._nudges ||= {}).og_bleed; delete C._nudges.pylons;
  for (let i = 0; i < 50; i++) { C.nudge(1, 'og_bleed', true, 45, 'og_nudge'); C.nudge(1, 'pylons', true, 40, 'c3_toast_fight'); }
  const live = [...(G.story.h613?.live?.keys() || [])], log = G.hud.toastLog || [];
  delete C._nudges.og_bleed; delete C._nudges.pylons;
  return { live, wheel: log.filter((x) => /needles jump/.test(x)), fight: log.filter((x) => /glowing plate/.test(x)) };
});
if (W5) check('N5 (chapters 9-16) the dam\'s wheels: no toast after its time, its line live for the Hint; the core fight\'s pylons: its toast as before', s.wheel.length === 0 && s.live.includes('og_bleed') && s.fight.length === 1, s);
else if (!OLD) check('N0 old (flow613d): the dam\'s wheels toast after their time, as before', s.wheel.length === 1 && s.fight.length === 1, s);

check('no page error', errs.length === 0, errs.slice(0, 3));
await browser.close();
done();
