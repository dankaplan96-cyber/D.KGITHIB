// Guard for FEEDBACK-REGISTRY row 97 (a tester, 2.12: "how do I defeat the spider thing down the well?"). TICK-302
// (story/well71.js tickHints): while she struggles with the Strainer Tick, the fight's way is told again — the current,
// when no charge has ended in the water for 30 s (12 s after a fall), and the clasp and the ball, when it is pinned 1.2 s
// and the clasp is still unstruck. Here the hint rule itself, on a stand-in of the fight (the Well71 method with a
// staged state: the tick stalking, then pinned): the current's hint comes after 30 s (not before), sooner (12 s) after a
// fall, and the clasp's when pinned. The call site (`?tick302=old` skips it) is read from the source.
//   SERVE=1 node tests/tick-hints.mjs
// Evidence: automated runtime only (SwiftShader); the rule run on a STAGED state, not a played fight.
import { launch, open, checker, done } from './lib/boot.mjs';
import fs from 'node:fs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch();
await open(page, '?nocine');
const r = await page.evaluate(async () => {
  const { Well71 } = await import('./src/game/story/well71.js');
  const run = (falls) => {
    const toasts = [];
    const g = { hero: { dead: false }, state: 'play', trans: false, hud: { toast: (k, _a, ms) => toasts.push([k, ms]), kref: () => 'F' } };
    const self = { game: g, f: { w71_bridge: 1, w71_met: 1 }, boss: { state: 'stalk', pinT: 0 }, here: () => true, ch: { busy: false }, hits: 0 };
    const tick = (s) => { for (let t = 0; t < s; t += 0.5) Well71.prototype.tickHints.call(self, 0.5); };
    for (let i = 0; i < falls; i++) { g.hero.dead = true; tick(0.5); g.hero.dead = false; }
    tick(11); const at11 = toasts.length;
    tick(2); const at13 = toasts.length;
    tick(18); const at31 = toasts.map((x) => x[0]);
    self.boss.state = 'pinned'; self.boss.pinT = 1.3; tick(0.5);
    return { at11, at13, at31, all: toasts.map((x) => x[0]) };
  };
  return { fresh: run(0), fell: run(1) };
});
await browser.close();
const src = fs.readFileSync(new URL('../src/game/story/well71.js', import.meta.url), 'utf8');
check('1. no fall: the current\'s hint not before 30 s, given by 31 s; pinned 1.2 s with the clasp unstruck: the clasp\'s hint', r.fresh.at11 === 0 && r.fresh.at31.includes('w71_hint_current') && r.fresh.all.includes('w71_hint_clasp'), r.fresh);
check('2. after a fall the current\'s hint comes sooner: by 13 s (none yet at 13 s without a fall)', r.fell.at11 === 0 && r.fell.at13 >= 1 && r.fresh.at13 === 0, { fell: r.fell, fresh: r.fresh });
check('3. the fight\'s update runs the hints (unless ?tick302=old)', /if \(!TICK302_OLD\) this\.tickHints\(dt\)/.test(src));
process.exit(done());
