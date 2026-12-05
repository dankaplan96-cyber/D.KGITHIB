// The Water Gardens' water (chapter 11, N2), as pure functions of the flags: no game state, no imports, so node can
// table-test every setting (tests/gardens-flow.mjs). story/ballastra.js uses them (gardensFlow was there before FIX-195).
//
// The copper tap sits on the main before the splitter board: open, it takes everything into the kiln's leat. Shut, the
// water goes round the old bypass to the board, or, with the bypass seized, has nowhere to go but over into the sea.
// The board shares it by its gates (0 shut, 1 half, 2 open). Solved: the gardens full (2/3), the kiln steady (1/3).

export function gardensFlow(f) {
  const g = [f.bl_g1 ?? 0, f.bl_g2 ?? 2, f.bl_g3 ?? 2];
  if (!f.bl_tapShut) return { gardens: 0, kiln: 1, sea: 0, tap: true };
  if (!f.bl_bypass) return { gardens: 0, kiln: 0, sea: 1, stuck: true };
  const n = g[0] + g[1] + g[2];
  if (!n) return { gardens: 0, kiln: 0, sea: 1, shut: true };
  return { gardens: g[0] / n, kiln: g[1] / n, sea: g[2] / n };
}
export const sharedFlow = (f, fl = gardensFlow(f)) => !!f.bl_tapShut && !!f.bl_bypass && fl.gardens >= 0.6 && fl.kiln >= 0.25 && fl.kiln <= 0.45;

// FIX-195 (P195, a pilot tester stuck over an hour on "gardens steady, kiln steady, sea steady"): what is still wrong
// with this water, one thing at a time, in the order a player can act on it. null when shared.
//   tap      the copper tap is open: it takes it all
//   stuck    the bypass is seized: it all goes over into the sea
//   shut     every gate shut: the same
//   gate     the gardens get too little and their own gate (the tunnel's wheel) is not open all the way
//   sea      some still goes over into the sea (its latch, outside)
//   kiln     the kiln's leat takes too much (its latch, outside)
//   kilnDry  the gardens are full but Corvin's wheel gets nothing: the kiln needs a little
//   gardens  (not reached with whole gates: kept so every unsolved setting has a word)
export function flowMiss(f, fl = gardensFlow(f)) {
  if (fl.tap) return 'tap';
  if (fl.stuck) return 'stuck';
  if (fl.shut) return 'shut';
  if (sharedFlow(f, fl)) return null;
  if (fl.gardens < 0.6 && (f.bl_g1 ?? 0) < 2) return 'gate';
  if (fl.sea > 0.02) return 'sea';
  if (fl.kiln > 0.45) return 'kiln';
  if (fl.kiln < 0.25) return 'kilnDry';
  return 'gardens';
}
