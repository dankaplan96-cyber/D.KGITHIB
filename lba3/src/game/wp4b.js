// WORLD-POLISH 0ב (12.12.2026, docs/world-polish.md "אי המדבר"; the owner's brief docs/world-polish/DESERT-CH4-REPAIR.he.md
// §1–4): Desert Island's way from the ferry to the School of Magic, worked through as a player walks it. Read once, at load;
// each part on by default, each with its own switch back (?wp4b=old turns them all back):
//
//   face    ?wp4face=old    The pool's mask (LBA2's "high façade", body 43, by the dormitory) kept the School's stone face
//                           after the School moved to S28 (15.11): the same face twice on the island, one with no door.
//                           A plain stone façade now, the dormitory's, with its star; the face is the School's alone.
//   cem     ?wp4cem=old     The cemetery the School is reached through (LBA2's scene 61): the valley south of the face,
//                           from the original's numbers (tools/worldscore/ref/desert.json): its two gateways (bodies
//                           54/61–63), the gravestones (58), the tomb (57), the obelisk (56), the leaning red tree (59/60).
//   school  ?wp4school=old  Three School spaces you walk between (LBA2's 28, 27, 33): the stone foyer by the face's door
//                           (honour roll, waiting bench, the way into the hall), the hall as it was (Hougo, the pearl), and
//                           the practice room through the hall's arch on the teacher's dais (a worn line, targets the ball
//                           knocks over, a lever that sets them up again).
//   town    ?wp4town=old    Port Ludo read from the quay: the ticket window at the pier's head, the dry fountain in the old
//                           square with the bowls' score on it (each read); the old ticket board's line points to the window.
//
// Stage 2 (the rest of the island, chapter 5; Appendix A §5–6, Appendix B §B):
//   hac     ?wphac=old      The Hacienda: the bar is open (its board: OPEN) and the guest house was "nailed shut"; now its
//                           wing is under repair: its sign REPAIRS, its line, new planks stacked by its door.
//   cond    ?wpcond=old     The condenser hall's door: once Kesh has dug it out (chapter 5), Kesh's patch on the old
//                           rusted leaf: a blue-painted sheet bolted over it and a fresh plank brace.
//
// Our own geometry and words; the places come from the original's numbers only.
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || ''); } catch { return new URLSearchParams(''); } })();
const ALL = Q.get('wp4b') !== 'old';
const on = (k) => ALL && Q.get(k) !== 'old';
export const WP4B = { face: on('wp4face'), cem: on('wp4cem'), school: on('wp4school'), town: on('wp4town'), hac: on('wphac'), cond: on('wpcond') };
// the School's three rooms (wizards.js builds them; regions.js registers every id of WIZARD_ROOMS)
export const SCHOOL_ROOMS = new Set(['schoolfoyer', 'school', 'schooltrain']);
