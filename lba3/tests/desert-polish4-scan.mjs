// DESERT-POLISH-4 (docs/world-polish.md "Desert Island"): the town's inventory and an overhead of it, before and after.
// Chapter 4 (or CH=5: the campaign fixture base-07, the dig behind us; WET=1: chapter 4 with the pump freed). Writes
// captures/desert-polish4/<OUT>/: inventory.json (reads, shut doors, doors, people with their feet against the ground)
// and over-<view>.png, a debug view from straight above (not a play camera). QUERY=desertpolish4=old for the old build.
// VIEWS='name:cx,cz,span;...' (desert-local metres). Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../captures/desert-polish4/' + (process.env.OUT || 'scan') + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker();
const { browser, page } = await launch({ width: 1600, height: 1600 });
const ev = (f, a) => page.evaluate(f, a);
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
if (process.env.CH === '5') {
  const v = JSON.parse(fs.readFileSync(fileURLToPath(new URL('./fixtures/campaign/base-07.save.json', import.meta.url)), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await open(page, Q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, Q); await menu(page, 'continue');
  await ev(() => { const G = game; P.settle(); if (G.room?.id !== 'desert') { G.enterRoom('desert', { x: 3400 - 104, z: 4, a: Math.PI / 2 }, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); } G.step(1); P.settle(); });
} else {
  await open(page, Q); await menu(page, 'new');
  await ev((wet) => { const G = game; P.settle();
    Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
    G.hero.hasBall = true; G.story.nextChapter(); P.settle();
    Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
    G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
    if (wet) Object.assign(G.flags, { c4_pump: true, c4_gear1: true, c4_brosk: true });
    G.enterRoom('desert', { x: 3400 - 104, z: 4, a: Math.PI / 2 }, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); G.story.applyFlags?.(); G.step(1); P.settle();
  }, !!process.env.WET);
}
// let the residents walk a while, so the overhead shows them at work
await ev(() => { for (let i = 0; i < 60; i++) game.step(0.1); P.settle(); });
const inv = await ev(() => { const G = game, R = G.rooms.desert, ox = 3400, L = (p) => (p && Number.isFinite(p.x) ? [+(p.x - ox).toFixed(1), +(p.z).toFixed(1)] : [null, null]);
  const gAt = (x, z, y) => G.physics.groundAt(x, z, y + 1.2);
  const out = { reads: R.reads.map((q) => [q.id, ...L(q)]), shut: R.shutDoors.map((d) => [d.id, ...L(d)]), npcs: [], phase: G.story.kesh?.lifePhase?.() };
  for (const n of G.npcs || []) { if (!n.present) continue; if (Math.abs(n.pos.x - ox) > 200) continue;
    const g = gAt(n.pos.x, n.pos.z, n.pos.y); out.npcs.push([n.def.id, n.def.char, ...L(n.pos), +(n.pos.y - g).toFixed(2), n.def.noTalk ? 'noTalk' : '']); }
  out.dp4 = R.dp4 ? { reads: R.dp4.reads?.map((q) => q.id), solids: R.dp4.solids?.length } : null;
  return out; });
fs.writeFileSync(path.join(OUT, 'inventory.json'), JSON.stringify(inv, null, 1));
console.log('INV', JSON.stringify(inv).slice(0, 4000));
const views = (process.env.VIEWS || 'town:-55,-8,80').split(';').filter(Boolean).map((v) => { const [n, s] = v.split(':'); const [cx, cz, span] = s.split(',').map(Number); return { n, cx, cz, span }; });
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
