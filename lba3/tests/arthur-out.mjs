// ARTHUR-OUT (the owner, 14.12: "I talked with Arthur in the house in chapter 2 and he teleported outside, that's not
// logical"). Chapter 2's save (fixture base-03), Twinsen in the house beside Arthur, the boat story not begun: Arthur's
// hook talk ("Come and watch"). Then, frame by frame: he must not leave the room where he stands; he walks to the hall by
// the front door (story/wave4.js placeFirst's `via`) and only there goes; outside he is at the pond.
// `?arthurout=old`: gone at once from where he stood (the check below would catch a return).
//   SERVE=1 node tests/arthur-out.mjs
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
    const talkOut = () => { for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } };
    talkOut();
    delete f.w4b_hook; delete f.w4b_won; delete f.w4b_seen;
    const R = G.rooms.house;
    if (G.room?.id !== 'house') G.enterRoom('house', R.spawn, true);
    S.refreshCast(); for (let i = 0; i < 20; i++) G.step(1 / 30);
    const ar = w.npc('arthur'), via = R.spawn, sc = (p) => G.regions.sceneOf(p.x, p.z);
    if (!ar?.present || sc(ar.pos) !== sc(G.hero.pos)) return { none: true, room: G.room?.id, open: w.boatOpen(), present: !!ar?.present };
    // Twinsen a step in front of him, facing him
    const h = G.hero, a = ar.angle ?? 0;
    h.pos.set(ar.pos.x + Math.sin(a) * 1.4, ar.pos.y, ar.pos.z + Math.cos(a) * 1.4); h.angle = Math.atan2(ar.pos.x - h.pos.x, ar.pos.z - h.pos.z);
    for (let i = 0; i < 10; i++) G.step(1 / 30);
    const start = { x: ar.pos.x, z: ar.pos.z }, dStart = +Math.hypot(start.x - via.x, start.z - via.z).toFixed(2);
    const took = w.talkFirst(ar);
    talkOut();
    const hook = f.w4b_hook ?? 0;
    // (a person stands turned to Twinsen while he is within 3.2 m, NPC.update: the player steps back after a talk; here
    //  Twinsen is put 4.5 m from Arthur, on the side away from the door, so he is not in the way and Arthur stays in view)
    { const ux = ar.pos.x - via.x, uz = ar.pos.z - via.z, l = Math.hypot(ux, uz) || 1; h.pos.set(ar.pos.x + ux / l * 4.5, h.pos.y, ar.pos.z + uz / l * 4.5); h.angle = Math.atan2(ar.pos.x - h.pos.x, ar.pos.z - h.pos.z); G.step(1 / 30); }
    // after the talk: where he is, each 0.1 s, until he has left the room (or 12 s)
    let last = { x: ar.pos.x, z: ar.pos.z }, leftAt = null, lastIn = null, frames = 0, walked = 0;
    const inRoom = () => ar.present && sc(ar.pos) === sc(h.pos);
    for (let t = 0; t < 120; t++) {
      if (!inRoom()) { leftAt = +(t * 0.1).toFixed(1); lastIn = last; break; }
      walked += Math.hypot(ar.pos.x - last.x, ar.pos.z - last.z); last = { x: ar.pos.x, z: ar.pos.z }; frames++;
      G.step(0.1);
    }
    const dLeave = lastIn ? +Math.hypot(lastIn.x - via.x, lastIn.z - via.z).toFixed(2) : null;
    // out of the house by its door: Arthur by the pond
    const e = G.room?.exits?.find((x) => !x.room) || G.room?.exits?.[0];
    if (e) { h.pos.set(e.x, h.pos.y, e.z); for (let i = 0; i < 60 && G.room; i++) G.step(1 / 30); }
    for (let i = 0; i < 20; i++) G.step(1 / 30);
    const P = w.spots().arthur, dPond = ar.present ? +Math.hypot(ar.pos.x - P.x, ar.pos.z - P.z).toFixed(2) : null;
    return { took, hook, dStart, leftAt, dLeave, walked: +walked.toFixed(2), out: G.room?.id ?? 'citadel', dPond };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('1. chapter 2, in the house, the hook talk with Arthur is played (w4b_hook set)', !now.none && now.took && now.hook === 1, now);
check('2. after the talk he walks to the hall by the front door (≥ 1 m walked) and leaves the room only there (≤ 1.2 m from it)', now.walked >= 1 && now.dLeave != null && now.dLeave <= 1.2, now);
check('3. out of the house: Arthur stands by the pond', now.out === 'citadel' && now.dPond != null && now.dPond < 2.6, now);
const old = await probe('?nocine&arthurout=old');
check('4. ?arthurout=old: gone from where he stood, no walk (the check above would catch a return)', !old.none && old.took && old.walked < 0.5 && old.dLeave > 1.2, old);
process.exit(done());
