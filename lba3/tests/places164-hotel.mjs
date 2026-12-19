// PLACES-164 §12 (the owner's brief, 16.12; the owner chose "the board and the family only"): the Otringal hotel lobby.
//  - in the island's crisis (evacuation, council): every key on the board under a FULL card, a family's cases by the stair;
//    the clerk's first word a visit: "Reserved.", then her complaint
//  - before (dig .. ballastra): no card, no cases, a few keys gone; ?places164=old: none of it
// No pictures: Zeelich's islands are past chapter 2 (the Acer's).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.addScriptTag({ path: HARNESS });
  const r = await page.evaluate(() => {
    const G = game, S = G.story, f = G.flags; f.prologueDone = true; f.intro = true;
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.step(0.6); G.input.taps.add('KeyE'); G.step(0.05); }
    G.__said = []; const say = G.say.bind(G); G.say = (n, lines, ...x) => { for (const l of [].concat(lines)) G.__said.push(String(l)); return say(n, lines, ...x); };
    const ev = S.chapters.findIndex((c) => c.key === 'evacuation'), at = (i) => { f.chapterKey = S.keyOf(i); f.chapter = i; };
    const out = {};
    at(ev); G.regions.ensure('isle_otringal', 'test'); G.enterRoom('isle_otringal', G.rooms.isle_otringal.spawn, true); P.settle(); P.enter('otrhotel'); S.refreshCast(); G.step(0.3);
    const full = () => { S.ipeople.update(1 / 60); const o = G.rooms.otrhotel?.group?.getObjectByName('p164-hotel-full') || G.room?.group?.getObjectByName('p164-hotel-full'); return o ? o.visible : 'none'; };
    out.room = G.room?.id; out.crisis = full();
    const n = G.npcs.find((x) => x.def.id === 'ot_clerk');
    out.clerk = !!n;
    const talk = () => { G.__said.length = 0; S.talk(n); for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.3); } return G.__said.slice(); };
    if (n) { out.t1 = talk(); out.t2 = talk(); }
    at(ev - 1); out.before = full();
    return out;
  }).catch((e) => ({ err: String(e).slice(0, 300) }));
  await browser.close(); return r;
};
const a = await run('');
check('the crisis: the FULL card, every key, the family\'s cases', a.room === 'otrhotel' && a.crisis === true, a);
check('the clerk: "Reserved." ... "They didn\'t give me any names."; the next talk without it', a.t1?.[0] === 'Reserved.' && a.t1?.some((s) => /didn't give me any names/.test(s)) && !a.t2?.includes('Reserved.'), a);
check('before the crisis: no card, no cases', a.before === false, a);
const o = await run('&places164=old');
check('?places164=old: none of it', o.crisis === 'none', o);
done();
