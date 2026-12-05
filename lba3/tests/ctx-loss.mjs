// CTX-512 (a tester's itch.io report, 5.12: "playing a while, entering the pump room the game crashed with 'Error creating
// WebGL context'; a refresh fixed it"). That line is the start's failure screen (main.js startupFailed's diagnostics):
// a lost WebGL context (P264) reloaded the page 500 ms later, and the new page's renderer got no context from a browser
// not yet giving one. The fix (main.js CTX512, on by default; ?ctx512=old the game before it): the reload waits until a
// context can be had, a start waits for one before its failure screen, and a tab that keeps losing it stops reloading.
// An init script stands in for the browser: from a time stored in sessionStorage (it survives the reload) every
// getContext('webgl…') answers null, as a browser refusing contexts does, and it counts the contexts the page makes.
//   C  the contexts stay bounded: pump room round trips, the inventory and the shop opened again and again (≤ 2 live,
//      ≤ 2 made); the renderer's geometry / texture / program counts printed before and per cycle, each cycle drawn in
//      the pump room and outside (INFO, counts not bytes)
//   H  between the loss and the reload the world is held: the real loop running, no time simulated, the save unchanged
//   A1 the context lost at the pump room door, no context for 20 s: back in play from the save, same chapter, no
//      failure screen (the discriminating case: ?ctx512=old shows the failure screen)
//   A2 the same, the context back after 3 s (restoreContext): back in play
//   B  no context ever again: the failure screen (Retry), the save kept, at most 2 page loads; Retry with contexts back
//      starts the game and Continue goes on
//   D  a tab that lost its context 3 times in 3 min: the failure screen at once, no reload loop
//   SERVE=1 node tests/ctx-loss.mjs            (QUERY=ctx512=old: the game before; ONLY=C,H,A1,A2,B,D picks sections)
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, done, expectError } from './lib/boot.mjs';
expectError(/Error creating WebGL context|startup failed|context lost|CONTEXT_LOST/i, 'the test takes the WebGL context away and refuses new ones on purpose');
const { check } = checker({ info: 'always' });
const ONLY = (process.env.ONLY || 'C,H,A1,A2,B,D').split(',');
const { browser, context, page } = await launch();
await context.addInitScript(() => {
  const K = 'ctx512.block', seen = new WeakSet(), refs = [];
  const C = (window.__ctx = { made: 0, refused: 0, live: () => refs.filter((r) => { const g = r.deref(); return g && !g.isContextLost(); }).length });
  const blocked = () => { const u = +(sessionStorage.getItem(K) || 0); return u === -1 || (u > 0 && Date.now() < u); };
  for (const P of [globalThis.HTMLCanvasElement?.prototype, globalThis.OffscreenCanvas?.prototype].filter(Boolean)) {
    const orig = P.getContext;
    P.getContext = function (type, ...a) {
      if (!/webgl/i.test(String(type))) return orig.call(this, type, ...a);
      if (blocked()) { C.refused++; return null; }
      const g = orig.call(this, type, ...a);
      if (g && !seen.has(g)) { seen.add(g); refs.push(new WeakRef(g)); C.made++; }
      return g;
    };
  }
});
let navs = 0;
page.on('framenavigated', (f) => { if (f === page.mainFrame()) navs++; });
const ev = (f, a) => page.evaluate(f, a);
const block = (ms) => ev((ms) => sessionStorage.setItem('ctx512.block', String(ms < 0 ? -1 : Date.now() + ms)), ms);
const unblock = () => ev(() => sessionStorage.removeItem('ctx512.block')).catch(() => {});
const failShown = () => ev(() => { const b = document.querySelector('#boot-fail'); return !!b && b.offsetParent !== null; }).catch(() => false);
const inPlay = () => ev(() => !!window.game && !!document.querySelector('#loading')?.classList.contains('hidden') && ['play', 'dialog'].includes(game.state)).catch(() => false);
// a new game, in play on Citadel's lane (out of the house)
async function fresh() {
  await ev(() => { sessionStorage.clear(); localStorage.clear(); }).catch(() => {});   // (a start that failed leaves its Continue asked for)
  await open(page, '?nocine');
  await ev(() => { localStorage.clear(); for (const k of Object.keys(sessionStorage)) if (k !== 'ctx512.block') sessionStorage.removeItem(k); });
  await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
  return ev(() => {
    const G = game;
    for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    if (G.room) G.exitRoom({ x: -42, z: 4, a: Math.PI }, true, false);
    for (let i = 0; i < 20; i++) G.step(1 / 30);
    return { state: G.state, chapter: G.flags.chapterKey, room: G.room?.id || null };
  });
}
const WAIT = Math.max(150000, (+process.env.BOOT_TIMEOUT || 0) + 60000);   // (a loaded machine's boot)
// waits up to `ms` for: back in play on a page loaded after the `n0`-th (true), the failure screen (false), or neither (null)
async function outcome(ms, n0) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (await failShown()) return false;
    if (navs > n0 && await inPlay()) return true;
    await page.waitForTimeout(1000);
  }
  return null;
}
// at the pump room's door: the scene change begun (its black), then the context lost; `blockMs` no context for so long
// (-1: never), `restoreAt` ms: the context given back (WEBGL_lose_context.restoreContext)
async function loseAtPumpRoom(blockMs, restoreAt = 0) {
  const before = await ev(() => {
    const G = game; G.save(false);   // (the autosave a walk to the door leaves behind)
    G.enterRoom('pumproom');
    for (let i = 0; i < 3; i++) G.step(1 / 30);
    return { chapter: G.flags.chapterKey, trans: !!G.trans, saved: !!localStorage.getItem('lba3_save_v1') };
  });
  await block(blockMs);
  const n0 = navs;
  const lost = await ev((restoreAt) => {
    const gl = game.renderer.renderer.getContext(), ext = gl.getExtension('WEBGL_lose_context');
    if (!ext) return false;
    ext.loseContext();
    if (restoreAt) setTimeout(() => { try { ext.restoreContext(); } catch { /* the page went on */ } }, restoreAt);
    return true;
  }, restoreAt);
  return { before, lost, n0 };
}

