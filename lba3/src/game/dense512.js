// DENSE-512 (the user, 4.12: "no area should be too crowded or too empty: several signs right next to each other makes no
// sense; and the very empty place in Ballastra — add things, in good taste"). docs/lba-maturity/DENSE-512.md.
//   Signs: a junction or a landing keeps one sign per job, and two signs do not stand within SIGN_GAP of each other.
//     - Citadel, where the harbour path leaves the lane: the lane's HARBOUR notice board (story/stands.js cs_board 'lane',
//       readable) stood 3.7 m from the four-arm junction post and 4.1 m from the BRIDGE cart stop; the island's pictogram
//       post (w_sign_harbour, "← Harbour · Ferry to Desert Island") 7 m west said what the board says. The board now
//       stands at the harbour path's start, on its north side 10 m from the junction post (a resident's place keeps the
//       path's mouth itself), its face to the path and the lane; the pictogram post goes (its words are the first line
//       of every one of the board's notices). island.js, citydress.js.
//     - Every Zeelich island (zislands.js api.signs): the landing's direction post is sought SIGN_GAP or more from the
//       departures board (round his landing up to 12 m); where none fits, the landing keeps the board alone. Only
//       Celebration changes: its post (FESTIVAL / THE FIGURE / SHUTTLE) stood 3.3 m from the board; it stands 6.9 m from
//       it now, 4.4 m from where it stood (every other island's post stood 6.8 m or more from its board).
//   Empty: the Water Gardens' west plaza (gardens.js), the first view of the gardens (the gate from the Arch District):
//     21 × 49 m of bare paving. A planted bed with a small tree at the head of the upper basin, two benches looking at
//     the water, herb and ballast pots, a herb trough either side of the gate inside; all off the ways from the gate to
//     the paths, the gauges and the hatch.
// ?dense512=old: the layout before, exactly (nothing is saved; an old save loads into either).
export const DENSE512 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('dense512') !== 'old'; } catch { return true; } })();
// the least distance (m) between two signs that do different jobs at one spot (a post and a board)
export const SIGN_GAP = 5;
