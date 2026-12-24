// VOICEAHEAD-2312 (the owner, 23.12, the Temple of Bù: "a delay of about 3 seconds in the sound of the speech"): what a player
// waits for a voice on a slow host. The voice files come through this test's own route: every answer LAT ms late, and no faster
// than BW bytes a second in all. He stands in the temple in chapter 4; after a few seconds of play he says lines of the temple's.
//   1  the temple's lines are filed under another chapter (what was wrong: nothing fetched them ahead)
//   2  the first line said in the room, and the next ones of the same scene: heard at once (under 250 ms)
//   3  a person near him, their own line filed under another chapter: heard at once
//   4  a host that sends whole packs only: the lines come too, after the first pack
//   5  packs kept on the disk (?voicekeep=on; on by itself over https): another visit asks the host for none of them again
//   0  ?voiceahead=old: the wait as it was, for comparison
// PART=old,ahead,whole,keep picks parts. SERVE=1 answers this checkout. Automated runtime only (headless Chromium, not itch's servers)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { serveLocal } from './lib/serve.mjs';
const { check } = checker({ info: 'always' });
const ROOT = fileURLToPath(new URL('../', import.meta.url)), PART = (process.env.PART || 'old,ahead,whole,keep').split(',');
const M = JSON.parse(fs.readFileSync(ROOT + 'assets/voice-el/manifest.json', 'utf8'));
const LAT = +(process.env.LAT || 1200), BW = +(process.env.BW || 1.5e6);
const save = JSON.parse(fs.readFileSync(ROOT + 'tests/fixtures/campaign/base-07.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const R = { ranges: true, reqs: [], live: new Set() };
// the host's pipe: BW shared by the answers under way; an answer the game drops stops taking its share
const pipe = setInterval(() => { const L = [...R.live].filter((q) => Date.now() - q.t >= LAT); for (const q of L) { q.left -= BW * 0.025 / L.length; if (q.left <= 0) { R.live.delete(q); q.done(); } } }, 25);
const { browser, context, page } = await launch();
context.on('requestfailed', (r) => { for (const q of R.live) if (q.req === r) { R.live.delete(q); q.done(); R.dropped = (R.dropped || 0) + 1; } });
await serveLocal(context);
await context.route(/assets\/voice-el\/pack-[^/?]+\.mp3(\?.*)?$/, async (route) => {
  const req = route.request(), f = new URL(req.url()).pathname.split('/').pop(), buf = fs.readFileSync(ROOT + 'assets/voice-el/' + f), m = R.ranges && /bytes=(\d+)-(\d+)/.exec(req.headers().range || '');
  const body = m ? buf.subarray(+m[1], +m[2] + 1) : buf, t = Date.now();
  R.reqs.push({ f, n: body.length, range: !!m });
  await new Promise((r) => R.live.add({ req, t, left: body.length, done: r }));
  await route.fulfill({ status: m ? 206 : 200, body, headers: { 'content-type': 'audio/mpeg', ...(R.ranges ? { 'accept-ranges': 'bytes' } : {}), ...(m ? { 'content-range': `bytes ${m[1]}-${m[2]}/${buf.length}` } : {}) } }).catch(() => {});
});
const NEED = ['t163_tw_guardA', 't163_tw_guardB', 't163_tw_free'], ODO = 't163_od_1';
const words = (n) => M.lines[n].words;
check('1 the temple\'s lines are filed under another chapter than the one they are heard in', [...NEED, ODO].every((n) => M.lines[n] && M.lines[n].ch !== 'dig'), NEED.map((n) => M.lines[n]?.ch));
async function visit(q, { fresh = true, wait = 12000 } = {}) {
  R.reqs.length = 0; R.live.clear();
  await open(page, '?nocine' + q);
  if (fresh) {
    await page.evaluate((v) => {
      const s = JSON.parse(v), f = s.flags; Object.assign(f, { chapterKey: 'dig', c4_seals3: true, c4_templeSeen: true }); delete f.c4_done; delete f.c4_carving;
      localStorage.clear(); localStorage.setItem('lba3_save_v1', JSON.stringify(s)); }, save);
    await open(page, '?nocine' + q);
  }
  await menu(page, 'continue');
  return page.evaluate(async ({ N, wait, odo }) => {
    const G = game, B = G.audio.babble, zz = (ms) => new Promise((r) => setTimeout(r, ms)), V = await import('/src/engine/voice.js');
    await G.audio.ctx?.resume?.(); P.settle();
    G.regions?.ensure?.('butemple', 'test');
    const { cellWorld } = await import('/src/game/temple161plan.js'); const w = cellWorld('butemple', 22.4, 6.5);
    const s = (G.save(false), JSON.parse(localStorage.getItem('lba3_save_v1'))); s.room = 'butemple'; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y;
    localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
    for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
    P.settle();
    const run = async (ms) => { const t = performance.now(); while (performance.now() - t < ms) { G.step(1 / 30); await zz(30); } };
    await run(wait);
    const out = { room: G.room?.id, ch: G.story.cur?.key, held: V.voiceAhead?.(), lines: [] };
    let at = null; const o = B._speakDub; B._speakDub = function (...a) { at ??= performance.now(); return o.apply(this, a); };
    const say = async (key, text) => {
      at = null; const t = performance.now(); G.say(key, [text], null, null);
      while (at == null && performance.now() - t < 6000) { G.step(1 / 60); await zz(8); }
      const ms = at == null ? null : Math.round(at - t);
      for (let i = 0; i < 60 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await zz(5); }
      return ms;
    };
    for (const x of N) { out.lines.push(await say('n_hero', x)); await run(400); }
    out.odo = await say('n_bu_odo', odo);
    delete B._speakDub;
    return out;
  }, { N: NEED.map(words), wait, odo: words(ODO) });
}
const good = (ms, top = 250) => ms != null && ms < top;
if (PART.includes('old')) { const r = await visit('&voiceahead=old'); check('0 as it was (?voiceahead=old): each of the temple\'s lines waits for the host, or is never heard', r.room === 'butemple' && r.lines.some((x) => x == null || x > 900), r); }
if (PART.includes('ahead')) { const r = await visit('');
  check('2 the first line said in the room and the scene\'s next ones are heard at once', r.room === 'butemple' && r.lines.every((x) => good(x)), { ...r, asked: R.reqs.length, MB: +(R.reqs.reduce((s, q) => s + q.n, 0) / 1e6).toFixed(1) });
  check('3 the clerk\'s own line, filed under another chapter, is heard at once', good(r.odo), r.odo); }
if (PART.includes('whole')) { R.ranges = false; const r = await visit('', { wait: 26000 }); R.ranges = true; check('4 a host that sends whole packs only: his lines are there too', r.lines.every((x) => good(x, 600)), { ...r, asked: R.reqs.map((q) => q.f.slice(5, 14)).join(' ') }); }
if (PART.includes('keep')) {
  await visit('&voicekeep=on', { wait: 9000 }); const kept = await page.evaluate(async () => { const c = await caches.open('lba3-voice'); await c.put('https://voice.invalid/pack-gone-1-00000000.mp3-5', new Response('gone!')); return (await c.keys()).map((r) => r.url.split('/').pop().replace(/-\d+$/, '')); });
  const r = await visit('&voicekeep=on', { fresh: false, wait: 6000 }), again = R.reqs.filter((q) => kept.includes(q.f)), whole = again.filter((q) => !q.range || q.n > 700e3), gone = await page.evaluate(async () => (await (await caches.open('lba3-voice')).keys()).some((r) => /gone/.test(r.url)));
  check('5 packs kept on the disk: another visit fetches none of them again (a first look at the host, a few hundred KB, may be on its way before the disk has answered); one the game no longer has is deleted', kept.length > 1 && !whole.length && !gone, { kept: kept.length, again: again.map((q) => [q.f.slice(5, 14), q.n, q.range]), gone, lines: r.lines }); }
clearInterval(pipe); await browser.close();
process.exit(done() ? 1 : 0);
