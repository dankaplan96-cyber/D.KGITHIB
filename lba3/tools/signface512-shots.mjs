// SIGNFACE-512: before/after pictures at the play camera of the boards tests/signface512.mjs found showing their backs
// and of the poles POLE-512 fixed. One browser at a time: the before pass (?signface512=old, ?pole512=old),
// then the after pass, into <out>/before and <out>/after; tools/signface512-sheet.py makes the sheet.
//   SERVE=1 node tools/signface512-shots.mjs [captures/signface-512/raw]
// Each view: Twinsen put where a player comes from, facing the board; the play camera settles behind him (1.5 s).
// Prints each view's draw calls and triangles (renderer.info, one frame). Evidence: automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const OUT = process.argv[2] || 'captures/signface-512/raw';
export const VIEWS = [
  // name, room (null: Citadel), x, z, heading (0 south, π/2 east)
  ['ferry-pier', null, -116.5, 40.0, 1.571],
  ['zport-bridge', 'zeelich', 2397.75, 27.51, 2.634],
  ['square-steps', null, -38.5, -18.6, 0.62],
  ['baggage-hall', 'baggage', 8199.8, 5.0, -1.75],
  // POLE-512: Doran's resting rod by the harbour shed, a travel board's posts (Hamalayi). (Zeelich #29's awning struts,
  //  1 cm thick, do not show at the play camera: tests/pole512.mjs only)
  ['pole-rod', null, -115.4, 46.0, -1.571],
  ['pole-board', 'hamalayi', 4306.0, 76.0, 0.371],
];
for (const [pass, q] of [['before', '&signface512=old&pole512=old'], ['after', '']]) {
  const dir = path.join(OUT, pass); fs.mkdirSync(dir, { recursive: true });
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(600000);
  await open(page, '?nocine' + q);
  await menu(page, 'new');
  for (const [name, room, x, z, a] of VIEWS) {
    const r = await page.evaluate(([room, x, z, a]) => {
      const G = game, h = G.hero;
      for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
      if (room) G.enterRoom(room, { x, z, a }, true, true); else G.exitRoom({ x, z, a }, true, true);
      h.angle = a; if (G.camRig.lba) G.camRig.lba.init = false;
      G.step(1.5);
      // (the frame's draws and triangles, shadow pass included: the same before and after, or the change added draws)
      const ri = G.renderer.renderer.info; ri.reset(); G.renderer.render();
      return { room: G.room?.id || 'citadel', x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), calls: ri.render.calls, tris: ri.render.triangles };
    }, [room, x, z, a]);
    await page.screenshot({ path: path.join(dir, name + '.png'), type: 'png' });
    console.log(pass, name, JSON.stringify(r));
  }
  await browser.close();
}
