// DESERTHOUSES-2212 (src/game/deserthouses2212.js; docs/lba-maturity/DESERTHOUSES-2212.md): the town's houses drawn from
// their own models: S39 the keyhole house, building 27 behind it, S35 the flat house, the house by the oasis. Short, chapter 4 (base-07-dig), the
// island built as in play, he moves by the keys. For each house:
//   1  drawn    the model in its house's group, under the old boxes' triangles, its body on the old footprint and height
//   2  solids   every collider within 7 m of it, its door, its ring and its landing: the same numbers as with the switch off
//   3  the way  nothing of it stands out at his height but the leaf ajar and the awning's posts: the shutters within 0.25 m
//               of the wall; along its walls by the keys, wherever there is a way
//   4  door     in at the door and out again, free before it
// and for S38, S36 and S40, drawn in the island's batch: its colliders, its door, its board's and letter box's reads as with
// the switch off, each still answered from its place
//   5  ?deserthouses2212=old: the stone boxes back, the model not fetched
//   6  inside   each house's inner box (it stops the sun in the shadow map) casts and is not drawn: with the camera inside
//               each house, where the play camera goes, no black block on the screen. Q=old-dark: this part fails, as it should
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const IDS = [0, 1, 3, 4], NAME = { 0: 'S39', 1: 'building 27', 3: 'the oasis house', 4: 'S35' };
// the houses drawn in the island's one batch: [middle x, z, half width x, z (with what leans on them), floor, top], the ids of
// their reads and shut doors
const BATCH = { S38: { at: [-47.81, -4.02, 3.3, 3.3, 2.2, 12.6], reads: ['baldnote', 'baldwin'], shut: ['kesh-baldino'], most: 4500 },
  S36: { at: [-45.42, -15.99, 4.4, 2.9, 1.5, 6.6], reads: [], shut: [], door: 'kesh-house2', most: 1800, less: false },
  S40: { at: [-35.5, -38.9, 4.1, 3.4, 0.3, 9.0], reads: [], shut: [], door: 'house s40', most: 3000, less: false } };   // (less: false: the kit's house and the plain adobe box had few triangles; most is the bound. S40's old FERRY TICKETS board and its read are gone since v249, HEDGE-2312, row 448)
const WINDOW = { baldwin: [-44.7, -2.12] };   // (a read of something on the house: where that is, for him to look at)

