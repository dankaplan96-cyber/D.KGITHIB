// MEMVOICE-2312 (registry row 468, src/engine/voice.js; docs/lba-maturity/MEMVOICE-2312.md): with English voices the phrase
// banks stay packed, for none of them can be heard, and the title's tune is not kept for the whole game. ?memvoice=old: as before.
//   SERVE=1 node tests/memvoice2312.mjs [parts]     (part 0 needs no browser)
//   0  every way to a phrase bank stands behind the check for English voices
//   1  a new game: no bank unpacked (old: Twinsen's, Zoe's, Arthur's...); what the page holds unpacked, in MB
//   2  a recorded line, one without a recording, one whose file is refused, one whose file never answers: heard, silent, and
//      after the same wait as before; the mouth moves as before
//   3  Expressive chosen in play: the very next line is heard; English chosen again: the banks are let go
//   4  a game started with Expressive voices: the first line is heard
//   5  the title's tune: let go once other tracks have played (old: kept); there again, and heard, back at the title
import fs from 'node:fs';
import { launch, open, menu, checker, done, expectError, optional } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const only = process.argv.slice(2).filter((a) => /^\d$/.test(a)), on = (n) => !only.length || only.includes(String(n));

if (on(0)) {
  const L = fs.readFileSync(new URL('../src/engine/voice.js', import.meta.url), 'utf8').split('\n'), calls = L.map((l, i) => [l, i]).filter(([l]) => /this\._expr\(/.test(l)), speaks = L.filter((l) => /this\._speak\(/.test(l)).length;
  const behind = calls.map(([, i]) => /if \(.*quietUndubbed\(\)\) \{ this\._note\(.*return; \}/.test(L.slice(i - 4, i).join('\n')));
  check('0 the two ways to a phrase bank stand behind quietUndubbed, and only they and pump play one', calls.length === 2 && behind.every(Boolean) && speaks === 2, { calls: calls.map(([, i]) => i + 1), behind, speaks });
}

const OPT = 'refused or held back by the test';
optional(/voice-el\/.*[.]mp3/, OPT); expectError(/dubbed line failed/, OPT);
// a new game in Twinsen's house, stepped by hand; `mode`: a Voice Style saved before the start
async function game(q, mode = null) {
  const { browser, context, page } = await launch();
  if (mode) await context.addInitScript((m) => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ voiceMode: m, voiceV: 6, qv: 5, qPicked: true })); } catch { /* */ } }, mode);
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
  await page.evaluate(async () => {
    const G = game, B = G.audio.babble, V = (window.V = await import('./src/engine/voice.js')), wait = (window.waitMs = (ms) => new Promise((r) => setTimeout(r, ms)));
    await G.audio.ctx?.resume?.();
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(10); }
    window.run = async (s) => { const t = performance.now(); while (performance.now() - t < s * 1000) { G.step(1 / 30); B.pump(); await wait(30); } };
    // a line said by a voice: how it was heard, after how long, and how far the mouth opened in the second after
    window.say = async (key, text) => {
      const n = B.heardN, t = performance.now(); let h = null, open = 0;
      B.start(key); B.chars(text, 0, 1);
      while (!h && performance.now() - t < 9000) { G.step(1 / 30); B.pump(); h = B.heard.find((x) => x.i >= n) || null; if (!h) await wait(25); }
      const ms = Math.round(performance.now() - t); for (let i = 0; i < 40; i++) { G.step(1 / 30); open = Math.max(open, B.mouth().o); await wait(25); }
      B.stop(); return { how: h?.how || 'nothing', why: h?.why || null, ms, mouth: +open.toFixed(2) };
    };
  });
  const c = await context.newCDPSession(page); await c.send('HeapProfiler.enable');
  // every sound held unpacked: [seconds, channels, MB]
  const sounds = async () => { for (let i = 0; i < 3; i++) { await c.send('HeapProfiler.collectGarbage'); await page.waitForTimeout(300); }
    const p = (await c.send('Runtime.evaluate', { expression: 'AudioBuffer.prototype' })).result.objectId, o = (await c.send('Runtime.queryObjects', { prototypeObjectId: p })).objects.objectId;
    const r = (await c.send('Runtime.callFunctionOn', { objectId: o, returnByValue: true, functionDeclaration: 'function () { return this.map((b) => [+b.duration.toFixed(1), b.numberOfChannels, b.length * b.numberOfChannels * 4 / 1048576]); }' })).result.value; await c.send('Runtime.releaseObject', { objectId: o }); return r; };
  return { browser, context, page, sounds, banks: () => page.evaluate(() => V.banksUnpacked()) };
}
const mb = (l) => Math.round(l.reduce((a, x) => a + x[2], 0)), Q = [['new', ''], ['old', '&memvoice=old']];
const LINE = 'Zorbly plinth, the seventh kettle hums at noon.';   // (no line of the game: no file can have it)

