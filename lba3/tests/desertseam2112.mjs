// DESERTSEAM-2112 (src/game/desertseam2112.js; docs/lba-maturity/DESERTSEAM-2112.md; registry row 416): five faults of
// the merged Desert Island walk, each fixed at its cause. Short, chapter 4 (base-07-dig), the island built as in play:
//   1  exit    out of the Esmer hangar by its ladder (P.through), then Up held 5 s: up the ramp onto the top (10.52), at
//              the guard rail inside the top's edge, not down the cliff; round the rail's end he still gets off it;
//              where he comes out is clear of the hatch's own zone; a save made at the old spot loads there, free
//   2  ledge   rock under the slab's south-west corner (rays up from the path: the first thing over him is rock, not the
//              slab's underside), 2.5 m or more over the path everywhere; the climb walked by the planner under it
//   3  mud     no mud drawn over the sand at the south tip, wet and dry; the bed's middle still shows dry
//   4  roof    the follow camera behind him east of the cool room more than a metre over or off S39's roof
//   5  coping  the ring's coping flush with its floor; he stands at 2.30 on both
//   6  ?desertseam2112=old: each fault back
// Automated runtime only (headless Chromium).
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
    const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero, T = G.physics.terrain, H = (x, z) => T.heightAt(o.x + x, o.z + z), THREE = await import('three');
    const { EB } = await import('./src/game/esmer202.js'), { FQ_LINES: F } = await import('./src/game/desertquay2112.js'), { DSM2112 } = await import('./src/game/desertseam2112.js');
    const put = (x, z, a = 0, y = 40) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, y), o.z + z); h.angle = a; h.vy = 0; G.camRig.lba.init = false; G.step(0.5); P.settle(); G.step(1.2); };
    const at = () => [+(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)];
    const go = (x, z) => { const w = P.go(o.x + x, o.z + z, { tol: 0.6, maxT: 40 }); return w.r; };
    const ms = []; D.group.updateMatrixWorld(true); D.group.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && m.visible) ms.push(m); });
    const rc = new THREE.Raycaster(), ray = (x, y, z, d, far) => { rc.set(new THREE.Vector3(o.x + x, y, o.z + z), new THREE.Vector3(0, d, 0)); rc.far = far; return rc.intersectObjects(ms, false); };
    const out = { on: DSM2112 }, M = EB.mound;
    // 1
    { put(-14, -80, 0, 10.2); const e = P.enter('esmerhangar'); P.settle(); const ex = G.room.exits.find((v) => v.to === 'e202-hatch-out'); P.through(ex.x, ex.z); P.settle();
      const s = at(); P.holdFor(['ArrowUp'], 5); P.release(); P.settle();
      out.exit = { in: e.r, start: s, end: at(), hatch: +Math.hypot(s[0] - M.x - EB.hatch.dx, s[2] - M.z - EB.hatch.dz).toFixed(2), zone: EB.hatch.r };
      out.exit.round = go(-16.5, -73.6); }
    // 2
    { const S = EB.spiral, line = Array.from({ length: 65 }, (_, i) => { const u = i / 64, a = S.a0 + (S.a1 - S.a0) * u, r = S.r0 + (S.r1 - S.r0) * u; return [M.x + r * Math.sin(a), M.z + r * Math.cos(a)]; }), onPath = (x, z) => line.some(([a, b]) => Math.hypot(x - a, z - b) < EB.halfW);
      const u = []; for (let x = -20; x <= -15.5; x += 0.25) for (let z = -77; z <= -72.5; z += 0.25) { const g = H(x, z); if (!onPath(x, z)) continue; const t = ray(x, g + 0.2, z, 1, 8)[0]; u.push([x, z, +g.toFixed(2), t ? +(t.point.y - g).toFixed(2) : null, t ? +t.point.y.toFixed(2) : null]); }
      out.ledge = { n: u.length, low: Math.min(...u.map((v) => v[3] ?? 99)), slab: u.filter((v) => v[4] != null && Math.abs(v[4] - 10.22) < 0.03).length };
      put(-14.3, -68.2, -1.2, 4.5); out.ledge.walk = [go(-17.6, -70.2), go(-20.1, -72.6), go(-21.9, -75.5)]; }
    // 3
    { const mud = D.group.children.find((m) => m.name === 'oasis mud');
      const top = (x, z, l) => { rc.set(new THREE.Vector3(o.x + x, 6, o.z + z), new THREE.Vector3(0, -1, 0)); rc.far = 9; return rc.intersectObjects(l, false)[0]?.point.y ?? -9; };
      const g0 = H;
      let n = 0, tip = 0; for (let x = -79.5; x <= -71.5; x += 0.15) for (let z = 53.8; z <= 58; z += 0.15) { n++; if (top(x, z, [mud]) > g0(x, z) + 0.002) tip++; }
      let mid = 0, k = 0; for (let x = -73; x <= -70; x += 0.5) for (let z = 43; z <= 48; z += 0.5) { k++; if (top(x, z, [mud]) > g0(x, z)) mid++; }
      out.mud = { n, tip, mid, k, colours: [0.15, 1].map((l) => { D.oasis.setLevel(l); return mud.material.color.getHexString(); }) }; }
    // 4
    { const R = { x0: -63.6 - 0.1, x1: -61.9 + 0.1, z0: -9.65 - 0.1, z1: -3.25 + 0.1, top: 5.77 }; out.roof = [];
      for (const [x, z] of [[-71, -7], [-71, -5.5], [-70, -6], [-72, -4]]) { put(x, z, Math.PI * 1.5); const c = G.camRig.cam.position, X = c.x - o.x, Z = c.z - o.z; const d = Math.hypot(Math.max(R.x0 - X, 0, X - R.x1), Math.max(0, c.y - R.top), Math.max(R.z0 - Z, 0, Z - R.z1)); out.roof.push(+d.toFixed(2)); } }
    // 5
    { const y = (x, z) => ray(x, 4, z, -1, 3)[0]?.point.y; out.cop = [[-80.5, F.zO + 0.3, F.zO + 0.9], [-76, F.zN - 0.3, F.zN - 0.9]].map(([x, a, b]) => +(y(x, a) - y(x, b)).toFixed(4));
      put(-80.5, F.zO + 0.35); out.stand = [at()[1]]; put(-76, F.zN - 0.35); out.stand.push(at()[1]); }
    return out;
  });
  // a save made where the hangar's ladder put him before
  const v = JSON.parse(save('base-07-dig.save.json')); v.room = 'desert'; Object.assign(v.hero, { x: 3400 - 14, z: -78.5, angle: 0 }); delete v.hero.y; delete v.hero.floor; delete v.hero.loadFloor;
  await ev((t) => localStorage.setItem('lba3_save_v1', t), JSON.stringify(v));
  await open(page, '?nocine' + q); await menu(page, 'continue');
  r.load = await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test'); const G = game, o = G.rooms.desert.group.position, h = G.hero, a = [+(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)]; const w = P.go(o.x - 12.6, o.z - 74.2, { tol: 0.6, maxT: 30 }); return { room: G.room?.id, at: a, out: w.r }; });
  await browser.close();
  return r;
}
const now = await session('');
console.log('INFO now', JSON.stringify(now));
check('1 exit: out of the hangar in line with the ramp, clear of the hatch\'s zone; Up 5 s ends on the top at the rail, inside its edge (z -72.4)', now.exit.in === 'entered' && now.exit.hatch > now.exit.zone + 0.6 && Math.abs(now.exit.end[1] - 10.52) < 0.05 && now.exit.end[2] < -72.9 && now.exit.end[2] > -74, now.exit);
check('1 exit: round the rail\'s end onto the rest of the top by input', now.exit.round === 'arrived', now.exit.round);
check('1 exit: a save made at the old spot loads there and walks out up the ramp', now.load.room === 'desert' && Math.hypot(now.load.at[0] + 14, now.load.at[2] + 78.5) < 0.6 && now.load.out === 'arrived', now.load);
check('2 ledge: rock under the corner (no bare slab overhead), 2.5 m or more over the path; the climb walked under it', now.ledge.n > 10 && now.ledge.slab === 0 && now.ledge.low >= 2.5 && now.ledge.walk.every((r) => r === 'arrived'), now.ledge);
check('3 mud: none over the sand at the south tip; the bed\'s middle as before; the story\'s two colours', now.mud.tip === 0 && now.mud.mid > now.mud.k * 0.8 && now.mud.colours.join() === '9a7a52,6a5a3a', now.mud);
check('4 roof: the camera a metre and more from S39\'s roof at four spots', now.roof.every((d) => d > 0.95), now.roof);
check('5 coping: flush with the floor; he stands at 2.30', now.cop.every((d) => Math.abs(d) < 0.001) && now.stand.every((y) => Math.abs(y - 2.3) < 0.02), { cop: now.cop, stand: now.stand });
const old = await session('&desertseam2112=old');
console.log('INFO old', JSON.stringify(old));
check('6 ?desertseam2112=old: Up stops at the rim, bare slab over the path, mud over the sand, the camera under a metre off the roof, the copings 1 cm proud',
  !Object.values(old.on).some(Boolean) && Math.abs(old.exit.end[1] - 9.52) < 0.05 && old.ledge.slab > 5 && old.mud.tip > 5 && old.roof.some((d) => d < 0.9) && old.cop.every((d) => Math.abs(d - 0.01) < 0.002) && old.mud.mid === now.mud.mid, { end: old.exit.end, slab: old.ledge.slab, tip: old.mud.tip, roof: old.roof, cop: old.cop });
done();
