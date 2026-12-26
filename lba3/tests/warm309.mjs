// WARM-309: a preset picked by hand is applied once its programs are made, the preset on show drawn meanwhile
// (src/engine/warm309.js). Counts and states only — automated runtime only (SwiftShader, headless Chromium): it checks
// WHICH programs are made and WHEN, never how long a real GPU takes to compile them (ORDER-116 measures that).
//
// High chosen by hand, New Game, out to Citadel's square, frames stepped one at a time (testFreeze off for each, as
// tests/programs-in-view.mjs does). SwiftShader has no KHR_parallel_shader_compile, so the test turns the preparation on
// without it (`w309.any`). For each first switch — High → Medium → Balanced → Low → High (Low's and Medium's programs
// are new in the session; Balanced's are new; High's were made at the load) — checked:
//   A. right after the pick: Settings stores the new preset; the picture is still the old one (renderer, light pool,
//      shadows); no hold;
//   B. while it waits: frames are drawn (never held); the preset on show (game.gfxQ) is the old one;
//   C. then: applied (renderer preset, light pool, shadow filter); the programs made at that moment (under its hold) and
//      in view after it (20 frames and 8 headings) — none in view;
//   D. picking the preset on show while another waits: nothing waits, nothing changes;
//   E. the Auto chip while a preset waits: Auto applied at once, nothing waits;
//   F. `?warm309=old` (a second page): a pick is applied at once, the frame held, as before.
// node tests/warm309.mjs   (SERVE=1 to serve from this checkout; ~10 min on SwiftShader)
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });

async function boot(query) {
  const L = await launch({ width: 960, height: 540 });
  await L.page.addInitScript(() => { try { if (!localStorage.getItem('w309_init')) { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); localStorage.setItem('w309_init', '1'); } } catch {} });
  await open(L.page, '?nocine' + query);
  await L.page.evaluate(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
  await L.page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  await L.page.evaluate(async () => {
    const G = game, R = G.renderer.renderer;
    window.STEP = (dt = 1 / 30) => { G.testFreeze = false; try { G.advance(dt); } finally { G.testFreeze = true; } };
    window.PICK = (q) => { G.testFreeze = false; try { G.settings.quality = q; G.settings.qualityAuto = false; G.applySettings(); } finally { G.testFreeze = true; } };
    window.SHOWN = () => ({ rq: G.renderer.quality, lamps: G.lightPool.lights.length, shadows: R.shadowMap.enabled, type: R.shadowMap.type, gfxQ: G.gfxQ() });
    window.__seen = new Set(R.info.programs.map((p) => p.id));
    window.__new = () => { const out = []; for (const p of R.info.programs) if (!window.__seen.has(p.id)) { window.__seen.add(p.id); out.push(`${p.name || '(unnamed)'} [${String(p.cacheKey).length}]`); } return out; };
    window.LOOK = () => { const h = G.hero, n = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; h.angle = a; h.vel.set(0, 0); G.camRig.yaw = a + Math.PI; G.camRig.snap?.(); for (let i = 0; i < 3; i++) { G.doorCool = 1; G.frame(1 / 60, true); } n.push(...window.__new()); } return n; };
    G.exitRoom({ x: -42, z: 2, a: 0 }, true, true); G.state = 'play';
    G.bench?.setCamera?.('follow'); G.bench?.camera?.();
    for (let i = 0; i < 6; i++) { window.STEP(); await new Promise((r) => setTimeout(r, 20)); }
    for (let i = 0; i < 200 && G.gfxHold; i++) await new Promise((r) => setTimeout(r, 50));
    window.__new();
  });
  return L;
}

