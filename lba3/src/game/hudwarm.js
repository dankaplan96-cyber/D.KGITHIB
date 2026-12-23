// FIGHTLABEL-2312 (docs/lba-maturity/FIGHTLABEL-2312.md, registry row 455): the weapon's label painted once under the
// loading screen. Its strip of weapons opens for the first time in the middle of a fight (a throw while the ball is out, or
// the first swap), and Chrome's graphics process then built the program that draws the rings round its signs: 86 to 98 ms,
// the game's own picture waiting behind it; the page's search for the font of the fist's sign (8 to 21 ms) came with it.
// Now a copy of the label, its strip open and with every sign, is painted while the game loads, and taken away again.
// With it a copy of the weapon selector's ring: its dashed circle built one of 79 to 118 ms at the first opening.
// It has to be painted for real: Chrome builds nothing for what is hidden, covered or fully clear. So it lies over the
// loading picture, clear to one part in 500 (as the loading pictures themselves wait: css #load-art .sl), at the label's
// own size and pixel ratio. No click reaches it, nothing reads it aloud.
// `?fightlabel=old`: drawn first where it is first shown, as before.
export const HUDWARM = typeof location === 'undefined' || !/[?&]fightlabel=old\b/.test(location.search);

const CSS = 'position:fixed;right:0;bottom:0;width:640px;height:72px;max-width:100vw;overflow:hidden;pointer-events:none;z-index:60;opacity:0.002;will-change:opacity';
const BLIND_MS = 1500;    // (a browser that cannot say when it was painted: two frames, then this)
const LAST_MS = 20000;    // (never painted, a window in the background: given up)

const frame = () => new Promise((r) => requestAnimationFrame(r)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
// when `el` (a block of its own with text) has been shown on the screen, by the browser's own word (Element Timing)
function shown(el, name) {
  if (typeof PerformanceObserver === 'undefined' || !PerformanceObserver.supportedEntryTypes?.includes('element')) return null;
  el.setAttribute('elementtiming', name);
  return new Promise((r) => { const o = new PerformanceObserver((l) => { if (l.getEntries().some((e) => e.identifier === name)) { o.disconnect(); r(true); } }); o.observe({ type: 'element' }); });
}

// `make()`: the copies to paint, `mark(copies)`: the text in them that is waited for. Resolves with the ms it lay there and
// whether the browser said it was painted
export async function warmHud(make, mark = ([el]) => el) {
  if (!HUDWARM || typeof document === 'undefined') return null;
  const box = document.createElement('div'), t = performance.now();
  box.id = 'hudwarm'; box.setAttribute('aria-hidden', 'true'); box.inert = true; box.style.cssText = CSS;
  let painted = false, last = 0;
  try {
    const els = make().filter(Boolean), seen = shown(mark(els), 'hudwarm');
    box.append(...els); document.body.append(box);
    if (seen) painted = await Promise.race([seen, new Promise((r) => { last = setTimeout(r, LAST_MS, false); })]);
    else { await frame(); await frame(); await wait(BLIND_MS); }
  } finally { clearTimeout(last); box.remove(); }   // (nothing of it is left to go off in play)
  return { ms: Math.round(performance.now() - t), painted };
}
