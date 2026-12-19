// Guard for FEEDBACK-REGISTRY row 96 (Melanie, 2.12: "some characters talk in another language, Chinese maybe").
// VOICE-302 (voice.js quietUndubbed): in Voice Style Real (English, the default) a line with no dubbed file of its own is
// silent, its words on screen, never the Twinsunian babble among English voices. Here: a new game, a resident's voice
// started and given a made-up line no file has; the voice's own record (babble.heard) says how it was played: 'silent'
// (why 'undubbed'). `?voice302=old` plays it in the Expressive voice, so the check would catch a return.
//   SERVE=1 node tests/voice-undubbed.mjs
// Evidence: automated runtime only (SwiftShader); the record of how a line is played, not a listening.
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch();
  await open(page, query);
  await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
  const r = await page.evaluate(async () => {
    const G = game, B = G.audio.babble, wait = (ms) => new Promise((res) => setTimeout(res, ms));
    await G.audio.ctx?.resume?.();
    for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(10); }
    const text = 'Zorbly plinth, the seventh kettle hums at noon.';   // (no line of the game: no file can have it)
    const key = 'n_zoe';
    // (the manifest may still be coming: the line waits for it, then is played or kept silent; up to 20 s)
    B.start(key); B._line(text);
    let rec = null;
    for (let i = 0; i < 200 && !rec; i++) { G.step(1 / 30); await wait(100); rec = B.heard.find((h) => h.text === text) || null; }
    B.stop?.();
    return { mode: G.settings.voiceMode, rec: rec && { how: rec.how, why: rec.why } };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('1. Voice Style English: a line with no dubbed file is silent (its words on screen), never the babble', now.mode === 'real' && now.rec?.how === 'silent' && now.rec?.why === 'undubbed', now);
const old = await probe('?nocine&voice302=old');
check('2. ?voice302=old: the same line is played in the Expressive voice (the check above would catch a return)', !!old.rec && old.rec.how !== 'silent', old);
process.exit(done());
