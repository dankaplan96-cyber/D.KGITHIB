// WADE-1912 (the owner, 19.12, a photo of Desert Island's shallows: "shallow water he can step into, in the whole game").
// WADE-1412 waded only with no room set, so only on Citadel; every other island is an outdoor area entered as a room.
// For every outdoor area over a sea (not an isle over the cloud sea, R.sky): shore spots found by scanning the terrain
// round the area's origin (dry open ground within 3 m of a bed 0.45–0.7 m under the sea), as wade-1412.mjs does. Then:
//  1. Twinsen wades in from the dry ground and stands on the shallow bed (physics.move, his own walk);
//  2. walked on out to sea he never stands deeper than 0.75 m;
//  3. 5 s of the whole game's frames standing in the shallows: nothing moves him out (no rescue, no respawn), alive, in play;
//  4. `?wade1912=old`: stopped at 0.35 m in those areas, as before (Citadel's wading is wade-1412.mjs).
// Isles over the cloud sea are listed, not walked (no sea there: the clouds' edge stays a brink).
//   SERVE=1 node tests/wade-1912.mjs        ONLY=desert,zeelich
// Evidence: automated runtime only (SwiftShader).
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch({ width: 640, height: 360 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, query);
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && !!game.room, null, { timeout: 600000 });
  await ev(() => { game.testFreeze = true; game.step(0.5); });
  const all = await ev(() => [...game.regions.of.keys()].filter((id) => !!game.regions.centreOf(id)?.outdoor));
  const only = process.env.ONLY ? process.env.ONLY.split(',') : all;
  const out = [];
  for (const id of only) {
    const r = await ev((id) => {
      const G = game, P = G.physics, h = G.hero;
      G.regions.ensure(id, 'wade'); G.enterRoom(id, null, true, true); G.doorCool = 999; G.testFreeze = true;
      for (let i = 0; i < 10; i++) G.step(1 / 30);
      const R = G.room; if (!R || R.id !== id) return { id, skip: 'not entered' };
      if (R.sky) return { id, sky: true };
      const c = G.regions.centreOf(id), spots = [];
      for (let x = c.x - 260; x <= c.x + 260 && spots.length < 5; x += 3) for (let z = c.z - 260; z <= c.z + 260 && spots.length < 5; z += 3) {
        const b = P.groundAt(x, z, 2); if (!(b < -0.45 && b > -0.7) || P.groundInfo(x, z, 2).brick) continue;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const lx = x + dx * 2.5, lz = z + dz * 2.5, l = P.groundAt(lx, lz, 3); if (!(l > 0.15 && l < 1.5) || P.groundInfo(lx, lz, 3).brick || P.blockedAt?.(lx, lz, l, 0.45)) continue;
          let ok = true; for (let k = 1; k < 10; k++) { const t = k / 10, g = P.groundAt(lx + (x - lx) * t, lz + (z - lz) * t, 3); if (g < b - 0.05 || g > l + 0.3 || P.steepAt(lx + (x - lx) * t, lz + (z - lz) * t, g)) ok = false; }
          if (ok && !spots.some((s) => Math.hypot(s.x - x, s.z - z) < 30)) { spots.push({ x, z, lx, lz, bed: +b.toFixed(2) }); break; }
        }
      }
      const walk = (s, far) => {
        h.pos.set(s.lx, P.groundAt(s.lx, s.lz, 3), s.lz); h.onGround = true;
        const dx = s.x - s.lx, dz = s.z - s.lz, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
        let deepest = 0;
        for (let i = 0; i < (far ? 200 : 60); i++) {
          P.move(h, ux * 0.06, uz * 0.06);
          h.pos.y = P.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.5);
          deepest = Math.min(deepest, h.pos.y);
          if (!far && Math.hypot(h.pos.x - s.x, h.pos.z - s.z) < 0.15) break;
        }
        return { reached: Math.hypot(h.pos.x - s.x, h.pos.z - s.z) < 0.3, deepest: +deepest.toFixed(2) };
      };
      const res = spots.map((s) => ({ spot: [s.x, s.z, s.bed], in: walk(s, false), far: walk(s, true) }));
      // 3. the whole game's frames, standing in the shallows of the first spot he reached
      let play = null;
      const sp = spots.find((s, i) => res[i].in.reached);
      if (sp) {
        G.testFreeze = false;
        h.pos.set(sp.lx, P.groundAt(sp.lx, sp.lz, 3), sp.lz); h.onGround = true; h.vy = 0; h.resetMotion?.(); G.camRig.snap?.();
        for (let i = 0; i < 30; i++) G.step(1 / 30);
        h.pos.set(sp.x, P.groundAt(sp.x, sp.z, 1), sp.z); h.onGround = true; h.vy = 0;
        const hp0 = h.hp;
        for (let i = 0; i < 150; i++) G.step(1 / 30);
        play = { d: +Math.hypot(h.pos.x - sp.x, h.pos.z - sp.z).toFixed(2), y: +h.pos.y.toFixed(2), room: G.room?.id, state: G.state, hurt: hp0 - h.hp, dead: !!h.dead };
        G.testFreeze = true;
      }
      return { id, n: spots.length, res, play };
    }, id);
    out.push(r);
  }
  await browser.close();
  return out;
}

const now = await probe('?nocine');
for (const r of now) console.log('INFO', JSON.stringify(r));
const sea = now.filter((r) => !r.sky && !r.skip && r.n);
console.log('INFO isles over the clouds (not walked):', now.filter((r) => r.sky).map((r) => r.id).join(', '));
console.log('INFO areas with no shallow shore found:', now.filter((r) => !r.sky && !r.skip && !r.n).map((r) => r.id).join(', '));
check('found outdoor areas with shallow shores besides Citadel', sea.length >= 1, now.map((r) => [r.id, r.sky ? 'sky' : r.n]));
for (const r of sea) {
  check(`${r.id} 1. Twinsen wades in from the dry ground onto the shallow bed, at every spot`, r.res.every((s) => s.in.reached), r.res.map((s) => [s.spot, s.in]));
  check(`${r.id} 2. walked on out to sea he never stands deeper than 0.75 m`, r.res.every((s) => s.far.deepest >= -0.76), r.res.map((s) => s.far));
  check(`${r.id} 3. 5 s of play standing in the shallows: he stays, alive, in play, in the area`, r.play && r.play.d < 0.5 && r.play.y < -0.35 && r.play.state === 'play' && !r.play.dead && r.play.hurt === 0 && r.play.room === r.id, r.play);
}
const old = await probe('?nocine&wade1912=old');
const oldSea = old.filter((r) => !r.sky && !r.skip && r.n);
check('4. ?wade1912=old: in those areas he is stopped at 0.35 m, as before (never deeper; a spot whose edge is shallow may still be reached)', oldSea.length && oldSea.every((r) => r.res.every((s) => s.in.deepest >= -0.36) && r.res.some((s) => !s.in.reached)), oldSea.map((r) => [r.id, r.res.map((s) => s.in)]));
process.exit(done());
