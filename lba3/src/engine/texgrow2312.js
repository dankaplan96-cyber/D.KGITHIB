// TEXGROW-2312 (registry row 490, docs/lba-maturity/TEXGROW-2312.md): a texture array (texarray.js) that an area makes
// bigger grows on the graphics card. Before, the page kept every array's pictures (81 MB after fourteen places on Low) and
// sent the whole array again for each new picture: 285 MB sent in thirteen arrivals for 19.5 MB of new pictures.
//   Now the layers it has are copied from the old array to the new one, card to card; a new layer is copied the same way
//   from the picture's own plain texture, which the card is given anyway (main.js uploadTextures: pieces drawn on their own
//   use it). So nothing is sent twice, nothing is read back from a canvas, and the page keeps no copy. The full size is
//   copied and the card makes the small ones, as it did: copying each of them too gave the same bytes, but every size of
//   every layer then keeps a view of its own in the driver (240 layers of 256: 200 MB more in the graphics process). The
//   bytes are the ones sent before, in every size (tests/texgrow2312.mjs).
//   Both ends have the same format (sRGB 8-bit, or plain 8-bit for normal maps): a copy between two sRGB textures moves the
//   stored numbers, no conversion.
//   A lost graphics context ends in a reload of the page (main.js P264, CTX-512): nothing here is needed after it.
// Where the copy is not to be had, or the card reports an error, the way before takes over for the rest of the session: the
// arrays' pictures are read from their canvases again (texarray.js pageData) and sent. The array in use stays until the new
// one holds every layer of it, so nothing half-made is ever drawn. `?texgrow=old`: the way before.
export const TEXGROW = { on: typeof location === 'undefined' || !/[?&]texgrow=old\b/.test(location.search), ok: null, why: '', grown: 0, copied: 0, asked: false };   // (ok: null not tried yet, false given up, why; grown, copied: arrays made and layers copied so far; asked: copies the card has not been asked about yet, sound())
const STEP_BYTES = 4 << 20, STEP_CALLS = 200;   // (one step of an arrival's slices: at most this much copied, in this many layers)
const FB = new WeakMap();   // context → the framebuffer the copies read through
const onCard = (R, t) => R.properties.get(t)?.__webglTexture || null;
const gaveUp = (why) => { TEXGROW.ok = false; TEXGROW.why = why; console.warn('texgrow: ' + why + '; the texture arrays are sent whole, as before'); };
const drain = (gl) => { for (let i = 0; i < 8 && gl.getError(); i++); };

// `fn` with the reading framebuffer bound, whatever was bound put back; nothing stays attached (an attached texture would
// live on after it is deleted)
function reading(gl, fn) {
  let fb = FB.get(gl); if (!fb) FB.set(gl, (fb = gl.createFramebuffer()));
  const was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
  try { return fn(); } finally { gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); }
}
const from2D = (gl, t, l) => gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, l);
const fromLayer = (gl, t, l, z) => gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, l, z);

const smallSizes = (R, t) => { const gl = R.getContext(); R.state.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); R.state.unbindTexture(); };

// once a session, before the first array (behind the loading screen), and what decides, never the card's name: two 4 × 4
// pictures sent as an array and copied into another as growSteps does (one from the array, one from a plain texture), in
// both formats; every size of them read back from both. '' or what went wrong
function proof(R) {
  const gl = R.getContext(), made = [];
  if (typeof gl.copyTexSubImage3D !== 'function' || typeof gl.framebufferTextureLayer !== 'function') return 'no copy between textures';
  drain(gl);
  let q = 11; const px = () => { const d = new Uint8Array(64); for (let i = 0; i < 64; i++) d[i] = (q = (q * 73 + 41) % 251) + 1; return d; };
  const tex = (T, F, z) => { const t = gl.createTexture(); made.push([T, t]); R.state.bindTexture(T, t); if (z) gl.texStorage3D(T, 3, F, 4, 4, z); else gl.texStorage2D(T, 3, F, 4, 4); return t; };
  const read = (t, l, z) => { fromLayer(gl, t, l, z); const w = 4 >> l, b = new Uint8Array(w * w * 4); gl.readPixels(0, 0, w, w, gl.RGBA, gl.UNSIGNED_BYTE, b); return b.join(); }, whole = () => gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  try {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    for (const F of [gl.SRGB8_ALPHA8, gl.RGBA8]) {
      const P = [px(), px()], a = tex(gl.TEXTURE_2D_ARRAY, F, 2); P.forEach((d, z) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, z, 4, 4, 1, gl.RGBA, gl.UNSIGNED_BYTE, d)); smallSizes(R, a);
      const p = tex(gl.TEXTURE_2D, F, 0); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 4, 4, gl.RGBA, gl.UNSIGNED_BYTE, P[0]);
      const b = tex(gl.TEXTURE_2D_ARRAY, F, 3);
      const bad = reading(gl, () => {
        from2D(gl, p, 0); if (!whole()) return 'a texture cannot be read'; gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 1, 0, 0, 4, 4);
        fromLayer(gl, a, 0, 1); if (!whole()) return 'an array layer cannot be read'; gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 2, 0, 0, 4, 4);
        smallSizes(R, b);
        for (let l = 0; l < 3; l++) for (const z of [0, 1]) { const w = read(a, l, z); if (w !== read(b, l, z + 1) || /^0(,0)*$/.test(w) || (!l && w !== P[z].join())) return 'a copied picture differs'; }
        return '';
      });
      if (bad) return bad;
    }
    const e = gl.getError(); return e ? 'the card reports 0x' + e.toString(16) : '';
  } catch (e) { return String(e?.message || e); } finally { R.state.unbindTexture(); for (const [, t] of made) gl.deleteTexture(t); }
}

