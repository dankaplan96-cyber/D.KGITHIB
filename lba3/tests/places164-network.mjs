// PLACES-164 §15 (the owner's brief, 16.12): the network's stations each answer with a sound of their own place as they
// join (valves: steam let off, light: the transmitter, mill: gears, bore: air, dome: the chain); one sound, no speech.
// ?places164=old: none. (The code's "last answers first" is in sendCode: read, not played here.)
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  const r = await page.evaluate(() => {
    const G = game, S = G.story, f = G.flags; f.prologueDone = true; f.intro = true;
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.step(0.6); G.input.taps.add('KeyE'); G.step(0.05); }
    const ni = S.chapters.findIndex((c) => c.key === 'network'); f.chapterKey = S.keyOf(ni); f.chapter = ni;
    const net = S.chapters[ni], played = [], pl = G.audio.play.bind(G.audio); G.audio.play = (n, ...a) => { played.push(n); return pl(n, ...a); };
    const out = {};
    for (const s of ['light', 'valves', 'mill', 'bore', 'dome']) { played.length = 0; net.stationDone(s); for (let i = 0; i < 30 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.3); } out[s] = played.slice(0, 3); }
    out.last = net.p164last ?? null;
    return out;
  });
  await browser.close(); return r;
};
const a = await run('');
check('each station joins with its own sound', a.valves?.[0] === 'tSteam' && a.light?.[0] === 'radio' && a.mill?.[0] === 'gearClack' && a.bore?.[0] === 'gust' && a.dome?.[0] === 'ropeCreak' && a.last === 'dome', a);
const o = await run('&places164=old');
check('?places164=old: no station sound', !['tSteam', 'radio', 'gearClack', 'gust', 'ropeCreak'].includes(o.valves?.[0]) && o.last === null, o);
done();
