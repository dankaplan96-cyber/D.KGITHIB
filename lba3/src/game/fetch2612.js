// FETCH-2612 (the owner, 26.12: "the journal: what to get, and from whom"): a goal that needs a thing says who has it, in
// the order the things happen. The jar of chapter 5 is Brosk's: before he has given it, the line sends to him, not to the
// water. `?fetch2612=old`: the lines as before.
import './text/fetch2612.js';

export const FETCH2612 = typeof location === 'undefined' || !/[?&]fetch2612=old\b/.test(location.search);
