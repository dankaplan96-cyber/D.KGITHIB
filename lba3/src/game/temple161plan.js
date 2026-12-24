// ROOMS-161 (ORDER-161 step 2; REF-160 section 2): the Temple of Bù's floors at LBA2's size, as data. Each room is a grid of
// 0.867 m cells (64 × 64 for the three big floors: 55.5 m a side, LBA2's), a height per cell in 0.434 m layers. The
// heights are our own reading of our own diagrams (captures/ref-160/plan_N.png, REF-160: "darker squares stand higher"),
// read cell by cell (the grey's level; the labels' specks smoothed out), then edited by hand below (PATCH): the doors
// LBA2 opens with its door actors cut through, the cart ride's ways (LBA2 rides them) made into stairs he walks, what
// the specks left. Nothing of LBA2's bricks, meshes, pictures or words: a height per square, as the plans show it.
//   chars: '.' nothing (the dark void outside the temple's halls), '0'…'9' 'a'…'p' layers 0…25
//   planRows(id) → the patched rows; planGrid(id) → { H (rows of layers, −1 void), NI, NJ, wall(layer) }
import { D1812, DOOR1812 } from './desert1812plan.js';   // (DESERT-1812 b: the park's door)
export const CELL = 0.8672, LAYER = 0.4336;
const LAYERS = '0123456789abcdefghijklmnop';
const RAW = {  S10: [
    'lllllllllllllllllllllllllllllll97.................kkkkkkkkkkkkkf',
    'llgggggggggggggggggggggggggggggifedcba98775442....ke9999999dddkf',
    'lfggggggggggggggggggggggggggggggfedcba98765442....keaaaaaaaaaaai',
    'lfggggggggggggggggggggggggggggggfedcba98765442....k9aaaaaaaaaaai',
    'lfgggffffffllllllllllllllllllll97.................k9aaaaaaaaaaai',
    'lfgggffffffl999999999bbe99ggg9d97.................k9aaa99999aaai',
    'llgggliffffl999999999bbe99ggg9d97.................k9aaa99999aaai',
    'jlgggiiffffl9999999.faa999aaa9d...................k9aaa99999aaai',
    'jdfffdllllll9999999ffaa999aaa9d...................k9aaa99999aaai',
    'jdeeedke999999999999999999aaa9d...igggkkkkkkkkkkkkk9aaa99aaaaaai',
    'jdeeedke999999999999999999aaa9d...g55555555555599999aaa99aaaaaai',
    'jdeeedk9999999999.fff99999aaa9d...g56666666789aaaaaaaaa99aaaaaai',
    'jdeeedk99999f9999.fff.d999aaa9d...g56666666789aaaaaaaaa9faaaf99i',
    'jdeeedk9999ff9999.f99dd9bbaaa9d...c56666666789aaaaaaaaa9faaaf99i',
    'jdeeedk9999999999.f99999bbaaa9d...c56665555555599999aaa9faaaf99i',
    'jnggfdk9999999999.f9aaaaaaaaa9d...c9666dccccccdbbbbfaaa9iaaajnei',
    'jnggfdk9999999999.f9aaaaaaaaa9d...c96666666666666585aaa5daaa2221',
    'jieeedk9999999999ff9aaaaaaaaa9d...c966666666666665859995d9992221',
    'jdeeedk99ddddddddd9faaa9999999d...ca66666666666665858885d8882221',
    'jdeeedk99d24456789aaaaa9999999d...ca66655555556665857775d7772221',
    'jdeeedk99d24456789aaaaa9999999e00.cn66655ccc556665556665d6662221',
    'jdeeedk99d24456789aaaaa9999999d...c566655555556666666665d5552221',
    'jieeedk99dddddddddddaaa9999999d...c56666666666666666666594442221',
    'jnggfdh9999999999negeea9999999d...g56666666666666666666594442221',
    'jieeedk999999999999faaa9999bb9d...g5666666666655555b666592222221',
    'jieeedk999999999999faaa9999bb9d...g55555555666555555666592222221',
    'jieeedk999999999999faaa9999999d...idddddi55666555555666592222221',
    'jdeeedk999999999999faaa9999999d...d9ggg9d55666555855666592222221',
    'jdeeedk999999999999faaa9999999d...d9ggg9d99666555855666592222221',
    'jdeeedkdddddddddddgieneiffffffidddd9aaa9d99666555855666592222221',
    'jieeedk999999999..g9aaa9bb9999999999aaa9d99666555855666592222221',
    'jieeedk9..........g9aaa9bbee99aaaaaaaaa9d996665558556666a4421111',
    'jdeeedk9..........g9aaa999ee99aaaaaaaaa9d99666555855666592221111',
    'jdeeedk9..........g9aaa9999999aaaaaaaaa9d99666555855666592221111',
    'jdeeedk9..........gdaaa9999999aaa9999999d55666555855666592221111',
    'jdeeedk9..........gneeb9999999aaa99iddddd55666555555666592221111',
    'jieeedk9..........gdaaa9999999aaaf955555d55666555555666594441111',
    'jieeedk...........gdaaa9999999aaaaaa9876666666666666aa75d4441111',
    'jnggedkgggggggggggl9aaa9999999aaaaaa98766666666666666665d5551111',
    'jieeedddl99999ddd999aaaf999999aaaaaa98766666666666666665d6661111',
    'jieeeeeeeeecbaaaaaaaaaaaaaa999aaa9955555d555555555555555d7771111',
    'jieeeeeeeedcbaaaaaaaaaaaaaa999aaa99dddddd555775555555555ea881111',
    'jdeeeeeeeedcbaaaaaaaaaaaaaa999aaa9999999d555555555555555d9991111',
    'jdddddddl999999999999999aaa999aaa9999999igggggggggggggggiaaa1111',
    'jliiiiiiidddddddddddddd9aaa999aaa9999999ge999999999999999aaadddd',
    'll....................d9aaa999aaa9999999ge9aaaaaaaaaaaaaaaaa999d',
    '......................d9aaaaaaaaa9999999g99aaaaaaaaaaaaaaaaa999d',
    '......................d9aaaaaaaaa9999999g99aaaaaaaaaaaaaaaaa999d',
    '......................d9aaaaaaaaa9999999g99aaa99999999999aaa999d',
    '......................d99999999999999999g99aaa99999999999aaa999d',
    '......................d99999999999999999g99aaa999999aa999aaa999d',
    'feelllllllllllliggggggggggggggggggggggggi99aaa99999999999aaa999d',
    'ffg99bb9999bb99d6666666aa66666666666daaaaaaaaa9999aia9999aaa999d',
    'f99999999999999d6...................daaaaaaaaa9999aia9999aaa999d',
    'ffee99999999999d6...................daaaaaaaaa9999aaa9999aaa999d',
    'ifee99999999999ddddddddddddddddddddddaaaaaa99999999999999aaa999d',
    '99999999999999999999999999999999999aaaaaaaa99999999999999aaa999d',
    '99999999999999999999999999999999999aaaaaaaa99999999999999aaa999d',
    '999999999999999ddddddddddddddddddddddaaaaaa99999999999999aaa999d',
    'ifee99999999999d6...................daaaaaaaaaaaaaaaaaaaaaaa999d',
    'ffee99999999999d811.................daaaaaaaaaaaaaaaaaaaaaaa999d',
    'ff9999999999999d6...................daaaaaaaaaaaaaaaaaaaaaaa999d',
    'ffgddddddddddddd6...................daaaa9999999999999999999999d',
    '66666666666666666...................dddddddddddddddddddddddddddd',
  ],
  S11: [
    'ooooooooooooooooooooooooooooooooooollllllllllllllllllllllllllllj',
    'odddddddddddddddddddddddddddddcccoohhhgggghhgggghhgggghhgggggggp',
    'odddddddddddddddddddddddddddddcccjhhhhhhhhhhhhhhhhhhhhhhijkllnop',
    'odddddddddddddddddddddddddddddcccjhhhhhhhhhhhhhhhhhhhhhhijklloop',
    'odddcccccccicccccccciccccccdddcccjhhhhhhhhhhhhhhhhhhhhhhijkllnop',
    'odddciiiiiilcciiiiiiicccccidddcccjhhhkkkkkkkkkkkkkkkkkkkkkkkkkko',
    'odddiiccccccccccccccccccchidddcccjhhhkgggggggggggggggggggggggggg',
    'oddddddddddddddddddddcccchldddcccjhhhkg......10.................',
    'oddddddddddddddddddddcccclldddcccjhhhkg.........................',
    'oddddddddddddddddddddiiiiiidddcccjhhhkg.........................',
    'odddicccccccccccccdddccccccdddcccjgggkg.........................',
    'odddcccccccccccccidddcccccidddcccjfff.g...................i.....',
    'odddccciiiiiiiiiiiddddddddddddcccjeeeiiiiiiiiiiiiiiiiiiiiii.....',
    'odddcccihcccccccfdddddddddddddccccdddccccca9888775444321119.....',
    'odddcccihccccccffeddddddddddddccccdddccccca9888775444321118.....',
    'odddcccicddccccceecccccceecdddccccdddccccca9888775444321118.....',
    'odddccilcddccccccccccccceecdddccccdddc111111111111111111118.....',
    'oddddddddddddddddddddddddddddddddddddc111111111111111111118.....',
    'oddddddddddddddddddddddddddddddddddddc111111111111111111118.....',
    'ppdddddddddddddddddddddddddddddddddddce11111111111111111118.....',
    'epppppppppidddpppppppppppppppppppppppie94444444411111111119.....',
    '.........iiddd......................iie11111111411111111118.....',
    '.........i.ddd........................e77211111411111111118.....',
    '.........i.ccc........................e77221111411111111118.....',
    '.........i.ccc........................e88221111411111111118.....',
    '.........i.aaa........................e88221111411111111118.....',
    '.........ig999ge......................e77211111411111111118.....',
    '.........if9998e......................e77411111411111111119.....',
    'iiiiiiiiiih9998eeeekkkkkkka...........e11111111411111111118.....',
    'iddddcca9999998822222222222...........e94444444411111111118.....',
    'iddddcca9999998822222222222...........e11111111111111111118.....',
    'iddddcca9999998822222222222...........e11111111111111111118.....',
    'idddj8889998oooo22222222222...........e11111111111111111118.....',
    'idddi8889998o777ppppppppppa...........e11111111111111111118.....',
    'idddiff89998o.........................e11119888888888888888888..',
    'idddiffd9998o.........................e11118..............8.....',
    'idddi8889998o.........................e11118..............8.....',
    'idddiccc9998o.........................e22228..............8.....',
    'idddiccc9998o.........................e33338....................',
    'idddiccc9998o.........................ea4448....................',
    'idddiccc9998o.........................ea444c....................',
    'idddi8889998o.........................ea444a....................',
    'idddiff89998o.........................ea444a....................',
    'idddiffa9998o.........................ea444a....................',
    'idddi8889998o................eeeeeeeeeea444a....................',
    'idddj8889998o................kkaaaaaaaaa444a....................',
    'idddggc89998o................ea444444444444a....................',
    'idddggc89998o................ea444444444444a....................',
    'idddggc89998o................ea44c555c44444a....................',
    'idddggda9998o................eg445777544444a....................',
    'idddggc89998o................eg445777544444a....................',
    'idddccc89998o................ea445777544444a....................',
    'idddccc89998o................ja44c555c44444a....................',
    'icccccc99998o...............jja444444444444a....................',
    'icccccc89998o...............8ea444444444444a....................',
    'iaaa88889998o................ea444444444444a....................',
    'i99999999998o...............eea444444444444a....................',
    'i99999999998o...............4caaaaaacaaaaaac7...................',
    'i99999999998o..............................77...................',
    'i88888888888o...................................................',
    'i888ooooooooo...................................................',
    'i888o...........................................................',
    'i888o...........................................................',
    'keeeo...........................................................',
  ],
  S12: [
    'ppppppp............f7.......................pppppppppppppppppppp',
    'pjjjjjpcccccccffffff7.......................pjjjjjnnnnjjjjpjnnjp',
    'pjjjjjp6677666666667a.......................pjjjjjnnnnjjjjpjnnjp',
    'pj666jpppppppppppppppppppppppppppppppppppppppjjjjjjkkjjjjjpjjjjp',
    'pj666jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjpjjjjp',
    'pj666jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjp',
    'pjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjp',
    'ppppppppppppppppppppjjjjjjjjjjjjjjjjjjpppppjjjjjjjjjjjjjjjjjjjjp',
    '..c33.77.........7777....555h............epjjjjjjjjjjjjjjjjjjjjp',
    '.cc33fff.................444k............3pjjjjjjjjjjjjjjjjjjjjp',
    '.9553fff.................444k............3pjjjjjjjjjjjjjjjjjjjjp',
    '.9553fff.................444k.............pjjjjjjjjjjjjjjjjjjjjp',
    '.944333...............444444k.............pjjjjjjjjjjjjjjjjjjjjp',
    '.933.....99999999999..444444k.............pjjjjjjjjjjjjjjjjjjjjp',
    '9933.....99999999999..444444k.......ffffkkpppppppppppppppppppppp',
    '77.......99999999999..444kkkk.......f22222222222222222222222222b',
    '.........9999999999b..444k..........f22222222222222222222222222b',
    '.........9999999999765444k..........f22222222222222222222222222b',
    '.........9999999999765444k..........f22222222222222222222222222b',
    '.........9999999999765444k..........f22222222222222222222222222b',
    '.........9999999999b..444k..........f22222222222222222222222222b',
    '.........99999999999..444k..........f222222cbbb5555555bbbc22222b',
    '.........99999999999..444k..........f222222b5555555555555b22222b',
    '.........99999999999..444k..........f222222b5555555555555b22222b',
    '.9.....77.............444k..........h222222b5555555555555b22222b',
    '.9997.fff.............444k..........h22222255555555555555522222b',
    '.95533fff.............444k..........h22222255555555555555722222b',
    '.95533fff5333333333335444ccc........hhhhhhh55555555555554322222b',
    '.943333333333333333334444ccc........haaaaah55555555555554322222b',
    '.944333444444444444444444ccc.......hhaaaaah55555555555554322222b',
    '.9443334444444444444444444j.........haaaaah55555555555555722222b',
    'hhh33334444444444444444444j.........888888887655555555555522222b',
    'hhha8894444444444444444446j.........888888887655555555555b22222b',
    'hhha..94444444444664444446j.........888888887655555555555b22222b',
    '.5....944444444cc664444444j.........88888889555555cc55555b22222b',
    '.55...944448844cc444444444j...66....h88888898555558558bbbbbbbbbc',
    '.....994444aa4444444444444j...67....f8888889....................',
    '.....988444aa4444444445556j.........f8888889....................',
    '....5988444aa4444444444444j.........f8888889....................',
    '....c994444884444444444444j.........98888889....................',
    '......94444884444444444444j.........97777773....................',
    '......94444444444444444444j.........96666663...................7',
    '.....994444444664444444444j........7955555588fffffb999999999999a',
    '.....98c774488664444477744j.......fff4444448833377n6633336635f5c',
    '.....988444488844444444444j....999fff4444444333377n66p6666654339',
    '....cc9444448844444447774499999985fff4444444333377n6633336633339',
    '......94444444444444444444444444444444444444333333n6677333333339',
    '......94444444444444444444444444444444444444333377n6633333333339',
    '......94444444444444444444444444444444444444333997n3333333333339',
    '......94444444444444444444444444444444444444337997n533777333333a',
    '.....ccc4444444444444444444444999b9994444444337997n5333333333339',
    '.....cfff4444444444444444444443......4444444337777n5333333333339',
    '.....cjjjjjjjjjjjjjjjjjjjjj4443......4444444333377n3333333333339',
    '......fff.................j4443......4444444333339n3333333333339',
    '..........................j4443322...444444433333333333355533339',
    '..........................j444999b999444444433333333333566653339',
    '..........................j444444444444444443333333333356665333a',
    '..........................j4444444444444444433333333333566893339',
    '..........................j4444444444444444433333333333355533339',
    '.........................9j4444444444444444433333333333333333339',
    '.........................7jjjjjjjjjjj444444455533333333333333339',
    '....................................j444444433333333333333333339',
    '....................................k444444433333333333333333339',
    '....................................ka999999999999a999999999999a',
  ],
  // S127, the well's bottom (REF-160: 7.9 × 7.9 m): a square shaft, a walk round a pit; the pit drops into S10. By hand
  S127: [
    'jjjjjjjjj',
    'j4444444j',
    'j4444444j',
    'j440004 j',
    'j440004 j',
    'j440004 j',
    'j4444444j',
    'j4444444j',
    'jjjjjjjjj',
  ],
  // S114, the spacecraft (REF-160: 16.5 × 18.2 m): its hull on a deck, the entrance stairs on the east. By hand
  S114: [
    '...................',
    '..................2',
    '..................2',
    '..999999999999999.2',
    '..944444444444449.2',
    '..944444444444449.2',
    '..944444444444449.2',
    '..944444444444449.2',
    '..944444444444443322',
    '..944444444444443322',
    '..944444444444443322',
    '..944444444444443322',
    '..944444444444443322',
    '..944444444444449.2',
    '..944444444444449.2',
    '..944444444444449.2',
    '..999999999999999.2',
    '2222222222222222222',
    '2222222222222222222',
    '.......22222.......',
    '.......22222.......',
  ],
};

