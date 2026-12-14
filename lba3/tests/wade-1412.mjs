// WADE-1412 (the owner, 14.12, a photo of Citadel's clear sandy shallows by a pier: "in shallow water like here Twinsen
// can and should walk"). Citadel, outdoors: shore spots found by scanning the terrain (dry sand within 3 m of a bed
// 0.45–0.7 m under the sea). From the dry sand Twinsen is walked (physics.move, his own walk) toward that bed:
//  1. he wades in and stands on it (the shallows);
//  2. walked on out to sea, he stops before the bed is deeper than 0.75 m (no walking on the sea floor);
//  3. an NPC is still stopped at 0.35 m (only Twinsen wades);
//  4. `?wade=old`: stopped at 0.35 m, as before.
//   SERVE=1 node tests/wade-1412.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch();
  await open(page, query);
  await menu(page, 'new');
  await page.evaluate(() => { const G = game; G.testFreeze = true; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } if (G.room) G.exitRoom({ x: -42, z: 4, a: 0 }, true, true); for (let i = 0; i < 20; i++) G.step(1 / 30); });
  const r = await page.evaluate(() => {
    const G = game, P = G.physics, T = P.terrain, h = G.hero;
    // shore spots: a bed 0.45-0.7 m deep with dry open ground (> 0.15 m, no collider over it) 1-3 m away, no deeper bed between
    const spots = [];
    for (let x = -300; x <= 300 && spots.length < 6; x += 3) for (let z = -300; z <= 300 && spots.length < 6; z += 3) {
      const b = P.groundAt(x, z, 2); if (!(b < -0.45 && b > -0.7) || P.groundInfo(x, z, 2).brick) continue;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const lx = x + dx * 2.5, lz = z + dz * 2.5, l = P.groundAt(lx, lz, 3); if (!(l > 0.15 && l < 1.5) || P.groundInfo(lx, lz, 3).brick) continue;
        let ok = true; for (let k = 1; k < 10; k++) { const t = k / 10, g = P.groundAt(lx + (x - lx) * t, lz + (z - lz) * t, 3); if (g < b - 0.05 || g > l + 0.3) ok = false; }
        if (ok && !spots.some((s) => Math.hypot(s.x - x, s.z - z) < 40)) { spots.push({ x, z, lx, lz, bed: +b.toFixed(2) }); break; }
      }
    }
    const walk = (actor, s, far) => {
      actor.pos.set(s.lx, P.groundAt(s.lx, s.lz, 3), s.lz); actor.onGround = true;
      const dx = s.x - s.lx, dz = s.z - s.lz, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
      let deepest = 0;
      for (let i = 0; i < (far ? 200 : 60); i++) {
        P.move(actor, ux * 0.06, uz * 0.06);
        actor.pos.y = P.groundAt(actor.pos.x, actor.pos.z, actor.pos.y + 0.5);
        deepest = Math.min(deepest, actor.pos.y);
        if (!far && Math.hypot(actor.pos.x - s.x, actor.pos.z - s.z) < 0.15) break;
      }
      return { reached: Math.hypot(actor.pos.x - s.x, actor.pos.z - s.z) < 0.3, deepest: +deepest.toFixed(2) };
    };
    const out = spots.map((s) => ({ ...s, hero: walk(h, s, false), heroFar: walk(h, s, true) }));
    const npc = G.npcs.find((n) => n.present && !n.isHero);
    const fake = npc ? { pos: npc.pos.clone(), radius: npc.radius, onGround: true } : { pos: h.pos.clone(), radius: 0.4, onGround: true };
    const npcRes = spots.length ? walk(fake, spots[0], false) : null;
    // 5. the whole game's frames (not physics alone): put in the shallows, 5 s of play — nothing (a fall, the sea's edge, a
    //    stuck rescue) moves him out; then a save and a load put him back there
    let play = null;
    if (spots.length) {
      const s = spots[0]; G.testFreeze = false; h.pos.set(s.x, P.groundAt(s.x, s.z, 2), s.z); h.onGround = true; h.vy = 0; G.camRig.snap?.();
      for (let i = 0; i < 150; i++) G.step(1 / 30);
      const stood = { d: +Math.hypot(h.pos.x - s.x, h.pos.z - s.z).toFixed(2), y: +h.pos.y.toFixed(2), state: G.state, hp: h.hp, dead: !!h.dead };
      G.save(false); const raw = localStorage.getItem('lba3_save_v1'); localStorage.setItem('lba3_save_v1', raw); G.startContinue('lba3_save_v1');
      for (let i = 0; i < 30; i++) G.step(1 / 30);
      play = { stood, loaded: { d: +Math.hypot(h.pos.x - s.x, h.pos.z - s.z).toFixed(2), y: +h.pos.y.toFixed(2), state: G.state } };
    }
    return { room: G.room?.id ?? 'outdoors', n: spots.length, out, npc: npcRes, play };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('found shore spots on Citadel (dry sand by a bed 0.45–0.7 m deep)', now.n >= 2, { n: now.n, spots: now.out.map((s) => [s.x, s.z, s.bed]) });
check('1. Twinsen wades in from the sand and stands on the shallow bed, at every spot', now.n && now.out.every((s) => s.hero.reached), now.out.map((s) => [s.x, s.z, s.bed, s.hero]));
check('2. walked on out to sea he never stands deeper than 0.75 m', now.n && now.out.every((s) => s.heroFar.deepest >= -0.76), now.out.map((s) => s.heroFar));
check('3. anyone else (an NPC\'s walk) is still stopped at 0.35 m', now.npc && !now.npc.reached && now.npc.deepest >= -0.36, now.npc);
check('5. 5 s of play standing in the shallows: he stays there, alive, in play; a save and a load put him back there', now.play && now.play.stood.d < 0.5 && now.play.stood.state === 'play' && !now.play.stood.dead && now.play.loaded.d < 1 && now.play.loaded.state === 'play', now.play);
const old = await probe('?nocine&wade=old');
check('4. ?wade=old: Twinsen stopped at 0.35 m, as before', old.n && old.out.every((s) => !s.hero.reached && s.hero.deepest >= -0.36), old.out.map((s) => s.hero));
process.exit(done());