async function session(q) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a), asked = [];
  page.on('request', (r) => { if (/deserthouses2212\.json/.test(r.url())) asked.push(r.url()); });
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine' + q); await menu(page, 'continue');
  const m = await ev(async ([IDS, BATCH]) => { P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, THREE = await import('three'), { HOUSES } = await import('./src/game/desert1812/kesh.js');
    window.HT = { o,
      put: (x, z, a = 0, y = 40) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const e = G.hero; e.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, y), o.z + z); e.angle = a; e.vy = 0; e.onGround = true; P.settle(); },
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - o.x).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - o.z).toFixed(2) }),
      clear: () => { const e = G.hero; return +G.physics.overlapAt(e.pos.x, e.pos.z, e.pos.y, e.radius || 0.4).toFixed(3); } };
    D.group.updateMatrixWorld(true);
    const r3 = (v) => (typeof v === 'number' ? +v.toFixed(3) : v), res = {};
    for (const i of IDS) { const h = HOUSES[i], grp = D.group.children.find((g) => g.isGroup && Math.abs(g.position.x - h.x) < 0.01 && Math.abs(g.position.z - h.z) < 0.01);
      const out = { size: [h.w, h.d], meshes: 0, tris: 0, names: [], out: 0, body: null }, v = new THREE.Vector3(), B = new THREE.Box3(), du = h.du ?? 0.6;
      grp.traverse((q) => { if (!q.isMesh || q.material.visible === false) return; out.meshes++; const g = q.geometry, p = g.attributes.position; out.tris += (g.index ? g.index.count : p.count) / 3; out.names.push(q.material.map?.name || '');
        // (the house's own frame, y from its floor: how far a point stands out of the walls between his knee and his head)
        for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const y = v.y - 0.3, d = Math.max(Math.abs(v.x) - h.w / 2, Math.abs(v.z) - h.d / 2); if (y > 0.4 && y < 1.9) { const post = v.z > h.d / 2 + 1.2, leaf = v.z > h.d / 2 && v.x > du - 0.7 && v.x < du + 0.4; if (!post && !leaf) out.out = Math.max(out.out, d); }
          if (y < h.h + 0.53 && y > 0 && d < 0.09 && !(y > 0.9 && y < h.h - 0.2)) B.expandByPoint(v); } });   // (the foot, the cornice and the coping; not the sills and shutters)
      out.body = [B.min.x, B.min.z, B.max.x, B.max.z].map(r3); out.top = r3(B.max.y); out.out = r3(out.out);
      out.cols = G.physics.colliders.filter((c) => Math.hypot(c.x - o.x - h.x, c.z - o.z - h.z) < 7).map((c) => [c.type, c.x - o.x, c.z - o.z, c.hw, c.hd, c.r, c.rot, c.top, c.bottom, !!c.noStand].map((q) => r3(q) ?? null).join(' ')).sort();
      const door = D.houseDoors.find((q) => q.house === i), near = (q) => Math.hypot(q.x - door.x, q.z - door.z) < 1.2;
      out.doors = JSON.stringify([D.houseDoors, D.shutDoors, G.story.doors().filter((e) => e.region === 'desert')].map((L) => L.filter(near).map((q) => [q.id || q.house || q.room, r3(q.x - o.x), r3(q.z - o.z), r3(q.y ?? 0), r3(q.r ?? 0), r3(q.ry ?? 0), r3(q.sill?.x ?? 0)])));
      res[i] = out; }
    const v = new THREE.Vector3();
    for (const [id, q] of Object.entries(BATCH)) { const [cx, cz, hx, hz, y0, y1] = q.at; let tris = 0, own = 0;
      D.group.traverse((m) => { if (!m.isMesh || m.name === 'shadowBatch' || m.name === 'drawBatch' || m.isInstancedMesh || m.isBatchedMesh || m.name === 'terrain') return; const g = m.geometry, p = g.attributes.position, I = g.index; if (!p) return; const n = I ? I.count : p.count;
        for (let t = 0; t < n; t += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(p, I ? I.getX(t + k) : t + k).applyMatrix4(m.matrixWorld); x += v.x / 3; y += v.y / 3; z += v.z / 3; } if (Math.abs(x - o.x - cx) < hx && Math.abs(z - o.z - cz) < hz && y > y0 && y < y1) { tris++; if (/^dh2212/.test(m.material.map?.name || '')) own++; } } });
      const say = (L, ids) => ids.map((k) => { const e = L.find((w) => w.id === k); return e ? [k, r3(e.x - o.x), r3(e.z - o.z), r3(e.y ?? 0), r3(e.r ?? 0), r3(e.ry ?? 0), r3(e.sill?.x ?? 0), r3(e.sill?.z ?? 0)] : [k, null]; });
      res[id] = { tris, own, ids: JSON.stringify([say(D.reads, q.reads), say(D.shutDoors, [...q.shut, ...(q.door ? [q.door] : [])])]),
        cols: G.physics.colliders.filter((c) => Math.hypot(c.x - o.x - cx, c.z - o.z - cz) < 7).map((c) => [c.type, c.x - o.x, c.z - o.z, c.hw, c.hd, c.r, c.rot, c.top, c.bottom, !!c.noStand].map((w) => r3(w) ?? null).join(' ')).sort() }; }
    return res; }, [IDS, BATCH]);
  return { browser, ev, asked, m };
}

