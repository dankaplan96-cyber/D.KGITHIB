// WADELOAD-2212 (jetpack.js afterLoad; found by DESERTCOVE-2212): a save made while he stands in the shallows, wading deeper
// than 0.35 m, loads him where he stood, on every island. For Citadel and every outdoor area over a sea: up to three shore
// spots found as wade-1912.mjs finds them, he is put on the bed, the game saves, he is moved off, the save is applied.
// `?wadeload=old`: the fault, he comes back at the island's arrival. Also: a save in the deep sea is still brought ashore.
//   SERVE=1 node tests/wadeload2212.mjs        ONLY=desert,zeelich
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
  const only = process.env.ONLY ? process.env.ONLY.split(',') : ['citadel', ...all];
  const out = [];
  for (const id of only) {
    const r = await ev((id) => {
      const G = game, P = G.physics, h = G.hero;
      const cit = id === 'citadel'; if (cit) G.exitRoom({ x: 0, z: 0, a: 0 }, true); else { G.regions.ensure(id, 'wade'); G.enterRoom(id, null, true, true); } G.doorCool = 999; G.testFreeze = true;
      for (let i = 0; i < 10; i++) G.step(1 / 30);
      const R = G.room; if ((R?.id ?? 'citadel') !== id) return { id, skip: 'not entered' };
      if (R?.sky) return { id, sky: true };
      const c = cit ? { x: 0, z: 0 } : G.regions.centreOf(id), spots = [];
      for (let x = c.x - 260; x <= c.x + 260 && spots.length < 3; x += 3) for (let z = c.z - 260; z <= c.z + 260 && spots.length < 3; z += 3) {
        const b = P.groundAt(x, z, 2); if (!(b < -0.45 && b > -0.7) || P.groundInfo(x, z, 2).brick) continue;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const lx = x + dx * 2.5, lz = z + dz * 2.5, l = P.groundAt(lx, lz, 3); if (!(l > 0.15 && l < 1.5) || P.groundInfo(lx, lz, 3).brick || P.blockedAt?.(lx, lz, l, 0.45)) continue;
          let ok = true; for (let k = 1; k < 10; k++) { const t = k / 10, g = P.groundAt(lx + (x - lx) * t, lz + (z - lz) * t, 3); if (g < b - 0.05 || g > l + 0.3 || P.steepAt(lx + (x - lx) * t, lz + (z - lz) * t, g)) ok = false; }
          if (ok && !spots.some((s) => Math.hypot(s.x - x, s.z - z) < 30)) { spots.push({ x, z, lx, lz, bed: +b.toFixed(2) }); break; }
        }
      }
      // (Citadel saves the last safe spot ashore, not the water he stands in (its own rule, main.js snapshot): he comes from
      //  the shore beside it, so that spot is his own and not the square he was put down in)
      const trip = (x, z, s0) => {
        if (cit) { h.pos.set(s0.lx, P.groundAt(s0.lx, s0.lz, 3), s0.lz); h.onGround = true; h.vy = 0; h.resetMotion?.(); for (let i = 0; i < 45; i++) G.step(1 / 30); }
        h.pos.set(x, P.groundAt(x, z, 1), z); h.onGround = true; h.vy = 0; h.resetMotion?.();
        G.scene323?.reset();   // (the new game's opening scene, still held here, would be saved in place of this spot: GEN-323)
        const y = h.pos.y; const r = G.save(false), s = JSON.parse(localStorage.getItem('lba3_save_v1'));
        h.pos.set(c.x, P.groundAt(c.x, c.z, 60), c.z);
        G.applySave(s);
        return { r, y: +y.toFixed(2), off: +Math.hypot(h.pos.x - x, h.pos.z - z).toFixed(2), saved: +Math.hypot(s.hero.x - x, s.hero.z - z).toFixed(2), room: G.room?.id ?? 'citadel', land: +h.pos.y.toFixed(2) };
      };
      const shallow = spots.map((s) => trip(s.x, s.z, s));
      // out to sea from the first spot, to a bed deeper than he can stand on
      let deep = null;
      if (spots[0]) { const s = spots[0], ux = (s.x - s.lx) / 2.5, uz = (s.z - s.lz) / 2.5; for (let t = 1; t < 60 && !deep; t++) if (P.groundAt(s.x + ux * t, s.z + uz * t, 1) < -1.2) deep = trip(s.x + ux * t, s.z + uz * t, s); }
      return { id, shallow, deep };
    }, id);
    out.push(r);
  }
  await browser.close();
  return out;
}

const now = await probe('?nocine'), old = await probe('?nocine&wadeload=old');
for (const r of now) console.log('INFO', JSON.stringify(r));
for (const r of old) console.log('INFO old', JSON.stringify(r));
const sea = (L) => L.filter((r) => r.shallow?.length);
check('shallow shores found on Citadel and at least one other island', sea(now).length >= 2 || !!process.env.ONLY, now.map((r) => [r.id, r.skip || (r.sky ? 'sky' : r.shallow.length)]));
for (const r of sea(now)) {
  if (r.id === 'citadel') check('citadel: a save made while wading loads him ashore beside where he stood', r.shallow.every((s) => s.off < 5 && s.land > -0.76 && s.room === r.id), r.shallow);
  else check(`${r.id}: a save made while wading loads him where he stood`, r.shallow.every((s) => s.off < 0.5 && s.room === r.id), r.shallow);
  if (r.deep) check(`${r.id}: a save in the deep sea is still brought ashore`, r.deep.land > -0.76, r.deep);
}
check('?wadeload=old: the fault shows (he comes back somewhere else)', sea(old).some((r) => r.shallow.some((s) => s.off > 2)), sea(old).map((r) => [r.id, r.shallow.map((s) => s.off)]));
process.exit(done());
