// DESERTHOUSES-2212 (src/game/deserthouses2212.js; docs/lba-maturity/DESERTHOUSES-2212.md): the flat house S35 drawn from
// its own model. Short, chapter 4 (base-07-dig), the island built as in play, he moves by the keys:
//   1  drawn    the model in its house's group: six meshes, under the old house's triangles, its body on the old footprint
//               and height
//   2  solids   every collider within 7 m of it, its door, its ring and its landing: the same numbers as with the switch off
//   3  the way  nothing of it sticks out at his height but what did before (the leaf ajar, the awning's posts): the shutters
//               within 0.25 m of the wall; round it by the keys, close along every wall that has a way
//   4  door     in at the door and out again, free on the paving
//   5  ?deserthouses2212=old: the stone boxes back, the model not fetched
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function session(q) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a), asked = [];
  page.on('request', (r) => { if (/deserthouses2212\.json/.test(r.url())) asked.push(r.url()); });
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine' + q); await menu(page, 'continue');
  const m = await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, THREE = await import('three'), { HOUSES } = await import('./src/game/desert1812/kesh.js'), h = HOUSES[4];
    window.HT = { o, h,
      put: (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const e = G.hero; e.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 2.7), o.z + z); e.angle = a; e.vy = 0; e.onGround = true; P.settle(); },
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - o.x).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - o.z).toFixed(2) }),
      clear: () => { const e = G.hero; return +G.physics.overlapAt(e.pos.x, e.pos.z, e.pos.y, e.radius || 0.4).toFixed(3); } };
    D.group.updateMatrixWorld(true);
    const r3 = (v) => (typeof v === 'number' ? +v.toFixed(3) : v), grp = D.group.children.find((g) => g.isGroup && Math.abs(g.position.x - h.x) < 0.01 && Math.abs(g.position.z - h.z) < 0.01);
    const out = { meshes: 0, tris: 0, names: [], out: 0, body: null }, v = new THREE.Vector3(), B = new THREE.Box3();
    grp.traverse((q) => { if (!q.isMesh) return; out.meshes++; const g = q.geometry, p = g.attributes.position; out.tris += (g.index ? g.index.count : p.count) / 3; out.names.push(q.material.map?.name || '');
      // (the house's own frame, y from its floor: how far a point stands out of the walls between his knee and his head)
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const y = v.y - 0.3, d = Math.max(Math.abs(v.x) - h.w / 2, Math.abs(v.z) - h.d / 2); if (y > 0.4 && y < 1.9) { const post = v.z > h.d / 2 + 1.2, leaf = v.z > h.d / 2 && v.x > h.du - 0.7 && v.x < h.du + 0.4; if (!post && !leaf) out.out = Math.max(out.out, d); }
        if (y < 3.53 && y > 0 && d < 0.09 && !(y > 0.5 && y < 2.8)) B.expandByPoint(v); } });   // (the foot, the cornice and the coping; not the sills and shutters)
    out.body = [B.min.x, B.min.z, B.max.x, B.max.z].map(r3); out.top = r3(B.max.y);
    out.cols = G.physics.colliders.filter((c) => Math.hypot(c.x - o.x - h.x, c.z - o.z - h.z) < 7).map((c) => [c.type, c.x - o.x, c.z - o.z, c.hw, c.hd, c.r, c.rot, c.top, c.bottom, !!c.noStand].map((q) => r3(q) ?? null).join(' ')).sort();
    const near = (q) => Math.hypot((q.sill?.x ?? q.x) - o.x - h.x, (q.sill?.z ?? q.z) - o.z - h.z) < 4;
    out.doors = JSON.stringify([D.houseDoors, D.shutDoors, G.story.doors().filter((e) => e.region === 'desert')].map((L) => L.filter(near).map((q) => [q.id || q.house || q.room, r3(q.x - o.x), r3(q.z - o.z), r3(q.r ?? 0), r3(q.ry ?? 0), r3(q.sill?.x ?? 0)])));
    return out; });
  return { browser, ev, asked, m };
}

