// SPOKEN-2612 (Dan, 26.12: "no brackets in the speech: something else, and record it"; docs/lba-maturity/BRACKETS-2612.md).
//   0. static: no line the game says has a bracket in it, in English; every line said has its file
//   1. the runtime, a new game: boxes opened as the game opens them (said2612.js boxOf): in a box with a written line and
//      his own, the slate is the narrator's (no name) and the next line Twinsen's (his name, his file); a board the
//      narrator's; a shut door, the old shuttle and a line in a talk his
//   SERVE=1 node tests/spoken2612.mjs
// Automated runtime only (SwiftShader): which file is played and whose name is shown, not a listening.
import { launch, open, menu, checker, optional } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const D = await import('../tools/voices/dub.mjs');
const L = (await D.collect(Object.keys(D.CHAPTERS))).lines, M = D.readManifest();
const br = L.filter((e) => /[()]/.test(e.words)), no = L.filter((e) => { const m = M.lines[e.name]; return !m || !fs.existsSync(`${D.OUT}/${m.file}`); });
check(`0. ${L.length} lines: none with a bracket (${br.length}), none without its file (${no.length})`, L.length > 6000 && !br.length && !no.length, { br: br.slice(0, 5).map((e) => e.key), no: no.slice(0, 8).map((e) => e.name) });

optional(/assets\/voice-el\/(?!pack-)[^/?]+\.mp3/, 'as the published builds: only the packs ship');
const { browser, context } = await launch();
await context.route(/assets\/voice-el\/(?!pack-)[^/?]+\.mp3$/, (r) => r.fulfill({ status: 404, body: '' }));
const page = await context.newPage();
await open(page, '');
await menu(page, 'new');
const R = await page.evaluate(async () => {
  const G = game, B = G.audio.babble, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await G.audio.ctx?.resume?.();
  for (let i = 0; i < 400 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(10); }
  const { t } = await import('./src/game/i18n.js'), { boxOf } = await import('./src/game/said2612.js');
  const out = [];
  for (const keys of [['l165_slate', 'l165_ckey_take'], ['dp1_board'], ['l165c_board_again'], ['ihx_otrshut'], ['e202_shuttle']]) {
    G.say(boxOf(keys), keys.map((k) => t(k)), null, G.hero);
    for (const k of keys) {
      const h0 = B.heard.length ? B.heard[B.heard.length - 1].i : -1, w = t(k);
      let hit = null, name = '';
      for (let i = 0; i < 300 && !hit; i++) { G.step(1 / 30); await wait(20); hit = B.heard.find((x) => w.startsWith(x.text.slice(0, 20)) && x.i >= h0 - 1 && x.how !== 'silent') || null; }
      name = G.hud.dialog.name?.textContent ?? null;
      for (let i = 0; i < 60 && G.hud.dialog.shown < (G.hud.dialog.full?.length ?? 0); i++) { G.step(1 / 10); await wait(5); }
      out.push({ k, by: hit?.key, how: hit?.how, file: hit?.sig, name });
      G.input.taps.add('KeyE'); G.step(0.05); await wait(20);
    }
    for (let i = 0; i < 40 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(20); }
  }
  return { out, tw: t('n_hero') };
});
for (const x of R.out) {
  const his = !['l165_slate', 'dp1_board'].includes(x.k);
  check(`1. ${x.k}: ${his ? 'Twinsen, his name over it' : 'the narrator, no name'} (${x.by}, "${x.name}", ${x.how})`, his ? x.by === 'n_hero' && x.name === R.tw : x.by !== 'n_hero' && !!x.by && x.name === '', x);
}
await browser.close();
done();
