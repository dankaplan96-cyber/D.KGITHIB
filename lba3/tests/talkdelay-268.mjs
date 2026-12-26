// TALKDELAY-268 (the user on itch, 1.12: "talks with some characters start with a delay"; PLAN-NEXT.he.md stage 1, item 2).
// The voice packs (assets/voice-el, VOICE-PACKS) served by this test's own routes, as a slow host would: a whole pack
// comes late, a byte range comes at once (or the host ignores ranges). The line files answer 404, as published.
//   A. a cold line on a host that answers ranges: its bytes by its range, the dubbed voice within 0.6 s, not 2.5 s of
//      silence and the Expressive voice; the box and its text at once
//   B. a host that ignores ranges: a box of two lines from one cold pack: the pack asked for once, both lines dubbed
//   C. a pack that is not there (its range 404): the line from its own file, dubbed
//   D. the text revealed (E) while the voice is still coming: the voice still starts when its bytes come
//   E. the box's auto-advance waits for a voice still coming (a one-word line, its bytes 2 s late): heard before it moves on
//   F. the background: with Tavi near (dubNear), the pack with his lines is the first the chapter's background asks for
//   G. ?talkdelay268=old: as before: no range, the cold line waits DUB_WAIT and is the Expressive voice
//   H. the children's dubbed rate: none sped up (KIDVOICE-270 re-cast them with young voices; KID_RATE gone)
// Automated runtime only (SwiftShader, headless Chromium, routed responses; not itch's servers): nothing here says how
// a voice sounds.
import { launch, open, menu, checker, optional } from './lib/boot.mjs';
import { serveLocal } from './lib/serve.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const M = JSON.parse(fs.readFileSync(ROOT + 'assets/voice-el/manifest.json', 'utf8'));
const fixture = JSON.parse(fs.readFileSync(ROOT + 'tests/fixtures/campaign/base-01.save.json', 'utf8'));
const save = fixture.origins[0].localStorage.find((e) => e.name === 'lba3_save_v1').value;
const settings = fixture.origins[0].localStorage.find((e) => e.name === 'sunshard_settings_v1').value;

// lines of the well's residents and the pack each is in now (a line of 25-110 characters; n: the pack holds that many of
// theirs; E: the shortest line). (The packs are remade with every recording: no pack is named here)
const lineIn = (sp, n = 1, f = (w) => w.length > 25 && w.length < 110) => {
  const mine = Object.entries(M.lines).filter(([k, e]) => e.speaker === sp && e.ch === 'well' && M.packs.at[k] && f(e.words)), pk = (k) => M.packs.at[k].p;
  const x = mine.find(([k]) => mine.filter(([o]) => pk(o) === pk(k)).length >= n);
  if (!x) throw new Error('no line of ' + sp + ' in the packs');
  return { name: x[0], key: 'n_' + sp, words: x[1].words, pack: pk(x[0]) };
};
const L = { A: lineIn('tavi'), B1: lineIn('sefa', 2), C: lineIn('luc'), D: lineIn('gleb'), G: lineIn('velo') };
const B2 = Object.entries(M.lines).find(([n, e]) => n !== L.B1.name && e.ch === 'well' && M.packs.at[n]?.p === L.B1.pack && e.speaker === 'sefa');
L.B2 = { name: B2[0], key: 'n_sefa', words: B2[1].words, pack: L.B1.pack };
const short = Object.entries(M.lines).filter(([n, e]) => e.ch === 'well' && M.packs.at[n] && ['joe', 'bersimon', 'magus', 'keraooc'].includes(e.speaker) && /^\S+[.!?]?$/.test(e.words.trim())).sort((a, b) => a[1].words.length - b[1].words.length)[0]
  || Object.entries(M.lines).filter(([n, e]) => e.ch === 'well' && M.packs.at[n] && e.speaker !== 'hero' && e.words.split(/\s+/).length <= 3).sort((a, b) => a[1].words.length - b[1].words.length)[0];
L.E = { name: short[0], key: 'n_' + short[1].speaker, words: short[1].words, pack: M.packs.at[short[0]].p };