// ---- A–E: the default
const A = await boot('');
const pageA = A.page, ev = (f, a) => pageA.evaluate(f, a);
const start = await ev(() => { const G = game, R = G.renderer.renderer; if (G.w309) { G.w309.any = true; G.w309.minMs = 40; } return { programs: R.info.programs.length, parallel: !!R.extensions.has('KHR_parallel_shader_compile'), quality: G.settings.quality, w309: !!G.w309 }; });
console.log('W309 start:', JSON.stringify(start));
// (LOW-613: the menu's Low is the new Low — the renderer's key 'low613', 4 lamps, shadows with PCF: Medium's programs;
//  QUERY=low613=old the old Low, 2 lamps and no shadows)
const OLD613 = /low613=old/.test(process.env.QUERY || ''), RQ = (q) => (q === 'low' && !OLD613 ? 'low613' : q), NOSH = (q) => q === 'low' && OLD613;
const POOL = { high: 8, balanced: 6, medium: 4, low: OLD613 ? 2 : 4 }, SOFT = { high: true, balanced: true, medium: false, low: false };
const rows = [];
for (const q of ['medium', 'balanced', 'low', 'high']) {
  const r = await ev(async (q) => {
    const G = game, R = G.renderer.renderer, yieldNow = (ms = 0) => new Promise((res) => setTimeout(res, ms));
    const before = window.SHOWN(), p0 = R.info.programs.length;
    window.PICK(q);
    const stored = JSON.parse(localStorage.getItem('sunshard_settings_v1') || '{}').quality;
    const after = window.SHOWN(), waiting = !!G.w309?.job, held0 = !!G.gfxHold;
    // B: the wait, frame by frame
    let frames = 0, drawn = 0, held = 0, shownOld = true, f0, waited = 0;
    const atCommit = [];
    while (G.w309?.job && frames < 3000) {
      f0 = R.info.render.frame; window.STEP(); frames++;
      // (the step that applies it runs its warm-up inside: what that made is the commit's, the rest the wait's)
      { const n = window.__new(); if (G.w309?.job) waited += n.length; else atCommit.push(...n); }
      if (R.info.render.frame !== f0) drawn++;
      if (G.gfxHold && G.w309?.job) held++;   // (held while it waits; the frame that applies it holds for the old warm-up as before: C)
      if (G.w309?.job && (G.renderer.quality !== before.rq || G.gfxQ() !== before.gfxQ)) shownOld = false;
      if (frames % 10 === 0) await yieldNow(0);
    }
    const log = G.w309?.log?.[G.w309.log.length - 1] || null;
    // C: the commit's hold (programs made under it), then frames in view
    let hf = 0; while (G.gfxHold && hf < 400) { window.STEP(); hf++; await yieldNow(20); }
    atCommit.push(...window.__new());
    for (let i = 0; i < 20; i++) window.STEP();
    const inView = [...window.__new(), ...window.LOOK()];
    return { q, cfg: G.graphicsConfig(), before, after, stored, waiting, held0, frames, drawn, held, shownOld, waited, atCommit, inView, holdFrames: hf, end: window.SHOWN(), log, total: R.info.programs.length - p0 };
  }, q);
  rows.push(r);
  console.log(`W309 → ${q}: waited ${r.frames} frames (${r.drawn} drawn, ${r.held} held), programs made while waiting ${r.waited} (${r.log?.depth ?? '?'} of them by the depth draws), at the commit ${r.atCommit.length}${r.atCommit.length ? ' (' + r.atCommit.join('; ') + ')' : ''}, in view ${r.inView.length}${r.inView.length ? ' (' + r.inView.join('; ') + ')' : ''}; ${JSON.stringify(r.log)}`);
  check(`→ ${q}: picked: stored at once, the picture still ${r.before.rq}'s (renderer, lamps, shadows), no hold`, r.stored === q && r.waiting && !r.held0 && r.after.rq === r.before.rq && r.after.lamps === r.before.lamps && r.after.type === r.before.type && r.after.shadows === r.before.shadows && r.after.gfxQ === r.before.gfxQ, { stored: r.stored, waiting: r.waiting, held: r.held0, before: r.before, after: r.after });
  check(`→ ${q}: every frame drawn while its programs were made (none held), the old preset on show until then`, r.frames > 0 && r.drawn === r.frames && r.held === 0 && r.shownOld && r.frames < 3000, { frames: r.frames, drawn: r.drawn, held: r.held, shownOld: r.shownOld });
  check(`→ ${q}: applied (renderer ${RQ(q)}, ${POOL[q]} lamps, shadows ${NOSH(q) ? 'off' : SOFT[q] ? 'PCF soft' : 'PCF'})`, r.end.rq === RQ(q) && r.end.gfxQ === q && r.end.lamps === POOL[q] && r.end.shadows === !NOSH(q) && (NOSH(q) || r.end.type === (SOFT[q] ? 2 : 1)) && r.log?.why === 'ready', { end: r.end, why: r.log?.why });
  // (WARM-309 gap 2: Low's first commit made 2 programs — today's sea and sky dome, switched only at the commit; they are
  //  made while it waits now, warm309.js looks — so no program at any commit is allowed)
  check(`→ ${q}: no program made at its commit, its own step and hold included (all made while it waited)`, r.atCommit.length === 0, r.atCommit);
  check(`→ ${q}: no program made in view after it`, r.inView.length === 0, r.inView);
}
// D: the preset on show picked again while another waits
const D = await ev(() => { const G = game, before = window.SHOWN(); window.PICK('medium'); const w = !!G.w309?.job; window.PICK('high'); for (let i = 0; i < 3; i++) window.STEP(); return { w, job: !!G.w309?.job, before, after: window.SHOWN(), stored: JSON.parse(localStorage.getItem('sunshard_settings_v1') || '{}').quality }; });
check('the preset on show picked again while another waits: nothing waits, nothing changed', D.w && !D.job && D.after.rq === 'high' && D.after.lamps === D.before.lamps && D.stored === 'high', D);
// E: Auto while a preset waits
const E = await ev(() => { const G = game; window.PICK('low'); const w = !!G.w309?.job; G.testFreeze = false; try { G.settings.qualityAuto = true; G.settings.quality = G.autoQ.tier(); G.applySettings(); } finally { G.testFreeze = true; } const r = { w, job: !!G.w309?.job, auto: !!G.settings.qualityAuto, tier: G.settings.quality, rq: G.renderer.quality, knobs: !!G.renderer.knobs, gfxQ: G.gfxQ() }; return r; });
check('Auto picked while a preset waits: applied at once (its knobs), nothing waits', E.w && !E.job && E.auto && E.knobs && E.gfxQ === E.tier, E);
await A.browser.close();

