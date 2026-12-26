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

// SHOPPICS-2412 (row 538; `?shoppics=old`): the small pictures of the shops' goods drawn then too, one a task, by the call
// the shop makes (itemlook.js thumb, which keeps them). Each is read back from the graphics card and packed as an image:
// Pippa's stall opened with seven at once, 30 of its 42 ms at a laptop's speed. Only while the game loads, at the title
// and, for a player who went on sooner, behind the black of a door or one every tenth of a second while a talk is open (a
// shop opens out of one): never in play. A shop opened before that draws what is missing as it opens, as before (never an
// empty box).
// The goods of every counter (main.js SHOP, story/shops.js stock, story/arsenal.js shopItems, story/islandpeople.js sell),
// by their look, Pippa's first (tests/shoppics2412.mjs compares this list with them); the coin beside the prices is 64 px.
export const SHOPPICS = STAGEWARM && !(typeof location !== 'undefined' && /[?&]shoppics=old\b/.test(location.search));
export const SHOP_LOOKS = [['coin', 64], 'potion', 'flask', 'clover', 'blowgun', 'darts', 'penguin', 'lantern', 'honey', 'ticket', 'tea', 'cell', 'pcell', 'laser', 'blowtron', 'line', 'lens', 'coin'];
const talking = () => globalThis.game?.state === 'dialog';
const black = () => { const G = globalThis.game; return !!G && (!!G._loadingAreas || !!G.trans?.held); };   // (main.js: a place being loaded; the new scene made ready behind the black)
export async function shopPics(stage, quiet = () => true) {
  const left = SHOP_LOOKS.map((k) => (Array.isArray(k) ? k : [k, 128])), out = { ms: [], black: 0, talk: 0 };
  while (left.length) {
    await task(12);
    if (stage.thumbs.has(left[0].join('@'))) { left.shift(); continue; }   // (a shop has drawn it meanwhile)
    if (!quiet()) {
      if (black()) out.black++;
      else { await task(88); if (!talking()) continue; out.talk++; }
    }
    const [k, px] = left.shift(), t = performance.now();
    if (stage.thumb(k, px)) out.ms.push(+(performance.now() - t).toFixed(1));
  }
  return out;
}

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
  if (SHOPPICS) shopPics(stage, quiet).then((r) => { out.shop = r; }, () => { /* drawn as the shop opens, as before */ });   // (SHOPPICS-2412: not waited for)
  return out;
}
