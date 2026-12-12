// HEAD-613 (GAR-613's open rows: people at work stops whose head, snout, ear or trunk stays inside the thing they work at
// — a counter, a box, a hull, an awning, a well's frame — which the head's capped lift (workhands.js headGuard) cannot
// clear, because the stop itself is placed wrong). The fix is at each stop: its standing spot moved back or aside, or
// turned, so the head is clear while the hands still reach the thing. walkers.js setRound reads this; `?head613=old`
// keeps every stop where GAR-613 left it (docs/lba-maturity/HEAD-613.md; tests/gar613.mjs).
export const HEAD613 = typeof location === 'undefined' || !/[?&]head613=old\b/.test(location.search);
// HEAD-613 part 2 (row 323): the four stops no stop change could clear, fixed by moving the PROP (the person's look kept):
// Fennick's heat box off the watch house wall onto a stand of its own (zeelife.js HEATBOX, story/zeelife.js fen_box), the
// shop's and the quay house's heat posts out from under the awning and the eave (town.js HEAT613B, walkrounds.js
// brix_warm, marda_warm, felix_warm), Gurt's check on the hull a step out and turned (roomlife.js GURT613B).
// `?head613b=old`: all four as before.
export const HEAD613B = typeof location === 'undefined' || !/[?&]head613b=old\b/.test(location.search);

// Each stop's change, in the stop's own frame after its arm's-length spot is found (walkers.js setRound): `b` m back from
// the thing, `s` m to the right (as the worker faces it), `t` rad turned (to the left). Found by tests/gar613.mjs SEARCH=1
// (the least change, smallest first, that takes every head point out of what is drawn once the pose is in, the working
// hand still on the thing and the pose not stood down).
const FIX = {
  'mrbazoo@baz_till': { s: 0.3 },            // (his head in the till's counter: along it, toward the U's open side)
  'rollo@rollo_ask': { t: -0.25 },           // (his head in the ticket counter: turned a little along it)
  'dot@dot_peer': { s: 0.15, t: 0.5 },       // (her head under the well's frame: beside its post, turned in to the rim)
  'zr_yarra@yar_stall': { b: 0.1 },          // (her head in the stall's front: a hand's width back)
  'tavi@tavi_shelf': { b: 0.1, t: 0.25 },    // (his head in the shelf: back and turned)
};
export function head613Stop(who, s) {
  const f = HEAD613 && FIX[who + '@' + s.id];
  if (!f || s._h613) return;
  s._h613 = true;
  const a = s.a, b = f.b || 0, sd = f.s || 0;
  s.x += -Math.sin(a) * b + Math.cos(a) * sd; s.z += -Math.cos(a) * b - Math.sin(a) * sd; s.a = a + (f.t || 0);
}