// ---------------------------------------------------------------- the hand edits, in cells [i (x, west → east), j (z, north → south)]
// ['set', i0, j0, i1, j1, v]           the box (inclusive) to one height (a char, a layer number, or '.')
// ['rampi', i0, j0, i1, j1, v0, v1]    a stair along i: column i0 at v0 … column i1 at v1 (a layer a cell at most)
// ['rampj', i0, j0, i1, j1, v0, v1]    the same along j
// ['clamp', i0, j0, i1, j1, lo, hi]    every non-void cell in the box held between lo and hi
const PATCH = {
  S10: [
    ['set', 19, 29, 22, 29, 'a'],      // Door1/Door2: the inner hall (the ride's dead ends) to the hall south of it
    ['set', 40, 46, 40, 48, '9'],      // the bottom hall to the cart hall (LBA2's ride runs between them; he walks)
    ['set', 56, 36, 58, 36, '3'],      // the waiting zone's stair, its foot down to the low floor by the bridge
    ['set', 10, 19, 10, 21, '3'],      // the stair down to S11: its foot (our stair that "always ended in rock", BU-70)
    ['set', 56, 0, 58, 0, '9'],        // the way in from Temple-Park (LBA2's door at (49.9, 0.4), 3.9 m up)
  ],
  S11: [
    ['rampi', 41, 13, 55, 15, 'c', 1],   // the great hall down to the east floor (the specks of the slope cells evened)
    ['rampj', 11, 22, 13, 27, 'd', 9],   // Door1/Door2: the great hall's south passage down to the south-west hall
    ['rampi', 14, 29, 21, 31, 8, 2],     // the south-west hall down to the passage of the steel doors (on to S12)
    ['set', 1, 54, 3, 54, 'b'],          // the west walk's south end down to the hall
    ['rampj', 1, 59, 3, 63, 9, 'd'],     // the stair up to S10 (south-west, LBA2's "upstairs")
    ['set', 47, 24, 47, 25, 1],          // a gap in the ball traps' ring
    ['set', 5, 0, 7, 0, 'd'],            // the Project's cut from the dig (our door: the great hall's north wall)
  ],
  S12: [
    ['rampi', 17, 17, 22, 19, 9, 4],     // the ship's pad down to the walkway (LBA2's ramp, its slope cells evened)
    ['set', 1, 8, 5, 26, '.'],           // the west side: one long bridge from the upper floor down to the south floor
    ['rampj', 2, 7, 4, 26, 19, 4],       //   (LBA2's lift and its electrified bridge are here: ours is a stepped bridge)
    ['set', 26, 34, 26, 36, 4],          // the steel doors' opening in the east wall (on to S11)
  ],
  S127: [], S114: [] };
