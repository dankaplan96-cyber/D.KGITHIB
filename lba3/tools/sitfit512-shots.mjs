// SITFIT-512 / SHAREBENCH-512: the bench pictures. Q=<url switches> OUT=captures/sitfit512/<before|after> SERVE=1 node tools/sitfit512-shots.mjs
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const Q = process.env.Q || '', OUT = process.env.OUT;
fs.mkdirSync(OUT.replace(/\/[^/]*$/, ''), { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (Q ? '&' + Q : '')); await menu(page, 'new');
await ev(() => { game.hero.hasBall = true; P.settle(); Object.assign(game.flags, { prologueDone: true, intro: true }); game.exitRoom({ x: -42, z: 8, a: 0 }, true, true); game.step(0.5); });
// (the camera is placed, the frame drawn and the loop held in one step: the play camera does not move it in between)
const shot = async (name, m, ang, dist, hgt, look = 0.5) => {
  await ev(({ m, ang, dist, hgt, look }) => { const G = game, c = G.camera, a = m.a + ang; G.testFreeze = true;
    c.position.set(m.x + Math.sin(a) * dist, m.y + hgt, m.z + Math.cos(a) * dist); c.lookAt(m.x, m.y + look, m.z); c.updateMatrixWorld(); G.renderer.render(G.scene, c); }, { m, ang, dist, hgt, look });
  await page.screenshot({ path: `${OUT}-${name}.png` }); await ev(() => { game.testFreeze = false; }); };
// 1) SITFIT: Brix (a Grobo) and Tilde (a Rabbibunny) seated, side view at seat height
for (const [id, sid] of [['brix', 'brix_lane'], ['tilde', 'tilde_bench']]) {
  const m = await ev(({ id, sid }) => { const G = game, W = G.walkers, r = W.res.find((q) => q.def.id === id), i = r.stops.findIndex((q) => q.id === sid), s = r.stops[i];
    W.force = 0; for (const q of W.res) if (q !== r) q.away = 'test';
    r.ri = i; r.slotAt(s); r.arrived(s, true); r.tmr = 999;
    const h = G.hero; h.pos.set(s.x + 8, G.physics.groundAt(s.x + 8, s.z + 8, h.pos.y + 5), s.z + 8); h.prevPos.copy(h.pos); h.sync();
    G.step(1.5, 1 / 30); r.tmr = 999; G.hero.rig.root.visible = false;
    return { x: r.pos.x, y: r.sit?.ya ?? r.pos.y, z: r.pos.z, a: s.seat.a, rest: +(r.pos.y - (r.sit?.ya ?? 0)).toFixed(3) }; }, { id, sid });
  console.log(id, JSON.stringify(m));
  await shot(`sit-${id}`, m, 0.75, 2.3, 0.8, 0.5);
  await ev(() => { for (const q of game.walkers.res) q.away = null; game.hero.rig.root.visible = true; });
}
// 2) SHAREBENCH: Ume seated on the lane-top bench, Zed standing by it at its slot; Ume's time is up: where she gets up to
const sb = await ev(() => { const G = game, W = G.walkers, ume = W.res.find((r) => r.def.id === 'ume'), zed = W.res.find((r) => r.def.id === 'zed');
  W.force = 0; for (const q of W.res) if (q !== ume && q !== zed) q.away = 'test';
  const iu = ume.stops.findIndex((s) => s.id === 'ume_b2'), iz = zed.stops.findIndex((s) => s.id === 'zed_bench');
  zed.away = 'test'; ume.ri = iu; ume.slotAt(ume.stops[iu]); ume.arrived(ume.stops[iu], true); ume.tmr = 999; G.step(1.0, 1 / 30);
  zed.away = null; zed.ri = iz; zed.slotAt(zed.stops[iz]); zed.arrived(zed.stops[iz], true); zed.tmr = 999; zed.hold = 30; G.step(2.0, 1 / 30);
  const s = ume.stops[iu], h = G.hero; h.pos.set(s.x + 8, G.physics.groundAt(s.x + 8, s.z + 8, h.pos.y + 5), s.z + 8); h.prevPos.copy(h.pos); h.sync();
  ume.tmr = 0; let worst = 9;
  for (let k = 0; k < 40; k++) { G.step(1 / 30); worst = Math.min(worst, Math.hypot(ume.pos.x - zed.pos.x, ume.pos.z - zed.pos.z) - ume.bodyR - zed.bodyR); }
  G.hero.rig.root.visible = false; ume.hold = 30; zed.hold = 30;
  return { x: (ume.pos.x + zed.pos.x) / 2, y: zed.pos.y, z: (ume.pos.z + zed.pos.z) / 2, a: s.seat.a, ume: ume.st, zed: zed.st, worst: +worst.toFixed(2), d: +Math.hypot(ume.pos.x - zed.pos.x, ume.pos.z - zed.pos.z).toFixed(2) }; });
console.log('share', JSON.stringify(sb));
await shot('share', sb, 0.9, 4.5, 2.4, 0.8);
await browser.close();
