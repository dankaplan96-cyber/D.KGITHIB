// CONTQUICK-2412 (registry row 489, docs/lba-maturity/CONTQUICK-2412.md): Continue on a busy or slow PC.
// Under a load's picture the title's world, or the game that was paused, was moved and drawn every frame, unseen: more than
// half of what the page did in that time. So the picture stood for 6 to 10 s where 3 were needed, and on Principal Island it
// could go (after 8 s, whatever has come: contpeople2312.js) before the island's people were there: 43 to 53 of them were
// then built in one frame, in view (0.47 to 0.68 s).
//   title   the world behind is neither moved nor drawn while the picture covers it whole: Game.frame, `covers` below
//   people  people whose models come late all the same are built a few a frame: latepeople2412.js
// `?contquick2412=old`: all as before; `old-title`, `old-people`: that step alone.
const Q = typeof location === 'undefined' ? '' : new URLSearchParams(location.search).get('contquick2412') || '';
const old = (k) => Q.split(',').some((v) => v === 'old' || v === 'old-' + k);
export const QUICK = { title: !old('title'), people: !old('people'), left: 0 };   // (left: frames left out)

// a loading picture that is up or coming in, not clearing; and one that hides all of what is behind it
export const up = (el) => !!el && !el.classList.contains('hidden') && !el.classList.contains('leave');
export const covers = (el) => up(el) && +getComputedStyle(el).opacity > 0.999;
