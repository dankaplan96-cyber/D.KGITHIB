// Guard for FEEDBACK-REGISTRY row 90 (Peto, 2.12: "if you repeatedly talk to this guy, the 2nd or 3rd dialogue is in
// Twinsunian"). GLEB-299 (voice.js dubLead / leadOf, story/npcs179.js): Gleb's nudge has its objective filled in at run
// time, so it can't have a file of its own; it now plays the file of its fixed words. Here: a new game, the dub manifest
// loaded, Gleb's voice (n_gleb) asked for the file of his nudge with an objective filled in (two different ones): a file
// is found each time (the lead's), so the line is voiced in English, not the babble. `?gleb299=old`: none (the check would
// catch a return).
//   SERVE=1 node tests/gleb-lead.mjs
// Evidence: automated runtime only (SwiftShader); the voice's file lookup, not a listening.
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch();
  await open(page, query);
  await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
  const r = await page.evaluate(async () => {
    const V = await import('./src/engine/voice.js'), wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const v = V.voiceFor('n_gleb');
    if (!v) return { none: true };
    const lines = ["My notes say you're after this: Find the old well.", "My notes say you're after this: Speak to Zoé at the lighthouse."];
    // (the manifest: asked at the start of play; up to 20 s for it)
    let files = [];
    for (let i = 0; i < 100; i++) { files = lines.map((t) => V.dubOf(v, t)?.name || null); if (V.dubOf(v, 'Hello.') !== undefined && files.every(Boolean)) break; await wait(200); }
    return { voice: v.id, files };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('1. Gleb\'s nudge with an objective filled in finds a dubbed file (its fixed words\'), for two different objectives', !now.none && now.files.length === 2 && now.files.every(Boolean), now);
const old = await probe('?nocine&gleb299=old');
check('2. ?gleb299=old: no file for it (the babble, as before): the check above would catch a return', !old.none && old.files.every((f) => !f), old);
process.exit(done());
