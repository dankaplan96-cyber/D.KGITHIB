// CITADEL-POLISH-1 (docs/world-polish.md "Citadel"; docs/world-polish/CITADEL-ANCHORS.he.md): an inventory of Citadel
// Island as each of chapters 1, 2, 8 and 10 has it: the doors the story opens, every house's door (open or shut), the
// named spots, the people out (each one's feet against the support under him, sampled from his own height: stairs,
// piers and shelves count, not the lowest terrain), and an overhead render (a debug view for the anchor sheet; not a
// play camera). CH=1,2,8,10 (default 1); OUT=<dir under captures/citadel-polish1> (default 'scan');
// QUERY=citadelpolish1=old; VIEWS='name:cx,cz,span;...' (overheads, taken in the first chapter of CH only).
// Automated runtime only (SwiftShader).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = fileURLToPath(new URL('../captures/citadel-polish1/' + (process.env.OUT || 'scan') + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker();
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const FX = { 1: 'base-01', 2: 'base-03', 8: 'base-11', 9: 'base-12' };
const WANT = (process.env.CH || '1').split(',').map(Number);
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const BASE = (() => { const src = fs.readFileSync(path.join(HERE, 'exp-survey.mjs'), 'utf8'); const a = src.indexOf('const BASE = {'), b = src.indexOf('\nconst helpers'); return new Function(src.slice(a, b) + '\nreturn BASE;')(); })();
const { browser, page } = await launch({ width: 1400, height: 1400 });
const ev = (f, a) => page.evaluate(f, a);
export async function loadChapter(n) {
  await open(page, Q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(FX[n === 10 ? 9 : n]));
  await open(page, Q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  if (n === 10) await ev((flags) => { const G = game; P.settle(); G.scene323?.reset(); const i = G.story.chapters.findIndex((x) => x.key === 'throttle');
    for (const k of Object.keys(G.flags)) delete G.flags[k]; Object.assign(G.flags, flags, { exp: 1, chapter: i, chapterKey: 'throttle' });
    G.hero.hasBall = true; G.hero.hasSword = true; G.story.applyFlags(); if (G.room) G.exitRoom({ x: -36, z: -10, a: 0 }, true, true); G.step(0.5); P.settle(); }, BASE);
  await ev(() => { const G = game; G.testFreeze = true; if (G.room) G.exitRoom({ x: -36, z: -10, a: 0 }, true, true); G.step(0.5); P.settle(); G.step(0.5); P.settle(); });
}
const all = {};
let first = true;
for (const n of WANT) {
  await loadChapter(n);
  const inv = await ev(() => { const G = game, W = G.world, r1 = (v) => +(+v).toFixed(2);
    const sup = (x, z, y) => G.physics.groundAt(x, z, y + 1.2);
    const out = { chapter: G.flags.chapterKey, room: G.room?.id ?? 'citadel', hero: [r1(G.hero.pos.x), r1(G.hero.pos.z), r1(G.hero.pos.y)], worldKeys: Object.keys(W).sort() };
    out.doors = G.story.doors().filter((d) => !d.region || d.region === 'citadel').map((d) => ({ room: d.room, house: d.house, x: r1(d.x), z: r1(d.z), r: d.r, y: r1(sup(d.x, d.z, G.physics.groundAt(d.x, d.z, 40))) }));
    out.houses = (W.houses || []).map((h) => ({ id: h.id, x: r1(h.x), z: r1(h.z), ry: r1(h.ry || 0), door: h.door ? [r1(h.door.x), r1(h.door.z)] : null, open: out.doors.some((d) => d.house === h.id || (h.door && Math.hypot(d.x - h.door.x, d.z - h.door.z) < 1.2)) }));
    out.named = {};
    for (const k of Object.keys(W)) { const v = W[k]; if (v && typeof v === 'object' && Number.isFinite(v.x) && Number.isFinite(v.z)) out.named[k] = [r1(v.x), r1(v.z), ...(Number.isFinite(v.ry) ? [r1(v.ry)] : [])]; }
    out.shut = (W.shutDoors || []).map((d) => ({ id: d.id, x: r1(d.x), z: r1(d.z), y: r1(d.y ?? 0), ry: r1(d.ry || 0) }));
    out.signs = (W.signs || []).filter((s) => Number.isFinite(s?.x)).map((s) => ({ id: s.id ?? s.text ?? null, x: r1(s.x), z: r1(s.z) }));
    out.sub = { lighthouse: W.lighthouse && Object.keys(W.lighthouse), spaceport: W.spaceport && Object.keys(W.spaceport), station: W.station && Object.keys(W.station), depot: W.depot && Object.keys(W.depot), harbour: W.harbour && Object.keys(W.harbour), laneGate: W.laneGate && Object.keys(W.laneGate) };
    out.npcs = [];
    for (const p of G.npcs || []) { if (!p.present || (p.region && p.region !== 'citadel') || !p.pos) continue; if (G.room) continue;
      const g = sup(p.pos.x, p.pos.z, p.pos.y); out.npcs.push({ id: p.name ?? p.id ?? p.def?.id, x: r1(p.pos.x), z: r1(p.pos.z), y: r1(p.pos.y), off: r1(p.pos.y - g), a: r1(p.angle ?? p.a ?? 0), vis: p.group ? p.group.visible : (p.mesh ? p.mesh.visible : null) }); }
    out.objective = G.hud?.objectiveText ?? null;
    return out; });
  all[n] = inv; fs.writeFileSync(path.join(OUT, `inventory-ch${n}.json`), JSON.stringify(inv, null, 1));
  console.log('INV ch' + n, JSON.stringify(inv).slice(0, 5000));
  check(`chapter ${n}: Citadel inventory taken outdoors`, inv.room === 'citadel' && inv.houses.length > 0, { doors: inv.doors.length, npcs: inv.npcs.length });
  if (first && !process.env.NOVIEWS) {
    const views = (process.env.VIEWS || 'island:-76,16,236').split(';').filter(Boolean).map((v) => { const [nm, s] = v.split(':'); const [cx, cz, span] = s.split(',').map(Number); return { n: nm, cx, cz, span }; });
    for (const v of views) {
      await ev(({ cx, cz, span }) => { const G = game, cam = G.camera, h = G.hero;
        h.pos.set(cx, G.physics.groundAt(cx, cz, 60), cz); G.step(0.3);
        G.scene.fog && (G.scene.fog.near = 1e5, G.scene.fog.far = 2e5);
        const H = 900; cam.fov = 2 * Math.atan(span / 2 / H) * 180 / Math.PI; cam.aspect = 1; cam.near = 200; cam.far = 1200;
        cam.position.set(cx, H, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        G.camRig.update = () => {}; G.farCull && (G.farCull.update = () => {});
        G.scene.traverse((o) => { if (o.userData?.farHidden) o.visible = true; });
        G.renderer.render(); }, v);
      await page.screenshot({ path: path.join(OUT, `over-${v.n}.png`), timeout: 240000 });
      fs.writeFileSync(path.join(OUT, `over-${v.n}.json`), JSON.stringify(v));
    }
  }
  first = false;
}
await browser.close();
done();
