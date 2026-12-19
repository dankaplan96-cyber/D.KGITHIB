// LAMPS-272 probe: lamps drawn by the term alone vs by their far pools alone, same frame, same camera (Zeelich, Medium,
// the street spot of tools/lamps272-shots.mjs). Groups: one lamp ~15 m and ~30 m ahead, twelve lamps round 30 m and 50 m
// ahead (none with a real light). Per group: the frame's brightness added by each (sum over the frame) and, on pixels lit
// by both, the far pools' added light over the term's (quartiles: on the ground ~1.0 means the same light).
//   SERVE=1 SKY=night node tools/lamps272-probe.mjs <out dir> <shots dir>/info.json
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const spot = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).spots.zeelich;
const SKY = process.env.SKY || 'night';
const { browser, page } = await launch({ width: 640, height: 360 });
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'medium', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine'); await menu(page, 'new');
const r = await page.evaluate(({ spot, SKY }) => {
  const G = game, h = G.hero, R = G.renderer.renderer, gl = R.getContext();
  G.benchIdle = () => {};
  window.__ls.sky.pin(SKY);
  if (G.room?.id !== 'zeelich') G.enterRoom('zeelich', null, true, true);
  G.settings.qualityAuto = false; G.settings.quality = 'medium'; G.applySettings();
  h.pos.set(spot.x, G.physics.groundAt(spot.x, spot.z), spot.z); h.angle = spot.a;
  G.bench?.setCamera?.('follow');
  if (G.camRig) { G.camRig.yaw = h.angle + Math.PI; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.(); }
  for (let i = 0; i < 60; i++) { h.pos.x = spot.x; h.pos.z = spot.z; h.angle = spot.a; G.step(1 / 30); }
  const A = window.__lamps272.area(G), F = A.far, M = F.mesh, S = A.sites, fI0 = F.fI.slice(), aI0 = F.aI.slice(), vis0 = M.visible;
  const U = window.__lamp252.U.lsLamp.value, N = window.__lamp252.U.lsLampN.value, U0 = U.slice(), N0 = N[0];
  const w = R.domElement.width, hh = R.domElement.height, grab = () => { G.renderer.render(); const px = new Uint8Array(w * hh * 4); gl.readPixels(0, 0, w, hh, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
  const ahead = (d) => ({ x: h.pos.x + Math.sin(h.angle) * d, z: h.pos.z + Math.cos(h.angle) * d });
  const P = (s) => s.mk.userData.wp ?? s.mk.getWorldPosition(s.mk.position.clone());
  const full = S.map((s, i) => aI0[i]);
  const real = S.map((s, i) => full[i] * (s.rw || 0));
  const out = [];
  for (const [want, cnt] of [[15, 1], [30, 1], [30, 12], [50, 12]]) {
    const c = ahead(want), grp = S.map((s, i) => ({ i, d: Math.hypot(P(s).x - c.x, P(s).z - c.z) })).filter((o) => full[o.i] > 0 && !(S[o.i].rw > 0)).sort((a, b) => a.d - b.d).slice(0, cnt).map((o) => o.i);
    if (!grp.length) continue;
    const base = () => { N[0] = 0; F.fI.fill(0); for (let i = 0; i < S.length; i++) F.aI[i] = real[i]; };
    base(); window.__lamps272.sum(F); M.visible = false; const r0 = grab();
    grp.forEach((i, n) => { const p = P(S[i]), L = S[i].mk, o = n * 8, I = full[i], lc = S[i].lc; U[o] = p.x; U[o + 1] = p.y; U[o + 2] = p.z; U[o + 3] = L.distance > 0 ? L.distance : 10; U[o + 4] = lc.r * I; U[o + 5] = lc.g * I; U[o + 6] = lc.b * I; U[o + 7] = S[i].own ? L.decay : 1; });
    N[0] = grp.length; const r1 = grab();
    base(); for (const i of grp) { F.fI[i] = full[i]; F.aI[i] = full[i]; } window.__lamps272.sum(F); M.visible = true; const r2 = grab();
    let s1 = 0, s2 = 0;
    const d1 = new Uint8Array(w * hh), d2 = new Uint8Array(w * hh), pr = [];
    for (let i = 0; i < w * hh; i++) {
      const a = (r1[i * 4] + r1[i * 4 + 1] + r1[i * 4 + 2]) - (r0[i * 4] + r0[i * 4 + 1] + r0[i * 4 + 2]);
      const b = (r2[i * 4] + r2[i * 4 + 1] + r2[i * 4 + 2]) - (r0[i * 4] + r0[i * 4 + 1] + r0[i * 4 + 2]);
      d1[i] = Math.max(0, Math.min(255, a * 2)); d2[i] = Math.max(0, Math.min(255, b * 2));
      s1 += Math.max(0, a); s2 += Math.max(0, b); if (a > 12 && b > 4) pr.push(b / a);
    }
    pr.sort((x, y) => x - y); const q = (f) => pr.length ? +pr[Math.floor(f * (pr.length - 1))].toFixed(2) : null;
    out.push({ want: want + 'x' + cnt, lamps: grp.length, sumTerm: s1, sumFar: s2, ratio: +(s2 / Math.max(1, s1)).toFixed(2), groundRatio: [q(0.25), q(0.5), q(0.75)], n: pr.length, d1: Array.from(d1), d2: Array.from(d2), w, h: hh });
  }
  F.fI.set(fI0); F.aI.set(aI0); window.__lamps272.sum(F); M.visible = vis0; U.set(U0); N[0] = N0;
  return { out, verts: M.geometry.attributes.position.count, tris: M.geometry.index.count / 3, pairs: F.pv.length };
}, { spot, SKY });
for (const o of r.out) {
  fs.writeFileSync(`${OUT}/d-${SKY}-${o.want}.json`, JSON.stringify({ w: o.w, h: o.h, d1: o.d1, d2: o.d2 }));
  delete o.d1; delete o.d2; console.log(JSON.stringify(o));
}
console.log('mesh', r.verts, r.tris, r.pairs);
await browser.close();
