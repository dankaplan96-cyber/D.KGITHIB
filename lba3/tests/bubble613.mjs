// BUBBLE613 (the user, 8.12, a photo of a talk on Citadel: "the arrows are unneeded at this stage, they can go"): the
// white point-down arrow over whoever speaks (main.js makeBubble/updateBubble) is not shown in a talk; ?bubble613=old
// shows it as before. A talk started by input (walk, E) with a Citadel resident. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 180000 });
  const r = await page.evaluate(() => {
    const G = game; P.settle(); Object.assign(G.flags, { prologueDone: true, intro: true }); G.step(0.5);
    // the nearest talkable person; a talk by E (the harness's talk walks there and presses E)
    const n = G.npcs.filter((q) => q.def?.id && q.present !== false && q.rig?.root?.visible !== false && P.sceneOf(q.pos.x, q.pos.z) === P.here()).sort((a, b) => a.pos.distanceTo(G.hero.pos) - b.pos.distanceTo(G.hero.pos))[0];
    let seen = false, inDialog = false, t = { r: 'none' };
    if (n) {
      P.go(n.pos.x, n.pos.z, { tol: 1.2, maxT: 30, stopWhen: () => P.target()?.kind === 'npc' && P.target()?.id === n.def.id });
      P.face(n.pos.x, n.pos.z); const tg = P.target(); P.tap('KeyE', 0.1);
      for (let i = 0; i < 20; i++) { G.step(1 / 30); G.renderer.render(); inDialog = inDialog || G.state === 'dialog'; seen = seen || (G.state === 'dialog' && G.bubble.visible); }
      t = { r: inDialog ? 'talked' : 'no-dialog:' + G.state, tg: tg?.id ?? null }; P.settle();
    }
    return { who: n?.def.id ?? null, talk: t.r, inDialog, seen };
  });
  await browser.close();
  return r;
};
const n = await run('');
check('a talk (INPUT: walk, E): no white arrow over the speaker', /talk/.test(n.talk) && !n.seen, n);
const o = await run('&bubble613=old');
check('?bubble613=old: the arrow over the speaker, as before', /talk/.test(o.talk) && o.seen, o);
process.exit(done() ? 1 : 0);
