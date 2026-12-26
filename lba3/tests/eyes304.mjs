// EYES-304 guard (FEEDBACK-REGISTRY row 102, Marek 2.12: "Twinsen's pupils over the eyelid when facing a tall person").
// The fix (characters.js irisUpOf, rig.js gaze): each rigged eye's iris rises no higher than its own lid allows (I.up).
// Here: a new game, Twinsen's gaze pushed fully up (as at a tall Grobo), and every eye of his checked: the limit is set
// and finite, and the iris actually drawn is no higher than it. `?eyes304=old`: the limit is unset and the iris goes
// past it (so the check would catch a return).
//   SERVE=1 node tests/eyes304.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch();
  await open(page, query);
  await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
  const r = await page.evaluate(() => {
    const R = game.hero.rig, eyes = R.j.eyes || [];
    R.gxTo = 0; R.gyTo = 1; R.gx = 0; R.gy = 1; R._gazeDone = false;
    for (let i = 0; i < 10; i++) { R.gyTo = 1; R.gy = 1; R._gazeDone = false; game.step(1 / 30); }
    return eyes.map((e) => {
      const I = e.userData.iris, mesh = e.children[0];
      if (!I || !mesh) return { none: true };
      const a = mesh.geometry.attributes.position.array;
      let dy = -Infinity; for (const i of I.idx) dy = Math.max(dy, a[i * 3 + 1] - I.base[i * 3 + 1]);
      const free = I.w * 0.05;   // (how far it would go with no limit, gy = 1)
      return { up: I.up == null ? null : I.up === Infinity ? 'inf' : +I.up.toFixed(5), dy: +dy.toFixed(5), free: +free.toFixed(5) };
    });
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('1. every eye of Twinsen\'s has its lid limit (finite) and, gaze fully up, the iris stays at or under it, below the free rise',
  now.length > 0 && now.every((e) => !e.none && typeof e.up === 'number' && e.dy <= e.up + 1e-5 && e.up < e.free), now);
const old = await probe('?nocine&eyes304=old');
check('2. ?eyes304=old: no limit, the iris rises its full free height (the check above would catch a return)',
  old.length > 0 && old.every((e) => !e.none && e.up === null && Math.abs(e.dy - e.free) < 1e-4), old);
process.exit(done());