const N = await session(process.env.Q ? '&deserthouses2212=' + process.env.Q : '');
// 3 along the walls by the keys: [from], the way
const WAYS = {
  'S35 east wall': [[-54.85, -21.9], [[-54.85, -19], [-54.85, -17.6], [-54.6, -14.8], [-54, -12.5]]],
  'S35 lane behind': [[-54, -13.3], [[-56, -13.4], [-58.5, -13.4]]],
  'S35 west wall': [[-61.7, -16], [[-61.7, -18.5], [-61.7, -19.8]]],
  'S35 under the awning to its left window': [[-59.9, -23.2], [[-59.75, -21.2]]],
  'S35 to its right window': [[-56.2, -23.2], [[-56.35, -21.15]]],
  '27 along its front, by the door to the rug': [[-55.9, -11.6], [[-56.75, -9.0], [-56.75, -8.0]]],
  '27 by the lane\'s end, along its south side': [[-55.6, 0.6], [[-58, -1.6], [-60, -1.9]]],
  'S38 to its step and the letter box': [[-41.5, -3.6], [[-43.7, -4.0], [-43.4, -5.6]]],
  'S38 along its south side': [[-43.2, 0.9], [[-45.6, -0.2], [-47.2, -0.2]]],
  'S36 along its front by the window': [[-43.4, -20.6], [[-44.2, -19.35], [-46.6, -19.35], [-49.0, -19.35]]],
  'S36 along its lattice gate': [[-50.4, -19.6], [[-50.4, -17.2], [-50.5, -15.4]]],
  'S40 along its front, over its stoop': [[-40.2, -43.4], [[-41.3, -41.4], [-41.3, -38.4], [-41.3, -36.4]]],
  'the oasis house along its front, by the yoke': [[-53.6, 48.2], [[-52.6, 46.2], [-53.2, 44.0], [-53.0, 42.2]]],
  'S39 up the beach to its corner and its door': [[-68.5, -11.5], [[-65.6, -10.3], [-64.35, -9.3]]],
};
const way = await N.ev((WAYS) => { const r = {}, o = HT.o; for (const [id, [from, pts]] of Object.entries(WAYS)) { HT.put(...from, 0, id.startsWith('S35') ? 2.7 : 40); let q = { r: 'none' }; for (const [x, z] of pts) { q = P.go(o.x + x, o.z + z, { tol: 0.35, maxT: 30 }); if (q.r !== 'arrived') break; } P.settle(); r[id] = { r: q.r, at: HT.here(), clear: HT.clear() }; } return r; }, WAYS);
console.log('INFO ways', JSON.stringify(way));
// 4 in and out of each
const doors = await N.ev(([IDS, BATCH]) => { const G = game, D = G.rooms.desert, o = HT.o, r = {};
  for (const i of [...IDS, ...Object.values(BATCH).map((q) => q.door).filter(Boolean)]) { const s = typeof i === 'number' ? D.houseDoors.find((q) => q.house === i) : D.shutDoors.find((q) => q.id === i), q = G.story.doors().find((e) => e.region === 'desert' && e.room && Math.hypot(e.x - s.x, e.z - s.z) < 1.2); if (!q) { r[i] = null; continue; }
    HT.put(s.x - o.x + Math.sin(s.ry) * 0.9, s.z - o.z + Math.cos(s.ry) * 0.9, s.ry + Math.PI); const y0 = HT.here().y, t = P.enter(q.room), id = G.room?.id; let back = null; if (id === q.room) { P.settle(); P.enter('desert'); P.settle(); back = HT.here(); } r[i] = { room: q.room, t: t.r, id, y0, back, clear: HT.clear() }; }
  return r; }, [IDS, BATCH]);
// the reads and shut doors of the houses in the batch: he walks up to each by the keys, looks at the thing, and is offered it.
// (Baldino's window: Brosk's own mark is 0.6 m from its spot, and his Talk wins while he stands there: the read is had while he
//  is off on his round, so the walk waits for that)
const askAll = (S) => S.ev(([BATCH, WINDOW]) => { const G = game, D = G.rooms.desert, o = HT.o, r = {};
  for (const q of Object.values(BATCH)) for (const [L, ids] of [[D.reads, q.reads], [D.shutDoors, q.shut]]) for (const id of ids) { const e = L.find((w) => w.id === id), w = WINDOW[id], ex = e.x - o.x, ez = e.z - o.z, tx = w ? w[0] : e.sill ? e.sill.x - o.x : q.at[0], tz = w ? w[1] : e.sill ? e.sill.z - o.z : q.at[1], dx = ex - q.at[0], dz = ez - q.at[1], n = Math.hypot(dx, dz);
    const from = id === 'baldwin' ? [ex - 1.2, ez + 3.4] : [ex + dx / n * 1.6, ez + dz / n * 1.6]; HT.put(from[0], from[1]); let t = 0; const busy = () => G.npcs.some((p) => p.present && Math.hypot(p.pos.x - e.x, p.pos.z - e.z) < 3); while (busy() && t < 90) { G.step(0.5); t += 0.5; }
    const go = P.go(e.x, e.z, { tol: 0.35, maxT: 25 }); G.hero.angle = Math.atan2(o.x + tx - G.hero.pos.x, o.z + tz - G.hero.pos.z); const it = G.findInteractable(); r[id] = { it: it && (it.id || it.label || it.kind || true), clear: HT.clear(), go: go.r, at: HT.here() }; }
  return r; }, [BATCH, WINDOW]);