// ---------------------------------------------------------------- TEMPLE-163 (ORDER-163, docs/lba-maturity/TEMPLE-163-brief.he.md)
// "The last tour": one switch, `?temple163=old` (and with `?rooms161=old`, which has no grid temple at all): today's
// temple and chapter 4 exactly. On: the old ramp from the great hall's east landing down to the east floor has fallen in
// (the Project's drill: its tremors brought it down), the tour's cart line is the way down, and two small rooms join the
// temple: the catacombs under the east floor (bu_cata) and the tour's old last room at the foot of the snakes' court's
// stair (bu_old). No imports here (story/ reads it): the switch is read from the address as rooms161.js reads its own.
export const TEMPLE163 = typeof location === 'undefined' || !/[?&](temple163|rooms161)=old\b/.test(location.search);
// NOLENS-2312 (the owner, 23.12: "it isn't clear what the lens does; I don't want needless items"; then "take the lens out and
// close the maze"). The lens stays on Ilka's stand: turned to the wall it lights the crack, and that is the step. What it
// showed elsewhere is found by eye. ?rlens=old: carried, as it was. MAZESHUT: the spiked maze (LBA1's room 57) had no part in
// the story and led nowhere: no door to it, not built; a save made in it wakes in the old room. ?bumaze=old
export const NOLENS = TEMPLE163 && (typeof location === 'undefined' || !/[?&]rlens=old\b/.test(location.search));
export const MAZESHUT = TEMPLE163 && (typeof location === 'undefined' || !/[?&]bumaze=old\b/.test(location.search));
if (TEMPLE163) PATCH.S11.push(
  ['set', 38, 13, 56, 15, 1],          // the ramp fallen in: the east floor's level up to the landing's foot
  ['set', 37, 13, 37, 15, 'c'],        // (the landing's lip)
  ['set', 9, 13, 33, 16, 'c'],         // the line's bed along the great hall: one level, a step below the hall's floor
  ['set', 34, 13, 36, 15, 'c'],        // (and across the landing to the lip)
  ['set', 18, 12, 29, 12, 'c'],        // (the tour loop's bed beside the trench, north of the split)
  // (FIX-163: the snakes' court's altar kept its four corner pillars until the drill's kicks: now broken to stumps at the
  //  altar's height, so the court reads at a glance: the guardian, the buttresses, the chime, the latch, the arch)
  ['set', 33, 48, 33, 48, 7], ['set', 37, 48, 37, 48, 7], ['set', 33, 52, 33, 52, 7], ['set', 37, 52, 37, 52, 7],
);
// TEMPLE-163 phase 2 (ORDER-163b; `?temple163b=old`: phase 1 only): the wall between the relief's south bay and the
// hoist's pocket gets a gap in the plan, which temple163b.js fills with a block of the wall's stone till the steam
// chapter's tremor (c5_relief) cracks it open: a side way from the relief down to the staff hoist
export const TEMPLE163B = TEMPLE163 && (typeof location === 'undefined' || !/[?&]temple163b=old\b/.test(location.search));
// the two rooms, by hand (each a floor of one height carved out of the dark; '.' the mass between)
const carve = (NI, NJ, boxes) => { const g = Array.from({ length: NJ }, () => Array(NI).fill('.')); for (const [i0, j0, i1, j1, c] of boxes) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) g[j][i] = c; return g.map((r) => r.join('')); };
// C163, the catacombs (34.7 × 15.6 m): in at the west by the service door; the entrance (safe); the long gallery split
// by a bone-shelf wall into the north walk (sand) and the south walk (the planks); the burial room with the bell; the
// passage; the landing with the Project's ladder up and the door on to the old room (east)
RAW.C163 = carve(40, 18, [
  [0, 8, 1, 9, '2'], [1, 6, 7, 11, '2'], [8, 7, 8, 10, '2'],            // the door, the entrance
  [9, 2, 22, 6, '2'], [9, 10, 22, 14, '2'], [9, 7, 10, 9, '2'],          // the north walk, the south walk, their meeting by the entrance
  [23, 6, 28, 14, '2'], [22, 6, 22, 6, '2'],                             // the burial room (the bell in its south-east corner)
  [29, 7, 31, 9, '2'], [32, 3, 38, 13, '2'], [39, 8, 39, 9, '2'],        // the passage, the landing, the door east
  // (TEMPLE-163 phase 2, The Missing Explorer: the keepers' little room north of the burial room, its door south into it
  //  (it opens from inside), the service way east to the landing behind a painted-over hatch: temple163b.js)
  ...(TEMPLE163B ? [[24, 2, 29, 4, '2'], [26, 5, 26, 5, '2'], [30, 3, 31, 3, '2']] : []),
]);
// O163, the old room (17.3 × 13.9 m): in from the catacombs (west); the stair up to the snakes' court (north); the
// door to the old halls (the maze, east)
RAW.O163 = carve(20, 16, [
  [1, 1, 18, 14, '2'], [0, 7, 0, 8, '2'], [9, 0, 10, 0, '2'], [19, 7, 19, 8, '2'],
]);
PATCH.C163 = []; PATCH.O163 = [];
// which cells are walls (never stood on; drawn to a rim over the floor beside them): by layer, and for S12 where
const WALL = {
  S10: (v) => v >= 17, S11: (v) => v >= 18, S127: (v) => v >= 15, S114: (v) => v >= 9,
  S12: (v, i, j) => (i >= 2 && i <= 4 && j >= 7 && j <= 26) ? v > 19 : v >= 20 || (v >= 13 && v <= 18) || (v === 19 && j > 14),   // (19 is the upper floor in the north, the walls' top in the south)
  C163: (v) => v >= 12, O163: (v) => v >= 12,   // (TEMPLE-163)
};
const lv = (v) => (typeof v === 'number' ? v : v === '.' ? -1 : LAYERS.indexOf(v));
export function planGrid(id) {
  const H = RAW[id].map((r) => [...r].map((c) => (c === '.' || c === ' ' ? -1 : LAYERS.indexOf(c))));
  const NJ = H.length, NI = H[0].length;
  for (const [op, i0, j0, i1, j1, a, b] of PATCH[id] || []) {
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (j < 0 || i < 0 || j >= NJ || i >= NI) continue;
      if (op === 'set') H[j][i] = lv(a);
      else if (op === 'rampi') H[j][i] = Math.round(lv(a) + (lv(b) - lv(a)) * (i1 === i0 ? 0 : (i - i0) / (i1 - i0)));
      else if (op === 'rampj') H[j][i] = Math.round(lv(a) + (lv(b) - lv(a)) * (j1 === j0 ? 0 : (j - j0) / (j1 - j0)));
      else if (op === 'clamp' && H[j][i] >= 0) H[j][i] = Math.max(lv(a), Math.min(lv(b), H[j][i]));
    }
  }
  return { H, NI, NJ, wall: WALL[id] };
}
// ---------------------------------------------------------------- where the rooms stand (no imports here: bu70.js and story/ read it)
// (buhall and butemple keep their places: bu70.js BUHALL_AT, temple.js TEMPLE; the three new rooms in a free row)
export const T161_AT = { buhall: { x: 12900, z: 0 }, butemple: { x: 3830, z: 0 }, bu_ship: { x: 12900, z: -1700 }, bu_craft: { x: 13000, z: -1700 }, bu_well: { x: 13100, z: -1700 } };
export const T161_GRID = { buhall: 'S10', butemple: 'S11', bu_ship: 'S12', bu_craft: 'S114', bu_well: 'S127' };
// (TEMPLE-163: the catacombs and the old room; registered with or without the switch, so a save inside one loads)
export const T163_AT = { bu_cata: { x: 13200, z: -1700 }, bu_old: { x: 13300, z: -1700 } };
T161_GRID.bu_cata = 'C163'; T161_GRID.bu_old = 'O163';
export const T161_ROOMS = Object.keys(T161_AT).concat(TEMPLE163 ? Object.keys(T163_AT) : []);
Object.assign(T161_AT, T163_AT);
// the temple's way in from Temple-Park (REF-160: LBA2's at our desert-local (49.7, −83.8), 17 m south of the park's well);
// its front faces north, toward the well and the gate
// (DESERT-1812 b: in the new temple front's portal at the park's head, reached from its terrace: desert1812plan.js DOOR1812;
//  ?desert1812=old: the old front's, LBA2's own door spot)
export const PARK_DOOR = D1812 ? { ...DOOR1812 } : { x: 49.7, z: -83.8, r: 1.0 };
// a cell (continuous: i + 0.5 is a cell's centre) in the world
export function cellWorld(room, i, j) {
  const r = RAW[T161_GRID[room]], A = T161_AT[room];
  return { x: A.x + (i - r[0].length / 2) * CELL, z: A.z + (j - r.length / 2) * CELL };
}
// TEMPLE-DOORS-1912 (?templedoors=old: the links as they were): every door of the temple leads, and lands him, where
// LBA2's does (the doors sheet, setup/lba2study/doors/temple-doors.jpg: S10 → S11 → S12 → S114, the park, the well)
export const TDOORS = typeof location === 'undefined' || !/[?&]templedoors=old\b/.test(location.search);
// (downstairs' north-east corridor, where the stair from the upper hall now lands, stepped down to the great hall's
//  east landing a layer a cell: the cart line's bed (TEMPLE-163) left its foot two layers above the landing, a drop he
//  could not climb back up)
if (TDOORS) PATCH.S11.push(['rampj', 34, 8, 36, 12, 17, 13]);
// TEMPLELEVER-2212 (the owner, 22.12, at the tour station: "it's all a mess to me, I don't know where to bring the lever
// from"): the switch's lever is big and painted, and glows softly once the cart has rolled off it; the box says where it
// lies; the goal names each step and its place; the bare square where the route board hung says so. `?templelever=old`
export const TLEVER = typeof location === 'undefined' || !/[?&]templelever=old\b/.test(location.search);
// TEMPLEPIT-2212 (the owner, 22.12, in the ship hall: "I fell and got stuck here"): the upper floor by the bridge's head had
// an open shaft of 3 x 3 cells, 5.6 m deep, with no way up (LBA2's lift ran in it; ours has none): it is floor now. The
// rest of the rooms' pockets with no way out: temple161.js pitNet. `?templepit=old`: the shaft open, no net.
export const TPIT = typeof location === 'undefined' || !/[?&]templepit=old\b/.test(location.search);
if (TPIT) PATCH.S12.push(['set', 2, 3, 4, 5, 'j']);
// TEMPLEHALLS-2212 (row 441; templehalls2212.js has the owner's words): the lower hall, a purpose to each part. Here: the
// west hall, 480 m2 that led nowhere (its stair up is choked for good since the temple's doors), is fallen in, down to
// the way from the great hall to the steel doors; the ball run's platform stepped, so he can walk up to its lever.
// `?templehalls=old`: as it was (and without Temple-163 or the temple's doors, which its ways need)
export const THALLS = TEMPLE163 && TDOORS && (typeof location === 'undefined' || !/[?&]templehalls=old\b/.test(location.search));
if (THALLS) PATCH.S11.push(
  ['set', 0, 29, 6, 63, '.'], ['set', 0, 34, 12, 63, '.'], ['set', 7, 29, 7, 33, 9], ['set', 11, 32, 11, 33, 9],
  ['set', 41, 21, 42, 28, 2], ['set', 39, 21, 40, 28, 3],
);
// the spots read before the rooms are built (a door outdoors lands on them)
// (TEMPLE-DOORS-1912: the park's door comes in by the upper hall's west door, at its south end, facing east: LBA2's
//  cell (1, 56), after the step he takes in; ?templedoors=old: the north-east door)
export const T161_SPOT = { park: TDOORS ? ['buhall', 0.6, 56.4, Math.PI / 2] : ['buhall', 57.5, 2.8, 0] };
export const spotOf = (name) => { const [room, i, j, a] = T161_SPOT[name]; return { ...cellWorld(room, i, j), a }; };
export const planRows = (id) => planGrid(id).H.map((r) => r.map((v) => (v < 0 ? '.' : LAYERS[v])).join(''));
// the cells he can walk to from (i, j): steps of a layer at most, no wall, no void
export function reach(G, i, j) {
  const { H, NI, NJ, wall } = G, seen = new Uint8Array(NI * NJ), q = [[i, j]];
  if (H[j]?.[i] == null || H[j][i] < 0 || wall(H[j][i], i, j)) return seen;
  seen[j * NI + i] = 1;
  while (q.length) {
    const [a, b] = q.pop();
    for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = a + da, y = b + db; if (x < 0 || y < 0 || x >= NI || y >= NJ || seen[y * NI + x]) continue;
      const v = H[y][x]; if (v < 0 || wall(v, x, y) || Math.abs(v - H[b][a]) > 1) continue;
      seen[y * NI + x] = 1; q.push([x, y]);
    }
  }
  return seen;
}
