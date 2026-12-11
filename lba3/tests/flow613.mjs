// FLOW-613 (the owner's design, docs/lba-maturity/QUEST-GUIDANCE.he.md; docs/lba-maturity/FLOW-613.md): the journal's
// one Hint button and its three levels, the map's mark only by request, the one offer on evidence (the same thing tried
// again and again), and the well's rope named at the harbour once it is needed. Each case sets the chapter and the flags
// of a state (as tests/objhead613.mjs does), opens the journal as a player does (J) and presses Space for each hint.
// The yard's tap and barrels are tests/tutor-targets.mjs's; the stations' headline tests/objhead613.mjs's.
// Run: SERVE=1 node tests/flow613.mjs   (QS='&flow613=old': no Hint button, no offer, the rope's old star;
//   QS='&flow613f=old': wave 6's per-task Hints off, the chapters' hints as before)
// Automated runtime only (SwiftShader): the journal and the panel are read off the page, nobody has played these states.
import { launch, open, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const OLD = /flow613=old/.test(process.env.QS || '');
const W6 = !OLD && !/flow613[ef]=old/.test(process.env.QS || '');   // (wave 6f: the per-task Hints, on by default)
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
  if (!W6) check('S2 old (flow613f): the hint: any order; then the two left (the bore, the dome) and the way between islands; no solution', /Any order/.test(j.at[1]) && /bore/.test(j.at[2]) && /dome/.test(j.at[2]) && !/old mill/.test(j.at[2]) && !/Show solution/.test(j.at[2]), j);
  else check('S2 (wave 6f) on Citadel with the bore and the dome left: the Hint is about one station (the bore, by the way there), "Other task" offered; its reason, then the place', /About: Desert Island: the bore/.test(j.at[0]) && /Other task/.test(j.at[0]) && /bore's steam/.test(j.at[1]) && /research post/.test(j.at[2]) && !/dome/.test(j.at[2]), j);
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
  if (!W6) check('N2b old (flow613f) by the fortress lever: the generic hint, and not the depot\'s line', /^gen:/.test(id || '') && !j.at.some((x) => /Tim and Lulu/.test(x)), { id, j });
  else check('N2b (wave 6f) asked about the depot, then at the fortress lever: the depot\'s Hint is held (asked, not lost by walking)', id === 'c8:gap', { id, j });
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

// ============================================================ wave 6f: one Hint per open task (chapters 8, 9, 14) and
// Ballastra's latches (chapter 11), on by default (?flow613f=old: as before). Each case: a staged state, the Hints' row
// memory cleared (as a fresh visit), the journal's three tiers read; then the solution done through the chapter's own
// interact / ballHit, to see the game accepts it. (Staged, automated runtime only (SwiftShader).)
if (W6) {
  const stage = (key, flags, room, at) => ev(({ key, flags, room, at, i }) => {
    const G = game, f = G.flags;
    for (const k of Object.keys(f)) delete f[k];
    Object.assign(f, window.F0, { prologueDone: true, intro: true, chapterKey: key, chapter: i }, flags);
    P.settle();
    if (room === null) { if (G.room) { G.exitRoom?.(G.world.houses[0].door, true); G.step(0.3); } }
    else if (room) { G.enterRoom(room, null, true); for (let k = 0; k < 5; k++) G.step(0.1); }
    // (ISO: chapter 9's cast is placed by council.js place(), which reads the council room's area: staged without the
    //  chapter's opening, that area is built here, as a played game has it by now)
    if (key === 'council') G.regions.ensure('council', 'test');
    G.story.cur.applyFlags?.(); Object.assign(f, flags); G.story.refreshCast?.(); G.updateObjective();
    for (let k = 0; k < 6; k++) G.step(0.1);
    if (at) { const h = G.hero; h.pos.set(at.x, G.physics.groundAt(at.x, at.z), at.z); h.reanchor = true; G.step(0.1); }
  }, { key, flags, room, at, i: ORDER.indexOf(key) }).then(async () => {
    // (Esmer street's people come once its area is built, a few frames of the page's own later: waited for, not stepped)
    if (key === 'council') await page.waitForFunction(() => ['nara', 'oku'].every((id) => game.npcs.find((q) => q.def.id === id)?.present), null, { timeout: 10000, polling: 200 }).catch(() => {});
    return ev(({ ppl }) => {
    const G = game, H = G.story.h613; H.rowSel.clear(); H.rowStick.clear(); H.rowLv.clear(); H.id = null; H.lv = 0;
    G.updateObjective(); G.step(0.1); P.settle();
    const h = H.current(), all = G.story.markers().filter((m) => m.kind === 'star');
    return { cast: ppl.map((id) => [id, !!G.npcs.find((q) => q.def.id === id)?.present]), cur: G.story.cur.key, room: G.room?.id ?? null, head: document.querySelector('#objective b')?.textContent || '', id: h?.id ?? null, alts: h?.alts ?? 0, keys: h?.keys ?? [],
      drawn: all.filter((m) => !m.quiet).map((m) => [+m.x.toFixed(1), +m.z.toFixed(1), m.label || '', !!m.asked]), quiet: all.filter((m) => m.quiet).map((m) => [+m.x.toFixed(1), +m.z.toFixed(1), m.label || '']) };
    }, { ppl: key === 'council' ? ['nara', 'oku'] : [] });
  });
  const sol = () => ev(() => { document.querySelector('#inventory .h613-sol')?.click(); return [...document.querySelectorAll('#inventory .h613 li')].map((e) => e.textContent); });
  const other = () => ev(() => { document.querySelector('#inventory .h613-row')?.click(); return { id: game.story.h613.id, lines: [...document.querySelectorAll('#inventory .h613 li')].map((e) => e.textContent) }; });
  const run = (f) => ev(f);
  const C8 = { c8_started: true, c8_home: true };

  // ---- chapter 8: Gilbert first (the headline's), the fortress's three steps, the depot, the farms
  s = await stage('evacuation', C8, null, { x: -86, z: -72 });   // (away from Gilbert, Mira and Pippa)
  let j = await journal(3); await shut();
  check('F1 (ch 8) Gilbert not asked yet, at no task: the Hint is Gilbert\'s, as the headline (not the nearest other task); three tiers, the last "talk to Gilbert"', s.id === 'c8:gil' && /Gilbert/.test(s.head) && /About: Ask Gilbert/.test(j.at[0]) && /Gilbert knows/.test(j.at[1]) && /in the square/.test(j.at[2]) && /Talk to Gilbert and ask about the tunnels/.test(j.at[3]), { s, j });
  s = await stage('evacuation', { ...C8, c8_gilbert: true, c8_dry: true, c8_pump: 0 }, null, { x: -36, z: -70 });
  const pre = s.drawn.filter((m) => m[3]).length;
  j = await journal(2); const sl = await sol(); await shut();
  const pumpStar = j.stars.find((m) => m[3]);
  check('F2 (ch 8) at the fortress, the cistern dry: the pump\'s Hint (no asked star before the press; the pump marked at the second); the solution: pump until full, then the lever', s.id === 'c8:fort:pump' && pre === 0 && /dry/.test(j.at[1]) && /hand pump stands/.test(j.at[2]) && /Marked on your map/.test(j.at[2]) && !!pumpStar && sl.some((x) => /Work the hand pump .* until the cistern is full, then pull the lever again/.test(x)), { s, j, sl });
  const acc8 = await run(() => { const G = game, C = G.story.cur, f = G.flags, out = [];
    for (let k = 0; k < 3; k++) { const n0 = f.c8_pump || 0; for (let a = 0; a < 3 && (f.c8_pump || 0) === n0; a++) { C.interact({ kind: 'c8pump' }); if (G.closeup613) { P.cu(); P.cuClose(); } for (let q = 0; q < 20 && (f.c8_pump || 0) === n0; q++) { G.step(0.1); P.settle(); } } out.push(f.c8_pump); }
    const id1 = G.story.h613.current()?.id;
    for (let a = 0; a < 3 && !f.c8_fort; a++) { C.interact({ kind: 'c8lever' }); if (G.closeup613) { P.cu(); P.cuClose(); } for (let q = 0; q < 25 && !f.c8_fort; q++) { G.step(0.1); P.settle(); } }
    for (let q = 0; q < 10; q++) { G.step(0.1); P.settle(); }
    return { out, id1, fort: !!f.c8_fort, id2: G.story.h613.current()?.id }; });
  check('F3 (ch 8) the solution, done through the chapter\'s own interact: three pumps fill it (the Hint moves to "full, pull the lever"), the lever then opens the fortress, and its Hint is gone', acc8.out.join() === '1,2,3' && acc8.id1 === 'c8:fort:full' && acc8.fort && !/^c8:fort/.test(acc8.id2 || ''), acc8);
  s = await stage('evacuation', { ...C8, c8_gilbert: true }, null, { x: -86, z: -72 });
  j = await journal(3); await shut();
  check('F4 (ch 8) at the depot, no gap known: the wheel\'s Hint, its solution the ball at the hatch wheel', s.id === 'c8:wheel' && /hatch wheel is up/.test(j.at[1]) && /out of reach/.test(j.at[2]) && /Throw the magic ball .* at the hatch wheel/.test(j.at[3]), { s, j });
  const o8 = await ev(() => { const G = game; P.tap('KeyI', 0.2); if (G.inventory.tab !== 'journal') P.tap('Tab', 0.2); return G.story.h613.id; });
  const n8 = await other(); await shut();
  check('F5 (ch 8) "Other task" after the depot\'s Hint: the next open task (Mira), its own hint from the top', o8 === 'c8:wheel' && n8.id === 'c8:mira' && n8.lines.some((x) => /About: Ask Mira/.test(x)) && n8.lines.length === 1, { o8, n8 });
  s = await stage('evacuation', { ...C8, c8_gilbert: true, c8_fort: true, c8_depot: true, c8_mira: true, c8_pippa: true, c8_zoeStart: true }, null);
  j = await journal(3); await shut();
  check('F6 (ch 8) as Zoé, three farms: one Hint per farm, the solution names the farmer', /^c8:farmer\d$/.test(s.id) && s.alts === 3 && /About: Farmer/.test(j.at[0]) && /painted board/.test(j.at[2]) && /Talk to Farmer \w+ .* send the family to the lighthouse/.test(j.at[3]), { s, j });

  // ---- chapter 9: the two stamps; the one he stands near
  const C9 = { c9_started: true, c9_form: true };
  s = await stage('council', C9, 'zeelich', { x: 2376, z: 9 });
  j = await journal(3); await shut();
  check('F7 (ch 9) both stamps open, standing by Oku: the Hint is Oku\'s (the nearest), "Other task" for Nara; three tiers', s.id === 'c9:oku:ask' && s.alts === 2 && /About: Oku's stamp/.test(j.at[0]) && /Oku's stamp too/.test(j.at[1]) && /Esmer street/.test(j.at[2]) && /Talk to Oku about the petition/.test(j.at[3]), { s, j });
  s = await stage('council', C9, 'zeelich', { x: 2365.5, z: -1 });
  j = await journal(3, true); await pic('f-c9'); await shut();
  check('F8 (ch 9) by Nara: hers; Nara marked on request only', s.id === 'c9:nara:ask' && !s.drawn.some((m) => m[3]) && /Nara's stamp\./.test(j.at[1]) && /Marked on your map/.test(j.at[2]) && j.stars.some((m) => m[3]) && /Talk to Nara and ask for her stamp/.test(j.at[3]), { s, j });
  s = await stage('council', { ...C9, c9_nara: true, c9_okuAsk: true }, 'zeelich');
  j = await journal(3); await shut();
  const acc9 = await run(() => { const G = game, C = G.story.cur, f = G.flags, Z = G.regions.built('zeelich'), out = [];
    for (const m of Z.mills) { if (C.freeNow(m)) continue; C.ballHit({ x: m.brake.x, y: m.brake.y, z: m.brake.z }); for (let q = 0; q < 8; q++) G.step(0.1); P.settle(); out.push(C.millsFree()); }
    return { out, id: G.story.h613.current()?.id }; });
  check('F9 (ch 9) Oku asked, the mills braked: the brakes\' Hint (the ball); each brake knocked by the ball frees its mill; then "go back to Oku"', s.id === 'c9:oku:mills' && /Knock each brake loose with the magic ball/.test(j.at[3]) && acc9.out.length >= 1 && acc9.out[acc9.out.length - 1] >= 3 && acc9.id === 'c9:oku:back', { s, j, acc9 });

  // ---- chapter 14: the valve room and the lamp room, the solutions done
  // (CLOSEUP-613 wave 3: the chapter's own interact opens the device's close-up on the part asked for: it is used once
  //  there by the screen's key, then Esc; the cistern in chapter 8 the same)
  const C14 = { c10_started: true };
  s = await stage('network', { ...C14, c10_miraAsk: true }, 'valves');
  j = await journal(3); await shut();
  const accV = await run(() => { const G = game, C = G.story.cur, f = G.flags, V = C.R.valves.valves;
    for (const v of V.slice(0, 3)) { C.interact({ kind: 'c10valve', valve: v }); if (G.closeup613) { P.cu(); P.cuClose(); } for (let q = 0; q < 10; q++) G.step(0.1); }
    const lv = C.gaugeLevels(); for (let q = 0; q < 60; q++) { G.step(0.1); P.settle(); }
    return { lv, set: { ...(f.c10_valveSet || {}) }, done: !!f.c10_valves }; });
  check('F10 (ch 14) in the valve room: its Hint (watch the needles; four valves I-IV, three gauges); the solution, I-III open and IV shut, done: every gauge on two and the station done', s.id === 'c10:valves:set' && /Watch which needles/.test(j.at[1]) && /I to IV, and three gauges/.test(j.at[2]) && /Open valves I, II and III, and leave valve IV shut/.test(j.at[3]) && accV.lv.join() === '2,2,2' && accV.done, { s, j, accV });
  s = await stage('network', { ...C14, c10_zoeAsk: true, px612_ask: true }, 'lighttop');
  j = await journal(3); await shut();
  const accL = await run(() => { const G = game, C = G.story.cur, f = G.flags, code = C.light.code;
    for (let i = 0; i < 3; i++) for (let n = 0; n < 3 && (f.c10_dials || C.light.start)[i] !== code[i]; n++) { C.interact({ kind: 'c10dial', i }); if (G.closeup613) { P.cu(); P.cuClose(); } for (let q = 0; q < 8; q++) G.step(0.1); }
    const r = { dials: [...(f.c10_dials || [])], code, ok: !!f.px612_dial };
    for (let q = 0; q < 120; q++) { G.step(0.1); P.settle(); }   // (the lamp room's lines after the dials (CAMPAIGN-8) run out here, not in the next case)
    return r; });
  check('F11 (ch 14) in the lamp room: the dials\' Hint; its code (sun, wave, star) is the one the dials take', s.id === 'c10:light:set' && /Turn the dials .* to sun, wave, star/.test(j.at[3]) && accL.dials.join() === accL.code.join() && accL.ok, { s, j, accL });
  s = await stage('network', C14, 'desert');
  j = await journal(3, true); await pic('f-c14'); await shut();
  check('F12 (ch 14) on Desert Island: the bore\'s Hint (Ilka), the bore marked on request', s.id === 'c10:bore:ask' && s.alts === 5 && /About: Desert Island/.test(j.at[0]) && /Talk to Ilka by the bore/.test(j.at[3]) && j.stars.some((m) => m[3]), { s, j });

  // ---- chapter 11: the latches; the gates starred, the latch marked only when asked
  const BL = { bl_started: true, bl_arrived: true, bl_n1: true, bl_tessa1: true, bl_tessa2: true, bl_gauges: true, bl_bypass: true, bl_tapShut: true, fx_wl: 1, bl_g1: 2 };
  s = await stage('ballastra', BL, 'bl_gardens');
  const lat = await ev(() => { const B = game.rooms.bl_gardens.gardens.ballTargets, C = game.story.cur; return { sea: [+B.gate3Latch.x.toFixed(1), +B.gate3Latch.z.toFixed(1)], kiln: [+B.gate2Latch.x.toFixed(1), +B.gate2Latch.z.toFixed(1)], seaPl: C.latchPlace(3), kilnPl: C.latchPlace(2) }; });
  const onLatch = (m) => Math.hypot(m[0] - lat.sea[0], m[1] - lat.sea[1]) < 0.3 || Math.hypot(m[0] - lat.kiln[0], m[1] - lat.kiln[1]) < 0.3;
  const j1 = await journal(1); await shut();
  const j2 = await journal(1, true); await pic('f-bl'); await shut();
  const sl2 = await ev(async () => { const G = game; P.tap('KeyI', 0.2); if (G.inventory.tab !== 'journal') P.tap('Tab', 0.2); document.querySelector('#inventory .h613-sol')?.click(); return [...document.querySelectorAll('#inventory .h613 li')].map((e) => e.textContent); }); await shut();
  check('F13 (ch 11) the latches due, away from them: the star on the sea\'s gate (its place on the plaza), not on a latch; after one press still no latch star; the second press marks the sea\'s latch; the solution: twice', s.id === 'bl:sea:2' && s.alts === 2 && s.drawn.length === 1 && s.drawn[0][2] === "Sea's gate" && !s.drawn.some(onLatch) && !j1.stars.some(onLatch) && /no wheel in the tunnel/.test(j1.at[1]) && j2.stars.some((m) => m[3] && onLatch(m)) && /red arm on the pier/.test(j2.at[1]) && sl2.some((x) => /Knock the sea's latch .* twice, until the gate is shut/.test(x)), { j1s: j1.stars, j2s: j2.stars, j1a: j1.at, j2a: j2.at, sl2, lat, s });
  s = await stage('ballastra', BL, 'bl_gardens', lat.kilnPl);
  j = await journal(3); await shut();
  check('F14 (ch 11) at the kiln\'s gate place (on the plaza, not down the tunnel\'s hatch): the kiln\'s Hint (once, half open); nothing drawn on a latch', s.room === 'bl_gardens' && s.id === 'bl:kiln:1' && !s.drawn.some(onLatch) && /Knock the kiln's latch .* once, so the gate stands half open/.test(j.at[3]), { s, j });
  s = await stage('ballastra', BL, 'bl_gardens', lat.seaPl);
  const accB = await run(() => { const G = game, C = G.story.cur, f = G.flags, B = G.rooms.bl_gardens.gardens.ballTargets, out = [];
    const knock = (L) => { C.ballHit({ x: L.x, y: L.y, z: L.z }); for (let q = 0; q < 10; q++) G.step(0.1); P.settle(); };
    knock(B.gate3Latch); out.push(G.story.h613.current()?.id); knock(B.gate3Latch); out.push(G.story.h613.current()?.id, C.target()?.label);
    knock(B.gate2Latch); for (let q = 0; q < 40; q++) { G.step(0.1); P.settle(); }
    return { out, g3: f.bl_g3, g2: f.bl_g2, n2: !!f.bl_n2, id: G.story.h613.current()?.id ?? null }; });
  check('F15 (ch 11) by the sea\'s gate, nothing drawn but a quiet star on its latch; the knocks the Hint names, done with the ball: twice shuts the sea\'s gate (the Hint and the star move to the kiln), once sets the kiln\'s half open, and the latches\' Hint is over', s.id === 'bl:sea:2' && s.drawn.length === 0 && s.quiet.some((m) => Math.hypot(m[0] - lat.sea[0], m[1] - lat.sea[1]) < 0.3) && accB.out[0] === 'bl:sea:1' && accB.out[1] === 'bl:kiln:1' && accB.out[2] === 'fx_mk_kiln' && accB.g3 === 0 && accB.g2 === 1 && !/^bl:/.test(accB.id || ''), { s, accB });
  // (chapter 8's picture: the depot's Hint, its three tiers)
  await stage('evacuation', { ...C8, c8_gilbert: true }, null, { x: -86, z: -72 });
  await journal(3, true); await pic('f-c8'); await shut();
} else if (!OLD) {
  s = await state('network', { c10_started: true });
  check('F0 old (flow613f): chapter 14\'s Hint is the any-order list (no task picked)', /^c10:mill,valves,light,bore,dome$/.test(await ev(() => game.story.h613.current()?.id)), s);
}

check('no page error', errs.length === 0, errs.slice(0, 3));
await browser.close();
done();
