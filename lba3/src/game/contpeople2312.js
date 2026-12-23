// CONTPEOPLE-2312 (registry row 461, docs/lba-maturity/CONTPEOPLE-2312.md): Continue on Principal Island. Its people wear
// models that are fetched only for the island, and their stories ask for them once he is in play (story/p68.js fetchCast,
// story/ch17entry.js fetch, principal68s3.js with principal68s7.js): about a second after the picture had gone, 53 to 58
// people were built in view, 43 of them in one frame (0.39 to 0.77 s). Now a load that puts him there fetches the same
// models under the loading picture, beside whatever else it does, and the picture stays for the first three frames of
// play. The stories are untouched: their own asking finds the models there, so the people are built in the first of
// those frames. A model that fails or is slow keeps him WAIT_MS at most; its person comes later, as before.
// And while a load's picture is up no key, button or stick does anything: until the save was applied they worked the title
// menu under it, and after that Twinsen. One held as the picture goes does nothing until it is let go and pressed again.
// `?contpeople=old`: as before.
import { loadPolys } from './characters.js';

export const CONTPEOPLE = typeof location === 'undefined' || !/[?&]contpeople=old\b/.test(location.search);
export const WAIT_MS = 8000, FRAMES = 3;

// the models asked for only once he is there, by the room a save stands in (tests/contpeople2312.mjs holds the list to
// what the stories ask for)
export const LATE = [[/^p68/, ['fcloneOld', 'p68Brannoc', 'p68Merrow', 'p68Hessa', 'p68Lio', 'p68Pember', 'p68Edrin', 'p68Corvel', 'p68Mayor', 'p68Envoy', 'p68Esmer',
  'groboW1', 'groboW2', 'groboW3', 'bunnyKid1', 'bunnyKid2', 'spheroW1', 'spheroW2', 'spheroW3', 'spheroKid1', 'spheroKid2', 'groboKid2']]];
export const lateModels = (s) => (CONTPEOPLE && LATE.find(([re]) => re.test(s?.room || ''))?.[1]) || null;

// resolves once they are here, or have failed, or WAIT_MS have gone; never rejects. → 'here' | 'late'
export function latePeople(names, load = loadPolys, ms = WAIT_MS) {
  let t = 0;
  const cap = new Promise((r) => { t = setTimeout(() => r('late'), ms); });
  return Promise.race([Promise.resolve().then(() => load(names)).then(() => 'here', () => 'late'), cap]).finally(() => clearTimeout(t));
}

// the next paint, or at once with the tab in the background, where none comes: the load goes on there, and once he is back
// the picture waits for its frames as always
export const paintSeen = (paint) => new Promise((r) => {
  if (document.hidden) { setTimeout(r, 0); return; }
  const away = () => { if (document.hidden) done(); }, done = () => { document.removeEventListener('visibilitychange', away); r(); };
  document.addEventListener('visibilitychange', away); paint().then(done);
});

// the keys under a load's picture. frame(input) after each input.update(): → true once it has nothing left to hold back
export class PicKeys {
  constructor() { this.up = true; this.last = true; this.dead = new Set(); this.sticks = [true, true]; }
  // the picture goes: what came in since the last frame still belongs to it
  lift() { this.up = false; }
  frame(I) {
    const ax = I.padAxes;
    if (this.up || this.last) {
      this.last = this.up;
      this.dead = new Set(I.now); I.now.clear();
      I.rawTap = I.padAction = I.padMapTap = false; I.wheelSteps = 0; I.mouse.dx = I.mouse.dy = 0; I.touchCam.dx = I.touchCam.dy = 0;
      I.mouse.left = I.mouse.right = I.mouse.mid = false;   // (a button held over: its let-go is no click)
    } else for (const a of this.dead) if (!I.now.delete(a)) this.dead.delete(a);
    if (this.dead.has('padmap')) I.mapT = -1;   // (the pad's map button: its let-go would be the press)
    // a stick held over: nothing until it has been let go to the middle
    for (const k of [0, 1]) {
      if (this.up || !this.sticks[k]) { if (this.up) { this.sticks[k] = !!(ax[2 * k] || ax[2 * k + 1]); ax[2 * k] = ax[2 * k + 1] = 0; } continue; }
      if (ax[2 * k] || ax[2 * k + 1]) ax[2 * k] = ax[2 * k + 1] = 0; else this.sticks[k] = false;
    }
    return !this.up && !this.dead.size && !this.sticks[0] && !this.sticks[1];
  }
}
