// GARBAGE-2412 (registry row 503): the frame's garbage, in the places measured as its largest. V8's small collections are
// short (0.8 ms); the long pauses (9-12 ms on a fast PC, 12-35 on a slow one) are the full ones, and how often they come
// is set by what reaches the old memory. Two sorts of garbage are cured, each where the same answer is reached with
// something used again:
//   - a Set or a Map emptied and filled anew each frame: once it is old, V8 puts every new table of it straight into the
//     old memory, where only a full collection takes it. A stamp on the thing itself (or a table used again) needs none;
//   - a decimal number handed to or back from a function the optimiser does not write into its caller is a new object of 12
//     bytes each time, tens of thousands a frame in the sight lines and the ground's height: passed in one Float64Array.
//   - the same new object is made when a decimal field is only read, where things of many shapes come through one place
//     (V8 keeps such a field in a box that may be written into, so a general read hands out a copy): every solid and every
//     scenery volume looked at, some 200 KB a frame in the camera's and the physics' loops. A field that has once held
//     something else than a number is read without a copy: boxOnce, when the thing is filed. The values are untouched.
// `?garbage=old`: everything as before (`GARBAGE2412.on` at run time, for the tests' A/B in one page).
export const GARBAGE2412 = { on: !(typeof location !== 'undefined' && /[?&]garbage=old\b/.test(location.search)) };
export function boxOnce(o, keys) {
  if (GARBAGE2412.on) for (let i = 0; i < keys.length; i++) { const k = keys[i], v = o[k]; if (typeof v === 'number') { o[k] = null; o[k] = v; } }
  return o;
}
if (typeof window !== 'undefined') window.__garbage2412 = GARBAGE2412;
