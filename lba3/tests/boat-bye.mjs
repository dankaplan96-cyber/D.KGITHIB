// BOAT-BYE (the owner, 14.12: Doran's boat could be taken from the lighthouse while he stood in the harbour; it gives
// nothing later in the story: "if not, bye"). Chapter 2's save (fixture base-03), Citadel outdoors:
//  1. the boat line has no stops and does not run (no Ride prompt, no map mark); Hesk's yacht line is still there;
//  2. the lighthouse cove's jetty still stands (walkable), without the BOAT STOP posts;
//  3. `?doranboat=old`: the line runs in chapter 2 as before (its two stops).
//   SERVE=1 node tests/boat-bye.mjs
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
    const G = game, S = G.story, L = S.lines;
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    if (G.room) G.exitRoom({ x: -42, z: 4, a: 0 }, true, true);
    S.refreshCast(); for (let i = 0; i < 20; i++) G.step(1 / 30);
    const stage = G.world.boatStage?.root;
    let posts = 0; stage?.traverse((o) => { if (/post|sign/i.test(o.name || '')) posts++; });
    const prompts = []; L.interactables((d, r, it) => prompts.push(it.stop?.line), () => 0);
    return { ck: S.cur?.key, stops: L.boat.length, yacht: L.yacht.length, runs: L.boatRuns(), boatPrompts: prompts.filter((p) => p === 'boat').length,
      stage: !!stage, meshes: stage ? stage.children.length : 0, posts };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('1. chapter 2: Doran\'s boat line has no stops, does not run, offers no Ride; the yacht line is kept', now.ck === 'project' && now.stops === 0 && !now.runs && now.boatPrompts === 0 && now.yacht > 0, now);
check('2. the lighthouse cove\'s jetty still stands', now.stage && now.meshes > 0, now);
const old = await probe('?nocine&doranboat=old');
check('3. ?doranboat=old: the line has its two stops again, as before', old.stops === 2, old);
process.exit(done());
