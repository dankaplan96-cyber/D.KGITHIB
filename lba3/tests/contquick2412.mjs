// CONTQUICK-2412 (registry row 489, src/game/contquick2412.js; docs/lba-maturity/CONTQUICK-2412.md): Continue, quicker.
//   SERVE=1 node tests/contquick2412.mjs [parts]
//   1  Continue on Principal Island, new and ?contquick2412=old-title: nothing drawn or moved while the picture hides everything and
//      the load goes on, the title drawn until then, three frames of play before the picture goes; the same people, the same place
//   4  the picture goes without a game behind it (a load that does nothing; one whose save fails): drawn again at once; the graphics lost
//      while nothing is drawn: noticed, and the page comes back
//   3  people whose models come after the picture: a few a frame, one asked for at once, the rest under a black; the same people
//   2  an area built by the benchmark's preparation: the same; the title goes on after it
import fs from 'node:fs';
import { launch, open, checker, done, expectError } from './lib/boot.mjs';
const { check } = checker({ info: 'always' }), only = process.argv.slice(2).filter((a) => /^\d$/.test(a)), on = (n) => !only.length || only.includes(String(n));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const save = (n) => { const v = JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value, o = JSON.parse(v); o.flags.exp = 1; delete o.flags.exp_base; o.v = Math.max(o.v || 0, 6); return JSON.stringify(o); };   // (the expanded campaign's: Ballastra's cast as well)