if (on(1) || on(2) || on(5)) {
  const R = {};
  for (const [n, q] of Q) {
    const G = await game(q), { page } = G, r = (R[n] = {});
    await page.evaluate(() => run(6));
    r.banks = (await G.banks()).length; r.MB = mb(await G.sounds());
    if (on(2)) {
      // (three recorded lines of Zoe's: one as it is, one whose file is refused, one whose file never answers)
      const L = await page.evaluate(() => fetch('assets/voice-el/manifest.json').then((x) => x.json()).then((m) => { const at = Object.entries(m.lines).filter(([, e]) => e.speaker === 'zoe' && e.words.length > 40 && e.words.length < 90).slice(0, 3).map(([, e]) => [e.words, e.file]); V.dubPacks(false); return at; }));
      const [a, b, c] = L.map(([, f]) => f.split('/').pop()); await page.route((u) => u.pathname.endsWith('/' + b), (x) => x.abort()); await page.route((u) => u.pathname.endsWith('/' + c), () => { /* never answered */ });
      r.lines = {}; for (const [k, w] of [['recorded', L[0][0]], ['refused', L[1][0]], ['no answer', L[2][0]], ['no recording', LINE]]) r.lines[k] = await page.evaluate((w) => say('n_zoe', w), w);
      r.after = (await G.banks()).length;
    }
    if (on(5)) {
      const S = await page.evaluate(async () => { const M = game.audio.music; for (const t of ['village', 'island', 'combat', 'zeelich']) { await M.load(t); await waitMs(50); } await run(5); return { long: M.manifest.tracks.main_theme.duration, cache: [...M.buffers.keys()] }; });
      r.tune = { cache: S.cache, kept: (await G.sounds()).some((x) => x[1] === 2 && Math.abs(x[0] - S.long) < 0.2) };
      if (n === 'new') {   // back to the title by the pause menu's Save & Quit
        await page.evaluate(() => { game.testFreeze = false; game.input.taps.add('Escape'); }); await page.waitForFunction(() => game.screen === 'pause', null, { timeout: 30000 }).catch(() => page.evaluate(() => { game.showScreen('pause'); game.setState('pause'); }));
        await page.click('[data-act="quit"]'); await page.waitForTimeout(1500);
        await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !game.preparing && game.screen === 'title', null, { timeout: 300000 });
        r.back = await page.evaluate(() => ({ there: !!game.audio.music.buffers.get('main_theme')?.buf, held: !!game.titleMusic })); await page.keyboard.press('ArrowDown');
        r.back.plays = await page.waitForFunction(() => { const v = game.audio.music.voices.find((x) => x.name === 'main_theme'); return v && v.gain.gain.value > 0.2 && Math.round(v.gain.gain.value * 100) / 100; }, null, { timeout: 20000 }).then((h) => h.jsonValue(), () => 0);
      }
    }
    await G.browser.close();
  }
  const { new: N, old: O } = R;
  if (on(1)) check('1 a new game with English voices: no phrase bank unpacked, 80 MB and more less held', N.banks === 0 && O.banks >= 3 && O.MB - N.MB > 80, { banks: [N.banks, O.banks], MB: [N.MB, O.MB] });
  if (on(2)) {
    const how = (r) => Object.values(r.lines).map((l) => l.how + (l.why ? ' ' + l.why : '')).join(', '), slow = Object.keys(N.lines).filter((k) => N.lines[k].ms > O.lines[k].ms + 400);
    check('2 a recorded line, a refused file, one that never answers, no recording: as before, no longer a wait, no bank asked for', how(N) === how(O) && N.lines.recorded.how === 'real' && N.lines.recorded.mouth > 0.1 && Math.abs(N.lines.recorded.mouth - O.lines.recorded.mouth) < 0.15 && ['refused', 'no answer', 'no recording'].every((k) => N.lines[k].how === 'silent') && !slow.length && N.after === 0, { new: N.lines, old: O.lines });
  }
  if (on(5)) check("5 the title's tune: let go in play (old: kept), there and heard back at the title", !N.tune.kept && O.tune.kept && N.back.there && !N.back.held && N.back.plays > 0.2, { new: N.tune, old: O.tune, back: N.back });
}
if (on(3)) {
  const R = {};
  for (const [n, q] of Q) {
    const G = await game(q), { page } = G; await page.evaluate(() => run(3));
    R[n] = await page.evaluate(async (w) => { const set = (m) => { game.settings.voiceMode = m; game.applySettings(); }; set('expressive'); const out = { first: await say('n_zoe', w), second: await say('n_hero', w + ' Again.'), banks: V.banksUnpacked().length }; set('real'); await run(1.5); out.back = V.banksUnpacked().length; out.english = await say('n_zoe', w); return out; }, LINE);
    await G.browser.close();
  }
  const { new: N, old: O } = R;
  check('3 Expressive chosen in play: the very next line is heard; English again: silent, the banks let go', [N, O].every((r) => r.first.how === 'expr' && r.second.how === 'expr' && r.first.mouth > 0.1 && r.english.how === 'silent') && N.first.ms < 2500 && N.banks >= 2 && N.back === 0, R);
}
if (on(4)) {
  const G = await game('', 'expressive'), r = await G.page.evaluate((w) => say('n_zoe', w), LINE), banks = (await G.banks()).length; await G.browser.close();
  check('4 a game started with Expressive voices: the first line is heard, the banks unpacked as ever', r.how === 'expr' && r.mouth > 0.1 && banks >= 1, { ...r, banks });
}
process.exit(done() ? 1 : 0);
