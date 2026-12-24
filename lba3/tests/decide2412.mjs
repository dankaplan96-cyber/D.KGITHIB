// CTRLPICK-2412 and MITETOAST-2412 (rows 524, 523; the owner 24.12). What a player meets, by real keys and clicks.
//   A  a first New Game with the keyboard: neither movement lit, Start leads to the question, → / ← pick, Start starts;
//      Back without a pick asks again next time; Classic picked keeps a pad's own pair, Modern is kept as chosen
//   B  a first New Game with a pad: its own pair, Start starts; ?ctrlpick=old: Classic lit, Start starts
//   C  a blow glancing off a mite's shell: a short message, the game stays in play (chapter 6's mites climbing out and the
//      winch tried meanwhile: tests/chapter6.mjs)
// ONLY=A|B|C; SHOTS=dir
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
const { check, done } = checker();
const ONLY = process.env.ONLY || 'ABC', SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const run = async (q) => {
  const { browser, page } = await launch({ setup248: true });
  await open(page, q);
  await page.evaluate(() => { game.testFreeze = true; });
  const ev = (f, a) => page.evaluate(f, a);
  const step = (s) => ev((s) => game.step(s), s);
  const key = async (k) => { await page.keyboard.press(k); await step(0.05); };
  const st = () => ev(() => ({ screen: game.screen, sel: document.querySelector('#setup .sel')?.dataset.su || document.querySelector('#setup .sel')?.dataset.act || null, lit: [...document.querySelectorAll('#setup [data-su="controls"] button.on')].map((b) => b.dataset.v).join(), line: document.querySelector('#setup [data-su="controls"] .su-x')?.textContent, c: game.settings.controls, mv: game.settings.moveAuto, seen: game.settings.setupSeen || 0, intro: !!game.story?.f?.intro || !!game.room }));
  const shot = async (n) => { if (SHOTS) { await ev(() => game.renderer.render()); await page.screenshot({ path: `${SHOTS}/${n}.png`, timeout: 180000 }); } };
  return { browser, page, ev, step, key, st, shot };
};
if (ONLY.includes('A')) {
  const { browser, page, step, key, st, shot, ev } = await run('?nocine');
  await menu(page, 'new'); await step(0.5);
  const a0 = await st(); await shot('en');
  check('A: New Game, keyboard: neither Classic nor Modern lit, the screen on Movement, a line asks to pick', a0.screen === 'setup' && a0.lit === '' && a0.sel === 'controls' && a0.line === 'Pick one to start.', a0);
  await page.click('#setup [data-act="su_start"]'); await step(0.1);
  const a1 = await st();
  check('A: Start with nothing picked: still here, on Movement', a1.screen === 'setup' && a1.sel === 'controls' && !a1.intro, a1);
  await key('Escape'); await step(0.1);
  const a2 = await st();
  await menu(page, 'new'); await step(0.5);
  const a3 = await st();
  check('A: Back to the title without a pick: New Game asks again', a2.screen === 'title' && !a2.seen && a3.screen === 'setup' && a3.lit === '', { a2, a3 });
  await key('ArrowRight'); const m = await st();
  await key('ArrowLeft'); const c = await st(); await shot('picked');
  check('A: → Modern (kept as chosen), ← Classic (a pad still gets its own later); the keys that move him shown', m.lit === 'modern' && m.c === 'modern' && m.mv === 'off' && c.lit === 'classic' && c.c === 'classic' && c.mv === 'on' && /^Move:/.test(c.line), { m, c });
  await page.click('#setup [data-su="lang"] [data-v="he"]'); await step(0.1); await shot('he');
  await page.click('#setup [data-su="lang"] [data-v="en"]'); await step(0.1);
  await page.click('#setup [data-act="su_start"]'); await step(0.3);
  const a5 = await ev(() => ({ screen: game.screen, seen: game.settings.setupSeen, state: game.state }));
  check('A: Start starts the game; not asked again', a5.screen !== 'setup' && a5.seen === 1 && a5.state !== 'title', a5);
  await browser.close();
}
if (ONLY.includes('B')) {
  const p = await run('?nocine');
  await p.ev(() => { game.input.lastDevice = 'pad'; });
  await p.ev(() => { game.act('new'); game.step(0.4); });
  const b0 = await p.st(); await p.shot('pad');
  await p.page.evaluate(() => { game.act('su_start'); game.step(0.2); });
  const b1 = await p.ev(() => game.screen);
  check('B: a pad: its own movement lit, Start starts', b0.screen === 'setup' && b0.lit === b0.c && b0.sel === 'su_start' && b1 !== 'setup', { b0, b1 });
  await p.browser.close();
  const o = await run('?nocine&ctrlpick=old');
  await menu(o.page, 'new'); await o.step(0.5);
  const b2 = await o.st(); await o.page.click('#setup [data-act="su_start"]'); await o.step(0.2);
  const b3 = await o.ev(() => game.screen);
  check('B: ?ctrlpick=old: Classic lit, Start starts', b2.lit === 'classic' && b2.sel === 'su_start' && b3 !== 'setup', { b2, b3 });
  await o.browser.close();
}
if (ONLY.includes('C')) for (const old of [false, true]) {
  const { browser, page } = await launch();
  await open(page, '?nocine' + (old ? '&mitetoast=old' : '')); await menu(page, 'new');
  const r = await page.evaluate(() => {
    const G = game, sp = G.story.sp613, keys = [], T0 = G.hud.toast; G.testFreeze = true;
    for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); }
    G.hud.toast = function (k, ...a) { keys.push(k); return T0.call(this, k, ...a); };
    G.flags.su_bounce = false; sp.shellBounce({}, 'ball'); let talk = false;
    for (let i = 0; i < 30; i++) { G.step(0.05); if (G.state === 'dialog') talk = true; }
    return { keys, talk, state: G.state };
  });
  check(`C: ${old ? '?mitetoast=old: a blow glancing off a shell opens the talk window' : 'a blow glancing off a shell: a short message, the game goes on'}`, old ? r.talk && !r.keys.includes('su_bounce_ball') : !r.talk && r.keys.includes('su_bounce_ball') && r.state === 'play', r);
  await browser.close();
}
done();
