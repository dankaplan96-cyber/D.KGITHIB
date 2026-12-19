// STAIRBACK-613: the pictures for the sheet (tools/stairback613-sheet.py): Zeelich's Cistern Rise (the user's video frame:
// the stone terrace with the cistern by the shuttle pad and the short pier), the hero walked by input (Classic, Up held)
// into the flight's back from the terrace's west end, at the ground beside it; a frame after 0.8 s (and the same moment
// with the camera from the south-west, as in the video's frame) and one after 2.5 s.
//   SERVE=1 node tools/stairback613-shots.mjs            (both: before = ?stairback613=old, after = now)
// Out: captures/stairback613/raw/{before,after}-{1,2,3}.jpg and positions in captures/stairback613/raw/shots.json.
// Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = 'captures/stairback613/raw';
fs.mkdirSync(OUT, { recursive: true });
const info = {};
for (const [tag, q] of [['before', '&stairback613=old'], ['after', '']]) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
  const at = await page.evaluate(() => { const G = game; P.settle(); Object.assign(G.flags, { prologueDone: true, intro: true }); G.settings.controls = 'classic';
    G.enterRoom('zeelich', null, true); P.settle();
    // the Cistern Rise's flight: its 12 stair bricks (zlift.js); the lowest runs the flight's length, its east end the foot
    const cs = G.physics.colliders.filter((c) => c.stair && c.type === 'box' && Math.abs(c.hd - 0.975) < 0.01);
    const lo = cs.reduce((a, c) => (c.top < a.top ? c : a));
    const head = lo.x - lo.hw, z = lo.z + 0.075;   // (the head's west end, the flight's middle line)
    const H = G.hero, x = head - 1.3, y = G.physics.groundAt(x, z, lo.top);
    H.pos.set(x, y, z); H.onGround = true; H.vy = 0; H.resetMotion(); H.angle = Math.PI / 2; G.camRig.snap?.(); G.step(0.5);
    return { x, y, z, head, foot: lo.x + lo.hw, top: lo.top - 0.3 + 3.6 };
  });
  const walk = (s) => page.evaluate((s) => { const G = game, H = G.hero; G.input.keys.add('ArrowUp'); for (let t = 0; t < s; t += 1 / 30) G.frame(1 / 30, false); G.input.keys.delete('ArrowUp'); G.step(0.2); return [H.pos.x, H.pos.y, H.pos.z].map((v) => +v.toFixed(2)); }, s);
  const shot = async (k) => { await page.evaluate(() => { game.step(0.4); game.renderer.render(); }); await page.screenshot({ path: `${OUT}/${tag}-${k}.jpg`, type: 'jpeg', quality: 88 }); };
  const p1 = await walk(0.8); await shot(1);
  // the video frame's corner: where he is now, turned to the north-east and the camera snapped behind him (from the
  // south-west, over the pier)
  await page.evaluate(() => { const G = game, H = G.hero, a = H.angle; window.__a = a; H.angle = Math.PI * 0.75; G.camRig.snap?.(); G.step(0.5); });
  await shot(3);
  await page.evaluate(() => { const G = game, H = G.hero; H.angle = window.__a; G.camRig.snap?.(); G.step(0.2); });
  const p2 = await walk(1.7); await shot(2);
  info[tag] = { start: at, p1, p2 };
  console.log(tag, JSON.stringify(info[tag]));
  await browser.close();
}
fs.writeFileSync(`${OUT}/shots.json`, JSON.stringify(info, null, 1));
