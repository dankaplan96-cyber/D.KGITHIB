// CU-1912 (the owner, 19.12, a photo at the bore test stand: "I'm missing a close-up screen here"): the cutoff's prompt
// opens the stand's board enlarged (story/digtest.js standCloseup, closeup613.js). From the chapter-4 fixture
// new-07-notebook (the notebook just taken), by input (tests/lib/player.js):
//  1. Dallan's hail; at the lever the prompt opens the close-up: DRILL, GROUND, the lever (picked), the drill at the red
//  2. the lever picked and pressed (the drill was running): the close-up closes and the cut plays as before (six kicks)
//  3. the second run inside the close-up: lever up, the needle climbs LIVE while the screen stays open (the story does not
//     update outside play: the close-up's tick steps it), reading the DRILL dial shows a line, then the lever cuts: six kicks
//  4. (a cut too soon, from the close-up: tests/_ct.mjs ONLY=D, D5)
//  5. `?cu1912=old`: the lever's prompt pulls the lever (no close-up), as before
//   SERVE=1 node tests/cu1912.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const FIX = fileURLToPath(new URL('./fixtures/campaign/', import.meta.url));
const ORIGIN = new URL(process.env.GAME_URL || 'http://localhost:8123/').origin;
const save = (name) => { const j = JSON.parse(fs.readFileSync(path.join(FIX, name + '.save.json'), 'utf8')); for (const o of j.origins || []) o.origin = ORIGIN; return j; };

async function run(query) {
  const { browser, page } = await launch({ storageState: save('new-07-notebook') });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, query); await menu(page, 'continue'); await ev(() => { P.settle(); });
  await ev(() => { const S = game.regions.built('desert').stand; S._k = 0; const k0 = S.kick; S.kick = () => { S._k++; k0(); }; });
  const r = {};
  r.hail = await ev(() => { const f = game.flags, Post = game.rooms.desert.post; P.go(Post.gate.x - 6, Post.gate.z + 3, { tol: 1.5, run: true, stopWhen: () => f.dt_hail }); P.settle(); return !!f.dt_hail; });
  // 1. the prompt at the lever
  r.open = await ev(() => {
    const S = game.regions.built('desert').stand, p = S.cut.touch();
    const u = P.use(p.x, p.z, { near: 0.9, kind: 'dt_cut', closeup: 'keep' });
    const C = game.closeup613;
    if (!C) return { open: false, state: game.state, r: u.r };
    const parts = C.def.parts();
    return { open: true, state: game.state, sel: C.sel, kinds: parts.map((q) => q.kind), drill: +parts[0].value.toFixed(2), lever: parts[2].value, title: !!C.def.title };
  });
  if (r.open.open) {
    // 2. the lever pressed: the cut, the kicks
    r.cut1 = await ev(() => {
      const S = game.regions.built('desert').stand, f = game.flags;
      const cu = P.cu(2); P.settle();
      for (let i = 0; i < 80 && !f.dt_second; i++) { game.step(0.25); P.settle(); }
      return { closed: !cu.open && !game.closeup613, cut: !!f.dt_cut, second: !!f.dt_second, kicks: S._k, spinning: S.spinning };
    });
    // 3. the second run inside the close-up
    r.run2 = await ev(() => {
      const S = game.regions.built('desert').stand, f = game.flags; S._k = 0;
      const p = S.cut.touch(); P.use(p.x, p.z, { near: 0.9, kind: 'dt_cut', closeup: 'keep' });
      const C = () => game.closeup613;
      if (!C()) return { open: false };
      const up = P.cu(2);   // (lever up: the caption says the drill winds up)
      const l0 = +S.load.toFixed(2), a0 = C()?.ang[0];
      game.step(2.0);   // (the screen open: the needle climbs)
      const l1 = +S.load.toFixed(2), a1 = C()?.ang[0];
      const read = P.cu(0);   // (the DRILL dial read)
      game.step(4.0);
      const l2 = +S.load.toFixed(2), stillOpen = !!C();
      const cut = P.cu(2); P.settle();
      for (let i = 0; i < 80 && !f.dt_again; i++) { game.step(0.25); P.settle(); }
      return { open: true, upCap: up.cap, l0, l1, l2, needle: a1 > a0, readCap: read.cap, stillOpen, closed: !cut.open, again: !!f.dt_again, kicks: S._k };
    });
  }
  // 5. (old) the lever's prompt as before
  if (!r.open.open) r.old = await ev(() => {
    const S = game.regions.built('desert').stand, f = game.flags, p = S.cut.touch();
    P.use(p.x, p.z, { near: 0.9, kind: 'dt_cut' }); for (let i = 0; i < 80 && !f.dt_second; i++) { game.step(0.25); P.settle(); }
    return { second: !!f.dt_second, kicks: S._k, closeups: !!game.closeup613 };
  });
  await browser.close();
  return r;
}

const now = await run('?nocine');
console.log('INFO', JSON.stringify(now));
check('0. Dallan hails him at the gate (the fixture: chapter 4, the notebook taken)', now.hail, now.hail);
check('1. the lever\'s prompt opens the stand\'s close-up: DRILL, GROUND, the lever (picked), the drill at the red', now.open.open && now.open.state === 'closeup' && now.open.sel === 2 && now.open.kinds.join() === 'drill,ground,lever' && now.open.drill >= 0.9 && now.open.lever === 1, now.open);
check('2. the lever pressed: the close-up closes, the cut plays as before: the drill stops, six kicks, the second run asked', now.cut1 && now.cut1.closed && now.cut1.cut && now.cut1.second && now.cut1.kicks === 6 && !now.cut1.spinning, now.cut1);
check('3. lever up inside the close-up: the needle climbs while the screen stays open, the DRILL dial reads, the lever cuts on the red: six kicks, the test done', now.run2 && now.run2.open && now.run2.upCap === 'dt_runup' && now.run2.l1 > now.run2.l0 && now.run2.needle && now.run2.readCap && now.run2.stillOpen && now.run2.l2 >= 0.9 && now.run2.closed && now.run2.again && now.run2.kicks === 6, now.run2);
const old = await run('?nocine&cu1912=old');
console.log('INFO old', JSON.stringify(old));
check('5. ?cu1912=old: no close-up, the lever\'s prompt pulls the lever and the cut plays as before', !old.open.open && old.old && old.old.second && old.old.kicks === 6 && !old.old.closeups, old);
process.exit(done());
