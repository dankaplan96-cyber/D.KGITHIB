// STUTTER-2212 (docs/lba-maturity/STUTTER-2212.md): the item viewer (game/itemlook.js: a small WebGL renderer of its own)
// made ready under the loading screen. It was made on its first use — the first inventory, shop or found object of a
// session — and compiled its shader programs there and then, each one waited for: about half a second in one frame.
// Now: the renderer is made in a task of its own while the game loads; the programs are compiled by the driver in the
// background (three's compileAsync: nothing waits for them); once they are ready each is drawn once, a task each. A
// viewer opened before that waits for what is missing, as before. No picture is kept: the thumbs are made as they were.
// Only under the loading screen and at the title (`quiet`): where the driver is slower than the player, the draws still to
// come are left out (`left`); each is then drawn first where it is first shown, its program already compiled.
// `?stutter2212=old` (or `=old-stage`): made on its first use, as before.
const Q = typeof location !== 'undefined' ? (/[?&]stutter2212=([\w,-]+)/.exec(location.search)?.[1] || '') : '';
export const STAGEWARM = Q !== 'old' && !Q.split(',').includes('old-stage');

// The looks whose materials between them use every program the 137 looks do (17, itemlooks2212.js's
// models among them; counted in the running game. tests/stutter2212b.mjs counts again: a new kind of material not
// covered here fails it)
export const WARM_LOOKS = ['kettle', 'protect', 'jar', 'l165b_drum', 'bl_label', 'ball', 't6_frag', 'strip', 'coin', 'crystal', 'c17pipe'];

const task = (ms = 0) => new Promise((r) => setTimeout(r, ms));
export async function warmStage(stage, quiet = () => true) {
  if (!STAGEWARM || stage.r) return null;
  const out = { init: 0, compile: 0, ready: 0, draws: [], left: 0 };
  await task();
  let t = performance.now();
  if (!stage.init()) return null;
  out.init = Math.round(performance.now() - t);
  await task();
  t = performance.now();
  const ms = WARM_LOOKS.map((k) => stage.model(k));
  stage.pivot.clear(); stage.pivot.add(...ms);
  const p = stage.r.compileAsync(stage.scene, stage.cam);   // (the programs are asked for here; the promise: all linked)
  stage.pivot.clear();
  out.compile = Math.round(performance.now() - t);
  await p;
  out.ready = Math.round(performance.now() - t);
  const c = document.createElement('canvas'); c.width = c.height = 16;
  for (const [i, k] of WARM_LOOKS.entries()) { await task(30); if (!quiet()) { out.left = WARM_LOOKS.length - i; break; } t = performance.now(); stage.draw(k, 0, c); out.draws.push(+(performance.now() - t).toFixed(1)); }
  return out;
}
