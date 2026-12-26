// DESERTPLAY-2112 (src/game/desertplay2112.js; docs/lba-maturity/DESERTPLAY-2112.md): faults seen walking chapter 4's
// route on Desert Island from the play camera, each fixed at its cause. Short, chapter 4 (base-07-dig), the island built
// as in play (regions.buildAsync):
//   1  hall  the pupils' dormitory: the ground on rings 0.05, 0.3 and 0.8 m out from its course nowhere over the
//            course's top (the sill); the sill as before (4.96); the step up to its threshold under 0.55 m; the ground
//            round it no steeper than before; by the keys along its south side and up its east side
//   2  pipe  two trestles under the pump's pipe, the pipe within 5 cm over each one's bar, each foot in the sand,
//            1.8 m or more from the joint; by the keys under the pipe between them, and from the tank's side to the joint
//   3  ?desertplay2112=old: each fault back (the sand over the course, no trestles)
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
    const THREE = await import('three');
    const { DPL2112 } = await import('./src/game/desertplay2112.js'), { HALL, hallAt } = await import('./src/game/desert1812/crater.js');
    const out = { dp: DPL2112 };
    // 1 the hall
    { const sill = D.dormSill, hw = HALL.w / 2, hd = HALL.d / 2;
      const ring = (k) => { let mx = -9, at = null; for (let t = -1; t <= 1.0001; t += 0.02) for (const [lx, lz] of [[t * (hw + k), -hd - k], [t * (hw + k), hd + k], [-hw - k, t * (hd + k)], [hw + k, t * (hd + k)]]) { const e = H(...hallAt(lx, lz)) - sill; if (e > mx) { mx = e; at = hallAt(lx, lz).map((v) => +v.toFixed(1)); } } return { e: +mx.toFixed(3), at }; };
      let slope = 0; for (let lx = -hw - 3; lx <= hw + 3; lx += 0.25) for (let lz = -hd - 3; lz <= hd + 3; lz += 0.25) { if (Math.abs(lx) < hw + 0.3 && Math.abs(lz) < hd + 0.3) continue; const [x, z] = hallAt(lx, lz); slope = Math.max(slope, Math.hypot(H(x + 0.25, z) - H(x - 0.25, z), H(x, z + 0.25) - H(x, z - 0.25)) / 0.5); }
      out.hall = { sill: +sill.toFixed(3), r05: ring(0.05), r03: ring(0.3), r08: ring(0.8), step: +(sill - H(...hallAt(0, -hd - 1.2))).toFixed(3), slope: +(Math.atan(slope) * 180 / Math.PI).toFixed(1) };
      put(-19.5, 15.0, 0); out.hall.walk = walk([[-9.5, 15.0], [-9.8, 26.0]]);
    }
    // 2 the pipe's trestles
    { const ts = D.pipeTrestles || [];
      const bars = []; // (each trestle's cross bar: its colliders' feet and the pipe's underside over it)
      for (const t of ts) {
        const feet = G.physics.near(o.x + t.x, o.z + t.z).filter((c) => c.type === 'cyl' && c.r === 0.12 && Math.hypot(c.x - o.x - t.x, c.z - o.z - t.z) < 1.5);
        bars.push({ x: +t.x.toFixed(2), z: +t.z.toFixed(2), gap: t.gap, feet: feet.length, footGround: Math.max(...(t.feet || []).map((f) => +(f.y - H(f.x, f.z)).toFixed(3))) });
      }
      // a ray down through each trestle's middle: the pipe's top where the curve puts it, then the cross bar under it
      const rc = new THREE.Raycaster(), hits = [], meshes = []; D.group.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && m.visible) meshes.push(m); });
      for (const t of ts) {
        rc.set(new THREE.Vector3(o.x + t.x, t.y + 0.6, o.z + t.z), new THREE.Vector3(0, -1, 0)); rc.far = 1.2;
        const hs = rc.intersectObjects(meshes, false), top = hs[0], bar = hs.find((h) => h.point.y < t.y - 0.095);
        hits.push({ pipeTop: top ? +(top.point.y - (t.y + 0.09)).toFixed(3) : null, gap: bar ? +((t.y - 0.09) - bar.point.y).toFixed(3) : null });
      }
      out.pipe = { n: ts.length, bars, hits, joint: ts.map((t) => +Math.hypot(t.x - (-61.38), t.z - 39.23).toFixed(2)) };
      put(-55.0, 33.0, 0); out.pipe.under = walk([[-57.4, 37.6], [-57.0, 41.0]]);
      put(-56.0, 39.5, 0); out.pipe.joint2 = walk([[-60.5, 39.0]]);
    }
    return out;
  });
  await browser.close();
  return r;
}

const now = await session('');
console.log('INFO now', JSON.stringify(now));
const Hl = now.hall;
check('1 hall: the ground 0.05, 0.3 and 0.8 m out from the course nowhere over its top', now.dp.hall && Hl.r05.e <= 0.005 && Hl.r03.e <= 0 && Hl.r08.e <= 0, { r05: Hl.r05, r03: Hl.r03, r08: Hl.r08 });
check('1 hall: the sill as before (4.96) and the step up to the threshold under 0.55 m', Math.abs(Hl.sill - 4.958) < 0.02 && Hl.step < 0.55 && Hl.step > 0, { sill: Hl.sill, step: Hl.step });
check('1 hall: by the keys along its south side and up its east side', Hl.walk.r === 'arrived', Hl.walk);
const Pp = now.pipe;
check('2 pipe: two trestles, each with two feet in the sand, 1.8 m or more from the joint', now.dp.pipe && Pp.n === 2 && Pp.bars.every((b) => b.feet === 2 && b.footGround < -0.05) && Pp.joint.every((d) => d >= 1.8), Pp);
check('2 pipe: the pipe where its curve puts it, its underside within 5 cm over each trestle\'s bar', Pp.hits.length === 2 && Pp.hits.every((h) => h.pipeTop != null && Math.abs(h.pipeTop) < 0.03 && h.gap != null && h.gap >= 0 && h.gap <= 0.05), Pp.hits);
check('2 pipe: by the keys under the pipe between them, and from the tank\'s side to the joint', Pp.under.r === 'arrived' && Pp.joint2.r === 'arrived', { under: Pp.under, joint: Pp.joint2 });

const old = await session('&desertplay2112=old');
console.log('INFO old', JSON.stringify(old));
check('3 ?desertplay2112=old: the sand over the course (0.2 m or more) and the ground as steep, the sill as before; no trestles',
  !old.dp.hall && !old.dp.pipe && old.hall.r05.e > 0.2 && Math.abs(old.hall.sill - Hl.sill) < 0.005 && old.hall.slope >= Hl.slope - 0.5 && old.pipe.n === 0,
  { r05: old.hall.r05, sill: old.hall.sill, slope: [old.hall.slope, Hl.slope], n: old.pipe.n });
done();