// ---- C: contexts bounded across room changes, the inventory and the shop
if (ONLY.includes('C')) {
  const s0 = await fresh();
  const counts = () => { const R = game.renderer.renderer; return { made: __ctx.made, live: __ctx.live(), geometries: R.info.memory.geometries, textures: R.info.memory.textures, programs: R.info.programs?.length ?? null }; };
  const base = await ev((c) => { game.frame(1 / 30, true); return (0, eval)(c)(); }, counts.toString());
  console.log('INFO C before the first pump room (drawn)', JSON.stringify(base));
  const rows = [];
  for (let k = 0; k < 6; k++) {
    rows.push(await ev(async (k) => {
      const G = game, out = { k };
      G.enterRoom('pumproom', null, true); for (let i = 0; i < 6; i++) G.step(1 / 30);
      G.frame(1 / 30, true);   // (drawn: its meshes, textures and programs on the GPU)
      out.room = G.room?.id;
      G.exitRoom({ x: -42, z: 4, a: Math.PI }, true); for (let i = 0; i < 6; i++) G.step(1 / 30);
      G.frame(1 / 30, true);
      G.setState('inventory'); G.inventory.show(true); for (let i = 0; i < 4; i++) G.step(1 / 30);
      out.inv = G.state; G.inventory.show(false); G.setState('play'); G.step(1 / 30);
      G.openShop('citadel'); for (let i = 0; i < 4; i++) G.step(1 / 30);
      out.shop = G.state; P.tap('Escape', 0.1); for (let i = 0; i < 4; i++) G.step(1 / 30);
      if (G.state !== 'play') { G.hud.closeShop?.(); G.setState('play'); }
      const R = G.renderer.renderer;
      Object.assign(out, { made: __ctx.made, live: __ctx.live(), geometries: R.info.memory.geometries, textures: R.info.memory.textures, programs: R.info.programs?.length ?? null,
        itemStage: !!(await import('/src/game/itemlook.js')).stage.live });
      return out;
    }, k));
    console.log('INFO C cycle', JSON.stringify(rows[k]));
  }
  const last = rows[rows.length - 1];
  check('C. contexts stay bounded: 6 pump room round trips + inventory + shop each, at most 2 WebGL contexts made and live (the game\'s and the item stage\'s)',
    rows.every((r) => r.room === 'pumproom' && r.live <= 2) && last.made <= 2, { start: s0, made: last.made, live: last.live, refused: await ev(() => __ctx.refused) });
  const g = rows.map((r) => r.geometries), t = rows.map((r) => r.textures), p = rows.map((r) => r.programs);
  console.log('INFO C renderer counts, before then per cycle (counts, not bytes): geometries', base.geometries, '|', g.join(' '), '; textures', base.textures, '|', t.join(' '), '; programs', base.programs, '|', p.join(' '));
}

