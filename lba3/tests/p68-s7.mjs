// #68 stage 7 (docs/lba-maturity/PRINCIPAL-68.md "Stage 7"; src/game/principal68s7.js): the main island lived in to
// Citadel's level: the market on the street, lanes, the quay's cargo, gardens, fields, the island's own kit (ORDER-146).
// On the real game, deterministic stepping.
//   A  ?principal68=1&p68s7=old: the island exactly as stage 6 built it (stage 7 off; stage 4's and 6's scatter as then;
//      stage 6's 25 residents)
//   B  ?principal68=1: no placement warning (stages 3–7); what stage 7 stands (stalls, carts, benches, fields, fountain,
//      well, paving); stage 4's scatter still over its floors; the lanes walked by input: the street through the market,
//      the west lane, the fountain's lawn
//   C  the thirteen residents: in the cast, a name and a line in English and Hebrew, every stop on walkable ground; each
//      reaches two or more stops; none rescued, none in the sea
//   D  spoken to and walked away from: the baker stops, says his line, and goes back to his round
//   E  the island's three states (staged: the chapter's key set by the test): the dock hands' rounds ordinary, in the
//      evacuation (bundles up from Doran's boat) and after the refuge (bread up for the Library), each with its line;
//      every resident has a round for each state
//   F  saved at the market and loaded again: on the island's ground, stage 7 there again without warning, its people out
// SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const IDS = ['baker', 'grocer', 'potter', 'shopper', 'marketkid', 'oldman', 'docker1', 'docker2', 'mender', 'laundress', 'millhand', 'farmhand', 'eastkid'].map((s) => 'p68_' + s);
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
const state = (ev) => ev(() => { const R = game.room; return { s7: R.p68s7 ? { warn: R.p68s7.warn, count: R.p68s7.count, pave: R.p68s7.pave, at: R.p68s7.at } : null, w3: R.p68s3?.warn, w4: R.p68s4?.warn, w5: R.p68s5?.warn, w6: R.p68s6?.warn,
  c4: R.p68s4?.count, c6: R.p68s6?.count, n: game.npcs.filter((n) => n.def.area === 'p68').length }; });
{ // ------------------------------------------------------------ A
  const { browser, ev, errs } = await boot('&p68s7=old&straight2412=old');   // (STRAIGHT-2412: the hill's edge moves a few flowers)
  const s = await state(ev), c = s.c4 || {}, c6 = s.c6 || {};
  check('A p68s7=old: stage 7 off, no warning of stages 3–6', !s.s7 && !s.w3.length && !s.w4.length && !s.w5.length && !s.w6.length, [s.s7, s.w3, s.w4, s.w5, s.w6]);
  check("A p68s7=old: stage 4's and stage 6's scatter as stage 6 built it", c.tree === 85 && c.boulder === 76 && c.bush === 224 && c.flower === 3874 && c.tuft === 2521 && c6.hedge === 6 && c6['dune grass'] === 30 && c6.seaweed === 6, { c4: c, c6 });
  check("A p68s7=old: stage 6's residents (25), none of stage 7's", s.n === 25, s.n);
  check('A no page error', errs.length === 0, errs.slice(0, 3));
  await browser.close();
}
{ // ------------------------------------------------------------ B
  const { browser, ev, page, errs } = await boot(process.env.QS || '');   // (QS: switches to compare, e.g. `&p68s7b=old`)
  const s = await state(ev), c = s.s7?.count || {}, c4 = s.c4 || {};
  check('B everything found its place (no warning of stages 3–7)', !!s.s7 && !s.s7.warn.length && !s.w3.length && !s.w4.length && !s.w5.length && !s.w6.length, s.s7 && [s.s7.warn, s.w3, s.w4, s.w5, s.w6]);
  check('B what stands: 3 stalls, 6 carts, 4 benches, 2 fields, 2 gardens, 2 derricks, 2 stacks, the ladder, the mended fence, 2 washing lines', c.stall === 3 && c.cart === 6 && c.bench === 4 && c.field === 2 && c.garden === 2 && c.derrick === 2 && c.stack === 2 && c.ladder === 1 && c['mended fence'] === 1 && c.washing === 2, c);
  check("B the island's own pieces (kit 146): the fountain on cobbles, the well, 2 lamp-posts, the signpost, the notice board, paving", c['kit k146greenFountain'] === 1 && c['kit k146drinkingWell'] === 1 && c['kit k146lampPost'] === 2 && c['kit k146signpost'] === 1 && c['kit k146noticeBoard'] === 1 && c['tile cobbleTile'] === 9 && s.s7.pave.laid >= 30, { pave: s.s7?.pave, at: s.s7?.at });
  check("B stage 4's scatter still over its floors (trees ≥ 80, bushes ≥ 150, boulders ≥ 50, flowers ≥ 3000, tufts ≥ 2000)", c4.tree >= 80 && c4.bush >= 150 && c4.boulder >= 50 && c4.flower >= 3000 && c4.tuft >= 2000, c4);
  check("B stage 6's residents and stage 7's thirteen (38; 42 with stage 7b's four, tests/p68-s7b.mjs)", s.n === (/[?&]p68s7b(lawn)?=old\b/.test(process.env.QS || '') ? 38 : 42), s.n);
  const w = await ev(() => { const G = game, out = {};
    for (const [name, from, to] of [['the quay → up the street, through the market', [-6, 70], [-5, 40]], ['the market → between the stalls', [-6, 50], [1.6, 50.6]], ['the street → the west lane → the mended fence', [-12, 36], [-68.3, 35.6]],
      ['the street → the fountain', [-8, 38], [-3.4, 35.2]], ['the east lane → the bandstand', [30, 17], [66, 46]], ['the upper terrace → the north fields', [-20, -20], [-6, -33.8]]]) {
      G.hero.pos.set(5200 + from[0], G.physics.groundAt(5200 + from[0], -2400 + from[1], 8), -2400 + from[1]); G.hero.prevPos.copy(G.hero.pos); G.doorCool = 999; G.step(0.3); P.settle(5);
      const r = P.go(5200 + to[0], -2400 + to[1], { tol: 1.4, maxT: 120 }); out[name] = { ok: r?.ok ?? r, d: +Math.hypot(G.hero.pos.x - 5200 - to[0], G.hero.pos.z + 2400 - to[1]).toFixed(1) }; }
    return out; });
  check('B walked by input: the street through the market, the west lane, the fountain, the east lane, the north fields', Object.values(w).every((v) => v.d <= 1.8), w);
  // ---------------------------------------------------------- C
  await page.waitForTimeout(2000);
  const d = await ev(async (IDS) => { const G = game; for (let i = 0; i < 20; i++) G.step(0.05);
    const M = await import('/src/game/i18n.js'), nav = G.walkers.nav, out = { missing: [], text: [], stops: [], reached: {}, rescued: {}, low: [] };
    const N = IDS.map((id) => G.npcs.find((n) => n.def.id === id)); IDS.forEach((id, i) => { if (!N[i]) out.missing.push(id); });
    for (const n of N.filter(Boolean)) { for (const k of ['n_' + n.def.id, 'rs_' + n.def.id + '_0']) for (const L of ['en', 'he']) if (!M.STR[L]?.[k]) out.text.push(k + ':' + L);
      for (const [rk, r] of Object.entries(n.def.rounds || {})) for (const s of r) { if (s.unresolved) out.stops.push(n.def.id + '/' + rk + '/' + s.id + ' unresolved'); else if (!s.door && !nav.walkable(s.x, s.z)) out.stops.push(n.def.id + '/' + rk + '/' + s.id); } }
    // (residents are simulated near the hero: stand by each in turn, 30 s at a time, four rounds)
    for (let rnd = 0; rnd < 4; rnd++) for (const n of N.filter(Boolean)) { G.hero.pos.set(n.pos.x + 6, G.physics.groundAt(n.pos.x + 6, n.pos.z + 6, 9), n.pos.z + 6); G.hero.prevPos.copy(G.hero.pos); for (let i = 0; i < 300; i++) G.step(0.1); }
    for (const n of N.filter(Boolean)) { const log = n.log || []; out.reached[n.def.id] = log.filter((s) => / at /.test(s)).length; out.rescued[n.def.id] = n.rescues || 0; if (n.rescues) (out.rlog ||= {})[n.def.id] = log.slice(-14); if (!n.inside && n.pos.y < 0.3) out.low.push(n.def.id); }
    return out; }, IDS);
  check('C the thirteen residents are in the cast', d.missing.length === 0, d.missing);
  check('C each has a name and a line, in English and in Hebrew', d.text.length === 0, d.text);
  check('C every stop of every round on walkable ground', d.stops.length === 0, d.stops);
  check('C each reached a stop and went on (two or more arrivals)', Object.values(d.reached).length === 13 && Object.values(d.reached).every((n) => n >= 2), d.reached);
  check('C nobody had to be rescued, nobody in the sea', Object.values(d.rescued).every((n) => !n) && !d.low.length, [d.rescued, d.low, d.rlog]);
  // ---------------------------------------------------------- D
  const tk = await ev(() => {
    const G = game, n = G.npcs.find((q) => q.def.id === 'p68_baker');
    G.hero.pos.set(n.pos.x + 1.2, n.pos.y, n.pos.z + 0.4); G.hero.prevPos.copy(G.hero.pos); G.step(0.3);
    const ok = G.story.talkFirst ? G.story.talkFirst(n) : G.story.citizens.talkFirst(n); G.step(0.5);
    const r = { ok: !!ok, state: G.state, engaged: !!n.engaged, text: (document.querySelector('#dialog .text')?.textContent || '').slice(0, 40) };
    for (let k = 0; k < 200 && G.state === 'dialog'; k++) P.tap('KeyE', 0.1); G.step(0.5);
    const s0 = n.stop?.id; r.after = G.state; r.released = !n.engaged; r.stop0 = s0;
    // (he walks off twelve metres and waits, up to two minutes, till the baker has gone on to the next stop of his round: he stays
    //  at his stall half a minute or more)
    P.settle(1); const go = P.go(n.pos.x - 12, n.pos.z - 3, { tol: 1.6, maxT: 30 }); let t = 0; for (; t < 1200 && n.stop?.id === s0; t++) G.step(0.1);
    return { ...r, walked: go?.ok ?? go, went: n.stop?.id !== s0 ? 1 : 0, stop1: n.stop?.id, after_s: +(t / 10).toFixed(1), st: n.st, engaged2: !!n.engaged };
  });
  check('D spoken to, the baker stops and says his line; walked away from, he goes back to his round', tk.state === 'dialog' && tk.engaged && tk.after === 'play' && tk.released && tk.went >= 1 && !tk.engaged2, tk);
  // ---------------------------------------------------------- E
  const e = await ev(async () => {
    const G = game, S = G.story, f = G.flags, i = S.chapters.findIndex((c) => c.key === 'evacuation'), M = await import('/src/game/i18n.js'), out = { i, phases: {}, missing: [], lines: [], real: {} };
    const fake = (index, shelter) => [{ ...f, p68_shelter: shelter }, { chapters: S.chapters, index, cur: S.chapters[index] }];
    for (const n of G.npcs.filter((q) => /^p68_(baker|grocer|potter|shopper|marketkid|oldman|docker1|docker2|mender|laundress|millhand|farmhand|eastkid)$/.test(q.def.id))) {
      const ks = [fake(0, false), fake(i, false), fake(i, true)].map(([F, Sx]) => n.def.phase(F, Sx)); out.phases[n.def.id] = ks;
      for (const k of ks) if (!n.def.rounds[k]) out.missing.push(n.def.id + '/' + k); }
    for (const id of ['p68_docker1', 'p68_docker2']) for (const k of ['crisis', 'after']) for (const L of ['en', 'he']) if (!M.STR[L]?.['rs_' + id + '_' + k]) out.lines.push(id + '_' + k + ':' + L);
    // (staged: the chapter's key and the refuge's flag set by the test, the hero at the far end of the island so the change is made out of sight)
    const n = G.npcs.find((q) => q.def.id === 'p68_docker1'), k0 = f.chapterKey, sh0 = f.p68_shelter;
    const far = () => { G.hero.pos.set(5200 + 100, G.physics.groundAt(5200 + 100, -2400 - 30, 20), -2400 - 30); G.hero.prevPos.copy(G.hero.pos); for (let k = 0; k < 40; k++) G.step(0.1); };
    for (const [key, shelter, want] of [['evacuation', false, 'crisis'], ['evacuation', true, 'after'], [k0, sh0, 'ord']]) {
      f.chapterKey = key; f.p68_shelter = shelter; far(); G.story.citizens?.placeStory?.(n); for (let k = 0; k < 20; k++) G.step(0.1);
      out.real[want] = { key: n.phaseKey, first: n.def.rounds[want]?.[0]?.id, has: (n.def.rounds[want] || []).some((s) => s.id === n.stop?.id), line: G.story.citizens?.linesFor?.(n)?.[0] }; }
    f.chapterKey = k0; f.p68_shelter = sh0; out.k0 = k0;
    return out; });
  check('E every resident has a round for the ordinary days, the evacuation and after the refuge', e.i >= 0 && e.missing.length === 0, { i: e.i, missing: e.missing, phases: e.phases });
  check("E the dock hands' rounds change with the island's state (ordinary | evacuation | after)", ['p68_docker1', 'p68_docker2'].every((id) => e.phases[id]?.join() === 'ord,crisis,after'), e.phases);
  check("E the dock hands' state lines in English and Hebrew", e.lines.length === 0, e.lines);
  check('E staged: Cobb takes the evacuation round, then the after round, then the ordinary one, each with its line first', ['crisis', 'after', 'ord'].every((k) => e.real[k]?.key === k && e.real[k].has) && e.real.crisis.line === 'rs_p68_docker1_crisis' && e.real.after.line === 'rs_p68_docker1_after', e.real);
  // ---------------------------------------------------------- F
  const made = await ev(() => { const G = game; G.hero.pos.set(5200 - 4, G.physics.groundAt(5200 - 4, -2400 + 50, 40), -2400 + 50); G.hero.prevPos.copy(G.hero.pos); for (let i = 0; i < 20; i++) G.step(0.05);
    G.save(false); return { room: G.room?.id, ok: !!localStorage.getItem('lba3_save_v1') }; });
  await open(page, '?nocine&principal68=1');
  const L = await ev(async () => { const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now(); let read = 0;
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) { await new Promise((r) => setTimeout(r, 200)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans && read < 40) { G.input.taps.add('KeyE'); read++; } }
    G.testFreeze = true; for (let i = 0; i < 20; i++) G.step(0.05);
    const R = G.room; for (let k = 0; k < 120 && !(R?.p68s3?.ready?.()); k++) { await new Promise((r) => setTimeout(r, 1000)); G.step(0.1); } for (let i = 0; i < 40; i++) G.step(0.1);
    const h = G.hero, gnd = G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 2), nav = G.walkers.nav;
    const mine = G.npcs.filter((n) => /^p68_(baker|grocer|potter|shopper|marketkid|oldman|docker1|docker2|mender|laundress|millhand|farmhand|eastkid)$/.test(n.def.id));
    return { state: G.state, room: G.room?.id, dy: +(h.pos.y - gnd).toFixed(2), warn: R?.p68s7?.warn, n: mine.length, out: mine.filter((n) => n.present || n.inside).length, bad: mine.filter((n) => n.present && !n.inside && !n.away && !nav.walkable(n.pos.x, n.pos.z) && ![0.5, 1, 1.5].some((r) => [0, 1, 2, 3, 4, 5, 6, 7].some((k) => nav.walkable(n.pos.x + Math.sin(k * 0.785) * r, n.pos.z + Math.cos(k * 0.785) * r)))).map((n) => n.def.id) }; });
  check('F saved at the market and loaded: in play on the island, on its ground, stage 7 there without warning, its thirteen out on walkable ground (one seated on a bench: walkable ground beside him, as tests/p68-saves.mjs)', made.room === 'p68' && L.state === 'play' && L.room === 'p68' && Math.abs(L.dy) < 0.6 && L.warn && !L.warn.length && L.n === 13 && L.out === 13 && !L.bad.length, { made, L });
  check('B–F no page error', errs.length === 0, errs.slice(0, 3));
  await browser.close();
}
done();
