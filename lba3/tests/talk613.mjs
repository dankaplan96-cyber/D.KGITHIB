// TALK-613 (the user, 7.12: "after the water comes back, the people you talk to by the well should talk about it, not
// about something else"): a Citadel resident talked to a few times while the well is dry says the water's news on the
// first talk after it comes back (its `_hot` line), then its other lines; `?talk613=old` the count goes on as before.
// Every street resident of Citadel with a `_hot` line, each talked to three times dry, then once with the water back.
// Automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' && !game.cine, null, { timeout: 180000 });
  const r = await page.evaluate(() => {
    const G = game, C = G.story.citizens, f = G.flags;
    P.settle(); G.story.nextChapter(); P.settle();
    const said = []; C.chain = (lines, done) => { said.push(lines[0][1]); done?.(); };
    const has = (k) => window.t ? window.t(k) !== k : true;
    const res = G.walkers.res.filter((n) => n.def.area === 'citadel' || !n.def.area).filter((n) => C.linesFor(n).length);
    const out = [];
    f.c1_water = false;
    for (const n of res) { said.length = 0; for (let i = 0; i < 3; i++) C.talkFirst(n); out.push({ id: n.def.id, dry: said.slice() }); }
    f.c1_water = true;
    for (const o of out) { const n = res.find((r) => r.def.id === o.id); said.length = 0; C.talkFirst(n); o.wet = said[0]; o.hotKey = C.linesFor(n).find((k) => /_hot$/.test(k)) || null; }
    return out;
  });
  await browser.close();
  return r;
};
const now = await run('');
const withHot = now.filter((o) => o.hotKey);
check('Citadel residents with a water line, talked to while dry', withHot.length >= 6, String(withHot.length));
const miss = withHot.filter((o) => o.wet !== o.hotKey);
check('the first talk after the water is back is the water\'s news', !miss.length, JSON.stringify(miss.slice(0, 6)));
const old = await run('&talk613=old');
const oldMiss = old.filter((o) => o.hotKey && o.wet !== o.hotKey);
check('?talk613=old: as before, some land on another line', oldMiss.length > 0, `${oldMiss.length} of ${old.filter((o) => o.hotKey).length}`);
process.exit(done() ? 1 : 0);
