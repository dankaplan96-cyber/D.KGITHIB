// DESERTOWN-2112 (docs/lba-maturity/DESERTOWN-2112.md): the owner's faults on Desert Island, 21.12. Short, chapter 4
// (base-07-dig), Desert Island, by the game's own movement (the player harness steers with the keys):
//   1  FERRYQUAY: the berth quay and the quay's head drawn in the arm's paving (a ray down hits the arm's own top
//      material at 2.31 m, every 0.5 m, 0.3 m in from the edges), its face straight (rays across hit it at the same z);
//      by the keys from the FERRY board along the quay to its edge, on its top; the boat in the basin clear of the face
//   2  DORANBOAT (and BOATSAME): Desert Island's moored ferry, Citadel's and Port-Belooga's one model (the same geometry
//      and materials); the films' crafts at both ends of desert ⇄ Citadel the same model
//   3  ODDSTEPS: the plaza's stair ten even rises from the plaza (0.3) to the rim walk (2.3), no tread under the bank;
//      by the keys up it from the plaza to the walk, and through the gap by the basin from the sand to the walk
//   4  CRATES: on the crane's quay three crates, no stone cube through them (one collider each spot)
//   5  every ?…2112=old: each as before (the quay's stone gone and the boat back, the old boat, the old stair, the cubes)
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function session(q) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save('base-07-dig.save.json')); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { P.settle(); await game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position;
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      put: (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { ...TT.L(x, z), a }, true); const h = G.hero, p = TT.L(x, z); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol: 0.5, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
      cols: (x, z, r) => G.physics.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - o.x - x, c.z - o.z - z) < r).map((c) => ({ hw: +(c.hw ?? c.r).toFixed(2), hd: +(c.hd ?? c.r).toFixed(2), top: +c.top.toFixed(2) })),
    };
    TT.put(-46.5, -31.5, Math.PI); });
  const r = await ev(async () => {
    const G = game, D = G.rooms.desert, o = TT.o, THREE = await import('three'), K = await import('./src/game/kit.js'), out = {};
    const meshes = []; D.group.traverse((q) => { if (q.isMesh && q.visible !== false) meshes.push(q); });
    const ray = new THREE.Raycaster(), down = (x, z, y0 = 4) => { ray.set(new THREE.Vector3(o.x + x, y0, o.z + z), new THREE.Vector3(0, -1, 0)); ray.far = 8; return ray.intersectObjects(meshes, false)[0] || null; };
    // 1 the quay
    const Q = (await import('./src/game/desertquay2112.js')).FQ2112, coping = K.tm('stone', { color: '#e2dccf' });
    let n = 0, onMat = 0, worst = 0, stood = 0;
    for (const p of Q) for (let x = p.x0 + 0.3; x <= p.x1 - 0.3; x += 0.5) for (let z = p.z0 + 0.3; z <= p.z1 - 0.95; z += 0.5) {   // (the coping's 0.62 m along the face: its own stone, 1 cm higher)
      const h = down(x, z); if (h && h.point.y > p.top + 0.05) { stood++; continue; }   // (something standing on it: the pallet, the crane's hook)
      n++; if (!h) { worst = 9; continue; }
      if (h.object.material === coping) onMat++;
      worst = Math.max(worst, Math.abs(h.point.y - p.top));
    }
    // (the arm's top: the same material, for the comparison)
    const arm = down(-81.5, -60);
    out.quay = { parts: Q.map((p) => p.id), n, stood, onMat, worst: +worst.toFixed(3), armSame: !!arm && arm.object.material === coping, armY: arm && +arm.point.y.toFixed(3) };
    if (Q.length) {   // the face: rays north from the water at three heights, every metre
      const zs = []; for (let x = Q[1].x0 + 0.5; x < Q[1].x1 - 0.3; x += 1) for (const y of [0.5, 1.2, 1.9]) { ray.set(new THREE.Vector3(o.x + x, y, o.z + Q[1].z1 + 0.15), new THREE.Vector3(0, 0, -1)); ray.far = 1; const h = ray.intersectObjects(meshes, false)[0]; if (h) zs.push(+(h.point.z - o.z).toFixed(3)); }
      out.face = { n: zs.length, min: Math.min(...zs), max: Math.max(...zs), want: Q[1].z1 };
    }
    const boat = D.d5.pieces.find((p) => p.name === 'harbourBoat');
    const KIT = (await import('./src/game/desert1812plan.js')).DESERT1812K_KIT, E = KIT.data().pieces.harbourBoat;
    let bow = Infinity; for (const kind of Object.keys(E.slots)) { const g = KIT.geometry('harbourBoat', kind), P2 = g.attributes.position; for (let i = 0; i < P2.count; i++) bow = Math.min(bow, P2.getZ(i)); }
    out.boat = { z: boat.z, bow: +(boat.z + bow).toFixed(2) };
    TT.put(-83.7 + 1.2, -68.9, Math.PI / 2);   // (by the FERRY board, on the quay's head)
    out.walk = TT.walk([[-76, -68.2], [-72, -66.4], [-70.5, -65.7]]); out.wat = TT.here(); out.wclear = TT.clear();
    // 3 the plaza's stair (its treads: the colliders 1.2 m either side of x −57.2 / −56.2, under 0.3 m deep)
    const st = G.physics.colliders.filter((c) => c.enabled !== false && c.type === 'box' && Math.abs(c.hw - 1.2) < 0.01 && c.hd < 0.3 && Math.abs(c.x - o.x + 56.7) < 0.6 && c.z - o.z > -71.5 && c.z - o.z < -66).sort((a, b) => b.z - a.z);
    const T = G.physics.terrain, H = (x, z) => T.heightAt(o.x + x, o.z + z);
    out.stair = { x: st.length ? +(st[0].x - o.x).toFixed(2) : null, tops: st.map((c) => +c.top.toFixed(2)), buried: +Math.max(0, ...st.map((c) => { let g = -Infinity; for (const u of [-1.15, 0, 1.15]) for (const v of [-0.12, 0.12]) g = Math.max(g, H(c.x - o.x + u, c.z - o.z + v)); return g - c.top; })).toFixed(3) };
    TT.put(-57.2, -72.2, Math.PI);
    out.up = TT.walk([[-57.2, -70.9], [-57.2, -66.6]]); out.uat = TT.here();
    TT.put(-52.5, -71.0, Math.PI);
    out.gap = TT.walk([[-53.6, -68.5], [-54.0, -66.5]]); out.gat = TT.here();
    // 4 the crane's quay
    out.crates = [[-71.57, -75.56], [-68.22, -76.99], [-69.79, -78.73]].map(([x, z]) => TT.cols(x, z, 0.9));
    return out;
  });
  return { browser, page, ev, r };
}

