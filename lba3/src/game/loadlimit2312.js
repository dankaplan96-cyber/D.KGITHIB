// LOADLIMIT-2312 (registry row 462, docs/lba-maturity/LOADLIMIT-2312.md): an area drawn from a layout file (seven of
// Zeelich's isles, LBA1's asylum and the temple's maze) is part of the game whether its file has come or not. One request
// that failed at the start left the area out for the session; a save made there then stood on Citadel, and the next autosave
// kept him there. Now the file is asked for until it comes, with a pause that grows. The start waits for the first try alone,
// as before (one with no answer is given up after 20 s: that held it for good). Whoever goes there waits for the file behind
// the loading picture: not there after ASK_MS of nothing or LONG_MS in all, a load goes back to the menu, its save as it was
// (main.js startContinue), and a journey or a door leaves him where he is.
//   layout(url, got)    asks for it; got(json) when it is here. → the first try is over
//   needed(url, here)   behind a card: asked for afresh at once, and waited for; → here()
//   tellWith(fn)        fn(true) every second of that wait, fn(false) at its end: the card's words (main.js ArriveCard.slow)
// `?loadlimit=old`: as before.
export const LOADLIMIT = typeof location === 'undefined' || !/[?&]loadlimit=old\b/.test(location.search);
export const ASK_MS = 25000, LONG_MS = 60000, DEAD_MS = 30000;
const PAUSE = [400, 1200, 3000, 6000, 12000, 20000];
const open = new Set(), bells = new Set();   // (the files still asked for; what ends a pause, or a try with no answer yet)
let asks = 0, heard = 0, tell = null;   // (asks: how often someone came to wait; heard: the pieces of these files that came)
export const tellWith = (fn) => { tell = fn; };

// one try → { json }, or { no } (the file is not there), or { bad } (it came and is not such a file), or {}
async function once(url, ms) {
  const ac = new AbortController(), cut = () => ac.abort();
  let tm = setTimeout(cut, ms); const on = () => { clearTimeout(tm); tm = setTimeout(cut, DEAD_MS); };
  bells.add(cut);
  try {
    const r = await fetch(url, { signal: ac.signal });
    bells.delete(cut); on(); heard++;
    if (!r.ok) return { no: r.status >= 400 && r.status < 500 && ![408, 425, 429].includes(r.status) };
    const rd = r.body.getReader(), dec = new TextDecoder();
    let s = '';
    for (let q; !(q = await rd.read()).done;) { on(); heard++; s += dec.decode(q.value, { stream: true }); }
    return { json: JSON.parse(s + dec.decode()) };
  } catch (e) { return { bad: e?.name === 'SyntaxError' }; } finally { clearTimeout(tm); bells.delete(cut); }
}
export const layout = (url, got) => new Promise((first) => {
  open.add(url);
  (async () => {
    for (let i = 0, bad = 0, n = asks; ; i++) {
      const r = await once(url, 20000 * Math.min(3, i + 1));
      if (r.json) { got(r.json); return; }
      if (r.no || (r.bad && ++bad > 3)) return;
      first();
      if (n === asks) await new Promise((ok) => { const go = () => { clearTimeout(tm); bells.delete(go); ok(); }, tm = setTimeout(go, PAUSE[Math.min(i, PAUSE.length - 1)]); bells.add(go); });
      if (n !== asks) { n = asks; i = -1; }   // (someone waits for it now: from the short pauses again)
    }
  })().catch((e) => console.warn('layout', url, e)).finally(() => { open.delete(url); first(); });
});

export async function needed(url, here) {
  asks++; for (const f of [...bells]) f();
  let at = performance.now(), n = heard, still = 0, all = 0, sec = 0;
  while (!here() && open.has(url) && still < ASK_MS && all < LONG_MS) {
    await new Promise((r) => setTimeout(r, 200));
    const t = performance.now(), d = Math.min(t - at, 3000); at = t; all += d;   // (a gap counts 3 s at most: the computer slept)
    if (n !== heard) { n = heard; still = 0; } else still += d;
    if (all >= sec + 1000) { sec = all; tell?.(true); }
  }
  tell?.(false);
  return here();
}
