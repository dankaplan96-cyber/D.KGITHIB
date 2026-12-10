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
  check('S1 3/5 after a load: the headline counts, no station picked (no station in "Next:")', s.head === "Set Baldino's relays at the five stations (3/5)" && !/mill|valve|lighthouse|bore|dome/.test(s.next), s);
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
check('no page error', errs.length === 0, errs.slice(0, 3));
await browser.close();
done();