// ---------------------------------------------------------------- the old (every switch), then the new
const OLD = '&ferryquay2112=old&doranboat2112=old&oddsteps2112=old&crates2112=old';
let S = await session(OLD);
const old = S.r;
await S.browser.close();
S = await session('');
const r = S.r;

check('1 the berth quay and its head in the arm\'s own paving, level at 2.31 m (a ray down every 0.5 m)', r.quay.parts.length === 2 && r.quay.n > 60 && r.quay.onMat === r.quay.n && r.quay.worst < 0.02 && r.quay.armSame, r.quay);
check('1 the quay\'s face straight into the water (rays across at three heights hit it within 2 cm of its line)', r.face && r.face.n > 30 && r.face.max - r.face.min < 0.04 && Math.abs(r.face.max - r.face.want) < 0.04, r.face);
check('1 the boat in the basin clear of the face (its bow 0.2 m off it or more)', r.boat.bow > r.face.want + 0.2, { boat: r.boat, face: r.face?.want });
check('1 by the keys from the FERRY board along the quay to its edge: on its top, clear', r.walk.r === 'arrived' && Math.abs(r.wat.y - 2.31) < 0.05 && r.wclear < 0.03, { walk: r.walk, at: r.wat });
const rises = r.stair.tops.map((t, i, A) => (i ? +(A[i - 1] - t).toFixed(3) : null)).slice(1);
check('3 the plaza\'s stair: ten treads from 2.3 down to 0.5, even 0.2 m rises, none under the bank', r.stair.tops.length === 10 && Math.abs(r.stair.tops[0] - 2.3) < 0.01 && Math.abs(r.stair.tops[9] - 0.5) < 0.01 && rises.every((d) => Math.abs(d - 0.2) < 0.01) && r.stair.buried < 0.01, { ...r.stair, rises });
check('3 by the keys up the stair from the plaza to the rim walk (2.3), and through the gap by the basin from the sand', r.up.r === 'arrived' && Math.abs(r.uat.y - 2.3) < 0.1 && r.gap.r === 'arrived' && r.gat.y > 2.0, { up: r.up, gap: r.gap });
check('4 the crane\'s quay: one crate\'s collider on each of the three spots, no cube through it', r.crates.every((c) => c.length === 1 && Math.abs(c[0].hw - 0.83) < 0.01), r.crates);

check('5 ?ferryquay2112=old: no quay stone, the boat where it was (z −61.2)', old.quay.parts.length === 0 && old.quay.n === 0 && Math.abs(old.boat.z + 61.2) < 0.01, { quay: old.quay, boat: old.boat });
check('5 ?oddsteps2112=old: the old five treads at x −56.2', old.stair.tops.length === 5 && Math.abs(old.stair.x + 56.2) < 0.01, old.stair);
check('5 ?crates2112=old: the cubes back on the spots (their four strips each with the crate)', old.crates.every((c) => c.length === 5), old.crates);
await S.browser.close();
done();