const N = await session('');
console.log('INFO new', JSON.stringify({ ...N.m, cols: N.m.cols.length }));
// 3 round the house by the keys: the plaza's side, the way up on its east, the lane behind, back down
const way = await N.ev(() => { const r = {}, o = HT.o, go = (id, from, pts) => { HT.put(...from); let q = { r: 'none' }; for (const [x, z] of pts) { q = P.go(o.x + x, o.z + z, { tol: 0.35, maxT: 30 }); if (q.r !== 'arrived') break; } P.settle(); r[id] = { r: q.r, at: HT.here(), clear: HT.clear() }; };
  go('east wall', [-54.85, -21.9], [[-54.85, -19], [-54.85, -17.6], [-54.6, -14.8], [-54, -12.5]]);
  go('lane behind', [-54, -13.3], [[-56, -13.4], [-58.5, -13.4]]);
  go('west wall', [-61.7, -16], [[-61.7, -18.5], [-61.7, -19.8]]);
  go('under the awning to its left window', [-59.9, -23.2], [[-59.75, -21.2]]);
  go('to its right window', [-56.2, -23.2], [[-56.35, -21.15]]);
  return r; });
console.log('INFO ways', JSON.stringify(way));
// 4 in and out
const door = await N.ev(() => { const G = game, D = G.rooms.desert, o = HT.o, q = G.story.doors().find((e) => e.region === 'desert' && e.room && Math.hypot(e.x - o.x + 58.1, e.z - o.z + 21.5) < 2); if (!q) return null;
  HT.put(q.x - o.x, q.z - o.z - 1.4, 0); const t = P.enter(q.room), id = G.room?.id; let back = null; if (id === q.room) { P.settle(); P.enter('desert'); P.settle(); back = HT.here(); } return { room: q.room, t: t.r, id, back, clear: HT.clear() }; });
await N.browser.close();
const O = await session('&deserthouses2212=old');
console.log('INFO old', JSON.stringify({ ...O.m, cols: O.m.cols.length }));
await O.browser.close();

check('1 drawn: six meshes, its own plaster, fewer triangles than the stone boxes had', N.m.meshes === 6 && N.m.names.includes('dh2212-plaster') && N.m.tris < O.m.tris && N.m.tris < 2500, { meshes: N.m.meshes, tris: N.m.tris, old: O.m.tris });
check('1 its body on the old footprint (its foot and cornice under 9 cm out) and at the old height (2 cm)', N.m.body.every((v, i) => Math.abs(Math.abs(v) - [2.8, 2.95][i % 2]) < 0.091) && Math.abs(N.m.top - O.m.top) < 0.02, { body: N.m.body, top: N.m.top, oldTop: O.m.top });
check('2 every collider round it the same, number for number', N.m.cols.length > 0 && JSON.stringify(N.m.cols) === JSON.stringify(O.m.cols), N.m.cols.filter((c) => !O.m.cols.includes(c)).concat(O.m.cols.filter((c) => !N.m.cols.includes(c))));
check('2 its door, ring and landing the same', N.m.doors === O.m.doors && N.m.doors.length > 20, { new: N.m.doors, old: O.m.doors });
check('3 at his height nothing but the leaf and the posts stands more than 0.25 m out of the walls', N.m.out > 0 && N.m.out < 0.25, { out: N.m.out, old: O.m.out });
check('3 by the keys close along its walls and to its windows, free everywhere', Object.values(way).every((q) => q.r === 'arrived' && q.clear < 0.05), way);
check('4 in at its door and out again, on the paving before it', !!door && door.id === door.room && door.back?.room === 'desert' && Math.abs(door.back.y - 1.85) < 0.05 && door.clear < 0.05, door);
check('5 the old switch: the stone boxes back, the model not fetched', N.asked.length > 0 && O.asked.length === 0 && !O.m.names.includes('dh2212-plaster') && O.m.meshes > 6, { asked: O.asked, meshes: O.m.meshes });
done();
