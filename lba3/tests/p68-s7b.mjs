// #68 stage 7b (docs/lba-maturity/PRINCIPAL-68.md "Stage 7b"; src/game/principal68s7b.js): the market's paving laid into
// the ground, the big lawns filled, the island's cost under Citadel's square. On the real game, deterministic stepping.
//   A  ?principal68=1&p68s7b=old: stage 7 exactly as merged (no lawn of 7b, its 38 residents, no warning, no culling)
//   B  ?principal68=1: no placement warning (stages 3–7); what the lawns hold (the orchard's wall, trees and hives, the
//      bowling green's hedges and benches, the hay cocks, the hedgerow); stage 4's trees still 80 or more; 42 residents
//   C  the paving: every stone laid on the ground's own shape (none floats, none sinks), none of the tile's bed laid
//   D  the four residents of 7b: in the cast, a name and a line in English and Hebrew, every stop on walkable ground;
//      each reaches two or more stops; none rescued, none in the sea
//   E  walked by input: from the shore road through the orchard's gate to its bench; from the road into the bowling
//      green by its gap, to the mat; along the hay meadow's fence through its gap
// SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const IDS = ['orchardist', 'bowler', 'bowlkid', 'haymaker'].map((s) => 'p68_' + s);
const boot = async (qs) => {
  const { browser, page, errs } = await launch({ width: 1280, height: 720 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine&principal68=1' + qs);
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
  await ev(() => { game.testFreeze = true; game.step(0.5); game.enterRoom('p68', null, true); for (let i = 0; i < 40; i++) game.step(0.05); });
  await ev(async () => { const R = game.room; for (let k = 0; k < 120 && !(R.p68s3?.ready?.()); k++) { await new Promise((r) => setTimeout(r, 1000)); game.step(0.1); } for (let i = 0; i < 30; i++) game.step(0.05); });
  return { browser, page, ev, errs };
};
const state = (ev) => ev(() => { const R = game.room; return { s7: R.p68s7 ? { warn: R.p68s7.warn, count: R.p68s7.count, c7b: R.p68s7.count7b, pave: R.p68s7.pave } : null, w: [R.p68s3?.warn, R.p68s4?.warn, R.p68s5?.warn, R.p68s6?.warn],
  c4: R.p68s4?.count, cull: !!R.p68s7b?.cull, n: game.npcs.filter((n) => n.def.area === 'p68').length }; });
{ // ------------------------------------------------------------ A
  const { browser, ev, errs } = await boot('&p68s7b=old');
  const s = await state(ev), c7b = s.s7?.c7b || {};
  check('A p68s7b=old: stage 7 as merged, no warning of stages 3–7', !!s.s7 && !s.s7.warn.length && s.w.every((w) => !w?.length), [s.s7?.warn, s.w]);
  check('A p68s7b=old: none of stage 7b (no lawn of it, no stone laid on the ground, no culling), 38 residents', !Object.keys(c7b).length && !s.s7?.pave?.stones && !s.cull && s.n === 38, { c7b, pave: s.s7?.pave, cull: s.cull, n: s.n });
  check('A no page error', errs.length === 0, errs.slice(0, 3));
  await browser.close();
}
{ // ------------------------------------------------------------ B
  const { browser, ev, errs } = await boot('');
  const s = await state(ev), c = s.s7?.c7b || {}, c4 = s.c4 || {};
  check('B everything found its place (no warning of stages 3–7)', !!s.s7 && !s.s7.warn.length && s.w.every((w) => !w?.length), s.s7 && [s.s7.warn, s.w]);
  check("B the lawns: the orchard's wall, 9+ trees, 3 hives; the bowling green, 8+ hedges, 5 benches; 6+ hay cocks; the hedgerow's trees", c['orchard wall'] === 1 && c['orchard tree'] >= 9 && c.hive === 3 && c['bowling green'] === 1 && c.hedge >= 8 && c.bench === 5 && c['hay cock'] >= 6 && c['hedgerow tree'] >= 1, c);
  check("B stage 4's scatter still over its floors (trees ≥ 80)", c4.tree >= 80, c4.tree);
  check("B 42 residents (stage 7's 38 and 7b's four); the ground cover's culling on", s.n === 42 && s.cull, { n: s.n, cull: s.cull });
  // ---------------------------------------------------------- C
  const pv = await ev(() => { const G = game, R = G.room, T = G.physics.terrain, S = R.p68s7.pave.stones || {}, out = { verts: 0, bad: [], stones: S.stones };
    for (const [x, y, z] of S.sample || []) { const d = y - T.heightAt(x + 5200, z - 2400); out.verts++; if (d < -0.05 || d > 0.2) out.bad.push([+x.toFixed(1), +z.toFixed(1), +d.toFixed(3)]); }
    out.nbad = out.bad.length; out.bad = out.bad.slice(0, 8); return out; });
  check('C the paving: every stone laid on the ground (a sample of its vertices: each within 5 cm under and 20 cm over the ground)', pv.verts > 500 && pv.nbad === 0 && pv.stones > 200, pv);
  // ---------------------------------------------------------- D
  await ev(() => { for (let i = 0; i < 20; i++) game.step(0.05); });
  const d = await ev(async (IDS) => { const G = game;
    const M = await import('/src/game/i18n.js'), nav = G.walkers.nav, out = { missing: [], text: [], stops: [], reached: {}, rescued: {}, low: [] };
    const N = IDS.map((id) => G.npcs.find((n) => n.def.id === id)); IDS.forEach((id, i) => { if (!N[i]) out.missing.push(id); });
    for (const n of N.filter(Boolean)) { for (const k of ['n_' + n.def.id, 'rs_' + n.def.id + '_0']) for (const L of ['en', 'he']) if (!M.STR[L]?.[k]) out.text.push(k + ':' + L);
      for (const [rk, r] of Object.entries(n.def.rounds || {})) for (const s of r) { if (s.unresolved) out.stops.push(n.def.id + '/' + rk + '/' + s.id + ' unresolved'); else if (!s.door && !nav.walkable(s.x, s.z)) out.stops.push(n.def.id + '/' + rk + '/' + s.id); } }
    for (let rnd = 0; rnd < 4; rnd++) for (const n of N.filter(Boolean)) { G.hero.pos.set(n.pos.x + 6, G.physics.groundAt(n.pos.x + 6, n.pos.z + 6, 9), n.pos.z + 6); G.hero.prevPos.copy(G.hero.pos); for (let i = 0; i < 300; i++) G.step(0.1); }
    for (const n of N.filter(Boolean)) { const log = n.log || []; out.reached[n.def.id] = log.filter((s) => / at /.test(s)).length; out.rescued[n.def.id] = n.rescues || 0; if (!n.inside && n.pos.y < 0.3) out.low.push(n.def.id); }
    return out; }, IDS);
  check('D the four residents of 7b are in the cast', d.missing.length === 0, d.missing);
  check('D each has a name and a line, in English and in Hebrew', d.text.length === 0, d.text);
  check('D every stop of every round on walkable ground', d.stops.length === 0, d.stops);
  check('D each reached a stop and went on (two or more arrivals)', Object.values(d.reached).length === 4 && Object.values(d.reached).every((n) => n >= 2), d.reached);
  check('D nobody had to be rescued, nobody in the sea', Object.values(d.rescued).every((n) => !n) && !d.low.length, [d.rescued, d.low]);
  // ---------------------------------------------------------- E
  const w = await ev(() => { const G = game, S = G.room.p68s7.spots, out = {};
    for (const [name, from, to] of [['the shore road → through the orchard gate → its bench', [76, 56], S.or_bench], ['the old grounds road → the bowling green by its gap → the mat', [44, -20], S.bg_mat],
      ['the crops → through the meadow fence gap → the hay cart', [94, -34.5], S.hm_cart], ['the north slope → through the hedgerow gap → its bench', [-40, -72], S.nh_bench2]]) {
      if (!to) { out[name] = 'no spot'; continue; }
      G.hero.pos.set(5200 + from[0], G.physics.groundAt(5200 + from[0], -2400 + from[1], 30), -2400 + from[1]); G.hero.prevPos.copy(G.hero.pos); G.doorCool = 999; G.step(0.3); P.settle(5);
      const r = P.go(5200 + to[0], -2400 + to[1], { tol: 1.4, maxT: 120 }); out[name] = { ok: r?.ok ?? r, d: +Math.hypot(G.hero.pos.x - 5200 - to[0], G.hero.pos.z + 2400 - to[1]).toFixed(1) }; }
    return out; });
  check('E walked by input: into the orchard by its gate, into the bowling green by its gap, through the meadow fence, through the hedgerow', Object.values(w).every((v) => v.d <= 1.8), w);
  check('B–E no page error', errs.length === 0, errs.slice(0, 3));
  await browser.close();
}
done();