const hold = (name, ms) => (page) => page.route(`**/poly/${name}.json`, async (r) => { await sleep(ms); r.fallback().catch(() => {}); });
async function game(q, sv, routes = null) {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript((v) => { try { if (!localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, sv);
  if (routes) await routes(page);
  await open(page, '?nocine' + q, { freeze: false });
  // each frame: how much of the picture shows, whether the world was drawn, whether anybody of the title's world was moved
  await page.evaluate(() => {
    const g = game, L = document.querySelector('#loading'), R = (window.__r = { f: [], long: 0 }), rd = g.renderer.render, ad = g.advance, ap = g.applySave; let drawn = 0, moved = 0, last = 0; g._draws ||= 0;
    g.renderer.render = function (...a) { drawn++; return rd.apply(this, a); };
    for (const n of g.npcs) { const u = n.update; n.update = function (...a) { moved++; return u.apply(this, a); }; }
    g.applySave = function (...a) { R.applied = performance.now(); return ap.apply(this, a); };
    g.advance = function (...a) { drawn = moved = 0; const d0 = g._draws, o = L.classList.contains('hidden') ? 0 : +getComputedStyle(L).opacity, leaving = L.classList.contains('leave'); const r = ad.apply(this, a), t = performance.now(); if (!drawn && g._draws > d0) drawn = 1;   /* (TITLE-2412: the title's own picture, the globe, without the town) */ R.f.push([t, o, leaving, drawn, moved, g.state, !!R.applied]); if (R.applied && (leaving || !o) && last) R.long = Math.max(R.long, t - last); last = t; const i = g.renderer.renderer.info; R.gl = [i.programs.length, i.memory.textures, i.memory.geometries]; if (R.applied && leaving && !R.glAt) R.glAt = R.gl; return r; };
  });
  return { browser, page };
}
const people = (page) => page.evaluate(() => game.npcs.map((n) => [n.def.id, n.present, !!n.away]).sort((a, b) => (a[0] < b[0] ? -1 : 1)));

if (on(1)) {
  const out = {};
  for (const [n, q] of [['new', ''], ['old', '&contquick2412=old-title']]) {
    const { browser, page } = await game(q, save('staged-c17-mid'), hold('p68Pember', 2500));   // (one model comes 2.5 s late: the picture stands long enough to hide everything)
    await page.evaluate(() => { __r.press = performance.now(); }); await page.click('[data-act="continue"]');
    await page.waitForFunction(() => __r.f.some((f) => f[2]) && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 120000, polling: 100 });
    await sleep(6000);
    out[n] = await page.evaluate(() => {
      const F = __r.f.filter((f) => f[0] > __r.press), full = F.filter((f) => !f[6] && f[1] > 0.999 && !f[2]), some = F.filter((f) => !f[6] && f[1] <= 0.999), play = F.filter((f) => f[6] && f[1] > 0.999 && !f[2]);
      return { pictureGone: Math.round(F.find((f) => f[2])[0] - __r.press), hidden: { frames: full.length, drawn: full.filter((f) => f[3]).length, moved: full.filter((f) => f[4]).length }, before: { frames: some.length, drawn: some.filter((f) => f[3]).length }, playUnderIt: play.filter((f) => f[3]).length, longestInView: Math.round(__r.long), room: game.room?.id, state: game.state, at: [Math.round(game.hero.pos.x), Math.round(game.hero.pos.z)], programsTexturesShapes: [__r.glAt, __r.gl], cover: !!(game.coverPic || (game._loadingAreas && game.loadPic)), unseen: !!game._unseen };
    });
    out[n].people = await people(page); await browser.close();
  }
  const N = out.new, O = out.old, who = (L) => L.map((p) => p.join()).join(' '), other = N.people.filter((p, i) => p.join() !== (O.people[i] || []).join());
  N.people = N.people.length; const same = O.people.length === N.people; O.people = O.people.length; void who;
  check('1 nothing drawn or moved behind the picture, the title until it hides everything, three frames of play under it', N.hidden.frames > 3 && !N.hidden.drawn && !N.hidden.moved && O.hidden.drawn > 3 && N.before.frames > 2 && N.before.drawn === N.before.frames && N.playUnderIt >= 3 && !N.cover && !N.unseen, out);
  // (what the title's drawing made by the way: no more is left to make in view than before)
  const later = (o) => o.programsTexturesShapes[1].map((v, i) => v - o.programsTexturesShapes[0][i]);
  check('1 no more programs or textures made once the picture has gone', later(N)[0] <= later(O)[0] && later(N)[1] <= later(O)[1] + 2, { new: later(N), old: later(O), all: [N.programsTexturesShapes, O.programsTexturesShapes] });
  check('1 the same place and the same people, there or not', same && !other.length && N.room === O.room && N.room === 'p68' && N.state === O.state && N.at.join() === O.at.join(), { people: N.people, other });
}

if (on(2)) {
  const { browser, page } = await game('', save('base-01'));
  const r = await page.evaluate(async () => {
    const g = game, wait = (ms) => new Promise((r) => setTimeout(r, ms)); if (g.regions.built('desert')) return 'built already';
    const a = __r.f.length; await g.buildAreas(['desert'], 'Preparing the benchmark…'); const b = __r.f.length; await wait(1500);
    const F = __r.f.slice(a, b), full = F.filter((f) => f[1] > 0.999), after = __r.f.slice(b + 1);
    return { hidden: full.length, drawn: full.filter((f) => f[3]).length, after: after.length, afterDrawn: after.filter((f) => f[3] && (f[4] || g.title2412?.S)).length, built: !!g.regions.built('desert'), cover: !!(g.coverPic || (g._loadingAreas && g.loadPic)), picture: !document.querySelector('#loading').classList.contains('hidden') };
  });
  await browser.close();
  check('2 the benchmark\'s preparation: nothing drawn behind its picture, the title goes on after it', r.hidden > 2 && !r.drawn && r.after > 5 && r.afterDrawn >= r.after - 1 && r.built && !r.cover && !r.picture, r);
}
// ---- 3: people whose models come after the picture has gone (one of the island's held back 12 s)
if (on(3)) {
  const out = {};
  for (const [n, q] of [['new', ''], ['old', '&contquick2412=old-people']]) {
    const { browser, page } = await game(q, save('staged-c17-mid'), hold('groboW3', 12000));
    await page.evaluate(() => { __r.press = performance.now(); }); await page.click('[data-act="continue"]');
    await page.waitForFunction(() => __r.f.some((f) => f[2]) && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 120000, polling: 100 });
    await page.evaluate(() => { const g = game; __r.long = 0; __r.came = []; let last = g.npcs.length; const ad = g.advance; g.advance = function (...a) { const r = ad.apply(this, a); if (g.npcs.length !== last) { __r.came.push([g.npcs.length - last]); last = g.npcs.length; } return r; }; __r.n0 = last; });
    await page.waitForFunction(() => __r.came.reduce((s, c) => s + c[0], 0) > 20, null, { timeout: 60000, polling: 100 }); await sleep(4000);
    out[n] = await page.evaluate(() => { const g = game, C = __r.came, bare = g.npcs.filter((n) => n.present && !n.rig?.root).length; return { before: __r.n0, came: C.reduce((s, c) => s + c[0], 0), frames: C.length, mostInOne: Math.max(...C.map((c) => c[0])), longestFrame: Math.round(__r.long), waiting: g.late.wait.size, line: { ...g.late.seen, ms: Math.round(g.late.seen.ms) }, bare, state: g.state, room: g.room?.id }; });
    out[n].people = await people(page);
    if (n === 'new') out.ask = await page.evaluate(() => {   // (somebody asked for while the line stands, by name; then the line in a scene change's black)
      const g = game, L = g.late, take = g.npcs.filter((x) => x.ambient).slice(-12), ids = take.map((x) => x.def.id); if (take.length < 12) return 'too few';
      for (const x of take) { g.npcs.splice(g.npcs.indexOf(x), 1); x.rig?.root?.removeFromParent(); }
      const n0 = g.npcs.length; g.addActors(); const waits = L.wait.size, one = g.npcs.find((x) => x.def.id === ids[5] ), after = g.npcs.length - n0, none = g.npcs.find((x) => x.def.id === 'nobody at all');
      g.trans = { hold: true }; L.step(); const rest = g.npcs.length - n0; g.trans = null;
      return { waits, found: one?.def.id === ids[5], built: after, none: none === undefined, underTheBlack: rest, left: L.wait.size };
    });
    await browser.close();
  }
  const N = out.new, O = out.old, other = N.people.filter((p, i) => p.join() !== (O.people[i] || []).join()), same = N.people.length === O.people.length; N.people = N.people.length; O.people = O.people.length;
  check('3 late people a few a frame, the same people in the end, there or not', N.came >= 20 && N.mostInOne <= 6 && O.mostInOne >= 20 && N.longestFrame < O.longestFrame / 2 && !N.waiting && !N.bare && same && !other.length, { new: N, old: O, other });
  check('3 one who is asked for is built at once, the rest under the black', out.ask.waits === 12 && out.ask.found && out.ask.built === 1 && out.ask.none && out.ask.underTheBlack === 12 && !out.ask.left, out.ask);
}

const there = () => { const o = JSON.parse(save('staged-c17-done')); o.room = 'isle_platform'; o.respawn = true; return JSON.stringify(o); };
// ---- 4: no game behind the picture; the graphics lost while nothing is drawn
if (on(4)) {
  const out = {};
  for (const how of ['nothing', 'broken', 'refused']) {   // (refused: LOADLIMIT-2312, an island whose layout never comes: the picture says so, then the menu)
    if (how === 'broken') expectError(/save load failed|made to fail/, 'made to fail');
    const { browser, page } = await game('', how === 'refused' ? there() : save('staged-c17-mid'), how === 'refused' ? (page) => page.route(/islands\/platform\.json/, () => {}) : hold('p68Pember', 2500));   // (its load is long enough for the picture to cover everything)
    await page.evaluate((how) => { const g = game, sc = g.startContinue; if (how === 'refused') return; if (how === 'nothing') g.startContinue = function (k, ready) { if (!ready) return sc.call(this, k, ready); }; else g.applySave = () => { __r.applied = performance.now(); throw new Error('made to fail'); }; }, how);
    await page.click('[data-act="continue"]');
    await page.waitForFunction(() => __r.f.some((f) => f[1] > 0.999 && !f[2] && !f[3]), null, { timeout: 60000, polling: 20 });
    await page.waitForFunction(() => document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 120000, polling: 50 }); await sleep(1500);
    out[how] = await page.evaluate(() => { const F = __r.f, last = F.findLastIndex((f) => f[1] > 0.999 && !f[2] && !f[3]), after = F.slice(last + 1); return { hidden: F.filter((f) => f[1] > 0.999 && !f[2] && !f[3]).length, firstAfterDrawn: !!after[0]?.[3], notDrawn: after.filter((f) => !f[3]).length, after: after.length, state: game.state, screen: game.screen, cover: !!(game.coverPic || (game._loadingAreas && game.loadPic)) }; });
    await browser.close();
  }
  check('4 a load that comes to nothing: the title is drawn from the next frame on', out.nothing.hidden > 0 && out.nothing.firstAfterDrawn && !out.nothing.notDrawn && out.nothing.after > 20 && ['title', 'loading'].includes(out.nothing.state) && !out.nothing.cover, out.nothing);
  check('4 a save whose island does not come (LOADLIMIT-2312): the title is drawn from the next frame on', out.refused.hidden > 0 && out.refused.firstAfterDrawn && !out.refused.notDrawn && out.refused.after > 20 && ['title', 'loading'].includes(out.refused.state) && out.refused.screen === 'title' && !out.refused.cover, out.refused);
  check('4 a save that fails as it is read: the new game is drawn', out.broken.hidden > 0 && out.broken.after > 20 && out.broken.firstAfterDrawn && !['title', 'loading'].includes(out.broken.state) && !out.broken.cover, out.broken);
  expectError(/P264|CONTEXT_LOST|context lost/i, 'the graphics are taken away on purpose');
  const { browser, page } = await game('', save('staged-c17-mid'), hold('p68Pember', 2500)); await page.click('[data-act="continue"]');
  await page.waitForFunction(() => __r.f.filter((f) => f[1] > 0.999 && !f[2] && !f[3]).length > 1, null, { timeout: 60000, polling: 20 });
  const back = page.waitForNavigation({ timeout: 60000 }).then(() => true, () => false);
  const seen = await page.evaluate(async () => { const g = game, n = QUICKleft(); g.renderer.renderer.getContext().getExtension('WEBGL_lose_context').loseContext(); for (let i = 0; i < 40 && !g._ctxLost; i++) await new Promise((r) => setTimeout(r, 25)); return { unseen: !!g._unseen || n > 0, noticed: !!g._ctxLost, held: !!g._ctxHold }; function QUICKleft() { return __r.f.filter((f) => f[1] > 0.999 && !f[3]).length; } });
  const came = await back; if (came) await page.waitForFunction(() => window.game && (game.state !== 'loading' || game.screen) && !game.preparing && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 180000, polling: 200 }).catch(() => {});
  const end = came ? await page.evaluate(() => ({ state: game.state, screen: game.screen, alive: !game.renderer.renderer.getContext().isContextLost() })) : null; await browser.close();
  check('4 the graphics lost while nothing is drawn: noticed, and the page comes back', seen.unseen && seen.noticed && came && end?.alive && (end.state !== 'loading' || end.screen === 'title'), { ...seen, came, end });
}
process.exit(done() ? 1 : 0);
