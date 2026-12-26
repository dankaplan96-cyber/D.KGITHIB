// #68 stage 3 (docs/lba-maturity/PRINCIPAL-68.md "Stage 3"; src/game/principal68s3.js): the island's residents, the lawns
// between the houses and the west landing's pier. On the real game, deterministic stepping. Sections:
//   A  without ?principal68=1: none of stage 3's people are in the cast, none of its models are fetched
//   B  ?principal68=1&p68s3=old: the island as stage 2 built it (no residents, no stage 3 object, the pier's plank only)
//   C  ?principal68=1: nothing of stage 3 was placed on a path or into something (no warnings); the sixteen residents are
//      there with a round each (Edrin only from chapter 11), every stop on walkable ground; Pember behind his bar
//   D  two minutes of the island: every resident on a round reaches two stops or more, none is rescued, none in the sea
//   E  each has a name and a line, in English and in Hebrew; spoken to, a resident stops and says it; Pember says his
//   F  the west pier: its deck and its head are stood on at 0.95 m; walked by input from the sand to the head's end
//   G  the walk lines stay clear: walked by input from the quay up the street to the tavern's door and to the Library
// SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const t0 = Date.now(), log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const IDS = ['corvel', 'edrin', 'fish', 'net', 'clerk', 'jory', 'wash', 'reg1', 'reg2', 'isolt', 'pip', 'olwen', 'posy', 'anselm', 'lune', 'milo'].map((s) => 'p68_' + s);
const boot = async (qs) => {
  const { browser, page } = await launch({ width: 1280, height: 720 });
  const ev = (f, a) => page.evaluate(f, a);
  const polys = []; page.on('request', (r) => { if (/assets\/poly\//.test(r.url())) polys.push(r.url().split('/').pop()); });
  await open(page, '?nocine' + qs);
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
  await ev(() => { game.testFreeze = true; game.step(0.5); });
  const island = async () => { await ev(() => { game.enterRoom('p68', null, true); for (let i = 0; i < 40; i++) game.step(0.05); }); await page.waitForTimeout(5000); await ev(() => game.step(1)); };
  return { browser, page, ev, polys, island };
};
const cast = (ev) => ev((IDS) => game.npcs.filter((n) => IDS.includes(n.def.id) || n.def.id === 'p68_pember').map((n) => n.def.id), IDS);

// ---------------------------------------------------------------- A
{
  const { browser, ev, polys } = await boot('&principal68=old');
  const r = await ev(async () => { const M = await import('/src/game/principal68.js'); return { P68: M.P68, S3: M.P68S3 }; });
  check('A ?principal68=old: the island is off, as the game was before it', r.P68 === false && r.S3 === false, r);
  check("A no resident of stage 3 in the cast", (await cast(ev)).length === 0);
  check('A none of their models fetched', !polys.some((u) => /spheroW|groboW|bunnyKid|spheroKid|p68/.test(u)), polys.filter((u) => /spheroW|groboW|bunnyKid|spheroKid|p68/.test(u)));
  await browser.close();
}
// ---------------------------------------------------------------- A2 (stage 6, step 4: on by default)
{
  const { browser, ev, polys } = await boot('');
  const r = await ev(async () => { const M = await import('/src/game/principal68.js'), T = await import('/src/game/travel.js'); return { P68: M.P68, S3: M.P68S3, any: M.P68_ANY, globe: (T.PLANETS?.twinsun || []).includes('p68') }; });
  check('A2 with no switch the island is on (all its stages), not open before chapter 8', r.P68 === true && r.S3 === true && r.any === false, r);
  check('A2 none of the residents\' models fetched before the island is built', !polys.some((u) => /spheroW|groboW|bunnyKid|spheroKid|p68/.test(u)), polys.filter((u) => /spheroW|groboW|bunnyKid|spheroKid|p68/.test(u)));
  await browser.close();
}
// ---------------------------------------------------------------- B
{
  const { browser, ev, island } = await boot('&principal68=1&p68s3=old');
  await island();
  const r = await ev(async () => { const M = await import('/src/game/principal68.js'), R = game.regions.built('p68'), AT = M.P68_AT; let pier = 0, deck = 0; R.group.traverse((o) => { if (o.name === 'p68kits') pier++; }); void deck;
    return { S2: M.P68S2, S3: M.P68S3, s3: !!R.p68s3, head: game.physics.groundAt(AT.x - 137.4, AT.z + 41, 5), plank: game.physics.groundAt(AT.x - 131, AT.z + 39, 5), wrapped: !!game.story.p68._s3 }; });
  check('B p68s3=old: stage 2 is on, stage 3 off', r.S2 === true && r.S3 === false && !r.s3 && !r.wrapped, r);
  check('B p68s3=old: no resident of stage 3', (await cast(ev)).length === 0);
  check("B p68s3=old: the pier is stage 2's plank (no head beyond its end)", Math.abs(r.plank - 0.95) < 0.02 && r.head < 0.5, r);
  await browser.close();
}
// ---------------------------------------------------------------- C … G
{
  const { browser, ev, island } = await boot('&principal68=1');
  await island();
  await ev(async () => { const M = await import('/src/game/principal68.js'); window.AT = M.P68_AT; window.I18N = await import('/src/game/i18n.js'); });
  const c = await ev((IDS) => {
    const R = game.regions.built('p68'), nav = game.walkers.nav, out = { warn: R.p68s3.warn, people: {} };
    for (const id of [...IDS, 'p68_pember']) { const n = game.npcs.find((q) => q.def.id === id); out.people[id] = n ? { present: !!n.present || !!n.inside /* (at home behind her own door, a stop of her round) */, away: n.away || null, stops: (n.def.rounds?.ord || []).length, bad: (n.def.rounds?.ord || []).filter((s) => s.unresolved || (!s.door && !nav.walkable(s.x, s.z))).map((s) => s.id), room: game.room?.id } : null; }
    return out;
  }, IDS);
  check('C nothing of stage 3 placed on a path or into what stands (no warnings)', c.warn.length === 0, c.warn);
  check('C the sixteen residents and Pember are in the cast', Object.values(c.people).every(Boolean), Object.entries(c.people).filter(([, v]) => !v).map(([k]) => k));
  check('C each resident has a round of two stops or more, every stop on walkable ground', IDS.every((id) => c.people[id]?.stops >= 2 && !c.people[id].bad.length), Object.fromEntries(IDS.map((id) => [id, c.people[id]?.bad])));
  check('C fifteen are out on the island in chapter 1; Edrin is not (he comes in chapter 11)', IDS.every((id) => (id === 'p68_edrin' ? !c.people[id].present : c.people[id].present && !c.people[id].away)), Object.fromEntries(IDS.map((id) => [id, c.people[id]?.present])));
  // D
  await ev(() => { game.walkers.force = 0; game.hero.pos.set(AT.x - 6, 1, AT.z + 72); for (let i = 0; i < 150; i++) game.step(1); game.walkers.force = null; });
  const d = await ev((IDS) => Object.fromEntries(IDS.map((id) => { const n = game.npcs.find((q) => q.def.id === id); return [id, { at: [...new Set((n._seen || n.log).filter((s) => / (at|in) /.test(' ' + s.split(' ').slice(1).join(' ') + ' ') || / at | in$/.test(s)).map((s) => s.split(' ').slice(1).join(' ')))], log: n.log.slice(-8), resc: n.rescues || 0, y: +n.pos.y.toFixed(2), x: +(n.pos.x - AT.x).toFixed(1), z: +(n.pos.z - AT.z).toFixed(1), inside: !!n.inside }]; })), IDS);
  const walkers = IDS.filter((id) => id !== 'p68_edrin');
  const moved = (v) => v.log.filter((s) => / at /.test(s) || / in$/.test(s) || / plan /.test(s)).length >= 2 && v.log.some((s) => / plan /.test(s));
  check('D two and a half minutes: every resident went on from its stop and reached another', walkers.every((id) => moved(d[id])), Object.fromEntries(walkers.filter((id) => !moved(d[id])).map((id) => [id, d[id].log])));
  check('D nobody had to be rescued', walkers.every((id) => d[id].resc === 0), Object.fromEntries(walkers.map((id) => [id, d[id].resc])));
  check('D nobody is in the sea or under the ground', walkers.every((id) => d[id].inside || d[id].y > 0.9), Object.fromEntries(walkers.map((id) => [id, d[id].y])));
  // E
  const l = await ev((IDS) => { const S = I18N.STR, out = {}; for (const id of [...IDS, 'p68_pember']) { const keys = id === 'p68_pember' ? ['p68_pb_0', 'p68_pb_1'] : game.story.citizens.linesFor(game.npcs.find((q) => q.def.id === id)); out[id] = { name: S.en['n_' + id], he: S.he['n_' + id], keys, heOk: keys.every((k) => S.he[k] && S.he[k] !== S.en[k]) }; } return out; }, IDS);
  check('E each has a name and a line, in English and in Hebrew', Object.values(l).every((v) => v.name && v.he && v.keys.length >= 1 && v.heOk), Object.fromEntries(Object.entries(l).filter(([, v]) => !(v.name && v.he && v.keys.length && v.heOk))));
  const tk = await ev(() => {
    const G = game, n = G.npcs.find((q) => q.def.id === 'p68_fish');
    G.hero.pos.set(n.pos.x + 1.2, n.pos.y, n.pos.z + 0.4); G.hero.prevPos.copy(G.hero.pos); G.step(0.3);
    const ok = G.story.talkFirst ? G.story.talkFirst(n) : G.story.citizens.talkFirst(n); G.step(0.5);
    const r = { ok: !!ok, state: G.state, engaged: !!n.engaged, text: (document.querySelector('#dialog .text')?.textContent || '').slice(0, 40), who: (document.querySelector('#dialog .name')?.textContent || '') };
    for (let k = 0; k < 200 && G.state === 'dialog'; k++) { P.tap('KeyE', 0.1); } G.step(0.5);
    return { ...r, after: G.state, released: !n.engaged };
  });
  check('E spoken to, the fish seller stops, says her line and goes on', tk.state === 'dialog' && tk.engaged && tk.after === 'play' && tk.released, tk);
  // F
  const f = await ev(() => {
    const G = game, at = (a, b) => [AT.x - 131 - Math.cos(0.3) * a + Math.sin(0.3) * b, AT.z + 39 + Math.sin(0.3) * a + Math.cos(0.3) * b], gh = (a, b) => +G.physics.groundAt(...at(a, b), 3).toFixed(2);
    const r = { deck: [-4, 0, 4].map((a) => gh(a, 0)), head: [[6, 0], [7.5, 2], [7.5, -2]].map(([a, b]) => gh(a, b)) };
    const [sx, sz] = at(-8.5, 0), [ex, ez] = at(7.4, 0);
    G.hero.pos.set(sx, G.physics.groundAt(sx, sz, 5), sz); G.hero.prevPos.copy(G.hero.pos); G.step(0.3); P.settle(5);
    const w = P.go(ex, ez, { tol: 0.8, maxT: 60 });
    return { ...r, walk: w?.ok ?? w, at: [G.hero.pos.x - ex, G.hero.pos.y, G.hero.pos.z - ez].map((v) => +v.toFixed(2)) };
  });
  check("F the pier's deck and its head are stood on at 0.95 m", [...f.deck, ...f.head].every((y) => Math.abs(y - 0.95) < 0.03), f);
  check("F walked by input from the sand to the head's end", Math.hypot(f.at[0], f.at[2]) < 1 && Math.abs(f.at[1] - 0.95) < 0.05, f);
  // G
  const g = await ev(() => {
    const G = game, R = G.regions.built('p68'), out = {};
    const walk = (name, from, to, tol = 1.2) => { G.hero.pos.set(AT.x + from[0], G.physics.groundAt(AT.x + from[0], AT.z + from[1], 8), AT.z + from[1]); G.hero.prevPos.copy(G.hero.pos); G.doorCool = 999; G.step(0.3); P.settle(5); const w = P.go(AT.x + to[0], AT.z + to[1], { tol, maxT: 180, stopOnTrans: true }); out[name] = { ok: w?.ok ?? w, d: +Math.hypot(G.hero.pos.x - AT.x - to[0], G.hero.pos.z - AT.z - to[1]).toFixed(1), room: G.room?.id }; };
    walk('quay → the tavern', [-4, 70], [3, 24.5]);
    walk('the tavern → the Library', [3, 25], [-94, -34]);
    walk('the quay → the west green', [-30, 70], [-48, 26]);
    walk('the old grounds → the upper terrace', [45, 10], [-15.5, -5.5]);
    void R; return out;
  });
  check('G the walk lines are clear: quay → tavern → Library; the west green; the upper terrace', Object.values(g).every((v) => v.d < 2 && v.room === 'p68'), g);
  // Pember
  const p = await ev(() => {
    const G = game; G.enterRoom('p68_tavern', null, true); for (let i = 0; i < 40; i++) G.step(0.05);
    const n = G.npcs.find((q) => q.def.id === 'p68_pember'), k = G.regions.built('p68_tavern').npcSpots.keeper;
    const r = { present: !!n.present, d: +Math.hypot(n.pos.x - k.x, n.pos.z - k.z).toFixed(2) };
    const ok = G.story.p68.talkFirst(n); G.step(0.5);
    const s = { ok: !!ok, state: G.state, text: (document.querySelector('#dialog .text')?.textContent || '').slice(0, 30) };
    for (let q = 0; q < 200 && G.state === 'dialog'; q++) P.tap('KeyE', 0.1);
    return { ...r, ...s, after: G.state };
  });
  check('C Pember stands behind his bar in the tavern and says his line', p.present && p.d < 0.3 && p.state === 'dialog' && p.after === 'play', p);
  // Edrin, from chapter 11: a save of chapter 9 (the council: he is not there), a save of chapter 14 (the network: he is on his round)
  for (const [save, want] of [['base-12', false], ['base-13-cit', true]]) {
    const v = JSON.parse(fs.readFileSync(`tests/fixtures/campaign/${save}.save.json`, 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
    const e = await ev((v) => {
      const G = game; localStorage.setItem('lba3_save_v1', v); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
      const key = G.flags.chapterKey; G.enterRoom('p68', null, true); for (let i = 0; i < 40; i++) G.step(0.05); G.walkers.force = 0; for (let i = 0; i < 60; i++) G.step(1); G.walkers.force = null;
      const n = G.npcs.find((q) => q.def.id === 'p68_edrin');
      return { key, room: G.room?.id, present: !!n?.present, away: n?.away || null, log: (n?.log || []).slice(-4) };
    }, v);
    check(`D Edrin: the save ${save} (chapter "${e.key}"): ${want ? 'on his round' : 'not on the island'}`, e.room === 'p68' && (want ? e.present && !e.away && e.log.some((s) => / plan /.test(s)) : !e.present), e);
  }
  log('done');
  await browser.close();
}
done();
