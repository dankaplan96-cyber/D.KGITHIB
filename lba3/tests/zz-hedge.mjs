import { launch, open, menu } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
const OUT = '/tmp/claude-0/s/888425856832/scratchpad/hedge/'; mkdirSync(OUT, { recursive: true });
let { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
for (const [tag, q] of [['new', ''], ['old', '&hedge2312=old&ticketboard=old']]) {
  await open(page, '?nocine' + q); await menu(page, 'new');
  const r = await ev(() => { const G = game, f = G.flags; P.settle(); Object.assign(f, { prologueDone: true, intro: true, opening: true, c1_started: true, c1_done: true, c2_done: true, exp: 1 }); G.hero.hasBall = true;
    G.regions.ensure('desert', 'test'); const i = G.story.chapters.findIndex((c) => c.key === 'dig'); f.chapter = i; f.chapterKey = 'dig';
    Object.assign(f, { c4_started: true, c4_pumpTask: true, c4_pump: true, c4_trust: true, c4_rope: true, c4_ilka: true, c4_notebook: true, c4_digOpen: true, sp_c4ask: true, su_bounce: true, dt_v: 1, dt_strip: true, dt_hail: true, dt_cut: true, dt_second: true, dt_again: true }); G.hero.arms.lightning = true; G.hero.mp = 8;
    G.story.applyFlags(); G.updateObjective(); const g = G.rooms.desert.dig.gate; G.regions.enter?.('desert'); return { room: G.room?.id, g: { x: g.x, z: g.z }, reads: G.rooms.desert.reads.map((r) => r.id) }; });
  console.log(tag, JSON.stringify(r));
  await ev(() => { const G = game, g = G.rooms.desert.dig.gate; G.enterRoom ? 0 : 0; if (G.room?.id !== 'desert') G.gotoRoom?.('desert'); });
  const info = await ev(() => { const G = game, D = G.rooms.desert.dig, N = D.nest, h = G.hero; h.invuln = 999; G.room = G.rooms.desert;
    h.pos.set(D.x + (N.x - D.x) * 1.6, 0, D.z + (N.z - D.z) * 1.6); h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z); for (let i = 0; i < 10; i++) G.step(0.1);
    const tri = N.crust.children.map((m) => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3); return { tri, y: h.pos.y, N: [N.x, N.y, N.z], D: [D.x, D.bottomY, D.z] }; });
  console.log(tag, JSON.stringify(info));
  const cam = async (name, p, t) => { await ev(([p, t]) => { const G = game, c = G.camera || G.renderer.camera || G.camRig.camera; c.position.set(...p); c.lookAt(...t); c.updateMatrixWorld(); document.querySelectorAll('#hud, .hud, #objective').forEach((e) => { e.style.visibility = 'hidden'; }); G.renderer.render(); }, [p, t]); await page.screenshot({ path: OUT + name + '-' + tag + '.jpg', type: 'jpeg', quality: 88, timeout: 180000 }); };
  const [dx, by, dz] = info.D;
  await cam('rim', [dx + 17, by + 13, dz + 15], [dx, by + 1, dz]);
  await cam('terrace', [dx + 11.5, by + 4.2, dz + 1], [dx, by + 1.0, dz - 4]);
  const s = await ev(() => { const S = game.rooms.desert.oldHomes?.s40 || game.regions.built('desert').oldHomes?.s40; return S && { x: S.sill.x, y: S.y, z: S.sill.z, ry: S.ry }; }); console.log(JSON.stringify(s));
  if (s) await cam('bashir', [s.x + Math.sin(s.ry) * 8 + Math.cos(s.ry) * 2, s.y + 3, s.z + Math.cos(s.ry) * 8 - Math.sin(s.ry) * 2], [s.x, s.y + 2, s.z]);
}
await browser.close();
