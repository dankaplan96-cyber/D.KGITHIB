// PLACES-164 §2 (the owner's brief, the small version, 16.12): under the Citadel, the children knew the way.
//  - from the evacuation on, once Arthur's map is found (sw_chest): Lulu's low chalk arrow on the pavement by the street
//    hatch (sewers.js H.luluChalk); not before the evacuation, not without the map
//  - in the evacuation, Arthur (who told of the map: sw_arthur) knows it: "She draws better arrows than me." (once a visit)
//  - ?places164=old: no arrow, no line
// (vis() runs the sewers' own update directly: in a chapter jumped to by flags the story's frame did not reach it)
// No pictures: chapter 8 is past chapter 2 (the Acer's).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  const r = await page.evaluate(() => {
    const G = game, S = G.story, f = G.flags; f.prologueDone = true; f.intro = true;
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.step(0.6); G.input.taps.add('KeyE'); G.step(0.05); }
    G.__said = []; const say = G.say.bind(G); G.say = (n, lines, ...x) => { for (const l of [].concat(lines)) G.__said.push(String(l)); return say(n, lines, ...x); };
    const ev = S.chapters.findIndex((c) => c.key === 'evacuation'), at = (i) => { f.chapterKey = S.keyOf(i); f.chapter = i; };
    const vis = () => { S.sewers.update(1 / 60); const L = G.world && (G.world.root?.getObjectByName('lulu-chalk')); return L ? L.visible : 'none'; };
    const out = {};
    f.sw_chest = true; at(ev - 1); out.before = vis();
    at(ev); f.sw_chest = false; out.noMap = vis();
    f.sw_chest = true; out.shown = vis();
    const talk = () => { G.__said.length = 0; S.chapters[ev].talk({ def: { id: 'arthur' } }); for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.3); } return G.__said.slice(); };
    f.c8_home = true; out.noTold = talk();
    f.sw_arthur = true; S.chapters[ev]._p164lulu = false; out.told = talk(); out.again = talk();
    return out;
  });
  await browser.close(); return r;
};
const a = await run('');
check('Lulu\'s arrow by the street hatch: hidden before the evacuation, and without the map; shown in it with the map', a.before === false && a.noMap === false && a.shown === true, a);
check('Arthur (who told of the map) knows it, once a visit; not without sw_arthur', a.told.some((s) => /better arrows/.test(s)) && !a.again.some((s) => /better arrows/.test(s)) && !a.noTold.some((s) => /better arrows/.test(s)), a);
const o = await run('&places164=old');
check('?places164=old: no arrow, no line', o.shown === 'none' && !o.told.some((s) => /better arrows/.test(s)), o);
done();
