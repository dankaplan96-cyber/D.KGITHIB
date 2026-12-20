// UI-613 (the user, 8.12: "a UI/UX round with clutter cleanup"; "a UI hierarchy, an integrated interface; marginal
// details not needed for success go into the menu; instructions as pop-ups"). docs/lba-maturity/UI-613.md has the
// tiers, the table of every element and what was left to ask. What this switch turns on:
//  1. Nothing said twice in the goal panel: while the opening's step panel (#tip) names the step, the goal panel shows
//     the goal only; a "Next:" step whose words the headline already says is left out (hud.js objective()). The steps
//     stay whole in the pause menu, the Holomap and the journal.
//  2. Messages (#toast) never lie over the goal panel: they sit under it while they would meet (hud.js _toastPlace),
//     and step aside under the pause menu and its screens (css).
//  3. The goal arrow rests while the opening's own marker points the way (one pointer at a time).
//  4. A phone held sideways (short, touch): the step panel clear of the stick, the prompt under the hero and not on
//     him, the pause menu in two columns so every button is on the screen; touch targets at least 40 px (css).
//  5. One look for the HUD's boxes in the LBA HUD (one ground, one edge, one padding): css, body.ui613.
// Nothing is saved. `?ui613=old`: the interface as it was (the class is not set, the rules above do not run).
export const UI613 = typeof location === 'undefined' || !/[?&]ui613=old\b/.test(location.search);
if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('ui613', UI613);
// UI-613 part 2 (the user approved UI-613.md's "ask the user" 1 to 3, 8.12). `?ui613b=old`: as part 1 left them.
//  1. The opening's step panel keeps its goal and leaves out the key line while the prompt under him offers the same
//     thing ("W Talk" once, in the prompt): tutorial.js stepKeys.
//  2. The Modern HUD on touch: no minimap (the map button opens the Holomap; Settings' Minimap row is not shown there),
//     the behaviour row right of the stick, not on it (css; hud.js mapTick, main.js syncSettingsUI).
//  3. A phone held sideways: Settings' choices 40 px high; the page scrolls (css).
// Nothing is saved: every save loads into either.
export const UI613B = typeof location === 'undefined' || !/[?&]ui613b=old\b/.test(location.search);
if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('ui613b', UI613B);
// SUITE-1912b (tests/display.mjs on the local agent's Windows machine: the pause menu's bottom at 604 px in an 800×600
// window): in a window 481-640 px high (800×600; a 1366×768 laptop's browser less its bars) the pause screen ran 644 px
// tall here, Save & Quit at the window's edge and the version line under it; text set a few pixels taller pushed the
// menu off. Its spacing is tightened there (css: body.s1912b). Nothing is saved. `?suite1912b=old`: as before
export const S1912B_UI = typeof location === 'undefined' || !/[?&]suite1912b=old\b/.test(location.search);
if (typeof document !== 'undefined' && document.body) document.body.classList.toggle('s1912b', S1912B_UI);

// the words that carry a line's meaning, lower case: four letters or more in Latin script (not "the", "for", "and"),
// three or more in Hebrew
const words = (s) => String(s || '').toLowerCase().replace(/\(\s*\d+\s*\/\s*\d+\s*\)/g, ' ').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > (/^[a-z\u00c0-\u024f]/.test(w) ? 3 : 2));
// does `head` already say what `step` says? Three of the step's words at least stand in the headline and one at most
// does not ("Nearest left: the valve room on Citadel" says "Citadel: the valve room (Mira)"; "Free the water cart on
// the cistern lift" does not say "Unload the cart at the cistern"). In Hebrew a word may carry a one-letter prefix
// on one side: "בסיטדל" holds "סיטדל".
export function saysAlready(head, step) {
  const H = words(head), S = words(step);
  if (S.length < 3 || !H.length) return false;
  const inHead = (w) => H.some((h) => h === w || (h.length === w.length + 1 && h.endsWith(w)) || (w.length === h.length + 1 && w.endsWith(h)));
  const n = S.filter(inHead).length;
  return n >= 3 && S.length - n <= 1;
}
