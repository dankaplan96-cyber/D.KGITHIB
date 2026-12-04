// Guard for FEEDBACK-REGISTRY row 28 ("Zoé's room too bright": the pump room, PUMPROOM-277, pumproom.js `?pump277=old`):
// the room lit by its own lamps, darker than the flat bright light it had. Here: a new game, the pump room entered (its
// own camera), the picture's mean brightness read from the drawn frame, with the fix and with `?pump277=old`: the room is
// clearly darker now (at most 85 % of the old mean) and still readable (not black: mean over 0.08).
//   SERVE=1 node tests/pumproom-light.mjs
// Evidence: automated runtime only (SwiftShader); a mean of the drawn pixels, not a judgement of the look.
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch();
  await open(page, query);
  await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
  const r = await page.evaluate(() => {
    const G = game;
    for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    G.enterRoom('pumproom', null, true); for (let i = 0; i < 30; i++) G.step(1 / 30);
    if (G.room?.id !== 'pumproom') return { room: G.room?.id || null };
    document.querySelectorAll('#hud, #dialog, #objective').forEach((e) => (e.style.visibility = 'hidden'));
    G.renderer.render();
    const gl = G.renderer.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let s = 0, n = 0; for (let i = 0; i < px.length; i += 16) { s += (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255; n++; }
    return { room: 'pumproom', mean: +(s / n).toFixed(4) };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
const old = await probe('?nocine&pump277=old');
check('1. the pump room is darker than before the fix (mean at most 85 % of the old) and still readable (mean over 0.08)',
  now.room === 'pumproom' && old.room === 'pumproom' && now.mean <= old.mean * 0.85 && now.mean > 0.08, { now, old });
process.exit(done());