const asks = await askAll(N);
// 6 the camera inside each house. The Follow camera's own places, found by walking round every house (16 walks, some 530 m
// each): [his x, z; the camera's x, y, z, its quaternion], and the black share of the screen there with the inner boxes drawn (=old-dark) and now,
// in %. S38: where he stands in the lane. S39: the walks never brought the camera into it, so it is put there by hand.
// LIMIT: every place is at 4.7 or more with the boxes drawn, and at 1.5 or less now (doorways and shade).
const LIMIT = 3, INSIDE = {
  'S38, he stands in the lane': [-53.6, -7.5, -44.166, 9.354, -7.498, -0.1736, 0.6854, 0.1735, 0.6855],   // 10.05 -> 0.34
  'S35': [-62.1, -17.7, -61.37, 5.22, -20.08, -0.0516, 0.9247, 0.3519, 0.1356],   // 5.62 -> 0.72
  'building 27': [-57.1, -4.3, -57.32, 6.09, -6.72, 0.0177, 0.9381, 0.3425, -0.0486],   // 10.19 -> 1.46
  'the oasis house': [-49.1, 47.5, -47.13, 3.87, 46.05, -0.1474, 0.8419, 0.2869, 0.4327],   // 13.36 -> 0.04
  'S36': [-50.0, -13.1, -49.66, 5.9, -15.47, -0.0167, 0.9493, 0.3099, 0.051],   // 11.46 -> 0.82
  'S40': [-38.4, -33.9, -40.11, 6.19, -37.03, 0.0741, 0.9256, 0.2752, -0.2491],   // 17.92 -> 0
  'S39, by hand': [-53.6, -7.5, -62.75, 4.6, -6.45, -0.0899, 0.8381, 0.1454, 0.518],   // 4.77 -> 0.15
};
const inner = await N.ev(async (INSIDE) => { const G = game, D = G.rooms.desert, o = HT.o, h = G.hero, r = G.renderer.renderer, gl = r.getContext(), c = G.camera;
  window.__ls.sky.pin('noon'); HT.put(-53, -24); for (let i = 0; i < 10; i++) G.step(0.5); P.settle(); G.shadowCull.update(D.group, c, h.pos);
  const A = G.shadowCull.area, box = A.members.filter((C) => C.o.material.name === 'dh2212-dark'), out = { boxes: box.reduce((n, C) => n + C.o.geometry.index.count / 30, 0), cast: box.length > 0 && box.every((C) => !C.solo && C.cells.length && C.cells.every((q) => q.mesh)), drawn: 0, black: {} };
  const f = r.renderBufferDirect; r.renderBufferDirect = function (cam, s, g, m, ob, gr) { if (ob.material?.name === 'dh2212-dark') out.drawn++; return f.call(this, cam, s, g, m, ob, gr); };
  for (const [n, [hx, hz, x, y, z, ...q]] of Object.entries(INSIDE)) { HT.put(hx, hz, 0, 5); G.step(0.05); c.position.set(o.x + x, y, o.z + z); c.quaternion.set(...q); c.updateMatrixWorld(true); G.shadowCull.update(D.group, c, h.pos); G.renderer.render(); G.renderer.render();
    const W = gl.drawingBufferWidth, T = gl.drawingBufferHeight, px = new Uint8Array(W * T * 4); gl.readPixels(0, 0, W, T, gl.RGBA, gl.UNSIGNED_BYTE, px); let b = 0, m = 0; for (let j = 0; j < T; j += 6) for (let i = 0; i < W; i += 6) { const k = (j * W + i) * 4; m++; if (px[k] < 24 && px[k + 1] < 16 && px[k + 2] < 12) b++; }
    out.black[n] = +(100 * b / m).toFixed(2); }
  r.renderBufferDirect = f; return out; }, INSIDE);
