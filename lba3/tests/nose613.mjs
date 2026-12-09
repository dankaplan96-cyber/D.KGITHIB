// NOSE-613 (tester Peto, 9.12: "the nose clips through Twinsen's body", Bzizz at Zeelich's depot): a Mosquibee's
// straw reaches ~1 m in front of it; in front of one Twinsen is now kept far enough off that it ends short of his chest,
// walking up and in a talk. Bzizz in chapter 3 on Zeelich (flags as tests/zeelich-life.mjs). `?nose613=old`: as before.
// Prints MEASURE lines. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const SHOTS = fileURLToPath(new URL('../captures/nose613/', import.meta.url));
const run = async (query) => {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + query); await menu(page, 'new');
  await ev(() => { P.settle(); Object.assign(game.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true }); game.hero.hasBall = true; game.story.nextChapter(); P.settle(); });
  const m = (await ev(() => {
    const G = game, h = G.hero, n = G.npcs.find((q) => q.def?.id === 'zbee1' && q.present);
    if (!n) return null;
    const out = {};
    // the straw's tip: 0.988 m (× scale) along its facing, at 0.75 of its height; Twinsen's chest ~0.22 m in front of his centre
    const tipIn = () => { const s = n.rig.root.scale.x, tx = n.pos.x + Math.sin(n.angle) * 0.988 * s, tz = n.pos.z + Math.cos(n.angle) * 0.988 * s; return +(0.22 - Math.hypot(tx - h.pos.x, tz - h.pos.z)).toFixed(3); };
    const place = (d, a) => { const x = n.pos.x + Math.sin(a) * d, z = n.pos.z + Math.cos(a) * d; h.pos.set(x, G.physics.groundAt(x, z, n.pos.y + 1), z); h.prevPos.copy(h.pos); h.angle = a + Math.PI; h.resetMotion(); };
    // 1. walking straight up to him from 2.5 m in front, 3 s
    const a0 = n.angle;
    place(2.5, a0); G.step(0.3);
    P.go(n.pos.x, n.pos.z, { tol: 0.05, maxT: 4, fight: false });
    out.walk = { d: +h.distTo(n).toFixed(3), tipIn: tipIn() };
    // 2. a talk opened with him at the old rim (0.85 m) on Bzizz's side: Bzizz turns to him
    n.angle = a0; place(0.85, a0 + 1.3); G.step(0.05);
    G.story.talk(n);
    let worst = -9; for (let i = 0; i < 40 && G.state === 'dialog'; i++) { G.step(0.05); if (i > 15) worst = Math.max(worst, tipIn()); }
    out.talk = { d: +h.distTo(n).toFixed(3), tipInLate: +worst.toFixed(3), state: G.state, angleOff: +Math.abs(Math.atan2(Math.sin(n.angleTo(h) - n.angle), Math.cos(n.angleTo(h) - n.angle))).toFixed(2) };
    // 3. from the side (not his front): the old rim still holds
    while (G.state === 'dialog') { G.hud.advance(); G.step(0.1); }
    n.angle = a0; place(2.0, a0 + Math.PI / 2); n.busy = () => true;   // (busy: he doesn't turn)
    P.go(n.pos.x, n.pos.z, { tol: 0.05, maxT: 4, fight: false });
    out.side = { d: +h.distTo(n).toFixed(3) };
    delete n.busy;
    window.__n = n;
    return out;
  }));
  // a picture of the talk
  if (m) {
    await ev(() => { const G = game, h = G.hero, n = window.__n; const a = n.angle, x = n.pos.x + Math.sin(a) * 0.86, z = n.pos.z + Math.cos(a) * 0.86; h.pos.set(x, G.physics.groundAt(x, z, n.pos.y + 1), z); h.prevPos.copy(h.pos); h.angle = a + Math.PI; G.story.talk(n); for (let i = 0; i < 30; i++) G.step(0.05); G.renderer.render(); });
    await page.screenshot({ path: SHOTS + (query ? 'old' : 'new') + '.png', timeout: 180000 });
  }
  await browser.close();
  return m;
};
const N = await run(''), O = await run('&nose613=old');
console.log('MEASURE new', JSON.stringify(N)); console.log('MEASURE old', JSON.stringify(O));
check('Bzizz found on Zeelich in chapter 3', !!N && !!O);
check('walking up to his front: the straw ends short of Twinsen\'s chest (it went in before)', N.walk.tipIn < 0 && O.walk.tipIn > 0.05, { N: N.walk, O: O.walk });
check('a talk opened at the old rim on his side: Bzizz turns to him and Twinsen eases back out of the straw', N.talk.tipInLate < 0 && N.talk.angleOff < 0.3, N.talk);
check('…as before with ?nose613=old (the straw in him)', O.talk.tipInLate > 0.1, O.talk);
check('from his side, the body rim as before (0.85 m ± 0.05)', Math.abs(N.side.d - O.side.d) < 0.06, { N: N.side, O: O.side });
done();
