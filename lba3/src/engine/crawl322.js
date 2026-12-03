// CRAWL-322 (the user, 3.12, v218 on an Intel UHD 620, Balanced: "Better, but with every camera move these lines move
// and it's very noticeable"; his photo: the Citadel's south block, the raised bed's stone coping beside the street's
// paving, Twinsen by it; the thin dark joints of the paving and the coping crawl and flicker as the camera moves; asked
// for a fix that is cheap in performance). Its parts, each its own switch, measured at his spot by
// tools/crawl322-measure.mjs (captures/crawl-322/):
//   hold   the automatic resolution's steps wait while the camera turns or moves fast, and are taken once it settles
//          (renderer.js adapt): a step mid-pan made every joint jump at once
//   sharp  less sharpening of a lowered resolution (renderer.js applyScale): the sharpening pushed each pixel away from
//          its neighbours' mean, which made a joint thinner than a pixel pop in and out as it crossed the pixels
//   calm   the paving's and the dressed stone's far mip levels (the ones a joint is drawn with once it is about a pixel
//          wide or less: at a distance, at grazing angles) made from the stairs' calm copy (FORTSTAIRS: the painted relief
//          at 0.3 of its weight), so their joints are less dark there; near, the texture is the painted one as before
//          (textures.js farTex)
//   bias   the same far levels made a little softer (a 1-2-1 filter after each halving: about half a mip level), the
//          effect of a small mip bias without any shader change (textures.js farTex)
// The chosen combination (hold, sharp, bias) is the default; `?crawl322=old` is v218 exactly; `?crawl322=hold,sharp` only those parts;
// `?crawl322=-bias` the default without that part. No new shader, program, draw, pass or render target: the parts
// change a uniform's value, the time a step is taken, and the content of the far mip levels (held in one extra copy of
// the paving texture and one of the dressed stone's, made once at load: +1 texture at the user's spot).
const Q = typeof location !== 'undefined' ? location.search : '';
const ARG = /[?&]crawl322=([\w,-]*)/.exec(Q);
export const CRAWL322_PARTS = ['hold', 'sharp', 'calm', 'bias'];
// (the default, from the measurement at the user's spot (captures/crawl-322/metrics.json; low-passed crawl at 85 %,
//  against v218's frames blurred after the fact to the same detail): `sharp` cuts more crawl than such a blur in both
//  views; `bias` ties it at the user's view (bed-east) and beats it by about 13 % in the other (bed-north), and is kept
//  because it is selective (only the far mip levels of the paving and the coping, not the whole image) and is the
//  largest single cut; `calm` was no better than a blur of its detail loss (and less on top of `bias`), so it stays a
//  switch, off. `hold` changes no frame at a fixed factor: it moves the step out of a turn)
const DEFAULT = ['hold', 'sharp', 'bias'];
const parts = (() => {
  if (!ARG) return new Set(DEFAULT);
  const L = ARG[1].split(',').filter(Boolean);
  if (L.includes('old') || L.includes('none')) return new Set();
  if (L.every((p) => p.startsWith('-'))) { const s = new Set(DEFAULT); for (const p of L) s.delete(p.slice(1)); return s; }
  return new Set(L.filter((p) => !p.startsWith('-')));
})();
export const CRAWL322 = {
  hold: parts.has('hold'), sharp: parts.has('sharp'), calm: parts.has('calm'), bias: parts.has('bias'),
  parts: [...parts],
  made: 0,   // (textures given far mip levels: tests, the report)
};
if (typeof window !== 'undefined') window.__crawl322 = CRAWL322;
