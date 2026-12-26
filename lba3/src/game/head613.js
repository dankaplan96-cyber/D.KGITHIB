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
// HEAD-SPREAD (row 357): the stops HEAD-613 left open, and the placement paths that never passed setRound (story marks,
// cast rounds, the islands' and the Hamalayi's indoor people: headSpot below). `?headspread=old`: as HEAD-613 left them.
export const HEADSPREAD = typeof location === 'undefined' || !/[?&]headspread=old\b/.test(location.search);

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
// HEAD-SPREAD (row 357): the stops HEAD-613 left open (its "kept" rows, its "not done" list), the same frame and the same
// search (tests/head-spread.mjs SEARCH: the least change that takes the head out once the pose is in, the hand no farther
// off). A key is `who@stop` (a round's stop id; an indoor person's piece name; a cast round's stop id). On a stop FIX has,
// it comes after FIX's change.
const SPREAD = {
  // (Mr Bazoo's reach to the fruit table, baz_back, left as it was: the one stop that clears his trunk is at the edge
  //  of his reach, worked in one played run and stood down in the next)
  'rollo@rollo_ask': { b: 0.5, t: 0.15 },    // (his snout in the ticket counter's window as he came in: half a metre back, the hands still on the top)
  // (Delve's snout in the mine face's slope as he knelt; his mate's stop at the same face is 0.65 m off his, and the two
  //  shoved apart into the slope when both were there: a short step back, aside from the mate and turned, hands on the rock)
  'pf_miner2@m2_mine': { b: 0.2, s: -0.3, t: 0.3 },
  // the Orchard's press house: no free spot at his barrels or crates, Zett stands on the floor's first free spot, 0.6 m
  // from the back wall and facing it (story/isleslife.js spotIn's last resort), and his bend (tinker) put his face in the
  // wall; now a little off it, turned, reaching (`anim`: the work at the moved spot)
  'il_zett@floor': { b: 0.45, s: -0.3, t: -0.3, anim: 'reach' },
  // Mosquibee's meadow: the keeper and her tenders, their faces in the hive and the bed as they knelt (the great hive's
  // tinker, bz_great, left as it was: no stop the game keeps him on clears it)
  'mb_bzzra@bz_hive': { b: 0.3, s: -0.3, t: 0.45 },
  'mb_tend1@t1_bed': { b: 0.3, t: 0.45 },
  'mb_tend2@t2_bed': { b: 0.2, t: -0.45 },
};
// a story mark (story/index.js refreshCast: the chapter's place for a person), `who@chapter:anim`, near `at` (world x, z)
const MARKS = {
};
// MOLEARM-2412 (row 532): stops a Wannie's hands were counted at while his arms' joints sat inside his robe, a forearm's
// width in from the arms he is drawn with (characters.js moleDef); the joints where the arms are, the same frame.
// Each in reach as it stands, so no last step up to the thing (as SPREAD's). `?molearm=old`: none of these
const MOLEARM = typeof location === 'undefined' || !/[?&]molearm=old\b/.test(location.search);
const MOLE = {
  // (the lane's drinking fountain: put before the bowl he had to bend over it to bring his right hand to the middle, his
  //  chest in the bowl and the can out of sight; beside it, that hand in line with the bowl, the can hangs at its rim)
  'garrick@gar_tap': { b: -0.14, s: 0.6 },
  'garrick@gar_tend': { t: 0.2 },            // (his snout in a tulip's cup when he knelt a little less bent: turned, he always kneels so, and beside it)
  'dg_dig@dig_eat': { s: 0.2 },              // (at the very end of the kitchen's table, his right hand past it: a hand's length along it)
  // the gas works: the gauge-reader's snout in the holder's post, the fitter's in the pump's and in the holder's
  'ug_gauge@ga_holder2': { b: 0.1, t: 0.5 },
  'ug_fitter@fi_pump': { b: 0.1, s: 0.15 },
  'ug_fitter@fi_holder': { t: -0.6 },
};
const move = (s, f) => {
  const a = s.a ?? 0, b = f.b || 0, sd = f.s || 0;
  s.x += -Math.sin(a) * b + Math.cos(a) * sd; s.z += -Math.cos(a) * b - Math.sin(a) * sd; s.a = a + (f.t || 0);
};
export function head613Stop(who, s) {
  const k = who + '@' + s.id, f = HEAD613 && FIX[k], f2 = HEADSPREAD && SPREAD[k], f3 = MOLEARM && MOLE[k];
  if ((!f && !f2 && !f3) || s._h613) return;
  s._h613 = true;
  if (f) move(s, f);
  // (a stop of this table is in reach as it stands, checked as the game plays it: the last step up to the thing, which
  //  a single frame with nothing in reach starts and the stop then keeps for good, walkers.js stepTick, would put the
  //  head back where it was)
  if (f2) { move(s, f2); s.noStep = true; }
  if (f3) { move(s, f3); s.noStep = true; }
}
// the same for a stop placed by a path that never passes setRound (roomlife.js castStops and StoryRounds.stops, the
// indoor people's spotIn in story/isleslife.js and story/hamlife.js): `key` the stop's id or the piece's name. `ok(x, z)`:
// the path's own test of a place (free, walkable, clear of the door and the looks); a moved place that fails it is not
// taken (the stop stays). Returns s.
export function headSpot(who, key, s, ok = null) {
  const f = HEADSPREAD && SPREAD[who + '@' + key];
  if (!f || !s || s._h613) return s;
  const q = { x: s.x, z: s.z, a: s.a };
  move(q, f);
  if (ok && !ok(q.x, q.z)) return s;
  s._h613 = true; s.x = q.x; s.z = q.z; s.a = q.a; s.noStep = true;   // (noStep: as head613Stop's)
  if (f.anim) s.anim = f.anim;
  return s;
}
// a story mark: a moved copy of the chapter's place (the chapter's own object is left as it is), or p itself
export function headMark(who, p, ch) {
  if (!HEADSPREAD || !p || typeof p !== 'object') return p;
  const f = MARKS[who + '@' + ch + ':' + (p.anim || '')];
  if (!f || (f.at && Math.hypot(p.x - f.at[0], p.z - f.at[1]) > 0.6)) return p;
  const q = { ...p, a: p.a ?? 0 };
  move(q, f);
  return q;
}
