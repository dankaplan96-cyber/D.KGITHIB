// TEXGROW-2312 (registry row 490, src/engine/texgrow2312.js, docs/lba-maturity/TEXGROW-2312.md): the texture arrays grow on
// the graphics card, the page keeps no copy of their pictures. ?texgrow=old: as before.
//   SERVE=1 node tests/texgrow2312.mjs [parts]     (Q=low,high: the presets of part 1; PLACES=…: its places)
//   1  a preset, place after place: every layer of every array, in every size, is the picture today's way sends (made here from
//      the same canvases), byte for byte; the page keeps nothing of them; the place drawn with the one and with the other: the same pixels
//   2  the same journey with the switch and without: the bytes sent to arrays, and the most the card holds in textures at once
//   3  a card that copies nothing, one without the copy, one that reports an error (while loading, on an arrival): the way before takes over by
//      itself, every layer right, no error in the console
//   4  the benchmark's "anisotropic filtering off" on and off again: the arrays' pictures untouched
//   5  a growth where he stands: every picture the array had, in every size, and the moment drawn, before and after: the same
//   6  a picture that comes while the array grows, two growths in one frame, one begun inside the other, a picture painted
//      over meanwhile: every layer right at the end, whatever step it came at
//   7  the graphics lost on purpose (WEBGL_lose_context) outdoors, in a room and in the middle of a growth, given back before the page
//      loads anew: nothing is drawn and no canvas read until then, and the game is back with every picture right
import fs from 'node:fs';
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' }), only = process.argv.slice(2).filter((a) => /^\d$/.test(a)), on = (n) => !only.length || only.includes(String(n));
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const PLACES = (process.env.PLACES || 'citadel,office,terminal,hc_wbath').split(',');

