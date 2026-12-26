// FETCH-2612 (../src/game/fetch2612.js): the lines under the goal, step by step: who has the thing, in the order it goes.
//   A  chapter 5: Brosk first (no word of water before he has asked for it), his jar, back to him, the digging
//   B  chapter 6: Pim before his kite is asked for, then the kite and back to Pim   C  ?fetch2612=old: as before
// Automated runtime only: the text of the goal by the flags, not a played chapter. SERVE=1 node tests/fetch2612.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch({ width: 640, height: 400 });
const read = () => page.evaluate(() => {
  P.settle(); const S = game.story, txt = (h) => h.replace(/<\/span>/g, '').replace(/<span class="s (ok)?\s*">/g, (m, o) => (o ? ' [x] ' : ' [ ] ')).replace(/◆ /g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const at = (key, flags) => { const c = S.chapters.find((k) => k.key === key), f = game.flags, was = {}; for (const k in flags) { was[k] = f[k]; f[k] = flags[k]; } const o = txt(c.objective()); for (const k in was) if (was[k] === undefined) delete f[k]; else f[k] = was[k]; return o; };
  const five = { c5_planned: true, c5_needShovel: true }, six = { c6_started: true, c6_bridge: true, c6_lhar: true, c6_yorna: true, c6_needFuse: true };
  return { a: [at('steam', five), at('steam', { ...five, c5_jar: true }), at('steam', { ...five, c5_jar: true, c5_water: true }), at('steam', { ...five, c5_jar: true, c5_water: true, c5_shovel: true })],
    b: [at('pass', six), at('pass', { ...six, c6_kiteAsk: true }), at('pass', { ...six, c6_kiteAsk: true, c6_kite: true }), at('pass', { ...six, c6_kiteAsk: true, c6_kite: true, c6_fuse: true })] };
});
await open(page, '?nocine'); await menu(page, 'new');
const N = await read();
check('A chapter 5: Brosk, his jar at the oasis, back to Brosk, the sand', /Brosk/.test(N.a[0]) && !/jar|water/i.test(N.a[0]) && /\[ \] Fill Brosk/.test(N.a[1]) && /\[x\] Fill Brosk.*\[ \] Take the full jar to Brosk/.test(N.a[2]) && /Dig/.test(N.a[3]) && !/Brosk/.test(N.a[3]), N.a);
check('B chapter 6: Pim, then the kite and back to Pim', /Pim/.test(N.b[0]) && !/kite/i.test(N.b[0]) && /\[ \] Free Pim.*\[ \] Take the kite to Pim/.test(N.b[1]) && /\[x\] Free Pim/.test(N.b[2]), N.b);
await open(page, '?nocine&fetch2612=old'); await menu(page, 'new');
const O = await read();
check('C ?fetch2612=old: the lines as before', /Fill the jar/.test(O.a[0]) && /Find a fuse/.test(O.b[0]), [O.a[0], O.b[0]]);
await browser.close();
done();