await N.browser.close();
const O = await session('&deserthouses2212=old'), asksOld = await askAll(O);
await O.browser.close();

for (const i of IDS) { const n = N.m[i], b = O.m[i], id = NAME[i], hw = n.size[0] / 2, hd = n.size[1] / 2;
  check(`1 ${id} drawn: six meshes, its own plaster, fewer triangles than its stone boxes had`, n.meshes === 6 && n.names.includes('dh2212-plaster') && n.tris < b.tris && n.tris < 2500, { meshes: n.meshes, tris: n.tris, old: b.tris });
  check(`1 ${id} on its old footprint (its foot and cornice under 9 cm out) and at its old height (2 cm)`, n.body.every((v, k) => Math.abs(Math.abs(v) - [hw, hd][k % 2]) < 0.091) && Math.abs(n.top - b.top) < 0.02, { body: n.body, top: n.top, oldTop: b.top });
  check(`2 ${id}: every collider round it the same, number for number`, n.cols.length > 0 && JSON.stringify(n.cols) === JSON.stringify(b.cols), n.cols.filter((c) => !b.cols.includes(c)).concat(b.cols.filter((c) => !n.cols.includes(c))));
  check(`2 ${id}: its door, ring and landing the same`, n.doors === b.doors && n.doors.length > 60, { new: n.doors, old: b.doors });
  check(`3 ${id}: at his height nothing but the leaf and the posts stands more than 0.25 m out of the walls`, n.out > 0 && n.out < 0.25, { out: n.out, old: b.out });
  const d = doors[i]; check(`4 ${id}: in at its door and out again, free before it`, !!d && d.id === d.room && d.back?.room === 'desert' && Math.abs(d.back.y - d.y0) < 0.25 && d.clear < 0.05, d); }
for (const [id, q] of Object.entries(BATCH)) { const n = N.m[id], b = O.m[id];
  check(`1 ${id} drawn in its own plaster and stone, within its bound of triangles`, n.own > 200 && b.own === 0 && (q.less === false || n.tris < b.tris) && n.tris < q.most, { tris: n.tris, own: n.own, old: b.tris });
  check(`2 ${id}: every collider round it the same, number for number`, n.cols.length > 0 && JSON.stringify(n.cols) === JSON.stringify(b.cols), n.cols.filter((c) => !b.cols.includes(c)).concat(b.cols.filter((c) => !n.cols.includes(c))));
  if (q.door) { const d = doors[q.door]; check(`4 ${id}: in at its door and out again, free before it`, !!d && d.id === d.room && d.back?.room === 'desert' && Math.abs(d.back.y - d.y0) < 0.25 && d.clear < 0.05, d); }
  check(`2 ${id}: its reads and its door where they were`, n.ids === b.ids && !/null\]/.test(n.ids), { new: n.ids, old: b.ids }); }
check('4 the reads and the shut doors answer from their places as they did', Object.entries(asks).every(([k, q]) => q.it && q.it === asksOld[k].it && q.clear < 0.05), { new: asks, old: asksOld });
check('3 by the keys along the walls, free everywhere', Object.values(way).every((q) => q.r === 'arrived' && q.clear < 0.05), Object.fromEntries(Object.entries(way).filter(([, q]) => !(q.r === 'arrived' && q.clear < 0.05))));
check('6 the seven inner boxes cast in the shadow batches and are never drawn', inner.boxes === 7 && inner.cast && inner.drawn === 0, { boxes: inner.boxes, cast: inner.cast, drawn: inner.drawn });
check(`6 the camera inside each house: no black block (${LIMIT} % of the screen)`, Object.keys(inner.black).length === 7 && Object.values(inner.black).every((v) => v < LIMIT), inner.black);
check('5 the old switch: the stone boxes back, the model not fetched', N.asked.length > 0 && O.asked.length === 0 && IDS.every((i) => !O.m[i].names.includes('dh2212-plaster') && O.m[i].meshes > 6), { asked: O.asked, meshes: IDS.map((i) => O.m[i].meshes) });
done();