async function game(q, quality, spoil = null) {
  const { browser, page, context } = await launch({ width: 1280, height: 720 });
  await context.addInitScript(([v, quality, spoil]) => {
    try { if (!localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v); if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality, qualityAuto: false, qualityChosenByHand: true, qPicked: true, qv: 5, res: 'auto', fps: 'auto' })); } catch { /* */ }
    // every texture's bytes on the card, the most at once, and what is sent into arrays (faces' morph arrays, one texel high in floats, left out)
    const P = WebGL2RenderingContext.prototype, B = { 0x8058: 4, 0x8C43: 4, 0x8051: 3, 0x881A: 8, 0x8814: 16, 0x8229: 1, 0x822B: 2, 0x822F: 4, 0x8C3A: 4 }, T = (window.__card = { live: new Map(), now: 0, top: 0, sent: 0, copies: 0 });
    const size = (l, f, w, h, z = 1) => { let b = 0; for (let i = 0; i < l; i++) b += Math.max(1, w >> i) * Math.max(1, h >> i) * z; return b * (B[f] || 4); };
    const s2 = P.texStorage2D, s3 = P.texStorage3D, u3 = P.texSubImage3D, del = P.deleteTexture, copy = P.copyTexSubImage3D, put = (t, b) => { T.now += b - (T.live.get(t) || 0); T.live.set(t, b); T.top = Math.max(T.top, T.now); };
    P.texStorage2D = function (t, l, f, w, h) { if (t === 0x0DE1) put(this.getParameter(0x8069), size(l, f, w, h)); return s2.apply(this, arguments); };
    P.texStorage3D = function (t, l, f, w, h, z) { if (t === 0x8C1A) put(this.getParameter(0x8C1D), size(l, f, w, h, z)); return s3.apply(this, arguments); };
    P.texSubImage3D = function (t, l, x, y, z, w, h, d, f, ty) { if (ty === 0x1401) T.sent += w * h * d * 4; return u3.apply(this, arguments); };
    P.deleteTexture = function (t) { T.now -= T.live.get(t) || 0; T.live.delete(t); return del.apply(this, arguments); };
    P.copyTexSubImage3D = function () { T.copies++; if (T.loseAt === T.copies) T.lose(this); if (spoil === 'nothing') return; if (T.copies === { error: 60, later: T.errAt }[spoil]) return copy.call(this, 0x8C1A, 99, 0, 0, 0, 0, 0, 1, 1); return copy.apply(this, arguments); };
    if (spoil === 'none') P.copyTexSubImage3D = undefined;
    // (part 7: the context lost and given back 100 ms later; what is drawn, copied or read from a canvas between that and the new page)
    const note = (k) => { if (T.back) { const n = JSON.parse(sessionStorage.getItem('__after') || '{}'); n[k] = (n[k] || 0) + 1; sessionStorage.setItem('__after', JSON.stringify(n)); } };
    T.lose = (gl) => { const e = gl.getExtension('WEBGL_lose_context'); gl.canvas.addEventListener('webglcontextrestored', () => { T.back = true; note('givenBack'); }, { once: true, capture: true }); setTimeout(() => e.restoreContext(), 100); e.loseContext(); };
    for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'copyTexSubImage3D', 'texSubImage3D']) { const f = P[k]; if (f) P[k] = function () { note(k); return f.apply(this, arguments); }; }
    const gi = CanvasRenderingContext2D.prototype.getImageData; CanvasRenderingContext2D.prototype.getImageData = function () { note('getImageData'); return gi.apply(this, arguments); };
  }, [save, quality, spoil]);
  await open(page, '?nocine' + q, { freeze: false });
  await page.click('[data-act="continue"]');
  await page.waitForFunction(() => game.state !== 'title' && !game.trans && !game.gfxHold && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 300000 });
  await helpers(page);
  return { browser, page, ev: (f, a) => page.evaluate(f, a) };
}
const helpers = (page) => page.evaluate(async () => {
    const G = game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), RD = G.renderer.renderer, gl = RD.getContext();
    window.TA = await import('./src/engine/texarray.js'); window.TG = (await import('./src/engine/texgrow2312.js')).TEXGROW;
    window.go = async (id) => {
      G.testFreeze = false; G.hero.maxHp = G.hero.hp = 999; if (G.state !== 'play') G.setState('play');
      if ((G.room?.id || 'citadel') !== id) { if (id === 'citadel') G.startTransition(() => G.exitRoom({ x: -42, z: 2, a: 0 }, true)); else G.startTransition(() => G.enterRoom(id, null, true), [id]); }
      const t = performance.now(); await wait(300); while ((G.trans || (G.room?.id || 'citadel') !== id || G.gfxHold) && performance.now() - t < 120000) await wait(100);
      await wait(1500); return G.room?.id || 'citadel';
    };
    // the arrays as today's way makes them: the canvases read back, rows flipped, sent whole, the small sizes made by the card
    window.asBefore = (A) => {
      const [, w, h] = A.key.match(/^(\d+)x(\d+)/).map(Number), L = Math.floor(Math.log2(Math.max(w, h))) + 1, n = A.layers, d = new Uint8Array(w * h * 4 * n); d.fill(255, 0, w * h * 4);
      A.canvases.forEach((c, i) => { const p = c.getContext('2d').getImageData(0, 0, w, h).data; for (let y = 0; y < h; y++) d.set(p.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), ((i + 1) * h + y) * w * 4); });
      const t = gl.createTexture(); RD.state.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, L, /lin$/.test(A.key) ? gl.RGBA8 : gl.SRGB8_ALPHA8, w, h, n); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, w, h, n, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      const mine = RD.properties.get(A.tex).__webglTexture, q = {}; RD.state.bindTexture(gl.TEXTURE_2D_ARRAY, mine); for (const k of ['TEXTURE_WRAP_S', 'TEXTURE_WRAP_T', 'TEXTURE_MIN_FILTER', 'TEXTURE_MAG_FILTER']) q[k] = gl.getTexParameter(gl.TEXTURE_2D_ARRAY, gl[k]); const an = gl.getTexParameter(gl.TEXTURE_2D_ARRAY, 0x84FE);
      RD.state.bindTexture(gl.TEXTURE_2D_ARRAY, t); for (const k in q) gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl[k], q[k]); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, 0x84FE, an); RD.state.unbindTexture();
      return { t, w, h, L, n, mine };
    };
    const fb = gl.createFramebuffer();
    const read = (t, l, z, w, h) => { const b = new Uint8Array(w * h * 4); gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, l, z); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
    window.sameLayers = () => { const was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), r = { arrays: 0, layers: 0, sizes: 0, bad: [] }; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
      for (const A of TA.arrays()) { if (!A.tex) { r.bad.push(A.key + ' has no texture'); continue; } if (A.tex.image.depth !== A.layers) r.bad.push(`${A.key} holds ${A.tex.image.depth} of ${A.layers}`); const o = asBefore(A); r.arrays++;
        for (let z = 0; z < o.n; z++) { r.layers++; for (let l = 0; l < o.L; l++) { const w = Math.max(1, o.w >> l), h = Math.max(1, o.h >> l), a = read(o.mine, l, z, w, h), b = read(o.t, l, z, w, h); r.sizes++; let k = 0; while (k < a.length && a[k] === b[k]) k++; if (k < a.length) r.bad.push(`${A.key} layer ${z} size ${w}: ${a[k]} for ${b[k]}`); } }
        gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.deleteTexture(o.t); }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); r.nBad = r.bad.length; r.bad = r.bad.slice(0, 4); return r; };
    // the moment that stands, drawn with the arrays on the card and with today's way's
    window.samePicture = () => { const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, shot = () => { G.renderer.render(); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; }, clock = performance.now, now = performance.now(); G.testFreeze = true; performance.now = () => now;   // (still water moves with the clock)
      shot(); const a = shot(), a2 = shot(), L = TA.arrays().filter((A) => A.tex).map((A) => [A, asBefore(A)]); for (const [A, o] of L) RD.properties.get(A.tex).__webglTexture = o.t; const b = shot(); for (const [A, o] of L) { RD.properties.get(A.tex).__webglTexture = o.mine; gl.deleteTexture(o.t); } const c = shot(); G.testFreeze = false; performance.now = clock;
      const diff = (p, q) => { let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2]) n++; return n; }; let lit = 0; for (let i = 0; i < a.length; i += 4) if (a[i] + a[i + 1] + a[i + 2] > 30) lit++; return { still: diff(a, a2), differ: diff(a, b), back: diff(a, c), lit: +(lit / a.length * 400).toFixed(0) }; };
    window.kept = () => TA.arrays().reduce((s, A) => s + A.page + (A.tex?.image?.data?.byteLength || 0), 0);
    // (parts 5 and 6: pictures of our own for the largest array, a drawn moment, one array's layers read back)
    const THREE = await import('three'); let hue = 0;
    const px = (A) => { const [, w, h] = A.key.match(/^(\d+)x(\d+)/); return w * h * A.layers; };
    window.big = () => TA.arrays().filter((A) => !/lin$/.test(A.key)).sort((a, b) => px(b) - px(a))[0];
    window.paint = (c) => { const g = c.getContext('2d'); for (let i = 0; i < 64; i++) { g.fillStyle = `hsl(${(hue += 47) % 360} 70% ${20 + (i * 7) % 60}%)`; g.fillRect((i % 8) * c.width / 8, (i >> 3) * c.height / 8, c.width / 8, c.height / 8); } };
    window.newPicture = (key = big().key) => { const [, w, h, an] = key.match(/^(\d+)x(\d+)\|(\d+)/).map(Number), c = document.createElement('canvas'); c.width = w; c.height = h; paint(c); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; return t; };
    window.layersOf = (key, upTo = 1e9) => { const A = TA.arrays().find((x) => x.key === key), [, w, h] = key.match(/^(\d+)x(\d+)/).map(Number), L = Math.floor(Math.log2(Math.max(w, h))) + 1, t = RD.properties.get(A.tex).__webglTexture, was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), out = []; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
      for (let z = 0; z < Math.min(A.tex.image.depth, upTo); z++) for (let l = 0; l < L; l++) out.push(read(t, l, z, Math.max(1, w >> l), Math.max(1, h >> l)));
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); return { t, depth: A.tex.image.depth, out, L }; };
    window.unlike = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) { const p = a[i], q = b[i]; let k = 0; while (k < p.length && p[k] === q[k]) k++; if (k < p.length) n++; } return n; };
    window.still = (fn) => { const clock = performance.now, now = clock.call(performance), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, shot = () => { G.renderer.render(); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; }; G.testFreeze = true; performance.now = () => now;
      try { shot(); const a = shot(), v = fn(), b = shot(); let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++; return { differ: n, of: W * H, v }; } finally { G.testFreeze = false; performance.now = clock; } };
  });
