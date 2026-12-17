// TEMPLE-613: the sealed door in the Temple of the Dark Monk on Celebration (story/temple613.js). English only.
// Every line here is a read (narration: no voice).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // (CELEB-165: Baldino's word in chapter 3, voiced; the one pointer to the temple from the main story)
  t6_bal_hint: "The Wannies knew it long before me. They carved it under Celebration's summit, in the Dark Monk's temple, beside a door nobody has opened.",
  t6_p_set: 'Set the fragment',
  it_t6_frag: 'Seal Fragment', itd_t6_frag: 'A quarter of a dark stone seal, a turquoise line running through it. It belongs over a door in the Temple of the Dark Monk, on Celebration.',
  it_t6_medal: 'Fifth Medallion', itd_t6_medal: 'The turquoise medallion from the panel behind the sealed door. Warm in the hand, like a cup somebody just put down.',

  // ---- the four panels on the back wall
  t6_mural_1: '(First panel. Two suns over two worlds. Between the worlds, small figures hold up a single thread.)',
  t6_mural_2: '(Second panel. A hooded figure on a mountain of cloud, a crowd carved kneeling below. Someone has since chiselled the hood\'s face away.)',
  t6_mural_3: '(Third panel. A sleeper curled inside a round stone. Over the stone, a winged shape keeps watch.)',
  t6_mural_4: '(Fourth panel. A door, and four hands reaching in from four shores, each with a piece of one circle. Under it: "What was parted opens together.")',

  // ---- the reader's lectern
  t6_lectern_1: '(The reader\'s page, in a careful old hand: "The door behind me keeps the fifth panel, the one we did not read aloud.")',
  t6_lectern_2: '("Its seal was broken in four and sent four ways, so that no one hand could open it.")',
  t6_lectern_watch: '("One stayed with the watchers on their broken tower, under what fell.")',
  t6_lectern_hotel: '("One was left among the vases where Otringal\'s guests take their tea. Nobody ever asked for it back.")',
  t6_lectern_hall: '("One went up into the snows of the other world, to the lamps beside a blue stone.")',
  t6_lectern_cave: '("One lies on the other world\'s first island, in the cave of the beast, under dust that fingers only stir. That one waits for a wind.")',
  t6_lectern_all: '(The reader\'s page again. Four ways out, and all four pieces have come back.)',
  t6_lectern_end: '(The reader\'s page. Somebody should add a line: the door is open.)',

  // ---- the sealed door
  t6_door_shut: '(A slab of granite fills the doorway. Four round sockets in the lintel above it, all empty. It does not move.)',
  t6_door_wait: '(The slab holds. {n} of its four sockets are still empty.)',
  t6_door_set1: '(The fragment turns once in its socket and settles. Behind it, a dull turquoise glow wakes. {n} of four.)',
  t6_door_set: '(Each fragment finds its own socket and settles. {n} of four glow now.)',
  t6_door_open: '(The last fragment settles. Somewhere in the wall a counterweight lets go, and the slab rises into the lintel.)',

  // ---- behind it: the fifth panel
  t6_end_1: '(Behind the slab, no room at all. Only a fifth panel, cut deeper than the others and never touched by a chisel.)',
  t6_end_2: '(The hooded figure is gone from this one. The sleeper has woken inside her stone, and the winged shape has folded its wings beside her.)',
  t6_end_3: '(All round them stand small figures from both worlds, holding the thread between them. None of them is kneeling.)',
  t6_end_4: '(Under it: "Wake her gently." The turquoise medallion in the panel comes away in the hand, as if it had been waiting to.)',
  t6_end_after: '(The fifth panel. The sleeper awake, the wings folded, nobody kneeling. "Wake her gently.")',

  // ---- the four fragments
  t6_watch_find: '(Under the lip of the fallen dome, where the grass never grew: a quarter of a dark stone disc, a turquoise line running through it.)',
  t6_hotel_look: '(On the top shelf, beside the vases: a piece of dark stone on a small brass stand. The card says "Lost property. Unclaimed ten years: yours, if you can reach it.")',
  t6_hotel_knock: '(The ball clips the stand. The stone skips off the shelf and lands on the floor, unbroken.)',
  t6_hotel_take: '(A quarter of a dark stone disc, a turquoise line running through it. Nobody in the lobby looks up.)',
  t6_hall_find: '(At the end of the altar step, among the spare wicks: a quarter of a dark stone disc. A tag in a monk\'s hand: "Left by a pilgrim from the other world. For whoever comes asking about a door.")',
  t6_cave_look0: '(A hollow in the terrace, full of shell dust as fine as flour. Something flat lies under it. Fingers only stir it deeper.)',
  t6_cave_look: '(Shell dust as fine as flour, and something flat under it. Fingers only stir it deeper. A good gust of wind would not.)',
  t6_cave_blow: '(The dust lifts off in one grey sheet. In the hollow lies a piece of dark stone, a turquoise line running through it.)',
  t6_cave_take: '(A quarter of a dark stone disc, still warm from the gust.)',
  t6_cave_dig: '(It takes both hands and both sleeves. Under the dust: a quarter of a dark stone disc, a turquoise line running through it.)',

  // ---- the journal (only once the lectern is read)
  t6_title: 'The Sealed Door',
  t6_j_watch: 'A fragment with the watchers on their broken tower, under what fell',
  t6_j_hotel: 'A fragment among the vases where Otringal\'s guests take their tea',
  t6_j_hall: 'A fragment in the snows of Twinsun, by the lamps beside a blue stone',
  t6_j_cave: 'A fragment in Tralu\'s cave on Citadel Island, under dust that waits for a wind',
  t6_j_door: 'Set all four over the sealed door in the Temple of the Dark Monk',
});
