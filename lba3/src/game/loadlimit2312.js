// LOADLIMIT-2312 (registry row 462, docs/lba-maturity/LOADLIMIT-2312.md): a limit on every loading picture. A request that
// is never answered held the picture for good (a kit, the geometry bake, an island's layout: a bare fetch) or for about
// three minutes (a model: fetchretry.js's four tries). Now a picture stays while something is coming; when nothing at all
// has come for QUIET_MS (a kit: KIT_QUIET, fetchretry.js) he gets in with what is there, and the rest follows: a person's
// model as POLY-RETRY's late ones do (characters.js lateModel), a kit for the next area that asks. What cannot be left out
// is asked for until it comes, with a pause that grows (fetchretry.js jsonNeeded):
//   the list of the models and Twinsen's own hold the start; after ASK_MS of nothing the box says so and offers Retry
//   an area's layout (Zeelich's isles, LBA1's rooms) does not hold it: the title comes, and whoever goes to that area waits
//   for it then (needed). Not there after ASK_MS of nothing or LONG_MS in all: a load goes back to the menu, its save as
//   it was (main.js startContinue); a journey or a door leaves him where he is
//   beat(bytes)         something came (each piece of every transfer read here: jsonOf, bytesOf; and the kits', fetchretry.js
//                       kitRetry, which has an end of its own: KIT_QUIET). A line that only drips, less than DRIP in the
//                       time asked about, counts as nothing; a file that is whole always counts
//   untilQuiet(p, o)    → 'here' | 'late'; never rejects. o.quiet: ms with nothing new; o.most: ms in all
//   watchStart(o)       the start's own: the seconds waited once it is slow, the box while a NEEDED file does not come
//   sayFrom(say)        a loading card's: say(s) each second from TELL_MS on, s since the card came; → stop
//   NEEDED, HOLD        the files still asked for until they come; those of them the start waits for
//   needed(url, here)   behind a card: such a file asked for afresh at once, and waited for; → here()
// One clock for the whole line, not one a file: a file that waits its turn behind others is not a file that does not come.
// `?loadlimit=old`: as before.
export const LOADLIMIT = typeof location === 'undefined' || !/[?&]loadlimit=old\b/.test(location.search);
export const QUIET_MS = 8000, MOST_MS = 30000, TELL_MS = 10000, ASK_MS = 25000, LONG_MS = 60000, DEAD_MS = 30000;
export const DRIP = 16384;
export const NEEDED = new Set(), HOLD = new Set();
// (what ends a pause between two tries, or a try with no answer yet: fetchretry.js. asks: how often that was done)
export const bells = new Set();
export let asks = 0;

let beats = 0;
// (the whole line for the kits' own end, fetchretry.js kitRetry: a kit that waits its turn behind a cast's models is not one
//  that never comes. bytes: what came; at: when the last piece did)
export const line = { bytes: 0, at: -Infinity };
export const beat = (bytes = 0) => { beats += bytes || DRIP; line.bytes += bytes; line.at = performance.now(); };

// the ms with nothing new since it was made. A gap between two looks counts 3 s at most (the computer slept)
export function quietClock() {
  let at = performance.now(), n = beats, still = 0, all = 0;
  return {
    look() { const t = performance.now(), d = Math.min(t - at, 3000); at = t; all += d; if (beats - n >= DRIP) { n = beats; still = 0; } else still += d; return still; },
    get all() { return all; },
  };
}
export function untilQuiet(p, { quiet = QUIET_MS, most = Infinity } = {}) {
  return new Promise((res) => {
    const C = quietClock(), done = (how) => { clearInterval(tm); res(how); };
    const tm = setInterval(() => { if (C.look() >= quiet || C.all >= most) done('late'); }, 250);
    Promise.resolve(p).then(() => done('here'), () => done('here'));
  });
}

export async function needed(url, here) {
  asks++; for (const f of [...bells]) f();
  for (const C = quietClock(); !here() && NEEDED.has(url) && C.look() < ASK_MS && C.all < LONG_MS;) await new Promise((r) => setTimeout(r, 200));
  return here();
}

export function sayFrom(say) {
  if (!LOADLIMIT) return () => {};
  const t0 = performance.now(), tm = setInterval(() => { const s = performance.now() - t0; if (s >= TELL_MS) say(Math.round(s / 1000)); }, 1000);
  return () => clearInterval(tm);
}

// → stop(). o.say(s): s seconds since the page was opened, each second from TELL_MS of waiting on; o.ask(files): ASK_MS of
// nothing with something the start waits for still missing; o.back(): it comes after all
export function watchStart({ say, ask, back }) {
  if (!LOADLIMIT) return () => {};
  const C = quietClock();
  let asked = false;
  const tm = setInterval(() => {
    const still = C.look(), box = HOLD.size > 0 && still >= ASK_MS;
    if (box && !asked) ask([...HOLD]); else if (asked && !box) back();
    asked = box;
    if (!box && C.all >= TELL_MS) say(Math.round(performance.now() / 1000));
  }, 1000);
  return () => { clearInterval(tm); if (asked) back(); };
}

// a response's bytes, each piece a beat. A transfer that stops half way (nothing on the whole line for DEAD_MS) is given up
export async function bytesOf(r, stop = null) {
  beat();
  if (!r.body?.getReader) { const b = new Uint8Array(await r.arrayBuffer()); beat(); return b; }
  const rd = r.body.getReader(), parts = [], C = quietClock();
  let n = 0, dead = false;
  const tm = setInterval(() => { if (C.look() >= DEAD_MS) { clearInterval(tm); dead = true; if (stop) stop(); else rd.cancel().catch(() => {}); } }, 1000);
  try { for (;;) { const { done, value } = await rd.read(); if (done) break; beat(value.length); parts.push(value); n += value.length; } } finally { clearInterval(tm); }
  if (dead) throw new Error('the transfer stopped');
  beat();
  const out = new Uint8Array(n);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
// (a response without a body to read in pieces: whole, as before)
export const jsonOf = async (r, stop) => (r.body?.getReader ? JSON.parse(new TextDecoder().decode(await bytesOf(r, stop))) : r.json().finally(() => beat()));