const MB = (b) => +(b / 1048576).toFixed(1);

if (on(1)) for (const ql of (process.env.Q || 'low,high').split(',')) {
  const { browser, ev } = await game('', ql);
  try { for (const p of PLACES) {
    const at = await ev((p) => go(p), p); if (at !== p) { check(`1 ${ql} ${p}: he is there`, false, at); continue; }
    const s = await ev(() => sameLayers()), pic = await ev(() => samePicture());
    check(`1 ${ql} ${p}: every layer in every size as today's way sends it`, s.nBad === 0 && s.layers > 20, `${s.arrays} arrays, ${s.layers} layers, ${s.sizes} pictures ${s.bad.join('; ')}`);
    check(`1 ${ql} ${p}: the same pixels`, pic.differ === 0 && pic.still === 0 && pic.back === 0 && pic.lit > 5, pic);
  }
  const k = await ev(() => ({ kept: kept(), ok: TG.ok, why: TG.why, grown: TG.grown, copied: TG.copied, open: TG.asked })); check(`1 ${ql}: the page keeps no copy, the card copies, and was asked about it before anything was shown`, k.kept === 0 && k.ok === true && k.grown > 5 && k.open === false, k);
  } finally { await browser.close(); }
}
if (on(2)) {
  const r = {};
  for (const q of ['', '&texgrow=old']) { const { browser, ev } = await game(q, 'low'); try { const s0 = await ev(() => { const s = __card.sent; __card.top = __card.now; return s; }); for (const p of PLACES) await ev((p) => go(p), p); r[q || 'new'] = await ev((s0) => ({ start: s0, sent: __card.sent - s0, top: __card.top, now: __card.now, kept: kept() }), s0); } finally { await browser.close(); } }
  const a = r.new, b = r['&texgrow=old'];
  check('2 bytes sent into the arrays on the journey', a.sent < b.sent * 0.05 && b.sent > 0, `${MB(a.sent)} MB, before ${MB(b.sent)}; while loading ${MB(a.start)}, before ${MB(b.start)}`);
  check('2 the most the card holds in textures at once: not above before', a.top <= b.top, `${MB(a.top)} MB, before ${MB(b.top)}; at the end ${MB(a.now)} and ${MB(b.now)}`);
  check('2 the page\'s copy of the arrays', a.kept === 0 && b.kept > 0, `${MB(a.kept)} MB, before ${MB(b.kept)}`);
}
if (on(3)) for (const [spoil, what] of [['nothing', 'a card that copies nothing'], ['none', 'no copy to be had'], ['error', 'an error while loading'], ['later', 'an error on an arrival']]) {
  const { browser, ev } = await game('', 'low', spoil);
  try { const at = []; if (spoil === 'later') await ev(() => { __card.errAt = __card.copies + 20; }); for (const p of PLACES.slice(1, 3)) at.push(await ev((p) => go(p), p)); const s = await ev(() => sameLayers()), t = await ev(() => ({ ok: TG.ok, why: TG.why, kept: kept(), pic: samePicture() }));
    check(`3 ${what}: the way before takes over, every layer right`, at.join() === PLACES.slice(1, 3).join() && t.ok === false && !!t.why && s.nBad === 0 && s.layers > 20 && t.kept > 0 && t.pic.differ === 0 && t.pic.lit > 5, { ...t, layers: s.layers, bad: s.bad }); } finally { await browser.close(); }
}
if (on(4)) {
  const { browser, ev } = await game('', 'low');
  try { const r = await ev(async () => { const B = await import('./src/engine/benchgpu.js'), V = Object.values(B).filter(Array.isArray).flat().find((v) => v?.id === 'GPU: anisotropic filtering off'); if (!V) return { none: Object.keys(B) }; const RD = game.renderer.renderer, gl = RD.getContext(), an = () => TA.arrays().filter((A) => A.tex).map((A) => { RD.state.bindTexture(gl.TEXTURE_2D_ARRAY, RD.properties.get(A.tex).__webglTexture); const v = gl.getTexParameter(gl.TEXTURE_2D_ARRAY, 0x84FE); RD.state.unbindTexture(); return v; }); const a = an(); V.apply(game); game.renderer.render(); const b = an(), s1 = sameLayers(); V.undo(game); game.renderer.render(); return { a, b, c: an(), bad1: s1.bad, bad2: sameLayers().bad }; });
    check('4 the benchmark\'s filtering off and on: the arrays\' pictures stay', !r.none && Math.max(...r.a) > 1 && Math.max(...r.b) === 1 && r.c.join() === r.a.join() && !r.bad1.length && !r.bad2.length, r); } finally { await browser.close(); }
}
if (on(5)) {
  const { browser, ev } = await game('', 'low');
  try { await ev((p) => go(p), PLACES[1]);
    const r = await ev(() => { const key = big().key, a = layersOf(key), g0 = TG.grown, s = still(() => { const t = newPicture(key), i = TA.layerOf(t); TA.flushArrays(); return i; }), b = layersOf(key, a.depth); return { key, layers: a.depth, sizes: a.L, now: b.depth, newArray: a.t !== b.t, grown: TG.grown - g0, layer: s.v, unlike: unlike(a.out, b.out), pictures: a.out.length, drawn: { differ: s.differ, of: s.of }, all: sameLayers().bad }; });
    check('5 a growth where he stands: every picture in every size as it was, and the moment drawn', r.newArray && r.grown === 1 && r.now === r.layers + 1 && r.unlike === 0 && r.pictures > 100 && r.drawn.differ === 0 && !r.all.length, r);
    const l = await ev(() => { const A = TA.arrays().filter((x) => /lin$/.test(x.key)).sort((a, b) => b.layers - a.layers)[0]; if (!A) return { none: true }; const a = layersOf(A.key), t = newPicture(A.key); t.colorSpace = ''; const i = TA.layerOf(t, true); TA.flushArrays(); const b = layersOf(A.key, a.depth); return { key: A.key, layers: a.depth, newArray: a.t !== b.t, unlike: unlike(a.out, b.out), pictures: a.out.length, i, all: sameLayers().bad }; });
    check('5 the same for an array of plain numbers (normal maps)', l.none || (l.newArray && l.unlike === 0 && !l.all.length), l); } finally { await browser.close(); }
}
if (on(6)) {
  const { browser, ev } = await game('', 'low');
  try { await ev((p) => go(p), PLACES[1]);
    const r = await ev(() => { const key = big().key, out = { key, during: [], inside: [], over: [] }, run = (it, k) => { let n = 0; while (n < k && !it.next().done) n++; return n; }, end = (it) => run(it, 1e4), sound = () => { const s = sameLayers(); return s.nBad ? s.bad : 0; };
      TA.layerOf(newPicture(key)); const steps = end(TA.flushArraysSteps()); out.steps = steps;
      // a picture that comes after k steps of a growth
      for (let k = 0; k <= steps; k++) { TA.layerOf(newPicture(key)); const it = TA.flushArraysSteps(); run(it, k); TA.layerOf(newPicture(key)); end(it); TA.flushArrays(); out.during.push(sound()); }
      // two growths in one frame
      TA.layerOf(newPicture(key)); TA.flushArrays(); TA.layerOf(newPicture(key)); TA.flushArrays(); out.two = sound();
      // a growth begun and ended inside another, which then goes on
      for (let k = 0; k <= steps; k++) { TA.layerOf(newPicture(key)); const a = TA.flushArraysSteps(); run(a, k); TA.layerOf(newPicture(key)); end(TA.flushArraysSteps()); end(a); TA.flushArrays(); out.inside.push(sound()); }
      // a growth dropped after k steps and never gone on with
      out.dropped = []; for (let k = 0; k <= steps; k++) { TA.layerOf(newPicture(key)); run(TA.flushArraysSteps(), k); TA.flushArrays(); out.dropped.push(sound()); }
      // a new picture painted over after k steps: the layer is the one or the other, whole (its pieces leave their batches: drawbatch.js watch)
      for (let k = 0; k <= steps; k++) { const t = newPicture(key), i = TA.layerOf(t), c = t.image, w = c.width, h = c.height, px = () => { const p = c.getContext('2d').getImageData(0, 0, w, h).data, d = new Uint8Array(p.length); for (let y = 0; y < h; y++) d.set(p.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); return d; }, a = px(), it = TA.flushArraysSteps(); run(it, k); paint(c); t.needsUpdate = true; const b = px(); end(it); TA.flushArrays(); const L = layersOf(key), got = L.out[i * L.L]; out.over.push(!unlike([got], [b]) ? 'the new' : !unlike([got], [a]) ? 'the old' : 'MIXED'); }
      out.ok = TG.ok; out.layers = big().layers; return out; });
    check('6 a picture that comes while the array grows, at each step: every layer right', r.steps > 2 && r.during.length === r.steps + 1 && r.during.every((x) => x === 0), { steps: r.steps, during: r.during, layers: r.layers });
    check('6 two growths in one frame; one inside the other, at each step; one dropped, at each step: every layer right', r.two === 0 && [...r.inside, ...r.dropped].every((x) => x === 0) && r.ok === true, { two: r.two, inside: r.inside, dropped: r.dropped });
    check('6 a picture painted over meanwhile: its layer is the one or the other, whole', !r.over.includes('MIXED') && r.over.includes('the new'), r.over); } finally { await browser.close(); }
}
if (on(7)) for (const [what, place, mid] of [['outdoors', 'citadel', 0], ['in a room', PLACES[1], 0], ['in the middle of a growth', PLACES[1], 20]]) {
  const { browser, page, ev } = await game('', 'low'), said = [];
  page.on('console', (m) => { if (/texgrow|texarray/.test(m.text())) said.push(m.text().slice(0, 160)); }); page.on('pageerror', (e) => said.push(e.message));
  try { if (!mid) await ev((p) => go(p), place);
    const nav = page.waitForNavigation({ timeout: 120000 }).then(() => true, () => false);
    const before = await ev(([mid, place]) => { if (mid) { __card.loseAt = __card.copies + mid; game.startTransition(() => game.enterRoom(place, null, true), [place]); } else __card.lose(game.renderer.renderer.getContext()); return { at: game.room?.id || 'citadel', chapter: game.flags.chapterKey, copies: __card.copies }; }, [mid, place]);
    const again = await nav; await page.waitForFunction(() => window.game && game.state !== 'title' && !game.trans && !game.gfxHold && document.querySelector('#loading')?.classList.contains('hidden'), null, { timeout: 300000 });
    await helpers(page); const after = await ev(async () => { await new Promise((r) => setTimeout(r, 1500)); const s = sameLayers(), pic = samePicture(); return { at: game.room?.id || 'citadel', chapter: game.flags.chapterKey, state: game.state, ok: TG.ok, layers: s.layers, bad: s.bad, pic, since: JSON.parse(sessionStorage.getItem('__after') || '{}') }; });
    const u = after.since; check(`7 the graphics lost ${what}: nothing drawn, copied or read from a canvas before the new page, and every picture right after it`, again && u.givenBack === 1 && Object.keys(u).length === 1 && after.chapter === before.chapter && after.ok === true && !after.bad.length && after.layers > 20 && after.pic.differ === 0 && after.pic.lit > 5 && !said.length, { before, after, said });
  } finally { await browser.close(); }
}
process.exit(done() ? 1 : 0);
