// STUTTER-2212 (docs/lba-maturity/STUTTER-2212.md): the item viewer (game/itemlook.js: a small WebGL renderer of its own)
// made ready under the loading screen. It was made on its first use — the first inventory, shop or found object of a
// session — and compiled its shader programs there and then, each one waited for: about half a second in one frame.
// Now: the renderer is made in a task of its own while the game loads; the programs are compiled by the driver in the
// background (three's compileAsync: nothing waits for them); once they are ready each is drawn once, a task each. A
// viewer opened before that waits for what is missing, as before. No picture is kept: the thumbs are made as they were.
// `?stutter2212=old` (or `=old-stage`): made on its first use, as before.
const Q = typeof location !== 'undefined' ? (/[?&]stutter2212=([\w,-]+)/.exec(location.search)?.[1] || '') : '';
export const STAGEWARM = Q !== 'old' && !Q.split(',').includes('old-stage');

// The looks whose materials between them use every program the 76 looks do (13; counted in the running game,
// tests/stutter2212b.mjs counts again: a new kind of material not covered here fails it)
export const WARM_LOOKS = ['kettle', 'clock', 'ball', 't6_frag', 'strip', 'coin', 'crystal', 'c17pipe', 'protect'];

const task = (ms = 0) => new Promise((r) => setTimeout(r, ms));
export async function warmStage(stage) {
  if (!STAGEWARM || stage.r) return null;
  const out = { init: 0, compile: 0, ready: 0, draws: [] };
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
  for (const k of WARM_LOOKS) { await task(30); t = performance.now(); stage.draw(k, 0, c); out.draws.push(+(performance.now() - t).toFixed(1)); }
  return out;
}
