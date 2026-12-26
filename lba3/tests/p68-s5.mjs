// #68 stage 5 (docs/lba-maturity/PRINCIPAL-68.md "Stage 5"; src/game/principal68s5.js): things to do, more people, hills,
// more houses. On the real game, deterministic stepping.
//   A  ?principal68=1&p68s5=old: the island as stage 4 built it (no hill, no new house, no giver of stage 5)
//   B  ?principal68=1: no placement warning (stages 3, 4, 5); nine more houses; the three hills stand (their tops over
//      the lowland) and are walked up by input; the lookout, the stone ring, the ruined tower
//   C  to do: the givers are there; a hop by the stone ring's slab gives its bonus, once; the ball's target at a can
//      knocks it down and gives a kash, once
//   D  people: the nine more residents are in the cast with a name and a line in English and Hebrew, every stop on
//      walkable ground; in two and a half minutes each reaches a stop and goes on; none rescued, none in the sea
//   E  what moves: hens (15), smoke over the chimneys; the hens run from him
// SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const IDS = ['miller', 'fisher', 'fiddler', 'listener', 'swing', 'walker', 'northfarm', 'stonekid', 'eastwife'].map((s) => 'p68_' + s);
const boot = async (qs) => {
  const { browser, page } = await launch({ width: 1280, height: 720 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine&principal68=1' + qs);
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
  await ev(() => { game.testFreeze = true; game.step(0.5); game.enterRoom('p68', null, true); for (let i = 0; i < 40; i++) game.step(0.05); });
  await page.waitForTimeout(5000); await ev(() => { for (let i = 0; i < 30; i++) game.step(0.05); });
  return { browser, page, ev };
};
const H = (ev) => ev(() => [[-112, 8], [-10, -72], [118, -5]].map(([x, z]) => +game.physics.groundAt(5200 + x, -2400 + z, 60).toFixed(2)));
{ // ------------------------------------------------------------ A
  const { browser, ev } = await boot('&p68s5=old');
  const r = await ev(() => ({ s5: !!game.room.p68s5, s4: !!game.room.p68s4, givers: game.room.givers.filter((v) => /^p68-/.test(v.id)).length, w4: game.room.p68s4.warn, w3: game.room.p68s3.warn }));
  const h = await H(ev);
  check('A p68s5=old: stage 4 is on, stage 5 off, no warning', r.s4 && !r.s5 && r.givers === 0 && !r.w4.length && !r.w3.length, r);
  check('A p68s5=old: no hill (the lowland at 1 m)', h.every((y) => Math.abs(y - 1) < 0.05), h);
  await browser.close();
}
{ // ------------------------------------------------------------ B
  const { browser, ev, page } = await boot('');
  const s = await ev(() => { const q = game.room.p68s5; return q && { count: q.count, warn: q.warn, places: q.places, givers: q.givers, cans: q.cans.length, hens: q.hens, puffs: q.puffs, w4: game.room.p68s4.warn, w3: game.room.p68s3.warn }; });
  check('B everything found its place (no warning of stages 3, 4, 5)', !!s && !s.warn.length && !s.w4.length && !s.w3.length, s && [s.warn, s.w4, s.w3]);
  const c = s.count;
  check('B what stands: the lookout, the stone ring, the ruined tower, the can shy, crates, door pots, lanterns', c.lookout === 1 && c['stone ring'] === 1 && c['ruined tower'] === 1 && c['can shy'] === 1 && c.crates >= 8 && c['door pot'] >= 20 && c.lantern >= 6, c);
  const h = await H(ev);
  check('B the three hills stand over the lowland (4.5, 5 and 3.5 m)', Math.abs(h[0] - 5.5) < 0.4 && Math.abs(h[1] - 6) < 0.4 && Math.abs(h[2] - 4.5) < 0.4, h);
  const hs = await ev(async () => { const M = await import('/src/game/principal68s5.js'); const P = game.physics; return M.S5_HOUSES.map(([x, z]) => +(P.groundAt(5200 + x, -2400 + z, 60) - P.groundAt(5200 + x, -2400 + z + 9, 3)).toFixed(1)); });
  check('B nine more houses stand (a roof over each place)', hs.length === 9 && hs.every((d) => d > 2), hs);
  const w = await ev(() => { const G = game, out = {};
    for (const [name, from, to] of [['the west landing path → the lookout', [-100, 34], [-112, 9.6]], ['the upper terrace → the stone ring', [-20, -40], [-10, -66]], ['the east shore path → the ruined tower', [100, 26], [118, -1.5]]]) {
      G.hero.pos.set(5200 + from[0], G.physics.groundAt(5200 + from[0], -2400 + from[1], 8), -2400 + from[1]); G.hero.prevPos.copy(G.hero.pos); G.doorCool = 999; G.step(0.3); P.settle(5);
      const r = P.go(5200 + to[0], -2400 + to[1], { tol: 1.6, maxT: 120 }); out[name] = { ok: r?.ok ?? r, d: +Math.hypot(G.hero.pos.x - 5200 - to[0], G.hero.pos.z + 2400 - to[1]).toFixed(1), y: +G.hero.pos.y.toFixed(1) }; }
    return out; });
  check('B the hills are walked up by input: the lookout, the stone ring, the tower', Object.values(w).every((v) => v.d <= 1.8 && v.y > 3.0), w);
  // ---------------------------------------------------------- C
  check('C givers: 30 or more searchable things on the island', s.givers.length >= 30, s.givers.length);
  const gv = await ev(() => { const G = game, v = G.room.givers.find((q) => q.id === 'p68-stones'), n0 = G.pickups.list.length;
    G.hero.pos.set(v.x + 1.3, G.physics.groundAt(v.x + 1.3, v.z, 9), v.z); G.hero.prevPos.copy(G.hero.pos); G.step(0.2);
    const a = G.giverHop(); for (let i = 0; i < 10; i++) G.step(0.05); const n1 = G.pickups.list.length, b = G.giverHop();
    return { reach: !!v, first: a, again: b, out: n1 - n0 }; });
  check("C a hop by the stone ring's slab: a bonus pops out, once", gv.first === true && gv.again === false && gv.out >= 1, gv);
  const can = await ev(() => { const G = game, R = G.room, tg = R.p68s5.cans[0], cnt = () => G.pickups.list.filter((q) => Math.hypot((q.x ?? q.pos?.x) - tg.x, (q.z ?? q.pos?.z) - tg.z) < 8).length, n0 = cnt(), inList = G.ballTargets ? G.ballTargets().includes(tg) : null;
    tg.onHit({ x: tg.x, y: tg.y, z: tg.z }); for (let i = 0; i < 20; i++) G.step(0.05); const n1 = cnt(); tg.done = false; tg.onHit({ x: tg.x, y: tg.y, z: tg.z }); for (let i = 0; i < 10; i++) G.step(0.05); const n2 = cnt();
    return { again: n2 - n1, done: tg.done, out: n1 - n0, inList, key: G.searched.includes('p68-can-0') }; });
  check('C a can hit by the ball goes down and gives a kash, once (kept with the searched things)', can.done && can.out === 1 && can.again === 0 && can.key && can.inList !== false, can);
  // ---------------------------------------------------------- D
  await page.waitForTimeout(3000);
  const d = await ev(async (IDS) => { const G = game; for (let i = 0; i < 20; i++) G.step(0.05);
    const M = await import('/src/game/i18n.js'), nav = G.walkers.nav, out = { missing: [], text: [], stops: [], reached: {}, rescued: {}, low: [] };
    G.hero.pos.set(5200 - 6, 1.2, -2400 + 60); G.hero.prevPos.copy(G.hero.pos);
    const N = IDS.map((id) => G.npcs.find((n) => n.def.id === id)); IDS.forEach((id, i) => { if (!N[i]) out.missing.push(id); });
    for (const n of N.filter(Boolean)) { for (const k of ['n_' + n.def.id, 'rs_' + n.def.id + '_0']) for (const L of ['en', 'he']) if (!M.STR[L]?.[k]) out.text.push(k + ':' + L);
      for (const s of n.def.round) if (!s.door && !nav.walkable(s.x, s.z)) out.stops.push(n.def.id + ':' + s.id); if (n.def.round.some((s) => s.unresolved)) out.stops.push(n.def.id + ' unresolved'); }
    // (residents are simulated near the hero: stand by each in turn, 30 s at a time, five rounds)
    for (let rnd = 0; rnd < 5; rnd++) for (const n of N.filter(Boolean)) { G.hero.pos.set(n.pos.x + 6, G.physics.groundAt(n.pos.x + 6, n.pos.z + 6, 9), n.pos.z + 6); G.hero.prevPos.copy(G.hero.pos); for (let i = 0; i < 300; i++) G.step(0.1); }
    for (const n of N.filter(Boolean)) { const log = n.log || []; out.reached[n.def.id] = log.filter((s) => / at /.test(s)).length; out.rescued[n.def.id] = n.rescues || 0; if (n.pos.y < 0.3) out.low.push(n.def.id); }
    return out; }, IDS);
  check('D the nine more residents are in the cast', d.missing.length === 0, d.missing);
  check('D each has a name and a line, in English and in Hebrew', d.text.length === 0, d.text);
  check('D every stop on walkable ground', d.stops.length === 0, d.stops);
  check('D each reached a stop and went on (two or more arrivals)', Object.values(d.reached).length === 9 && Object.values(d.reached).every((n) => n >= 2), d.reached);
  check('D nobody had to be rescued, nobody in the sea', Object.values(d.rescued).every((n) => !n) && !d.low.length, [d.rescued, d.low]);
  // ---------------------------------------------------------- E
  const e = await ev(() => { const G = game, R = G.room; let M = null, S = null; R.group.traverse((m) => { if (m.name === 'p68hens') M = m; if (m.name === 'p68smoke') S = m; });
    const at = (i) => [M.instanceMatrix.array[i * 16 + 12], M.instanceMatrix.array[i * 16 + 14]], a = at(0);
    G.hero.pos.set(5200 + a[0] + 0.6, G.physics.groundAt(5200 + a[0], -2400 + a[1], 9), -2400 + a[1]); G.hero.prevPos.copy(G.hero.pos); G.hero.vel?.set?.(0, 0, 0);
    const s0 = S.instanceMatrix.array[13]; for (let i = 0; i < 20; i++) G.step(0.05); const b = at(0);
    return { hens: M.count, puffs: S.count, ran: +Math.hypot(b[0] - a[0], b[1] - a[1]).toFixed(2), smoke: +Math.abs(S.instanceMatrix.array[13] - s0).toFixed(2) }; });
  check('E fifteen hens; smoke over the chimneys rises; a hen runs from him', e.hens === 15 && e.puffs >= 30 && e.smoke > 0.05 && e.ran > 0.5, e);
  await browser.close();
}
done();
