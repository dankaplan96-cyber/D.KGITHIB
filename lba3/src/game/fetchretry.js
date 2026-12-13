// POLY-RETRY (registry row 356; VISUAL-SPREAD.md item 5, row 349's symptom on a bad connection): a model file whose
// request fails is asked for again. Before, one failed request (a phone hotspot dropping, a laptop's network waking)
// kept the stand-in for the rest of the session: a person in characters.js's sculpted body with white sphere eyes,
// Zeelich's old smooth isles. jsonRetry(url) asks up to four times (0.4, 1.2 and 3 s apart) before it gives up for
// now (null: the caller builds what it built before); then, if `late` is given, it keeps asking in the background
// (8, 20, 45, 90 and 180 s apart) and calls late(json) once the file comes, so the caller can build the real thing.
// A 404 is not asked again (the file is not there). A body that does not parse (a cut-off transfer) is.
// `?polyretry=old`: one request, as before (POLY_RETRY false; the callers keep their old code).
export const POLY_RETRY = typeof location === 'undefined' || !/[?&]polyretry=old\b/.test(location.search);
const NOW = [400, 1200, 3000], LATER = [8000, 20000, 45000, 90000, 180000];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function once(url) {
  try {
    const r = await fetch(url);
    if (r.ok) return { json: await r.json() };
    return { gone: r.status === 404 || r.status === 410 };
  } catch { return {}; }
}
export async function jsonRetry(url, { late = null } = {}) {
  let r = await once(url);
  for (let i = 0; !r.json && !r.gone && i < NOW.length; i++) { await wait(NOW[i]); r = await once(url); }
  if (r.json) return r.json;
  if (late && !r.gone) (async () => {
    for (const ms of LATER) { await wait(ms); const q = await once(url); if (q.json) { try { late(q.json); } catch (e) { console.warn('late file', url, e); } return; } if (q.gone) return; }
  })();
  return null;
}