// ---- F: the escape
const F = await boot('&warm309=old');
const f = await F.page.evaluate(() => { const G = game; if (G.w309) G.w309.any = true; const before = window.SHOWN(); window.PICK('medium'); return { before, after: window.SHOWN(), job: !!G.w309?.job, hold: !!G.gfxHold }; });
check('?warm309=old: a pick is applied at once, the frame held for its programs (as before)', !f.job && f.after.rq === 'medium' && f.after.lamps === 4 && f.hold, f);
// the same presets with the escape: what each draws (game.graphicsConfig) is the same as with WARM-309
const cfgOld = await F.page.evaluate(async () => { const G = game, out = {}; for (const q of ['medium', 'balanced', 'low', 'high']) { window.PICK(q); for (let i = 0; i < 400 && G.gfxHold; i++) { window.STEP(); await new Promise((r) => setTimeout(r, 20)); } for (let i = 0; i < 3; i++) window.STEP(); out[q] = G.graphicsConfig(); } return out; });
for (const r of rows) check(`→ ${r.q}: what it draws is the same as with ?warm309=old (graphicsConfig; the pixel ratio and the sharpening aside: both follow the automatic resolution, which follows the frame time)`, JSON.stringify({ ...r.cfg, pr: 0, sharpen: 0 }) === JSON.stringify({ ...cfgOld[r.q], pr: 0, sharpen: 0 }), { warm309: r.cfg, old: cfgOld[r.q] });
await F.browser.close();

const fails = done();
process.exit(fails ? 1 : 0);
