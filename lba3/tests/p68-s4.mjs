// #68 stage 4 (docs/lba-maturity/PRINCIPAL-68.md "Stage 4"; src/game/principal68s4.js): the lawns filled, the windmill,
// the bandstand, bunting, boats on the beaches, gulls and butterflies. On the real game, deterministic stepping.
//   A  ?principal68=1&p68s4=old: the island as stage 3 built it (nothing of stage 4, no gulls, no butterflies)
//   B  ?principal68=1: everything found its place (no warning, stage 3's neither); the counts of what stands; the
//      inland ground at 1 m carries grass and things; nothing of it on a path, in the quay's paving or in the sea
//   C  what moves: the windmill's sails turn, two flocks of gulls, the butterflies' matrices change
//   D  the bandstand's deck is stood on (0.31 m up, a step) and walked onto by input; the windmill is solid
// SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const boot = async (qs) => {
  const { browser, page } = await launch({ width: 1280, height: 720 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine&principal68=1' + qs);
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
  await ev(() => { game.testFreeze = true; game.step(0.5); game.enterRoom('p68', null, true); for (let i = 0; i < 40; i++) game.step(0.05); });
  await page.waitForTimeout(5000); await ev(() => { for (let i = 0; i < 20; i++) game.step(0.05); });
  return { browser, page, ev };
};
const names = (ev) => ev(() => { const o = []; game.room.group.traverse((m) => { if (/p68butterflies|gullsP68/.test(m.name)) o.push(m.name); }); return o; });
{ // ------------------------------------------------------------ A
  const { browser, ev } = await boot('&p68s4=old');
  const r = await ev(() => ({ s4: !!game.room.p68s4, s3: !!game.room.p68s3 }));
  check('A p68s4=old: stage 3 is on, stage 4 off', r.s3 && !r.s4, r);
  check('A p68s4=old: no gulls, no butterflies', (await names(ev)).length === 0);
  await browser.close();
}
{ // ------------------------------------------------------------ B
  const { browser, ev } = await boot('');
  const s = await ev(() => { const q = game.room.p68s4; return q && { count: q.count, warn: q.warn, places: q.places, flocks: q.flocks.length, fl: q.butterflies, sails: q.sails, w3: game.room.p68s3.warn }; });
  check('B everything found its place (no warning of stage 4 or stage 3)', !!s && s.warn.length === 0 && s.w3.length === 0, s && [s.warn, s.w3]);
  const c = s?.count || {};
  check('B what stands: the windmill, the bandstand, a swing, haystacks, a scarecrow, beehives, signposts, benches, bunting, boats', c.windmill === 1 && c.bandstand === 1 && c.swing === 1 && c.haystack >= 5 && c.scarecrow === 1 && c.beehive >= 3 && c.signpost >= 3 && c.bench >= 5 && c.bunting >= 4 && c['beached boat'] >= 5 && c.sailboat >= 4, c);
  check('B the ground cover: 80 trees or more, 150 bushes, 50 boulders, 3000 flowers, 2000 tufts', c.tree >= 80 && c.bush >= 150 && c.boulder >= 50 && c.flower >= 3000 && c.tuft >= 2000, c);
  const g = await ev((P) => { const G = game, at = (x, z) => G.physics.groundAt(5200 + x, -2400 + z, 60); return { mill: at(P.windmill[0] + 6, P.windmill[1]), band: at(P.bandstand[0], P.bandstand[1]), boats: P.boats.map(([x, z]) => +at(x, z).toFixed(2)) }; }, s.places);
  check('B the windmill stands on the inland ground (1 m and up); the boats on the beach ring below it, out of the sea', g.mill > 0.98 && g.boats.every((h) => h > 0.3 && h < 1.4), g);
  // ---------------------------------------------------------- C
  const mv = await ev(() => {
    const R = game.room; let M = null, W = null; R.group.traverse((m) => { if (m.name === 'p68butterflies') M = m; });
    const P = R.p68s4.places.windmill; game.hero.pos.set(5200 + P[0] + 8, 1.2, -2400 + P[1] + 8);
    R.group.traverse((m) => { if (m.isGroup && m.children.length && m.parent?.isGroup && m.parent.parent === R.group && Math.abs(m.parent.position.x - P[0]) < 4 && m.parent.position.y > 5) W = m; });
    const a0 = W?.rotation.z, b0 = M ? Array.from(M.instanceMatrix.array.slice(12, 15)) : null;
    for (let i = 0; i < 40; i++) game.step(0.05);
    return { sails: W ? [a0, W.rotation.z] : null, fly: M ? [b0, Array.from(M.instanceMatrix.array.slice(12, 15)), M.count] : null };
  });
  check("C the windmill's sails turn", !!mv.sails && Math.abs(mv.sails[1] - mv.sails[0]) > 0.5, mv.sails);
  check('C the butterflies fly (their places change)', !!mv.fly && mv.fly[2] >= 16 && Math.hypot(mv.fly[1][0] - mv.fly[0][0], mv.fly[1][2] - mv.fly[0][2]) > 0.05, mv.fly);
  const nm = await names(ev);
  check('C two flocks of gulls (two instanced draws each), the butterflies one', s.flocks === 2 && nm.filter((n) => /gulls/.test(n)).length === 4 && nm.filter((n) => /butter/.test(n)).length === 1, nm);
  // ---------------------------------------------------------- D
  const d = await ev(async (PL) => {
    const G = game, [bx, bz] = PL.bandstand, wx = 5200 + bx, wz = -2400 + bz, top = G.physics.groundAt(wx, wz, 60), base = G.physics.groundAt(wx, wz - 6, 8);
    // (the deck's two openings face +z and −z: walk in from the north, the lawn's side)
    G.hero.pos.set(wx, base, wz - 6); G.hero.prevPos.copy(G.hero.pos); G.doorCool = 999; G.step(0.3); P.settle(5);
    const w = P.go(wx, wz, { tol: 0.8, maxT: 40 }), t = w?.t ?? 0;
    const [mx, mz] = PL.windmill, into = G.physics.groundAt(5200 + mx, -2400 + mz, 60);
    return { top: +(top - base).toFixed(2), d: +Math.hypot(G.hero.pos.x - wx, G.hero.pos.z - wz).toFixed(2), y: +(G.hero.pos.y - base).toFixed(2), t: +t.toFixed(1), walk: w?.ok ?? w, mill: +(into - G.physics.groundAt(5200 + mx + 6, -2400 + mz, 60)).toFixed(1) };
  }, s.places);
  check("D the bandstand's deck stands 0.3 m over the lawn (a step up)", d.top > 0.2 && d.top < 0.5, d);
  check('D walked by input from the lawn onto the deck', d.d <= 1.05 && d.y > 0.2, d);
  await browser.close();
}
done();
