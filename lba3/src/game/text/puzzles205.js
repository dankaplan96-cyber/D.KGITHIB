// PUZZLES-205 (docs/lba-maturity/PUZZLES-205.md; ?puzzles205=1, src/game/puzzles205.js): the lines of the two replaced
// errands. Chapter 4: Doran asleep against Hesk's rope on Port Ludo's pier (story/dig.js). Chapter 5: Brosk wants cool
// water, the pond is warm from underneath, the pump's pipe pours it in cool (story/steam.js). New keys only; the old
// route's lines are untouched. Every spoken line here needs dubbing.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- chapter 4: the rope under a sleeping Doran
  p205_p_ease: 'Ease Out',
  p205_doran_snore: 'Zzz... no boat... no business...',
  p205_tw_asleep: "Doran's dozed off against Hesk's rope. Of course he has.",
  p205_doran_grip: 'Mmf. Five more minutes.',
  p205_tw_tug1: "He's holding on in his sleep. If I yank it, he'll wake up grumpy.",
  p205_doran_grip2: '...the bell... not yet...',
  p205_tw_tug2: 'Gently, then. On tiptoe.',
  p205_doran_woke: "All right, all right! It's yours. I was only using it as a pillow.",
  p205_tw_sneak: 'Easy... easy... There. Sleep well, Doran.',
  p205_doran_dream: 'Mm... I dreamt I was a sail...',
  p205_doran_after: 'Next time, ask. Or bring me a pillow.',

  // ---- chapter 5: cool water for Brosk's shovel
  p205_trader_1: "A shovel? Water first, and cool, mind, not soup. Fill this jar at the oasis.",
  p205_trader_warm: 'Warm? That pond sits on something hot these days. Catch the water before it gets in.',
  p205_fill_warm1: "Brosk said cool. I'll pour it back.",
  p205_fill_warm2: "Warm again. It's the pond's bed that's hot. The water coming in hasn't touched it yet.",
  p205_fill_warm3: "The pump's pipe, then. I'll catch it as it pours in, before the pond warms it.",
  p205_fill_cool: 'Straight from the pipe, before the pond gets to it. Cool.',
  p205_sub_water: 'Fill the jar with cool water',
  p205_how_jar: "Brosk's jar: at the oasis water's edge, press {e} to fill it",   // (not spoken: the jar's how-to; p190_how_jar's 'anywhere along its edge' is no longer true)
});
