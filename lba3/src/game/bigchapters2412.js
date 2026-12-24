// BIGCH-2412 (row 527; the owner's partner and the owner, 24.12: "a chapter is very short; join them, the game will feel
// fuller"; seven, the owner's yes): the nineteen chapters are shown as seven. Display only: the story's own keys,
// numbers and saves are untouched (story/index.js ORDER, NUMBER).
//   A big chapter opens with the large card (its number, its name, and today's name of its first part under it); the
//   parts inside it show their own name alone, smaller and shorter. The save slots and the notebook count by the seven.
//   A base-game save (exp_base) has no Ballastra: its fourth is the fifth here. ?bigch=old: as before.
import { t } from './i18n.js';
import './text/bigchapters2412.js';
export const BIG = typeof location === 'undefined' || !/[?&]bigch=old\b/.test(location.search);

// each big chapter's parts: the story's chapter keys, and the epilogue's own three (ch17entry.js, ch18trial.js, ch19.js)
export const BIGS = [
  ['well', 'project', 'zeelich'],
  ['dig', 'steam', 'pass', 'observatory'],
  ['evacuation', 'council'],
  ['throttle', 'ballastra', 'balances', 'survey'],
  ['network', 'shell', 'core', 'home'],
  ['c17', 'c18'],
  ['c19'],
];
const at = (key) => BIGS.findIndex((g) => g.includes(key));
// the number shown for a part, in the campaign the flags play
export function bigNumber(key, f) { const i = at(key); return i < 0 ? 0 : i + 1 - (f?.exp_base && i > 3 ? 1 : 0); }
export const partTitle = (key) => t(/^c1[789]$/.test(key) ? key + '_title' : 'chapter_' + key);
// the part a save stands in: past the end of the main story its flags say which of the later ones is open
export const partOf = (key, f) => (key !== 'home' ? key : f?.c19_on ? 'c19' : f?.c18_on ? 'c18' : f?.c17_council_open ? 'c17' : key);
// "2. The Dig" for the notebook's list
export const pageTitle = (key, f) => { const n = bigNumber(key, f); return (n ? n + '. ' : '') + partTitle(key); };
// the card as a part begins
export function bigCard(g, key) {
  const i = at(key), first = i < 0 || BIGS[i][0] === key, name = partTitle(key);
  if (!first) { g.hud.chapterCard('', name, '', true); return; }
  const n = bigNumber(key, g.flags);
  if (i < 0 || BIGS[i].length < 2) g.hud.chapterCard(n ? t('chapter_n', { n }) : '', name);
  else g.hud.chapterCard(t('chapter_n', { n }), t('bc_' + (i + 1)), name);
}