// one array made anew with every layer it now has, in steps; `make(n)`: three's texture for n layers with no data; `take(tex)`:
// it is the array from now on, the old one let go. That is as soon as the old layers are in it, and the new pictures' plain
// textures come to the card only then: the most it holds at once is the old array and the new one, as before. A few new
// pictures follow in that same step, and the small sizes are made once, at its end. More of them come in steps of their own:
// then the small sizes are made before the old array goes too, so that what stands in between is whole for all who draw with
// it (nobody draws with a new layer before its area's batches are built, after this). Returns 'done', 'over' (a newer growth of this
// array took over, or the context is gone: the array stays dirty) or 'failed' (TEXGROW.why; the caller goes the way before)
export function* growSteps(A, R, make, take) {
  const gl = R.getContext(), n = A.n, n0 = A.tex ? A.sent : 0, S4 = A.w * A.h * 4, tok = (A.sending = {});
  let tex = null, dst = null;
  const fail = (why) => { if (A.half === tex) A.half = null; if (tex && A.tex === tex) smallSizes(R, dst); else tex?.dispose(); if (gl.isContextLost()) return 'over'; gaveUp(why); return 'failed'; };
  const over = () => A.sending !== tok || gl.isContextLost() || (tex && onCard(R, tex) !== dst);
  A.dirty = true;
  A.half?.dispose(); A.half = null;   // (a growth whose build was dropped half-way)
  if (n0 && n === n0) { A.sending = null; A.dirty = false; return 'done'; }   // (nothing new)
  if (TEXGROW.ok === null) { const why = proof(R); if (why) return fail(why); TEXGROW.ok = true; yield; if (over()) return 'over'; }
  // the new array's room only: three makes the texture, nothing is sent (the source is not ready), no small sizes made
  tex = A.half = make(n); tex.source.dataReady = false;
  gl.generateMipmap = () => {};
  try { R.initTexture(tex); } catch (e) { return fail(String(e?.message || e)); } finally { delete gl.generateMipmap; }
  dst = onCard(R, tex); const src = n0 ? onCard(R, A.tex) : null;
  if (!dst || (n0 && !src)) return fail('an array with no texture');
  // layers z … to, as many as one step takes: attach(z) names the picture it is read from
  let z = 0; const few = (n - n0) * S4 <= STEP_BYTES / 2 && n - n0 <= STEP_CALLS;
  const copy = (to, attach) => reading(gl, () => {
    R.state.bindTexture(gl.TEXTURE_2D_ARRAY, dst);
    for (let bytes = 0, calls = 0; z < to && bytes < STEP_BYTES && calls < STEP_CALLS; z++, bytes += S4, calls++) { attach(z); gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, z, 0, 0, A.w, A.h); TEXGROW.copied++; }
    R.state.unbindTexture();
  });
  while (z < n0) { copy(n0, (z) => fromLayer(gl, src, 0, z)); if (z === n0) { if (few) break; smallSizes(R, dst); } yield; if (over() || onCard(R, A.tex) !== src) { if (A.half === tex) A.half = null; tex.dispose(); return 'over'; } }
  if (!n0) { white(R, A, dst); z = 1; }
  A.half = null; take(tex);   // (A.sent: still the old layers only)
  // the new pictures, each from its own plain texture (sent now, if the area's 'textures' step has not come to it yet)
  while (z < n) {
    const from = z; let b = 0, to = z;
    for (; to < n && (few || b < STEP_BYTES / 2); to++) {
      const t = A.from.get(to), had = t && onCard(R, t);
      try { if (t) R.initTexture(t); } catch (e) { return fail(String(e?.message || e)); }
      if (!t || !onCard(R, t)) return fail('a picture with no texture');
      b += had ? S4 / 4 : S4;
    }
    copy(to, (z) => from2D(gl, onCard(R, A.from.get(z)), 0));
    if (z === from) return fail('nothing copied');
    if (z < n) { yield; if (over()) return 'over'; }
  }
  smallSizes(R, dst); TEXGROW.asked = true;
  for (const k of [...A.from.keys()]) if (k < n) A.from.delete(k);
  A.sending = null; A.sent = n; TEXGROW.grown++;
  if (A.n === n) A.dirty = false;
  return 'done';
}
// did the card do all that was asked of it? Asked once an arrival, at its very end and still behind the black: the answer waits
// for all the card's process has to do, and right after the arrays grew that is the area's programs, 80 to 180 ms of it.
// false: the way before
export function sound(R) {
  const gl = R.getContext(); if (!TEXGROW.asked || gl.isContextLost()) return true;
  TEXGROW.asked = false; const e = gl.getError(); if (!e || gl.isContextLost()) return true;
  gaveUp('the card reports 0x' + e.toString(16)); return false;
}
// layer 0 of a first array: white
function white(R, A, dst) {
  const gl = R.getContext(); R.state.bindTexture(gl.TEXTURE_2D_ARRAY, dst);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, A.w, A.h, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(A.w * A.h * 4).fill(255)); R.state.unbindTexture();
}
