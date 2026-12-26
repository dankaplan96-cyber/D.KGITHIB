// DOORS-ISLES-2612: what each island draws and holds, for a before and after (a measuring tool, no verdict).
//   SERVE=1 PORT=8461 node tests/lib/doorsisles-count.mjs <out.json> <region[,region]>      QS='&doorsisles=old'
// For each island: the draws and triangles of one picture from its arrival and from three fixed spots, its meshes and
// triangles in all, its colliders, and a print (a number) of its door list and of where its things stand.
import { launch, open, menu } from './boot.mjs';
import fs from 'node:fs';
const [OUT, REGS] = process.argv.slice(2);
const { browser, page } = await launch({ width: 640, height: 400 }), ev = (f, a) => page.evaluate(f, a);
page.on('crash', () => { console.log('CRASHED'); process.exit(3); });
await open(page, '?nocine' + (process.env.QS || '')); await menu(page, 'new');
await ev((ch) => { P.settle(); const G = game, S = G.story; G.testFreeze = true; const ci = S.chapters.findIndex((c) => c.key === ch); Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: ch }); S.index = ci; G.hero.hasBall = true; S.refreshCast?.(); P.settle(); }, process.env.CH || 'evacuation');
const all = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
for (const reg of REGS.split(',')) {
  all[reg] = await ev(async (reg) => {
    const G = game, S = G.story, R = G.regions.ensure(reg, 'count2612'); if (G.room !== R) G.enterRoom(reg, null, true, true); for (let k = 0; k < 30; k++) { G.frame(0.1, false); if (G.state === 'dialog') P.settle(); } for (let k = 0; k < 20; k++) await new Promise((r) => setTimeout(r, 100));
    const print = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; }, n2 = (v) => (Number.isFinite(v) ? v.toFixed(2) : v), o = { spots: [] };
    const sp = R.spawn, ds = (R.shutDoors || []).filter((d) => d.sill && Number.isFinite(d.ry)), pick = [0, 0.4, 0.8].map((k) => ds[Math.floor(k * ds.length)]).filter(Boolean);
    const at = [[sp.x, sp.z, sp.a || 0], ...pick.map((d) => [d.sill.x + Math.sin(d.ry) * 3, d.sill.z + Math.cos(d.ry) * 3, d.ry + Math.PI])];
    for (const [x, z, a] of at) { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z, 99), z); h.vy = 0; h.angle = a; G.doorCool = 1e9; G.camRig.snap(); for (let k = 0; k < 20; k++) { G.doorCool = 1e9; G.frame(0.05, false); if (G.state === 'dialog') P.settle(); }
      const I = G.renderer.renderer.info; I.autoReset = false; I.reset(); G.renderer.render(); o.spots.push([I.render.calls, I.render.triangles]); I.autoReset = true; }
    let meshes = 0, tris = 0; R.group.traverse((m) => { if (!m.isMesh) return; meshes++; const g = m.geometry; tris += (g.index ? g.index.count : g.attributes.position?.count || 0) / 3 * (m.isInstancedMesh ? m.count : 1); });
    const C = G.physics.colliders.filter((c) => Math.hypot(c.x - sp.x, c.z - sp.z) < 150); o.meshes = meshes; o.tris = Math.round(tris); o.cols = C.length; o.steps = C.filter((c) => c.stair).length;
    o.doors = (R.shutDoors || []).length; o.doorsPrint = print((R.shutDoors || []).map((d) => [d.id, n2(d.x), n2(d.y), n2(d.z)].join()).join(';'));
    o.colsPrint = print(C.filter((c) => !c.stair).map((c) => [c.type, n2(c.x), n2(c.z), n2(c.r ?? c.hw), n2(c.top)].join()).join(';'));
    const where = []; R.group.traverse((m) => { if (m.isInstancedMesh) { const A = m.instanceMatrix.array; for (let i = 0; i < m.count; i++) where.push([n2(A[i * 16 + 12]), n2(A[i * 16 + 14])].join()); } else if (m.isMesh && (m.position.x || m.position.z)) where.push([n2(m.position.x), n2(m.position.z)].join()); }); o.placed = where.length; o.placedPrint = print(where.sort().join(';'));
    return o;
  }, reg);
  console.log(reg, JSON.stringify(all[reg])); fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
}
await browser.close(); process.exit(0);
