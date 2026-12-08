// SOFTLOCK-VK613 (the tester Vkurbs on itch, v229): two places he fell into and could not get out of. Each fixed at its
// cause, on by default; nothing here is saved, and an old save standing in either place loads and walks out.
//   ?gallery613=old     Chapter 3, the crystal galleries: with all three sets of stones up, their row walls the chasm off
//                       from 0.55 m short of the start cliff to 0.3 m short of the far one, and the one stair of ledges
//                       up is north of it. A fall south of the row (off the stones, off either shelf's south half) had
//                       no way up. A second stair of ledges, against the start cliff south of the row, to the start
//                       shelf (underground.js buildGallery). It leads to the start side only: nothing of the crossing
//                       is skipped.
export const GALLERY613 = typeof location === 'undefined' || !/[?&]gallery613=old\b/.test(location.search);
//   ?schoolpit613=old   Desert Island, the School of Magic: the pit of rock in front of the classroom was walled off by
//                       an unseen rail 1.1 m over the classroom's floor, so only 0.3 m over the teacher's dais beside it
//                       (he walked off the dais into the pit) and under a jump from the classroom or the stair's foot.
//                       The pit's rocks were one solid he was never to stand on: down in it, its push and the classroom's
//                       held him, and took him in under the classroom's floor. Now an unseen wall over the rail rises
//                       out of any jump's reach along the whole edge, open only where a rough stair of four steps comes
//                       up from the pit to the classroom (its sides closed the same way); every rock heap is too high to
//                       come down on (a jump onto the one by the back wall fell through it, stuck); the pit's floor
//                       is its rubble's top, 1.3 m up (wizards.js buildSchoolRoom). The pit is a place he can walk
//                       down into and back up from.
export const SCHOOLPIT613 = typeof location === 'undefined' || !/[?&]schoolpit613=old\b/.test(location.search);
