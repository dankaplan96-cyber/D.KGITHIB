// DESERTWALK-2112 (src/game/desertwalk2112.js; docs/lba-maturity/DESERTWALK-2112.md): the faults found walking Desert
// Island, each fixed at its cause. Short, chapter 4 (base-07-dig), the island built as in play (regions.buildAsync):
//   1  lid    Bald Mountain's top: the ground under the X lid's plates (every point 0.1 m in from the lid's edge at least
//             0.1 m under their top) and under the ramp's concrete (no point over it); the concrete strip past the ramp's
//             head holds him at the top's level; on the seam between two plates he stands on their top; by the keys from
//             the lid up the ramp onto the strip and back down
//   2  kerbs  the crater flight's four step lines: each 2 cm proud of the ground at its middle, the ground at both its
//             ends under its top; by the keys from below the flight over it to the gate
//   3  ?desertwalk2112=old: each fault back (the ground through the plates and over the ramp, the strip's gap, the kerbs
//             9 cm proud with their ends under the sand)
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function session(q) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save('base-07-dig.save.json')); await open(page, '?nocine' + q); await menu(page, 'continue');
  const r = await ev(async () => {
    P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, T = G.physics.terrain, H = (x, z) => T.heightAt(o.x + x, o.z + z);
    const put = (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const h = G.hero; h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.vy = 0; G.step(0.4); P.settle(); };
    const here = () => ({ room: G.room?.id, x: +(G.hero.pos.x - o.x).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - o.z).toFixed(2) });
    const walk = (pts) => { for (const [x, z] of pts) { const w = P.go(o.x + x, o.z + z, { tol: 0.5, maxT: 40 }); if (w.r !== 'arrived') return { r: w.r, at: here(), to: [x, z] }; } P.settle(); return { r: 'arrived', at: here() }; };
    const gnd = (x, z, y = 40) => G.physics.groundAt(o.x + x, o.z + z, y);
    const { DW2112 } = await import('./src/game/desertwalk2112.js'), { EB } = await import('./src/game/esmer202.js'), { CRATER_FLIGHT: F } = await import('./src/game/desert1812/crater.js');
    const out = { dw: DW2112 };
    // 1 the lid
    { const cx = EB.mound.x, cz = EB.mound.z, l = EB.lid.half, ly = EB.lid.y, ty = EB.top.y, rw = EB.lid.rampW, rl = EB.lid.rampL;
      let plate = -9, pAt = null; for (let dx = -l + 0.1; dx <= l - 0.1 + 1e-6; dx += 0.2) for (let dz = -l + 0.1; dz <= l - 0.1 + 1e-6; dz += 0.2) { const e = H(cx + dx, cz + dz) - (ly + 0.02); if (e > plate) { plate = e; pAt = [+dx.toFixed(1), +dz.toFixed(1)]; } }
      let ramp = -9, rAt = null; for (let dx = -rw + 0.05; dx <= rw - 0.05 + 1e-6; dx += 0.1) for (let dz = l + 0.05; dz <= l + rl - 0.05 + 1e-6; dz += 0.1) { const e = H(cx + dx, cz + dz) - (ly + (dz - l) / rl * (ty - ly) + 0.01); if (e > ramp) { ramp = e; rAt = [+dx.toFixed(2), +dz.toFixed(2)]; } }
      const sz = cz + l + rl + 1.2;
      out.lid = { plate: +plate.toFixed(3), pAt, ramp: +ramp.toFixed(3), rAt, strip: +(gnd(cx, sz) - (ty + 0.02)).toFixed(3), stripTerrain: +(H(cx, sz) - ty).toFixed(3) };
      put(cx, cz + 0.6, 0); out.lid.seam = here();
      put(cx - 1.5, cz + 1.4, 0); out.lid.up = walk([[cx, cz + l - 0.3], [cx, cz + l + rl + 1.4]]); out.lid.down = walk([[cx, cz + l - 0.4], [cx - 1.5, cz + 1.5]]);
    }
    // 2 the kerbs: each tread line of the flight (its colliders), its proud height and its ends against the ground
    { const ks = [];
      for (const kz of F.kerbs) {
        const cs = G.physics.near(o.x + (F.x0 + F.x1) / 2, o.z + kz).filter((c) => c.type === 'box' && c.tread && Math.abs(c.z - (o.z + kz)) < 0.01 && Math.abs(c.hd - 0.16) < 0.01);
        if (!cs.length) { ks.push({ kz, n: 0 }); continue; }
        const c = cs[0], xm = c.x - o.x, xa = xm - c.hw, xb = xm + c.hw;
        const ends = Math.max(...[xa, xb].flatMap((x) => [H(x, kz - 0.16), H(x, kz + 0.16)])) - c.top;
        ks.push({ kz, n: cs.length, x: [+xa.toFixed(2), +xb.toFixed(2)], proud: +(c.top - H(xm, kz)).toFixed(3), ends: +ends.toFixed(3) });
      }
      out.kerbs = ks;
      put((F.x0 + F.x1) / 2, F.z0 - 1.2, 0); out.flight = walk([[(F.x0 + F.x1) / 2, F.z1 + 0.6]]); out.flightBack = walk([[(F.x0 + F.x1) / 2, F.z0 - 1.0]]);
    }
    return out;
  });
  await browser.close();
  return r;
}

const now = await session('');
console.log('INFO now', JSON.stringify(now));
const L = now.lid;
check('1 lid: the ground under the X lid\'s plates (0.1 m in from its edge) at least 0.1 m under their top', now.dw.lid && L.plate <= -0.1, { plate: L.plate, at: L.pAt });
check('1 lid: the ground nowhere over the ramp\'s concrete', L.ramp <= 0.005, { ramp: L.ramp, at: L.rAt });
check('1 lid: the strip past the ramp\'s head concrete at the top\'s level', Math.abs(L.strip) < 0.02, { strip: L.strip });
check('1 lid: on the seam between two plates he stands on their top (9.52)', Math.abs(L.seam.y - 9.52) < 0.03, L.seam);
check('1 lid: by the keys from the lid up the ramp onto the strip (10.52) and back down (9.52)', L.up.r === 'arrived' && Math.abs(L.up.at.y - 10.52) < 0.05 && L.down.r === 'arrived' && Math.abs(L.down.at.y - 9.52) < 0.05, { up: L.up, down: L.down });
const K = now.kerbs;
check('2 kerbs: four lines, each 2 cm proud of the ground at its middle', now.dw.kerbs && K.length === 4 && K.every((k) => k.n === 1 && Math.abs(k.proud - 0.02) < 0.012), K);
check('2 kerbs: the ground at both ends of each under its top', K.every((k) => k.n === 1 && k.ends < 0), K.map((k) => ({ kz: k.kz, ends: k.ends, x: k.x })));
check('2 kerbs: by the keys from below the flight over it to the gate and back', now.flight.r === 'arrived' && now.flightBack.r === 'arrived', { there: now.flight, back: now.flightBack });

const old = await session('&desertwalk2112=old');
console.log('INFO old', JSON.stringify(old));
const OL = old.lid, OK = old.kerbs;
check('3 ?desertwalk2112=old: the ground through the plates and over the ramp, the strip\'s gap, the kerbs 9 cm proud with an end under the sand',
  !old.dw.lid && !old.dw.kerbs && OL.plate > 0.2 && OL.ramp > 0.2 && OL.strip < -0.01 && OK.length === 4 && OK.every((k) => Math.abs(k.proud - 0.09) < 0.03) && OK.some((k) => k.ends > 0.1),
  { plate: OL.plate, ramp: OL.ramp, strip: OL.strip, kerbs: OK });
done();
