// DESERT-POLISH-3 (from DESERT-POLISH-1's): frame pacing and draw calls on one fixed camera route past what this round
// adds (the quay → the lighthouse's spit → the bell and the board end; then the research post → Temple Park's gate and
// well → the track's gate to the dig), Balanced preset, 960×540, the play camera (Follow). The hero is carried
// along the route at walking pace (4 m/s) each real frame, so the same views are drawn before and after; control
// returned (no loading inside the timing). Prints median / p95 / p99 frame time, frames over 33 and 50 ms, draw calls.
// QUERY=desertpolish3=old for the build before it. Automated runtime only (SwiftShader): software rendering, not a GPU.
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, context, page } = await launch({ width: 960, height: 540 });
await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '')); await menu(page, 'new');
await ev(() => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); });
const ROUTE = [[-104, 4], [-112, -10], [-119, -19], [-116, -40], [-117, -55], [-119, -64], [-112, -70], [-80, -60], [20, -45], [40, -42], [53.5, -46], [53.5, -57], [47, -60], [40, -20], [36, 21.5], [46, 25]];
const r = await ev(async (ROUTE) => {
  const G = game, h = G.hero, info = G.renderer.renderer?.info || G.renderer.info;
  const seg = []; let L = 0; for (let i = 0; i < ROUTE.length - 1; i++) { const d = Math.hypot(ROUTE[i + 1][0] - ROUTE[i][0], ROUTE[i + 1][1] - ROUTE[i][1]); seg.push([L, d, i]); L += d; }
  const at = (s) => { for (const [l0, d, i] of seg) if (s <= l0 + d) { const t = (s - l0) / d, a = ROUTE[i], b = ROUTE[i + 1]; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, a: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } const e = ROUTE.at(-1); return { x: e[0], z: e[1], a: 0 }; };
  const place = (s) => { const p = at(s); h.pos.set(3400 + p.x, G.physics.groundAt(3400 + p.x, p.z, h.pos.y + 3), p.z); h.angle = p.a; h.onGround = true; h.vy = 0; };
  place(0); G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false;
  G.testFreeze = false;
  await new Promise((res) => setTimeout(res, 3000));   // (settled: control returned, warm)
  const dts = [], calls = []; let s = 0, last = performance.now();
  await new Promise((res) => { const f = (now) => { const dt = now - last; last = now; dts.push(dt); calls.push(info?.render?.calls ?? 0); s += 4 * Math.min(dt, 250) / 1000; if (s >= L) return res(); place(s); requestAnimationFrame(f); }; requestAnimationFrame(f); });
  G.testFreeze = true;
  dts.shift(); calls.shift();
  const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return +b[Math.min(b.length - 1, Math.floor(p * b.length))].toFixed(1); };
  return { frames: dts.length, length: +L.toFixed(0), median: q(dts, 0.5), p95: q(dts, 0.95), p99: q(dts, 0.99), over33: dts.filter((d) => d > 33).length, over50: dts.filter((d) => d > 50).length, drawMedian: q(calls, 0.5), drawMax: Math.max(...calls), quality: G.settings.quality, gl: (() => { try { const gl = G.renderer.renderer.getContext(); const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a'; } catch { return 'n/a'; } })() };
}, ROUTE);
console.log('PERF ' + JSON.stringify(r));
check('the route was drawn', r.frames > 20, r);
await browser.close();
done();
