// DESERT-POLISH-3 (from DESERT-POLISH-2's; docs/world-polish.md "Desert Island"): an inventory of the island's places in chapter 4 (or the
// state SAVE names): its doors (open and shut), reads, exits, the people present (each one's feet against the ground under
// him, sampled from his own height, not the lowest terrain), and an overhead render with every one marked (a debug view
// for the review sheet; not a play camera). OUT=<dir under captures/desert-polish3> (default 'scan'); QUERY=desertpolish3=old;
// CH=5 for chapter 5 (the dig done). Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/desert-polish3/' + (process.env.OUT || 'scan') + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker();
const { browser, page } = await launch({ width: 1600, height: 1600 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '')); await menu(page, 'new');
await ev((ch) => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  G.enterRoom('desert', { x: 3400 - 104, z: 4, a: Math.PI / 2 }, true); for (let i = 0; i < 60 && G.trans; i++) G.step(0.05); G.step(1); P.settle();
}, process.env.CH || '4');
const inv = await ev(() => { const G = game, R = G.rooms.desert, ox = 3400, L = (p) => (p && Number.isFinite(p.x) ? [+(p.x - ox).toFixed(1), +(p.z).toFixed(1)] : [null, null]);
  const gAt = (x, z, y) => G.physics.groundAt(x, z, y + 1.2);
  const out = { keys: Object.keys(R).sort(), reads: R.reads.map((q) => [q.id, ...L(q)]), shut: R.shutDoors.map((d) => [d.id, ...L(d)]),
    doors: G.story.doors().filter((d) => (d.region || 'citadel') === 'desert' || d.region === undefined && false).map((d) => [d.room || d.id || d.to, ...L(d)]),
    exits: (R.exits || []).map((e) => [e.to || e.room, ...L(e)]), npcs: [] };
  for (const n of G.npcs || []) { if (!n.present || n.region && n.region !== 'desert') continue; if (Math.abs(n.pos.x - ox) > 400) continue;
    const g = gAt(n.pos.x, n.pos.z, n.pos.y); out.npcs.push([n.id, ...L(n.pos), +n.pos.y.toFixed(2), +(n.pos.y - g).toFixed(2)]); }
  out.named = {}; for (const k of ['plaza', 'oasis', 'dock', 'camp', 'dig', 'ruins', 'school', 'portLudo', 'post']) if (R[k]) out.named[k] = L(R[k]);
  if (R.hacienda) out.named.hacienda = L(R.hacienda.sage || R.hacienda);
  if (R.bu70) { out.named.bu70door = L(R.bu70.door); out.named.bu70pad = L(R.bu70.pad); }
  return out; });
fs.writeFileSync(path.join(OUT, 'inventory.json'), JSON.stringify(inv, null, 1));
console.log('INV', JSON.stringify(inv).slice(0, 6000));
// overheads: CX,CZ,SPAN; several (VIEWS='name:cx,cz,span;...')
const views = (process.env.VIEWS || 'island:-10,-20,320').split(';').filter(Boolean).map((v) => { const [n, s] = v.split(':'); const [cx, cz, span] = s.split(',').map(Number); return { n, cx, cz, span }; });
for (const v of views) {
  await ev(({ cx, cz, span }) => { const G = game, cam = G.camera, h = G.hero;
    h.pos.set(3400 + cx, G.physics.groundAt(3400 + cx, cz, 60), cz); G.step(0.3);
    G.scene.fog && (G.scene.fog.near = 1e5, G.scene.fog.far = 2e5);
    const H = 900; cam.fov = 2 * Math.atan(span / 2 / H) * 180 / Math.PI; cam.aspect = 1; cam.near = 200; cam.far = 1200;
    cam.position.set(3400 + cx, H, cz); cam.up.set(0, 0, -1); cam.lookAt(3400 + cx, 0, cz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    G.camRig.update = () => {}; G.farCull && (G.farCull.update = () => {});
    G.scene.traverse((o) => { if (o.userData?.farHidden) o.visible = true; });
    G.renderer.render(); }, v);
  await page.screenshot({ path: path.join(OUT, `over-${v.n}.png`), timeout: 240000 });
  fs.writeFileSync(path.join(OUT, `over-${v.n}.json`), JSON.stringify(v));
}
check('inventory and overheads written', inv.reads.length > 0, { reads: inv.reads.length });
await browser.close();
done();
