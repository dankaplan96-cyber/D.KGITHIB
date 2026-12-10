// #68 stage 7b: what the island's merged meshes are made of. Before the island is built, merge.js's record hook
// (globalThis.__PLACE_REC, as tests/place-scan.mjs uses it) is set: every part merged is tallied by its geometry (type and
// size), its group and whether it casts a shadow: how many and how many triangles. Within RADIUS m of AT (local metres)
// if given. Built only (no render).
//   SERVE=1 [QS=] [AT=-90,54] [RADIUS=80] node tools/p68-s7b-parts.mjs
// Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
await open(page, '?nocine&principal68=1' + (process.env.QS || ''));
await menu(page, 'new');
const out = await page.evaluate(async ({ AT, RAD }) => {
  const G = game; G.testFreeze = true;

  const N = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : N), apply: () => N });
  const T = (globalThis.__P7B = { rows: new Map() });
  globalThis.__PLACE_REC = new Proxy({ merged(list, mesh, group) {
    for (const o of list) {
      const g = o.geometry, tris = Math.round((g.index ? g.index.count : g.attributes.position.count) / 3), p = o.getWorldPosition?.(new o.position.constructor()) || o.position;
      const kind = (g.type || 'geo') + ':' + (g.name || (g.parameters ? JSON.stringify(g.parameters).slice(0, 60) : tris + 't'));
      T.rows.set(T.rows.size, { grp: group.name || group.type, kind, tris, sh: o.castShadow, x: p.x, z: p.z, mat: o.material?.name || '#' + (o.material?.color?.getHexString?.() || '') });
    }
  } }, { get: (t, k) => t[k] || N });
  G.regions.ensure('p68', 'probe'); G.enterRoom('p68', null, true, true); for (let i = 0; i < 60; i++) G.step(0.05);
  const Rg = G.room; const kits = () => { let k = false; Rg.group.traverse((m) => { if (m.name === 'p68kits') k = true; }); return k; };
  for (let k = 0; k < 180 && !(Rg.p68s3?.ready?.() && kits()); k++) { await new Promise((r) => setTimeout(r, 1000)); G.step(0.1); }
  const by = {}, ox = 5200, oz = -2400;
  for (const r of globalThis.__P7B.rows.values()) {
    if (AT && Math.hypot(r.x - ox - AT[0], r.z - oz - AT[1]) > RAD) continue;
    const k = `${r.grp} ${r.kind}${r.sh ? ' [sh]' : ''}`; const e = (by[k] ||= { n: 0, tris: 0, mats: new Set() }); e.n++; e.tris += r.tris; e.mats.add(r.mat);
  }
  const tot = Object.values(by).reduce((a, e) => a + e.tris, 0);
  return { tot, rows: Object.entries(by).sort((a, b) => b[1].tris - a[1].tris).slice(0, 60).map(([k, e]) => `${String(e.n).padStart(6)} x  ${String(Math.round(e.tris / 1000)).padStart(5)}k  ${k}  (${[...e.mats].slice(0, 4).join(' ')})`) };
}, { AT: process.env.AT ? process.env.AT.split(',').map(Number) : null, RAD: +(process.env.RADIUS || 80) });
console.log('total k tris', Math.round(out.tot / 1000)); for (const r of out.rows) console.log(r);
console.log('errors', errs.length, errs.slice(0, 3));
await browser.close(); process.exit(0);
