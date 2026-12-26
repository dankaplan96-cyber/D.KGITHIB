// LEFTOVERS-29 probe C (reads only): the scene drawn into a half-float target (as the game's scene pass, before the
// bloom), read back as raw halves: negative, NaN and Inf components counted, per view and with parts of the lighting
// switched off; and the zero-length normals left in triangles that can be drawn (area > 0) after the merge's mend.
// SERVE=1 node tools/leftovers29/probe-c.mjs
import { launch, open, menu } from '../../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 960, height: 540 });
await open(page, '?nocine');
await menu(page, 'new');
const r = await page.evaluate(async () => {
  const G = game, THREE = G.renderer.renderer.constructor.__three || null;
  const R = G.renderer.renderer, W = 480, H = 270;
  const RT = new (G.renderer.composer.renderTarget1.constructor)(W, H, { type: G.renderer.composer.renderTarget1.texture.type });
  const buf = new Uint16Array(W * H * 4);
  const half = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e === 0 ? s * 2 ** -14 * (f / 1024) : e === 31 ? (f ? NaN : s * Infinity) : s * 2 ** (e - 15) * (1 + f / 1024); };
  const grab = () => {
    R.setRenderTarget(RT); R.clear(); R.render(G.scene, G.camera); R.setRenderTarget(null);
    R.readRenderTargetPixels(RT, 0, 0, W, H, buf);
    let neg = 0, nan = 0, inf = 0, min = 0; const at = [];
    for (let p = 0; p < W * H; p++) { let bad = false; for (let c = 0; c < 3; c++) { const v = half(buf[p * 4 + c]); if (Number.isNaN(v)) { nan++; bad = true; } else if (!Number.isFinite(v)) inf++; else if (v < -1e-3) { neg++; bad = true; if (v < min) min = v; } } if (bad && at.length < 6) at.push([p % W, Math.floor(p / W)]); }
    return { neg, nan, inf, min: +min.toFixed(3), at };
  };
  const views = [['fort wall, west of the square', -58, -4, -Math.PI / 2], ['the street by the house', -40, 60, 0], ['the square', -45, 5, Math.PI], ['the plateau', -80, -70, 0]];
  const out = [];
  for (const [name, x, z, a] of views) {
    const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = a; h.onGround = true; if (G.camRig.lba) G.camRig.lba.init = false;
    for (let i = 0; i < 20; i++) G.step(0.05);
    G.renderer.render();
    const base = grab();
    const lights = []; G.scene.traverse((o) => { if (o.isLight) lights.push(o); });
    const off = (pred) => { const keep = lights.filter(pred).map((l) => [l, l.intensity]); for (const [l] of keep) l.intensity = 0; const g = grab(); for (const [l, v] of keep) l.intensity = v; return g; };
    out.push({ name, base, noPoint: base.neg || base.nan ? off((l) => l.isPointLight) : null, noSun: base.neg || base.nan ? off((l) => l.isDirectionalLight) : null, noHemi: base.neg || base.nan ? off((l) => l.isHemisphereLight || l.isAmbientLight) : null });
  }
  // the meshes under the first negative pixels of the first view that had any (a ray from the camera)
  // zero normals left in drawable triangles
  let left = 0, meshes = 0; const V = G.camera.position.constructor, A = new V(), B = new V(), C = new V(), E = new V(), F = new V();
  G.scene.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.normal) return;
    const g = o.geometry, N = g.attributes.normal, P = g.attributes.position, I = g.index, n = I ? I.count / 3 : P.count / 3; let mine = 0;
    const z = (i) => !(Math.hypot(N.getX(i), N.getY(i), N.getZ(i)) > 1e-4);
    for (let t = 0; t < n; t++) { const a = I ? I.getX(3 * t) : 3 * t, b = I ? I.getX(3 * t + 1) : 3 * t + 1, c = I ? I.getX(3 * t + 2) : 3 * t + 2; if (!z(a) && !z(b) && !z(c)) continue; A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b); C.fromBufferAttribute(P, c); if (E.subVectors(B, A).cross(F.subVectors(C, A)).length() > 0) mine++; }
    if (mine) { left += mine; meshes++; }
  });
  return { views: out, zeroNormalTrisDrawable: left, inMeshes: meshes };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
