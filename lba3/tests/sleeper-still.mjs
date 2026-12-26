// Guard for FEEDBACK-REGISTRY row 82 (the user, 2.12: "Doran asleep at the pier turns to Twinsen"; "a sleeping person
// shouldn't turn to me"). The rule is game-wide (actors.js: a person dozing keeps his facing, even when spoken to and
// with Twinsen beside him). Here: a new game, a resident put to sleep (forceAnim 'doze'), Twinsen 1.2 m off to his side,
// the resident spoken to (talking, listening to Twinsen) for 2 s: his facing does not move. `?zzz=old` (as before the
// fix) turns him, so the check would catch a return.
//   SERVE=1 node tests/sleeper-still.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch();
  await open(page, query);
  await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
  const r = await page.evaluate(() => {
    const G = game, H = G.hero;
    if (G.room) G.exitRoom({ x: -42, z: 4, a: Math.PI }, true, true);
    for (let i = 0; i < 10; i++) G.step(1 / 30);
    const n = G.npcs.find((q) => q.present !== false && q.def?.id && q.pos && !q.def.enemy);
    if (!n) return { none: true };
    n.forceAnim = 'doze'; n.hold = 60; n.yieldT = 0;
    const a0 = n.angle, side = a0 + Math.PI / 2;
    const x = n.pos.x + Math.sin(side) * 1.2, z = n.pos.z + Math.cos(side) * 1.2;
    H.pos.set(x, G.physics.groundAt(x, z), z); H.prevPos?.copy(H.pos);
    n.talking = true; n.listenTo = H;
    for (let i = 0; i < 60; i++) { n.forceAnim = 'doze'; n.talking = true; n.listenTo = H; G.step(1 / 30); }
    const turned = Math.abs(Math.atan2(Math.sin(n.angle - a0), Math.cos(n.angle - a0)));
    n.talking = false; n.listenTo = null; n.forceAnim = null;
    return { id: n.def.id, a0: +a0.toFixed(3), a1: +n.angle.toFixed(3), turnedDeg: +(turned * 180 / Math.PI).toFixed(1) };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('1. asleep, spoken to with Twinsen at his side for 2 s, a resident keeps his facing (under 2°)', !now.none && now.turnedDeg < 2, now);
const old = await probe('?nocine&zzz=old');
check('2. ?zzz=old: the same resident turns to Twinsen (over 20°): the check above would catch a return', !old.none && old.turnedDeg > 20, old);
process.exit(done());
