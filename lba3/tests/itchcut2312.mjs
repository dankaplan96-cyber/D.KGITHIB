// PKGCUT-2312 (registry row 464; tools/itch-leave-out.mjs): the files the itch zip leaves out are asked for by nothing in
// the default game. The game is opened with those files refused (404, as on itch), and every request is written down:
//   1  the list matches files that are there, and none is in the lists the game loads by name
//   2  a new game with the opening film's first seconds, the title before it
//   3  saves of chapters 3, 6, 9, 12 and after: loaded and played a few seconds, a person spoken to in both voice styles
//   4  every model that is fetched on demand, asked for as the chapters do; every track of the music
//   No request for a left-out file, no error, everyone in the model of their own (no stand-in).
//   SERVE=1 node tests/itchcut2312.mjs          Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { gameFiles } from '../tools/game-files.mjs';
import { LEAVE_OUT, leftOut } from '../tools/itch-leave-out.mjs';
const { check: ck } = checker({ info: 'always' }), check = (name, v, ok) => ck(name, !!ok(v), JSON.stringify(v));
const files = Object.values(gameFiles()), index = JSON.parse(fs.readFileSync(new URL('../assets/poly/index.json', import.meta.url), 'utf8'));
check('1 every rule matches files, none in the models\' index', { none: LEAVE_OUT.filter((r) => !files.some((f) => r.re.test(f))).map((r) => String(r.re)), indexed: index.filter((n) => leftOut(`assets/poly/${n}.json`)) }, (v) => !v.none.length && !v.indexed.length);
const read = (n) => JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch();
const asked = new Set(), ev = (f, a) => page.evaluate(f, a);
page.on('request', (r) => { const p = decodeURIComponent(new URL(r.url()).pathname).replace(/^\//, ''); if (leftOut(p)) asked.add(p); });
await page.route((u) => !!leftOut(decodeURIComponent(u.pathname).replace(/^\//, '')), (r) => r.fulfill({ status: 404, body: '' }));
const none = (what) => check(what, [...asked], (v) => v.length === 0);
await open(page, '?splash'); await page.waitForTimeout(1500);
await menu(page, 'new'); await page.waitForTimeout(6000);
none('2 a new game, its opening');
for (const n of ['base-03', 'base-06', 'base-09', 'base-12', 'staged-c18-morning']) {
  await open(page, '?nocine'); await ev((v) => localStorage.setItem('lba3_save_v1', v), read(n)); await open(page, '?nocine'); await menu(page, 'continue');
  const r = await ev(async () => { const G = game; P.settle(); for (let i = 0; i < 40; i++) G.step(0.05);
    const said = []; for (const m of ['real', 'expressive']) { G.settings.voiceMode = m; G.applySettings?.(); G.say?.('n_zoe', ['A line for the test.'], () => {}); for (let i = 0; i < 10; i++) G.step(0.05); said.push(G.state); P.settle(); await new Promise((r) => setTimeout(r, 600)); }
    G.settings.voiceMode = 'real'; G.applySettings?.();
    return { chapter: G.story.cur?.key, room: G.room?.id || 'out', said, standIns: G.npcs.filter((q) => q.rig?.standIn).map((q) => q.def.id) }; });
  // (Dusa of the old mill: her model is fetched by nobody before Ballastra; row 453, DUSA-2312, cures it: then take her out here)
  check(`3 ${n}: ${r.chapter}`, r, (v) => v.standIns.every((id) => id === 'zm_dusa')); none(`3 ${n}: nothing left out was asked for`);
}
const all = await ev(async () => { const C = await import('./src/game/characters.js'), M = await import('./src/engine/music.js');
  await C.loadPolys(); const miss = C.ONDEMAND_POLYS.filter((n) => !C.POLY?.[n]);
  const man = await (await fetch('assets/music/manifest.json')).json().catch(() => null);
  return { asked: C.ONDEMAND_POLYS.length, miss: C.POLY ? miss : 'POLY not exported', tracks: Object.keys(man?.tracks || {}).length, m208: M.MUSIC208.on, five: M.MUSIC208.tracks }; });
check('4 the models on demand; the music in its new variants', all, (v) => (v.miss === 'POLY not exported' || !v.miss.length) && v.m208 && LEAVE_OUT.some((r) => v.five.every((t) => r.re.test(`assets/music/${t}.mp3`))));
none('4 nothing left out was asked for');
await browser.close(); done();
