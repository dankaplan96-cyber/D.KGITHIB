// SHAPESTORE-2312 (row 488, docs/lba-maturity/SHAPESTORE-2312.md). The kits (props.js, kit.js, island.js, zeelich.js) kept every
// rounded box, cylinder, turned part, ring, ball and plane they ever made, by its size, for the whole game: each is copied into
// its area's merged pieces and then drawn by nothing. Those made in an area's build are let go when that build has ended
// (regions.js finish; the start's own: main.js), so always at the same moment, whatever the browser's memory does.
//   Kept: a shape something draws as it is (the next piece of that size shares it), and one a builder wrote into or marked (boxUV
//   over it: the next to ask for that size gets it as written, as before).
//   A size asked for again later is made again by the very call that made it first: the same numbers, to the last one.
// `?shapestore=old`: as before.
export const SHAPESTORE = { on: typeof location === 'undefined' || !/[?&]shapestore=old\b/.test(location.search), letGo: 0, bytes: 0, kept: 0, again: 0, ms: 0, spy: globalThis.__shapespy || null };   // (spy: tests/shapestore2312.mjs)
const NEW = [];   // made since the last build ended: [store, size, shape, how it is made, its arrays, their versions, its marks]
const GONE = new WeakMap();   // store → Map(size → how it was made)
const versions = (L) => { let n = 0; for (const a of L) n += a.version; return n; };
const partsOf = (g) => { const L = Object.values(g.attributes); if (g.index) L.push(g.index); return L; };
// a shape that is nothing but its size's: `GC` the kit's store, `make` a function of the numbers in `key` only
export function sized(GC, key, make) {
  let g = GC.get(key); if (g) return g;
  if (!SHAPESTORE.on) { g = make(); GC.set(key, g); return g; }
  const first = GONE.get(GC)?.get(key); if (first) { make = first; SHAPESTORE.again++; }
  g = make(); GC.set(key, g);
  SHAPESTORE.spy?.(first ? 'again' : 'made', GC, key, g);
  const L = partsOf(g); NEW.push([GC, key, g, make, L, versions(L), Object.keys(g.userData).length]);
  return g;
}
// written into (three counts an array's changes in its version), another array put in its place, or marked, since it was made
const changed = ([, , g, , L, v, n]) => { const M = partsOf(g); return M.length !== L.length || M.some((a, i) => a !== L[i]) || versions(L) !== v || Object.keys(g.userData).length !== n; };
export function endOfBuild(scene) {
  if (!NEW.length) return;
  const t0 = performance.now(), drawn = new Set(); scene.traverse((m) => { if (m.geometry) drawn.add(m.geometry); });
  for (const e of NEW) {
    const [GC, key, g, make, L] = e;
    if (drawn.has(g) || changed(e)) { SHAPESTORE.kept++; SHAPESTORE.spy?.(drawn.has(g) ? 'drawn' : 'changed', GC, key, g); continue; }
    let gone = GONE.get(GC); if (!gone) GONE.set(GC, gone = new Map());
    SHAPESTORE.spy?.('gone', GC, key, g); gone.set(key, make); GC.delete(key); SHAPESTORE.letGo++;
    for (const a of L) SHAPESTORE.bytes += a.array.byteLength;
  }
  NEW.length = 0; SHAPESTORE.ms += performance.now() - t0;
}
