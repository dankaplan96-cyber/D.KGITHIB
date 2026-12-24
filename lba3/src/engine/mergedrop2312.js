// MERGEDROP-2312 (registry row 470, docs/lba-maturity/MERGEDROP-2312.md): the merged copies of an area's pieces (the draw
// batches and the far batches, drawbatch.js; the shadow batches, shadowcull.js) held every vertex twice in the page's
// memory: in the piece and in the copy, 488 MB of copies after 24 places on Low. three reads such an array once, when it
// sends it to the card. So a copy's array is let go in that very upload (BufferAttribute.onUpload), once the card has it:
// one that was never sent keeps it, and there is no step of its own to pay for.
//   Kept: what is read after the upload. A draw or far batch's positions and index: the talk camera's rays (camera.js
//   segHit512), three's own rays (a batched piece is off the rays' layer, so its batch answers for it), the lamps' search
//   (lightlamps.js) and the boxes drawcull.js works out when it first asks.
//   A shadow batch keeps nothing: its box and sphere are worked out as it is built, and nothing else asks it.
//   A copy is never sent twice: one that changes is made anew from its pieces (buildSteps), and a lost graphics context
//   ends in a reload of the page (main.js P264, CTX-512).
// The empty array put in its place has the same type: three's draw and the warm-up's stand-ins (warmup.js) read the type,
// never the values. `?mergedrop=old`: as before.
export const MERGEDROP = { on: typeof location === 'undefined' || !/[?&]mergedrop=old\b/.test(location.search), n: 0, bytes: 0, spy: null };   // (n, bytes: let go so far; spy: tests, told of every read of an array that was let go)
const EMPTY = new Map(), emptyOf = (A) => { let e = EMPTY.get(A); if (!e) EMPTY.set(A, (e = new A(0))); return e; };
function letGo() {
  const a = this.array; if (!a.length) return;
  const e = emptyOf(a.constructor), spy = MERGEDROP.spy, name = this.name;
  MERGEDROP.n++; MERGEDROP.bytes += a.byteLength; this.array = e;
  if (spy) Object.defineProperty(this, 'array', { get() { spy(name); return e; }, configurable: true });
}
export function dropOnUpload(geo, keep = []) {
  if (!MERGEDROP.on) return;
  for (const n in geo.attributes) if (!keep.includes(n)) geo.attributes[n].onUpload(letGo);
  if (geo.index && !keep.includes('index')) geo.index.onUpload(letGo);
}
