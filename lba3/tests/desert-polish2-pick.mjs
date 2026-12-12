// DESERT-POLISH-2 diagnosis aid (dev only): from a capture spot of tests/desert-polish2-spots.json (SPOT=name), pick
// what is drawn at screen pixels (PX='x,y;x,y' on the 1280×720 capture): the mesh's name, its parent chain, the hit
// point (desert-local), the ground under it and the colliders there. A diagnosis tool, not a check.
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check } = checker();
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '')); await menu(page, 'new');
await ev(() => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); G.camRig.setMode('follow'); });
const spots = JSON.parse(fs.readFileSync(fileURLToPath(new URL('./desert-polish2-spots.json', import.meta.url)), 'utf8'));
const s = spots.find((q) => q.name === process.env.SPOT) || { x: +process.env.X, z: +process.env.Z, a: +(process.env.A || 0) };
const px = (process.env.PX || '640,360').split(';').map((p) => p.split(',').map(Number));
const r = await ev(async ({ s, px }) => { const G = game, h = G.hero, THREE = G.THREE || (await import('three'));
  if (G.room?.id !== 'desert') { G.enterRoom('desert', { x: 3400 + s.x, z: s.z, a: s.a }, true); for (let i = 0; i < 40 && G.trans; i++) G.step(0.05); }
  const x = 3400 + s.x; h.pos.set(x, G.physics.groundAt(x, s.z, s.y ?? 40), s.z); h.angle = s.a ?? 0; h.onGround = true; h.vy = 0; G.camRig.lba.init = false;
  G.step(1.4); G.renderer.render();
  const cam = G.camera, rc = new THREE.Raycaster(), out = [];
  for (const [X, Y] of px) {
    rc.setFromCamera(new THREE.Vector2(X / 640 - 1, 1 - Y / 360), cam);
    const hits = rc.intersectObjects(G.scene.children, true).filter((q) => q.object.visible !== false && !q.object.isSprite).slice(0, 3);
    out.push({ px: [X, Y], hits: hits.map((q) => { const chain = []; for (let o = q.object; o && chain.length < 4; o = o.parent) chain.push(o.name || o.type);
      const p = q.point; return { chain, at: [+(p.x - 3400).toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], ground: +(G.physics.groundAt(p.x, p.z, p.y + 0.5) ?? NaN).toFixed(2), inst: q.instanceId, dist: +q.distance.toFixed(1) }; }) });
  }
  return { at: [+(h.pos.x - 3400).toFixed(1), +h.pos.y.toFixed(2), +h.pos.z.toFixed(1)], out };
}, { s, px });
console.log(JSON.stringify(r, null, 1));
check('picked', !!r);
await browser.close();
done();
