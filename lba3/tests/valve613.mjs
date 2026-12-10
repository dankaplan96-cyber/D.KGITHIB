// VALVE-613 (the user, 7.12, a picture at the depot's valve: "Twinsen turned the tap from this distance, it makes no
// sense"): pressed from the edge of the prompt's reach, he walks up to the wheel first and turns it there; `?valve613=old`
// turns it from where he stands, as before. Each 'use' valve of the project chapter (story/chapter1.js) (the depot's, the cliff's), from 1.6–1.7 m
// off on an open spot. Automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' && !game.cine, null, { timeout: 180000 });
  const out = await page.evaluate(() => {
    const G = game, h = G.hero, W = G.world, f = G.flags, PH = G.physics, res = [];
    P.settle(); G.story.nextChapter(); P.settle(); f.c1_task = true;
    for (const v of (W.valves || []).filter((v) => v.kind === 'use')) {
      G.exitRoom({ x: v.x, z: v.z - 3, a: 0 }, true, true); P.settle();
      // an open spot 1.6–1.7 m from the wheel, on the ground (the prompt's edge)
      let at = null;
      for (let i = 0; i < 48 && !at; i++) for (const r of [1.65, 1.55, 1.7]) {
        const a = i * Math.PI / 24, x = v.x + Math.sin(a) * r, z = v.z + Math.cos(a) * r, y = PH.groundAt(x, z, v.y - 0.6);
        if (y < v.y - 0.8 && y > v.y - 2.4 && !PH.blockedAt(x, z, y, 0.35)) { at = { x, z, y }; break; }
      }
      if (!at) { res.push({ id: v.id, none: true }); continue; }
      h.pos.set(at.x, at.y, at.z); h.vy = 0; h.onGround = true; h.vel?.set?.(0, 0);
      G.step(0.1); P.settle(); h.pos.set(at.x, at.y, at.z); G.step(0.05);
      const d0 = Math.hypot(h.pos.x - v.x, h.pos.z - v.z);
      G.story.interact({ kind: 'valve', valve: v, label: 'p_valve' });
      let dTurn = null;
      for (let i = 0; i < 300 && !v.open; i++) { if (dTurn == null && h.anim === 'use') dTurn = Math.hypot(h.pos.x - v.x, h.pos.z - v.z); if (G.state === 'dialog') P.settle(); G.step(1 / 30); }
      const dEnd = Math.hypot(h.pos.x - v.x, h.pos.z - v.z);
      res.push({ id: v.id, d0: +d0.toFixed(2), dTurn: dTurn == null ? null : +dTurn.toFixed(2), dEnd: +dEnd.toFixed(2), open: v.open, to: G.story.cur.valveTo && [+G.story.cur.valveTo.x.toFixed(2), +G.story.cur.valveTo.z.toFixed(2)], wheel: [+v.x.toFixed(2), +v.z.toFixed(2)] });
      G.flags['c1_valve_' + v.id] = false;
    }
    return res;
  });
  await browser.close();
  return out;
};
const now = await run('');
for (const r of now) check(`valve ${r.id}: he walks up to the wheel and turns it there`, !r.none && r.open && r.d0 > 1.3 && r.dEnd < 1.1, JSON.stringify(r));
const old = await run('&valve613=old');
for (const r of old) check(`?valve613=old, valve ${r.id}: turned from where he stood`, !r.none && r.open && r.dEnd > 1.3, JSON.stringify(r));
process.exit(done() ? 1 : 0);