// ---- the routes: the packs (MODE), the line files 404
const R = { mode: 'range', full: 4000, range: 40, reqs: [] };
optional(/assets\/voice-el\/(?!pack-)[^/?]+\.mp3/, 'a line file answered 404, as on the published builds (only the packs ship); section C\'s line is served');
optional(new RegExp('assets/voice-el/pack-' + L.C.pack + '-[^/?]+\\.mp3'), 'section C: a pack that is not there, answered 404 on purpose');
const { browser, context, page } = await launch();
await serveLocal(context);
const packFile = (id) => M.packs.files[id].file;
await context.route(/assets\/voice-el\/[^/?]+\.mp3(\?.*)?$/, async (route) => {
  const req = route.request(), url = new URL(req.url()), f = url.pathname.split('/').pop(), range = req.headers().range || '';
  R.reqs.push({ t: Date.now(), f, q: url.search, range });
  if (!f.startsWith('pack-')) {
    if (R.mode === 'missing' && f === L.C.name + '.mp3') return route.fallback();
    return route.fulfill({ status: 404, body: '' });
  }
  const buf = fs.readFileSync(ROOT + 'assets/voice-el/' + f);
  if (R.mode === 'missing' && f === packFile(L.C.pack)) return route.fulfill({ status: 404, body: '' });
  const m = /bytes=(\d+)-(\d+)/.exec(range);
  if (m && (R.mode === 'range' || R.mode === 'missing')) {
    await new Promise((r) => setTimeout(r, R.range));
    return route.fulfill({ status: 206, body: buf.subarray(+m[1], +m[2] + 1), headers: { 'content-type': 'audio/mpeg', 'accept-ranges': 'bytes', 'content-range': `bytes ${m[1]}-${m[2]}/${buf.length}` } });
  }
  await new Promise((r) => setTimeout(r, R.full));
  return route.fulfill({ status: 200, body: buf, headers: { 'content-type': 'audio/mpeg', ...(R.mode === 'norange' ? {} : { 'accept-ranges': 'bytes' }) } });
});
await page.addInitScript(([s, st]) => { if (!sessionStorage.getItem('td268')) { sessionStorage.setItem('td268', '1'); localStorage.setItem('lba3_save_v1', s); localStorage.setItem('sunshard_settings_v1', st); } }, [save, settings]);

// the page's helpers: a line said in the box, timed
const helpers = () => page.evaluate(() => {
  const G = game, B = G.audio.babble;
  window.T = { mark: null };
  const P = Object.getPrototypeOf(B);
  for (const f of ['_speakDub', '_speak']) { const o = P[f]; P[f] = function (...a) { const m = T.mark; if (m && m.voice == null) { m.voice = Math.round(performance.now() - m.t0); m.fn = f; } return o.apply(this, a); }; }
  T.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // (reset: the voice files forgotten, the host's ranges not known, the manifest read again)
  T.reset = async (k, w) => {
    const V = await import('/src/engine/voice.js');
    V.dubFiles('assets/voice-el/'); V.setVoiceMode('real');
    for (let i = 0; i < 100 && !V.dubOf(V.voiceFor(k), w); i++) { G.step(1 / 30); await T.wait(30); }
    return !!V.dubOf(V.voiceFor(k), w);
  };
  T.say = async (key, lines, { reveal = -1, until = 4000, auto = false } = {}) => {
    const h0 = B.heardN;
    G.hud.autoTalk = auto;
    T.mark = { t0: performance.now(), voice: null };
    G.say(key, [].concat(lines), null, null);
    const box = !document.querySelector('#dialog').classList.contains('hidden');
    let text = null, revealedAt = null, advancedAt = null, line0 = document.querySelector('#dialog .text')?.textContent;
    for (let i = 0; performance.now() - T.mark.t0 < until; i++) {
      G.step(1 / 30); await T.wait(30);
      const el = performance.now() - T.mark.t0;
      if (text == null && (document.querySelector('#dialog .text')?.textContent || '').length) text = Math.round(el);
      if (reveal >= 0 && revealedAt == null && el >= reveal) { G.input.taps.add('KeyE'); G.step(0.02); revealedAt = Math.round(el); }
      if (auto && advancedAt == null && (G.state !== 'dialog' || G.hud.dialog.i > 0)) advancedAt = Math.round(el);
      if (!auto && T.mark.voice != null && el > T.mark.voice + 300 && [].concat(lines).length === 1) break;
    }
    const heard = B.heard.filter((x) => x.i >= h0).map((x) => x.how + (x.why ? ':' + x.why : ''));
    const r = { box, text, voice: T.mark.voice, fn: T.mark.fn, heard, revealedAt, advancedAt, line0 };
    for (let i = 0; i < 40 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await T.wait(10); }
    await T.wait(200); G.step(0.05);
    G.hud.autoTalk = false;
    return r;
  };
});
const reset = (x) => page.evaluate(([k, w]) => T.reset(k, w), [x.key, x.words]);
const say = (x, o = {}) => page.evaluate(([k, w, o]) => T.say(k, w, o), [x.key, x.words, o]);
const since = (t0, f) => R.reqs.filter((r) => r.t >= t0 && (!f || f(r)));

await open(page, '?nocine');
await menu(page, 'continue');
await page.evaluate(async () => { await game.audio.ctx?.resume?.(); for (let i = 0; i < 20; i++) { game.step(1 / 30); await new Promise((r) => setTimeout(r, 20)); } });
await helpers();

// ---- A. a host that answers ranges
R.mode = 'range'; R.full = 4000;
await reset(L.A);
let t0 = Date.now();
const A = await say(L.A);
const reqA = since(t0, (r) => r.f === packFile(L.A.pack));
check(`A. a cold line on a host with ranges (${L.A.name}, ${L.A.pack}, the whole pack 4 s late): the box and its text at once, its own bytes by a range, the dubbed voice in ${A.voice} ms (under 600)`,
  A.box && A.text != null && A.text < 200 && A.heard.join() === 'real' && A.fn === '_speakDub' && A.voice != null && A.voice < 600 && reqA.some((r) => r.range),
  { ...A, requests: reqA.map((r) => (r.range ? 'range ' + r.range : 'whole') + (r.q ? ' ' + r.q : '')) });

