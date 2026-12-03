// CRAWL-322 (the user, 3.12, v218 on an Intel UHD 620, Balanced: "with every camera move these lines move and it's very
// noticeable": the thin dark joints of the Citadel's paving and the raised bed's coping crawl as the camera moves).
// The crawl measured at the user's spot: the play camera behind Twinsen by the south block's raised bed (its coping
// beside the street's paving), Balanced, a fixed window (960×540; W, H to change it), the automatic resolution forced to
// a factor (0.85: its floor on Balanced), then a slow camera turn over N frames (yaw and 0.6 of it in pitch, ~0.35 px of
// image motion a frame at the centre: sub-pixel, so the joints' own motion is small and what changes beyond it is crawl).
//
// The metric (per pair of consecutive frames): the camera only turns about its own position, so every pixel of frame k
// came from a known point of frame k−1 (a homography, exact at any depth). Frame k−1 is sampled there (Catmull-Rom, on
// the luma, 0–255) and subtracted from frame k: what remains is the change the turn does not explain. On the paving /
// coping region (ROI):
//   crawlLF  the main number: RMS of that residual after both frames are low-passed (Gaussian, σ 1 px): the joints
//            thickening, thinning, popping (a local brightness change), without the interpolation error of sharp detail
//            (which the raw residual counts too: a sharper picture scores worse there without crawling more)
//   crawl    RMS of the raw residual
//   sharp    the detail in the region: the mean luma gradient (|dx| + |dy|) / 2 (a blur lowers crawl AND this)
// Controls, to read the numbers by: `ssaa` (8 draws a frame, the lens shifted by sub-pixel offsets, averaged: a picture
// nearly free of aliasing) and `blur*` (old's frames blurred after the fact, σ px: what a plain blur buys at each level
// of detail). A part earns its place only if it beats the blur controls at matched detail.
// `step`: the same turn with the automatic resolution stepped 0.9 → 0.85 in the middle (what `hold` keeps out of a turn):
// the residual of the step's frame against the others'.
// Nothing moves but the camera (the game is not stepped between frames; the people are hidden: they would differ between
// boots). Evidence: automated runtime only (SwiftShader, headless Chromium). It says nothing about a UHD 620's frame time.
//
//   SERVE=1 node tools/crawl322-measure.mjs                (every variant below; JSON to captures/crawl-322/metrics.json)
//   SERVE=1 ONLY=old,best node tools/crawl322-measure.mjs
//   SERVE=1 ONLY=old,best CLIP=old,best node tools/crawl322-measure.mjs   (also a 96-frame turn's frames: crawl322-clips.py)
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.env.OUT || 'captures/crawl-322';
fs.mkdirSync(`${OUT}/raw`, { recursive: true });
const N = +process.env.FRAMES || 24, PX = +process.env.PX || 0.35, W = +process.env.W || 960, H = +process.env.H || 540, SX = W / 960, SY = H / 540;
const TAG = process.env.TAG || (W === 960 && H === 540 ? '' : `@${W}x${H}`);
// the views: Twinsen's spot and heading (the play camera, Follow, far, behind him), and the region measured (screen px at
// 960×540, top-left origin: the paving and the coping, Twinsen's figure left out)
const VIEWS = [
  // the user's photo: the bed's east side, the street's paving and the bed wall's coping, Twinsen in his blue tunic by it
  { name: 'bed-east', at: [-45, 44, Math.PI / 2], roi: [[0, 300, 600, 440]], hole: [[440, 225, 520, 345]] },
  // the bed's north side: its kerb and the bed wall's coping, the paving and the benches beyond
  { name: 'bed-north', at: [-50, 33, Math.PI], roi: [[0, 240, 960, 345]], hole: [[440, 225, 520, 345]] },
].filter((v) => !process.env.VIEWS || process.env.VIEWS.split(',').includes(v.name));
// variants: a URL (one boot each) and runtime settings: s (the resolution factor), sharp (the output pass's sharpening
// strength; none: the build's own), post (a Gaussian blur of the read-back frame, σ px), ssaa (draws averaged a frame),
// step (the factor the turn steps to in its middle)
const ALL = [
  { id: 'ssaa', q: '?crawl322=old', s: 1, ssaa: 8 },
  { id: 'full-res', q: '?crawl322=old', s: 1 },
  { id: 'old', q: '?crawl322=old', s: 0.85 },                // v218 exactly
  { id: 'blur0.3', q: '?crawl322=old', s: 0.85, post: 0.3 },
  { id: 'blur0.45', q: '?crawl322=old', s: 0.85, post: 0.45 },
  { id: 'blur0.6', q: '?crawl322=old', s: 0.85, post: 0.6 },
  { id: 'sharp0.25', q: '?crawl322=old', s: 0.85, sharp: 0.25 },
  { id: 'sharp0.16', q: '?crawl322=old', s: 0.85, sharp: 0.16 },
  { id: 'sharp0', q: '?crawl322=old', s: 0.85, sharp: 0 },
  { id: 'step', q: '?crawl322=old', s: 0.9, step: 0.85 },    // (old: a step mid-turn; `hold` waits for the turn to end)
  { id: 'A', q: '?crawl322=hold', s: 0.85 },                 // (the same frames as old at a fixed factor: hold changes when a step is taken)
  { id: 'B', q: '?crawl322=sharp', s: 0.85 },
  { id: 'C', q: '?crawl322=calm', s: 0.85 },
  { id: 'D', q: '?crawl322=bias', s: 0.85 },
  { id: 'CD', q: '?crawl322=calm,bias', s: 0.85 },
  { id: 'best', q: '', s: 0.85 },                            // the default build (the chosen combination: hold, sharp, bias)
  { id: 'all4', q: '?crawl322=hold,sharp,calm,bias', s: 0.85 },   // (every part, calm too)
];
const EXTRA = JSON.parse(process.env.EXTRA || '[]');
const ONLY = process.env.ONLY?.split(',');
const variants = [...ALL, ...EXTRA].filter((v) => !ONLY || ONLY.includes(v.id));
const CLIP = (process.env.CLIP || '').split(',').filter(Boolean);
const results = fs.existsSync(`${OUT}/metrics.json`) ? JSON.parse(fs.readFileSync(`${OUT}/metrics.json`, 'utf8')) : {};
const byQ = new Map(); for (const v of variants) { if (!byQ.has(v.q)) byQ.set(v.q, []); byQ.get(v.q).push(v); }   // (one boot per URL)
for (const [q, vs] of byQ) {
  const { browser, page } = await launch({ width: W, height: H });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, (q || '?') + (q.includes('?') ? '&' : '') + 'nocine');
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
  const env = await ev(() => {
    const G = game; G.testFreeze = true;
    Object.assign(G.settings, { controls: 'classic', camera: 'follow', camDist: 'far', quality: 'balanced', qualityAuto: false }); G.applySettings?.();
    G.step(0.5); P.settle(); P.yardFirst = false;
    if (G.room) { G.exitRoom({ x: -45, z: 44, a: 0 }, true, true); G.state = 'play'; for (let i = 0; i < 20; i++) G.step(0.05); }
    document.querySelectorAll('body *').forEach((e) => { if (e.tagName !== 'CANVAS' && !e.querySelector('canvas')) e.style.visibility = 'hidden'; });
    const R = G.renderer, gl = R.renderer.getContext(), I = R.renderer.info;
    const lum = () => {
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const L = new Float32Array(w * h);   // (top-left origin: rows flipped)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((h - 1 - y) * w + x) * 4; L[y * w + x] = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]; }
      return { L, px, w, h };
    };
    const gauss = (L, w, h, sg) => {
      const r = Math.max(1, Math.ceil(sg * 3)), K = []; let ks = 0; for (let i = -r; i <= r; i++) { const v = Math.exp(-(i * i) / (2 * sg * sg)); K.push(v); ks += v; }
      for (let i = 0; i < K.length; i++) K[i] /= ks;
      const t = new Float32Array(L.length), o = new Float32Array(L.length);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += K[i + r] * L[y * w + Math.min(w - 1, Math.max(0, x + i))]; t[y * w + x] = s; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += K[i + r] * t[Math.min(h - 1, Math.max(0, y + i)) * w + x]; o[y * w + x] = s; }
      return o;
    };
    window.CR = {
      place([x, z, a]) {
        const Hh = G.hero; Hh.pos.set(x, G.physics.groundAt(x, z, 60), z); Hh.prevPos.copy(Hh.pos); Hh.angle = a; Hh.resetMotion?.();
        G.camRig?.snap?.(); for (let t = 0; t < 2.5; t += 0.05) G.step(0.05);
        for (const n of G.npcs) if (n.rig?.root) n.rig.root.visible = false;   // (the people: they differ between boots)
        CR.q0 = G.camera.quaternion.clone(); CR.p0 = G.camera.position.clone();
      },
      set(v) {
        R.setAutoRes(true); R.setDyn(v.s);
        if (v.sharp !== undefined && v.sharp !== null) R.output.uniforms.sharpen.value = v.sharp;
        CR.v = v;
        return { s: R.effScale(), sharpen: +R.output.uniforms.sharpen.value.toFixed(3), pr: R.renderer.getPixelRatio(), samples: R.composer.renderTarget1.samples, q: G.settings.quality, parts: window.__crawl322?.parts ?? null, farTextures: window.__crawl322?.made ?? null };
      },
      // the camera turned by (yaw, pitch) radians from the view's pose, about its own position
      pose(yaw, pitch) {
        const c = G.camera, q = CR.q0.clone(), e = new (c.rotation.constructor)(pitch, yaw, 0, 'YXZ');
        c.quaternion.copy(q.multiply(new (q.constructor)().setFromEuler(e))); c.position.copy(CR.p0); c.updateMatrixWorld(true);
        return c.matrixWorld.elements.slice();
      },
      draw() { I.reset(); R.render(); return { calls: I.render.calls, tris: I.render.triangles, programs: I.programs?.length ?? null, textures: I.memory.textures, geometries: I.memory.geometries }; },
      // a frame as read back: one draw, or (ssaa) several with the lens shifted by sub-pixel offsets, averaged; (post) blurred
      grab() {
        const v = CR.v, n = v.ssaa || 1, c = G.camera, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
        let F;
        if (n <= 1) F = lum();
        else {
          const acc = new Float32Array(w * h), pacc = new Float32Array(w * h * 4);
          for (let i = 0; i < n; i++) {
            const jx = (i + 0.5) / n - 0.5, jy = (((i * 5 + 3) % n) + 0.5) / n - 0.5;
            c.setViewOffset(w, h, jx, jy, w, h); R.render(); const f = lum(); c.clearViewOffset();
            for (let k = 0; k < acc.length; k++) acc[k] += f.L[k] / n;
            for (let k = 0; k < pacc.length; k++) pacc[k] += f.px[k] / n;
          }
          const px = new Uint8Array(pacc.length); for (let k = 0; k < px.length; k++) px[k] = Math.round(pacc[k]);
          F = { L: acc, px, w, h };
        }
        if (v.post) F.L = gauss(F.L, w, h, v.post);
        return F;
      },
      // a turn of n frames, d radians of yaw a frame (and 0.6 d of pitch), the metric on each pair
      pan(n, d, roi, hole) {
        const c = G.camera, fy = Math.tan((c.fov * Math.PI) / 360), fx = fy * c.aspect;
        let prev = null, prevM = null, dc = null; const res = [];
        const inR = (x, y) => roi.some(([a, b, cc, dd]) => x >= a && x < cc && y >= b && y < dd) && !hole.some(([a, b, cc, dd]) => x >= a && x < cc && y >= b && y < dd);
        CR.heat = new Float32Array(gl.drawingBufferWidth * gl.drawingBufferHeight);
        for (let k = 0; k <= n; k++) {
          if (CR.v.step && k === Math.floor(n / 2)) R.setDyn(CR.v.step);
          const M = CR.pose(k * d, k * d * 0.6); dc = CR.draw();
          const F = CR.grab();
          if (prev) res.push(CR.residual(F, prev, M, prevM, fx, fy, inR));
          prev = F; prevM = M;
        }
        if (CR.v.step) R.setDyn(CR.v.s);
        return { res, dc, heat: CR.heatPng(prev, n, roi, hole) };
      },
      heatPng(F, n, roi, hole) {
        const { w, h } = F, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x2 = cv.getContext('2d'), im = x2.createImageData(w, h);
        for (let i = 0; i < w * h; i++) { const g = F.L[i] * 0.45, e = Math.min(255, Math.sqrt(CR.heat[i] / n) * 12); im.data[i * 4] = Math.min(255, g + e); im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = g; im.data[i * 4 + 3] = 255; }
        x2.putImageData(im, 0, 0); x2.strokeStyle = '#3cf'; for (const [a, b, c, d] of roi) x2.strokeRect(a + 0.5, b + 0.5, c - a - 1, d - b - 1); x2.strokeStyle = '#ff0'; for (const [a, b, c, d] of hole) x2.strokeRect(a + 0.5, b + 0.5, c - a - 1, d - b - 1);
        return cv.toDataURL('image/png');
      },
      residual(F, G0, M, M0, fx, fy, inR) {
        const a = CR.residual1(F.L, G0.L, F.w, F.h, M, M0, fx, fy, inR, true);
        const b = CR.residual1(F.LB ??= gauss(F.L, F.w, F.h, 1), G0.LB ??= gauss(G0.L, F.w, F.h, 1), F.w, F.h, M, M0, fx, fy, inR, false);
        return { ...a, lf: b.roi, lfAll: b.all };
      },
      // frame k against frame k−1 reprojected: rotation only, so a pixel's ray in k is the same world ray in k−1
      residual1(L, L0, w, h, M, M0, fx, fy, inR, heat) {
        const r = (E, i, j) => E[j * 4 + i];   // (column-major)
        const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += r(M0, k, i) * r(M, k, j); A[i][j] = s; }
        const cr = (t) => { const t2 = t * t, t3 = t2 * t; return [-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1, -1.5 * t3 + 2 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2]; };
        const at = (x, y) => L0[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
        const R2 = { all: [0, 0], roi: [0, 0], sharp: [0, 0] };
        for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
          const nx = ((x + 0.5) / w) * 2 - 1, ny = 1 - ((y + 0.5) / h) * 2, dx = nx * fx, dy = ny * fy;
          const ex = A[0][0] * dx + A[0][1] * dy - A[0][2], ey = A[1][0] * dx + A[1][1] * dy - A[1][2], ez = A[2][0] * dx + A[2][1] * dy - A[2][2];
          if (ez >= 0) continue;
          const qx = ((ex / -ez / fx + 1) / 2) * w - 0.5, qy = ((1 - ey / -ez / fy) / 2) * h - 0.5;
          if (qx < 2 || qy < 2 || qx > w - 3 || qy > h - 3) continue;
          const ix = Math.floor(qx), iy = Math.floor(qy), wx = cr(qx - ix), wy = cr(qy - iy);
          let v = 0; for (let j = 0; j < 4; j++) { let s = 0; for (let i = 0; i < 4; i++) s += wx[i] * at(ix - 1 + i, iy - 1 + j); v += wy[j] * s; }
          const e = L[y * w + x] - v;
          if (heat) CR.heat[y * w + x] += e * e;
          R2.all[0] += e * e; R2.all[1]++;
          if (inR(x, y)) {
            R2.roi[0] += e * e; R2.roi[1]++;
            R2.sharp[0] += (Math.abs(L[y * w + x + 1] - L[y * w + x - 1]) + Math.abs(L[(y + 1) * w + x] - L[(y - 1) * w + x])) / 4; R2.sharp[1]++;
          }
        }
        return { all: Math.sqrt(R2.all[0] / R2.all[1]), roi: Math.sqrt(R2.roi[0] / Math.max(1, R2.roi[1])), sharp: R2.sharp[0] / Math.max(1, R2.sharp[1]), n: R2.roi[1] };
      },
      // a frame of the turn, as PNG (the clips)
      png(k, d) {
        CR.pose(k * d, k * d * 0.6); CR.draw();
        const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x2 = cv.getContext('2d'), im = x2.createImageData(w, h);
        for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
        x2.putImageData(im, 0, 0); return cv.toDataURL('image/png');
      },
      noise() { CR.pose(0, 0); CR.draw(); const a = lum().L; CR.draw(); const b = lum().L; let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s / a.length); },
    };
    return { chrome: navigator.userAgent.replace(/^.*(Chrome\/[\d.]+).*$/, '$1'), gpu: (() => { const x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : null; })(), url: location.search, size: [gl.drawingBufferWidth, gl.drawingBufferHeight] };
  });
  console.log('boot', q || '(default)', JSON.stringify(env));
  const fyPx = (H / 2) / Math.tan((50 * Math.PI) / 360), d = PX / fyPx;
  const sc = (rs) => rs.map(([a, b, c, e]) => [Math.round(a * SX), Math.round(b * SY), Math.round(c * SX), Math.round(e * SY)]);
  for (const V of VIEWS) {
    await ev((at) => CR.place(at), V.at);   // (once per view and boot: every variant of the boot sees the same scene)
    for (const v of vs) {
      const st = await ev((v) => CR.set(v), v);
      const noise = await ev(() => CR.noise());
      const r = await ev(([n, d, roi, hole]) => CR.pan(n, d, roi, hole), [N, d, sc(V.roi), sc(V.hole)]);
      fs.writeFileSync(`${OUT}/raw/heat-${v.id}${TAG}-${V.name}.png`, Buffer.from(r.heat.split(',')[1], 'base64'));
      const m = (k) => r.res.reduce((a, x) => a + x[k], 0) / r.res.length;
      const out = { variant: v.id, url: v.q || '(default)', view: V.name, size: env.size, ...st, post: v.post ?? null, ssaa: v.ssaa ?? null, noise: +noise.toFixed(3), frames: N, pxPerFrame: PX,
        crawlLF: +m('lf').toFixed(3), crawl: +m('roi').toFixed(3), sharp: +m('sharp').toFixed(3), lfAll: +m('lfAll').toFixed(3), crawlAll: +m('all').toFixed(3), draw: r.dc };
      if (v.step) { const k = Math.floor(N / 2) - 1, s = r.res.map((x) => x.lf), rest = s.filter((_, i) => i !== k).sort((a, b) => a - b); out.stepFrame = +s[k].toFixed(3); out.otherMedian = +rest[Math.floor(rest.length / 2)].toFixed(3); out.series = s.map((x) => +x.toFixed(2)); }
      console.log('metric', JSON.stringify(out));
      results[`${v.id}${TAG}/${V.name}`] = out;
      fs.writeFileSync(`${OUT}/metrics.json`, JSON.stringify(results, null, 1));
      if (CLIP.includes(v.id)) {
        const dir = `${OUT}/raw/${v.id}${TAG}-${V.name}`; fs.mkdirSync(dir, { recursive: true });
        const NC = +process.env.CLIPFRAMES || 96, dc = d * (+process.env.CLIPSPEED || 2);   // (the clip's turn: CLIPSPEED× the metric's, ~0.7 px a frame)
        for (let k = 0; k <= NC; k++) { const s = await ev(([k, d]) => CR.png(k, d), [k, dc]); fs.writeFileSync(`${dir}/f${String(k).padStart(3, '0')}.png`, Buffer.from(s.split(',')[1], 'base64')); }
        console.log('clip frames', v.id, V.name, NC + 1);
      }
    }
  }
  await browser.close();
}
