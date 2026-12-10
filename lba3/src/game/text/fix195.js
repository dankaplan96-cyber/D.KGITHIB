// FIX-195 (docs/lba-maturity/FIX-195.md): a pilot tester's chapter 11 stuck point (the Water Gardens' latches) and the
// lessons taken game-wide. New keys only (fx_*); no existing line changed. Short, plain lines in the speaker's voice; the
// toasts are Twinsen's own thought.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- chapter 11, the Water Gardens (P195)
  // the water's readout after a change: the shares, then which way to go (never "steady, steady, steady" alone)
  fx_flow: '(The water: gardens {g}, kiln {k}, sea {s}. {d})',
  fx_d_tap: 'The copper tap takes it all.',
  fx_d_stuck: 'All of it goes over into the sea.',
  fx_d_shut: 'Every gate is shut: it all goes over into the sea.',
  fx_d_gate: 'The gardens could take more.',
  fx_d_gardens: 'The gardens could take more.',
  fx_d_sea: 'Some of it still spills into the sea.',
  fx_d_kiln: "The kiln's leat takes too much.",
  fx_d_kilnDry: "Corvin's wheel has stopped.",
  // the gardens' gauge with some water but less than enough
  fx_gaugeL_low: "(The gardens' gauge: {g}, still below the green band.)",
  // the splitter board in the tunnel: the pointer to the two latches outside
  fx_board: "(The splitter board: three gates under a sprout, a flame and a wave. Gardens {g1}, kiln {g2}, sea {g3}. Only the gardens' gate has a wheel down here. Rods run up from the other two, through the roof, to latches outside.)",
  // the water first reaches the board: the teach
  fx_tw_board: "Water at the board. Only the gardens' gate has a wheel down here. The other two must be worked from outside.",
  // Corvin, his wheel turning again: he goes back to his kiln
  fx_co_back: "It's turning again! Right, back to my floats.",
  // Wenna, while the water is not shared yet: what is wrong with it now
  fx_we_gate: "A trickle, no more. Is the gardens' gate down there open all the way?",
  fx_we_sea_0: "Still dry. Hear the spillway? The sea's still getting some of it.",
  fx_we_sea_1: "Still dry. Hear the spillway? The sea's getting a third of it.",
  fx_we_sea_2: "Still dry. Hear the spillway? The sea's getting half of it.",
  fx_we_kiln: "Corvin's leat is roaring. The kiln's getting half of it.",
  fx_we_kilnDry: "Water! But Corvin's wheel has stopped dead. He needs a little too.",
  fx_we_shut: "Every gate shut? It's all going over into the sea.",
  fx_we_latch: "The kiln's gate and the sea's have no wheels. Their latches are across the channel: the red arms, one on the post over the leat, one on the pier past the spillway. Give them a knock with that ball.",
  fx_we_rule: "My grandmother's rule: the gardens get their gate wide open, the kiln half, the sea nothing.",
  // the hint ladder's later rungs (toasts)
  fx_hint_2: "The kiln's and the sea's gates: their red latches are across the channel, up here in the gardens. The ball can reach them.",
  fx_hint_3: 'Each ball hit drops a latch a notch: open, half, shut. Gardens full, the kiln half, the sea none.',
  // the objective's sub-line and its stars
  fx_sub_latches: "Set the kiln's and the sea's gates at their latches outside",
  fx_sub_rule: 'Gardens open, kiln half, sea shut',
  fx_mk_kiln: "Kiln's latch", fx_mk_sea: "Sea's latch",
});
