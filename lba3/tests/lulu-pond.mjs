// Guard for FEEDBACK-REGISTRY row 72 (the user, 1.12: "talking to Lulu in the square played the boats scene"). BUGS-267
// (wave4.js pondReady, `?lulu267=old`): Lulu's race is talked about only at the pond, with Arthur there; away from it (in
// the square, on her way) she has her own line. Here: chapter 2's save (fixture base-03), the boat story begun (w4b_hook),
// Lulu stood in the square by the well, far from the pond (~80 m), spoken to: her line is b267_lu_pond, not the pond's race talk.
// `?lulu267=old` goes to the race talk there, so the check would catch a return.
//   SERVE=1 node tests/lulu-pond.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, checker, done } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(fileURLToPath(new URL('./fixtures/campaign/base-03.save.json', import.meta.url)), 'utf8')).origins[0].localStorage.find((e) => e.name === 'lba3_save_v1').value;

async function probe(query) {
  const { browser, context, page } = await launch();
  await context.addInitScript((v) => { if (!localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v); }, SAVE);
  await open(page, query);
  await page.evaluate(() => { game.act('continue'); for (let i = 0; i < 30; i++) game.step(1 / 30); });
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
  const r = await page.evaluate(() => {
    const G = game, S = G.story, w = S.w4, f = G.flags;
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    if (G.room) G.exitRoom({ x: -42, z: 4, a: Math.PI }, true, true);
    f.w4b_hook = 1; delete f.w4b_won; S.refreshCast?.({ walk: false }); w.applyWorld?.();
    for (let i = 0; i < 10; i++) G.step(1 / 30);
    const lulu = w.npc('lulu');
    if (!lulu) return { none: true, ck: w.ck, open: w.boatOpen() };
    S.moving?.delete?.(lulu); lulu.present = true;
    lulu.pos.set(-40.5, G.physics.groundAt(-40.5, 2.5), 2.5);
    const P = w.spots().lulu, far = +Math.hypot(lulu.pos.x - P.x, lulu.pos.z - P.z).toFixed(1);
    let lines = null; const chain0 = w.chain; w.chain = (ls) => { lines = ls.map((l) => l[1]); };
    const took = w.talkFirst(lulu);
    w.chain = chain0;
    return { ck: w.ck, open: w.boatOpen(), far, took, lines };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('1. Lulu spoken to in the square (far from the pond), the boat story on: her own line (b267_lu_pond), not the race talk', !now.none && now.far > 10 && now.took && now.lines?.length === 1 && now.lines[0] === 'b267_lu_pond', now);
const old = await probe('?nocine&lulu267=old');
check('2. ?lulu267=old: the race talk there (the check above would catch a return)', !old.none && !(old.lines?.length === 1 && old.lines[0] === 'b267_lu_pond'), old);
process.exit(done());
