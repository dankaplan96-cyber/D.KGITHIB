// EXIT-613: an exit the story has no landing for is refused (as a locked door is) instead of stopping the game in a
// hidden room. QS='&exit613=old': the old stop (a page error), shown for the A/B. Automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const OLD = /exit613=old/.test(process.env.QS || '');
const { browser, page } = await launch({ width: 640, height: 360 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
await open(page, '?nocine' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await page.evaluate(() => { const G = game, e = G.room.exits.find((e) => !e.room); G.__e = e; G.__to = e.to; e.to = 'nowhere-613'; const x0 = G.story.exitTo.bind(G.story); G.story.exitTo = (k) => (k === 'nowhere-613' ? null : x0(k)); G.story.cur.canExit = () => true; G.doorCool = 0; G.hero.pos.set(e.x, G.hero.pos.y, e.z); try { G.checkDoors(); } catch (er) { G.__err = String(er.message); } });
await page.waitForTimeout(2500);
const A = await page.evaluate(() => ({ pos: [game.hero.pos.x, game.hero.pos.z], e: [game.__e.x, game.__e.z, game.__e.r, game.__e.y], cool: game.doorCool, err: game.__err ?? null, scr: game.screen, room: game.room?.id ?? null, vis: !!game.room?.group?.visible, refused: !!game.exitRefused, state: game.state, trans: !!game.trans }));
console.log(JSON.stringify(A), errs.slice(0, 2));
if (OLD) check('old: the exit with no landing is taken (a scene change toward no place: the stop)', A.trans || errs.length > 0 || !!A.err, A);
else {
  check('the exit with no landing is refused: he is still in the room, the room shown', A.room === 'house' && A.vis && A.refused && !A.trans, A);
  check('no page error', !errs.length, errs.slice(0, 3));
  // the door works again once it has its landing back (the scene change starts)
  const B = await page.evaluate(() => { const G = game, e = G.__e; e.to = G.__to; G.exitRefused = null; G.doorCool = 0; G.hero.pos.set(e.x, G.hero.pos.y, e.z); G.checkDoors(); return { trans: !!G.trans, refused: !!G.exitRefused }; });
  check('with its landing back the same exit is taken', B.trans && !B.refused, B);
}
await browser.close();
done();