// ---- B. a host that ignores ranges: one download of the pack for two lines
R.mode = 'norange'; R.full = 300;
await page.waitForTimeout(4500);   // (the earlier section's slow packs answered and done)
await reset(L.B1);
t0 = Date.now();
const B = await page.evaluate(([k, w1, w2]) => T.say(k, [w1, w2], { until: 1500 }), [L.B1.key, L.B1.words, L.B2.words]);
const reqB = since(t0, (r) => r.f === packFile(L.B1.pack));
check(`B. a host that ignores ranges: a box of two lines of one cold pack (${L.B1.pack}): the pack asked for once (${reqB.length}), the first line dubbed`,
  reqB.length === 1 && B.heard[0] === 'real' && B.voice != null && B.voice < 1500, { ...B, requests: reqB.map((r) => (r.range ? 'range' : 'whole') + r.q) });

// ---- C. a pack that is not there
R.mode = 'missing';
await reset(L.C);
t0 = Date.now();
const C = await say(L.C);
const reqC = since(t0, (r) => r.f === L.C.name + '.mp3' || r.f === packFile(L.C.pack));
check(`C. a pack that is not there (${L.C.pack}, 404): the line from its own file, dubbed`, C.heard.join() === 'real' && reqC.some((r) => r.f === L.C.name + '.mp3'), { ...C, requests: reqC.map((r) => r.f + (r.range ? ' range' : '')) });

// ---- D. revealed while the voice is still coming
R.mode = 'range'; R.range = 1200; R.full = 6000;
await reset(L.D);
const D = await say(L.D, { reveal: 150 });
check(`D. the text revealed at ${D.revealedAt} ms, the voice still coming: it starts when its bytes come (${D.voice} ms), dubbed`, D.revealedAt != null && D.revealedAt < D.voice && D.heard.join() === 'real', D);

// ---- E. the auto-advance waits for a voice still coming
R.range = 2000;
await reset(L.E);
const E = await say(L.E, { auto: true, until: 6000 });
check(`E. auto-advance on, a short line ("${L.E.words}") whose voice comes 2 s late: the voice is heard (${E.voice} ms) before the box moves on (${E.advancedAt} ms)`,
  E.heard.join() === 'real' && E.voice != null && E.advancedAt != null && E.advancedAt > E.voice, E);
R.range = 40;

// ---- F. the near people's packs first
R.mode = 'range'; R.full = 800;
await page.waitForTimeout(6500);   // (the earlier sections' slow packs answered and done)
await reset(L.A);
t0 = Date.now();
const F = await page.evaluate(async () => {
  const V = await import('/src/engine/voice.js');
  V.forgetDubs(); V.dubChapter('well'); V.dubNear(['tavi'], []);
  for (let i = 0; i < 120; i++) { game.step(1 / 30); await T.wait(30); }
  return true;
});
const order = [...new Set(since(t0, (r) => r.f.startsWith('pack-')).map((r) => Object.keys(M.packs.files).find((id) => M.packs.files[id].file === r.f)))];
check(`F. with Tavi within 15 m, his lines' pack (${L.A.pack}) is the first asked for (VOICEAHEAD-2312: by their ranges), after the chapter's start (film, well-1): ${order.join(', ')}`,
  F && order.filter((id) => !['well-film-1', 'well-1'].includes(id))[0] === L.A.pack, { order });

// ---- H. the children's rate
const src = fs.readFileSync(ROOT + 'src/engine/voice.js', 'utf8');
// (KIDVOICE-270: the children were re-cast with young voices; none is sped up any more)
check('H. the children\'s dubbed lines play at their own rate (KIDVOICE-270: no KID_RATE, no playbackRate on a dubbed line)',
  !/KID_RATE/.test(src.replace(/\/\/[^\n]*/g, '')) && !/playbackRate/.test(src.slice(src.indexOf('const s = ctx.createBufferSource(); s.buffer = buf;'), src.indexOf('this.clips.add(s);', src.indexOf('const s = ctx.createBufferSource(); s.buffer = buf;')))));

// ---- G. ?talkdelay268=old
R.mode = 'range'; R.full = 4000;
await page.waitForTimeout(4500);
await open(page, '?nocine&talkdelay268=old');
await menu(page, 'continue');
await page.evaluate(async () => { await game.audio.ctx?.resume?.(); for (let i = 0; i < 20; i++) { game.step(1 / 30); await new Promise((r) => setTimeout(r, 20)); } });
await helpers();
await reset(L.G);
t0 = Date.now();
const G = await say(L.G, { until: 3500 });
const reqG = since(t0, (r) => r.f.startsWith('pack-'));
check(`G. ?talkdelay268=old: as before: no range asked for, the cold line (${L.G.pack}) waits DUB_WAIT (${G.voice} ms) and is the Expressive voice`,
  !reqG.some((r) => r.range) && G.heard.join() === 'expr' && G.voice >= 2400, { ...G, requests: reqG.map((r) => r.f + (r.range ? ' range' : '')) });

await page.waitForTimeout(4500);
await browser.close();
done();
