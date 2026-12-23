// PUMPSTAR-2212 (row 443; a tester, 22.12: "got stuck with the pump for a while, it was not obvious what to check"): in the
// lane's pump room the step's star, and GOALGLOW's glint, stand on the step's own thing, one at a time: the wall diagram,
// the pipes (the middle one, then the new one), the place between the two cocks, the gauge's strip, the maker's plate.
// The state is set by the flags; each step is then done by E, as tests/closeup613w1.mjs. SHOTDIR=dir: pictures.
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, checker } from './lib/boot.mjs';
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-04.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch(); const ev = (f, a) => page.evaluate(f, a);
const D = process.env.SHOTDIR;
const into = async (q) => {
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine' + q);
  await page.click('[data-act="continue"]', { timeout: 300000 }); await ev(() => { game.testFreeze = true; game.step(0.2); });
  await ev(() => { P.settle(); const G = game, f = G.flags; G.testFreeze = true;
    Object.assign(f, { ct_v: 1, c1_started: true, c1_water: true, ct_dry: true, ct_worker: true });
    G.enterRoom('pumproom', null, true, true); for (let i = 0; i < 30; i++) G.step(0.1); P.settle();
    G.updateObjective(); window.Q = { cur: G.story.cur === G.story.chapters[1], L: G.story.chapters[1].line, U: G.room.pump,
      at: () => { const U = Q.U, L = Q.L, m = (G.story.markers() || []).filter((x) => x.kind === 'star'), K = L.kiosk, n = (p) => m.length === 1 && Math.hypot(m[0].x - p.x, m[0].z - p.z) < 0.05;
        const c = U.cocks, mid = { x: (c.upper.wheel.x + c.lower.wheel.x) / 2, z: (c.upper.wheel.z + c.lower.wheel.z) / 2 };
        const name = n(U.diagram) ? 'diagram' : n(U.feel.lower) ? 'middle pipe' : n(U.feel.copper) ? 'new pipe' : n(mid) ? 'cocks' : n(U.gauge) ? 'gauge' : n(U.plate) ? 'plate' : K && n(K) ? 'door' : m.length ? 'other' : 'none';
        const h = G.hero; if (m[0]) { h.pos.x = m[0].x - 0.6; h.pos.z = m[0].z + 2.6; h.reanchor = true; } for (let i = 0; i < 45; i++) G.step(1 / 30);
        const g = [G.goalGlow, ...Object.values(G)].find((o) => o?.constructor?.name === 'GoalGlow'); return { cur: Q.cur, obj: document.querySelector('#objective')?.innerText?.slice(0, 160), name, glow: g ? { to: g.to?.what ?? null, k: +g.k.toFixed(2), d: g.to && m[0] ? +Math.hypot(g.to.x - m[0].x, g.to.z - m[0].z).toFixed(2) : null } : null }; },
      use: (it) => { Q.L.interact(it); for (let i = 0; i < 60; i++) { G.step(0.1); P.settle(); } } }; });
};
const shot = async (n) => { if (!D) return; await ev(() => { for (let i = 0; i < 4; i++) { game.step(1 / 30); game.renderer.render(); } }); await page.screenshot({ path: `${D}/${n}.png` }); };
const lit = (r) => r.glow && r.glow.k > 0.3 && r.glow.d < 1;
await into('');
let r = await ev(() => Q.at()); await shot('1-diagram'); check('1 first the wall diagram, with its glint', r.name === 'diagram' && lit(r), r);
r = await ev(() => { Q.use({ kind: 'ct_diagram' }); return Q.at(); }); await shot('2-pipes'); check('2 then the pipes: the middle one, no answer given', r.name === 'middle pipe' && lit(r), r);
r = await ev(() => { Q.use({ kind: 'ct_feel', which: 'upper' }); return Q.at(); }); check('3 an old one felt: the new one', r.name === 'new pipe' && lit(r), r);
r = await ev(() => { Q.use({ kind: 'ct_feel', which: 'copper' }); Q.at(); P.settle(); return Q.at(); });   // (what he says on first seeing the cocks heard out)
 await shot('3-cocks'); check('4 then between the two cocks behind the pier, on neither', r.name === 'cocks' && lit(r) && r.glow.d < 0.05, r);
r = await ev(() => { const g = game.goalGlow, h = game.hero, seen = new Set(); let off = 0; for (let i = 0; i < 300; i++) { game.step(1 / 30); if (i > 30) { if (g.k < 0.3) off++; if (g.to) seen.add(g.to.x.toFixed(2)); } } return { off, places: [...seen] }; }); check('4b ten seconds there: the glint neither jumps nor goes out', r.off === 0 && r.places.length === 1, r);
r = await ev(() => { Q.use({ kind: 'ct_cock', which: 'upper', picked: true }); return { ...Q.at(), wrong: game.flags.ct_wrong }; }); check('5 the wrong one turned: still there', r.name === 'cocks' && r.wrong === 1, r);
r = await ev(() => { Q.use({ kind: 'ct_cock', which: 'lower', picked: true }); return Q.at(); }); await shot('4-gauge'); check('6 the houses\' line open: the gauge\'s strip', r.name === 'gauge' && lit(r), r);
r = await ev(() => { Q.use({ kind: 'ct_strip' }); for (let i = 0; i < 40 && game.state !== 'play'; i++) { P.tap('KeyE'); game.step(0.2); } P.settle(); return Q.at(); }); await shot('5-plate'); check('7 the maker\'s plate', r.name === 'plate' && lit(r), { ...r, state: await ev(() => game.state) });
r = await ev(() => { Q.use({ kind: 'ct_plate' }); return { ...Q.at(), done: Q.L.done }; }); check('8 all read: the star is home again', r.done && r.name === 'other', r);
await into('&pumpstar=old');
r = await ev(() => Q.at()); check('9 ?pumpstar=old: the door up in the lane, nothing in the room', r.name === 'door' && !(r.glow?.k > 0.05), r);
await browser.close(); done();