// ---- H: the world held between the loss and the reload (the real loop running: no fixed stepping)
if (ONLY.includes('H')) {
  await fresh();
  await ev(() => { game.save(false); game.testFreeze = false; });
  await page.waitForTimeout(1500);
  const t0 = await ev(() => game.time);
  const ran = t0 > 0;
  await block(6000);
  const n0 = navs;
  const lost = await ev(() => { game.renderer.renderer.getContext().getExtension('WEBGL_lose_context').loseContext(); return game._ctxLost === undefined ? 'event pending' : 'event in the call'; });
  await page.waitForTimeout(400);   // (the loss event delivered)
  const a = await ev(() => ({ time: game.time, save: localStorage.getItem('lba3_save_v1') }));
  await page.waitForTimeout(2600);
  const b = await ev(() => ({ time: game.time, save: localStorage.getItem('lba3_save_v1') })).catch(() => null);
  check('H. lost context, contexts refused for 6 s: from the loss to 3 s after it the same page, no time simulated, the save unchanged (the real loop running before)',
    ran && navs === n0 && !!b && b.time === a.time && b.save === a.save, { ran, lost, loads: navs - n0, timeAtLoss: a.time, timeAfter3s: b?.time, saveSame: b?.save === a.save });
  await outcome(WAIT, n0);
}

// ---- A1 / A2: the context lost at the pump room's door
for (const [tag, blockMs, restoreAt] of [['A1', 20000, 0], ['A2', 3000, 3000]]) {
  if (!ONLY.includes(tag)) continue;
  const s0 = await fresh();
  const L = await loseAtPumpRoom(blockMs, restoreAt);
  const back = await outcome(WAIT, L.n0);
  const after = back ? await ev(() => ({ state: game.state, chapter: game.flags.chapterKey, room: game.room?.id || null, gl: !game.renderer.renderer.getContext().isContextLost(), live: __ctx.live(), refused: __ctx.refused })) : null;
  check(`${tag}. the context lost at the pump room's door, ${restoreAt ? `given back after ${restoreAt / 1000} s` : `no context for ${blockMs / 1000} s`}: back in play from the save (same chapter, a live context), no failure screen`,
    L.lost && back === true && after?.chapter === L.before.chapter && after.gl, { start: s0, ...L, back, loads: navs - L.n0, after });
}

// ---- B: no context ever again
if (ONLY.includes('B')) {
  await fresh();
  const L = await loseAtPumpRoom(-1);
  const r = await outcome(WAIT, L.n0);
  await page.waitForTimeout(r === false ? 15000 : 0);   // (no further reloads meanwhile)
  const st = await ev(() => { const s = JSON.parse(localStorage.getItem('lba3_save_v1') || 'null'); return { saved: !!s, chapter: s?.flags?.chapterKey ?? s?.chapterKey ?? null, retry: !!document.querySelector('[data-act="boot-retry"]') }; }).catch(() => ({}));
  check('B1. no context ever again: the failure screen with Retry (not a reload loop: at most 2 page loads), the save kept',
    L.lost && r === false && st.retry && st.saved && navs - L.n0 <= 2, { ...L, outcome: r, loads: navs - L.n0, st });
  await unblock();
  if (st.retry) {
    await page.click('[data-act="boot-retry"]');
    await page.waitForFunction(() => window.game && document.querySelector('#loading')?.classList.contains('hidden') && !game.preparing, null, { timeout: 600000 });
    await ev(() => { game.testFreeze = true; });
    await page.click('[data-act="continue"]', { timeout: 60000 }).catch(() => {});
    await ev(() => { game.testFreeze = true; game.step(0.2); }).catch(() => {});
    const ok = await outcome(WAIT, 0);
    const a = ok ? await ev(() => ({ state: game.state, chapter: game.flags.chapterKey })) : null;
    check('B2. Retry with contexts back: the game starts and Continue goes on from the save (same chapter)', ok === true && a?.chapter === L.before.chapter, { ok, a });
  } else check('B2. Retry with contexts back: the game starts and Continue goes on from the save (same chapter)', false, { why: 'no Retry button' });
}

// ---- D: a tab that keeps losing its context
if (ONLY.includes('D')) {
  await fresh();
  await ev(() => sessionStorage.setItem('lba3_ctx512', JSON.stringify([Date.now() - 60000, Date.now() - 40000, Date.now() - 20000])));
  const n0 = navs;
  const lost = await ev(() => { const ext = game.renderer.renderer.getContext().getExtension('WEBGL_lose_context'); ext?.loseContext(); return !!ext; });
  await page.waitForTimeout(8000);
  const shown = await failShown();
  check('D. a 4th lost context within 3 min: the failure screen (Retry) at once, no reload', lost && shown && navs === n0, { lost, shown, loads: navs - n0 });
  await unblock();
}

await browser.close();
process.exit(done());
