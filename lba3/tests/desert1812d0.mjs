// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): the district split and the anchors move nothing.
// Chapter 4 (base-07-dig), on the island as it is and with ?desert1812=old: a dump of the world position of every
// desert mesh (its world-space vertices: bounds, centroid and a hash of them at 0.1 mm; an instanced or batched mesh's
// every instance), every collider on the island, the island's ground (a 2 m grid), every door (the story's door list,
// R.shutDoors, R.houseDoors, the exits, reads, searches, zones and ball targets), every number the room's contract
// carries (R.*: the dock, the pump, the post, the npcSpots, ...), every NPC round point (storylife.js's desert people,
// walkrounds.js's Kesh roster, castrounds.js's marks, npcs179.js's places), the travel points, and the quest markers.
//   D0REF=<file>   compare with a dump recorded before (the parent commit): every value within 1 mm, nothing gone;
//                  keys only in the new dump (the new anchors R.cafe, R.schoolYard, R.dorm, R.kesh.wash, R.netArrive)
//                  are listed, not failed
//   (no D0REF)     record: the dump goes to D0OUT (default tests/out/desert1812d0.json) and the run passes
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const save = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'campaign', name), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function dumpOne(q) {
  const { browser, page } = await launch();
  const v = save('base-07-dig.save.json');
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.evaluate(() => { P.settle(); game.regions?.ensure?.('desert', 'test'); game.story.bu?.apply?.(); });
  const out = await page.evaluate(async () => {
    const G = game, R = G.rooms.desert, o = R.group.position, X0 = o.x, Z0 = o.z, near = (x, z) => Math.abs(x - X0) < 260 && Math.abs(z - Z0) < 260;
    const r6 = (n) => Math.round(n * 1e6) / 1e6;
    const fnv = (h, n) => { let k = Math.round(n * 1e4) | 0; for (let i = 0; i < 4; i++) { h ^= k & 255; h = Math.imul(h, 16777619); k >>= 8; } return h; };
    const D = { meshes: [], colliders: [], ground: [], doors: {}, room: {}, rounds: {}, travel: [], markers: [] };
    // ---------------------------------------------------------------- meshes
    R.group.updateMatrixWorld(true);
    const mul = (e, x, y, z) => [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
    const mm = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
    const geoStat = (geo, e) => {
      const p = geo?.attributes?.position; if (!p) return null;
      let h = 2166136261, mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity], c = [0, 0, 0];
      const n = p.count;
      for (let i = 0; i < n; i++) { const w = mul(e, p.getX(i), p.getY(i), p.getZ(i)); for (let k = 0; k < 3; k++) { if (w[k] < mn[k]) mn[k] = w[k]; if (w[k] > mx[k]) mx[k] = w[k]; c[k] += w[k]; h = fnv(h, w[k]); } }
      return { n, h: h >>> 0, mn: mn.map(r6), mx: mx.map(r6), c: c.map((s) => r6(n ? s / n : 0)) };
    };
    let idx = 0;
    R.group.traverse((m) => {
      const i = idx++;
      if (!(m.isMesh || m.isSprite || m.isPoints || m.isLine)) return;
      const e = m.matrixWorld.elements, key = i + ' ' + (m.type || '') + ' ' + (m.name || '');
      const rec = { key, p: [r6(e[12]), r6(e[13]), r6(e[14])], vis: m.visible };
      if (m.isInstancedMesh) {
        rec.local = geoStat(m.geometry, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
        const a = m.instanceMatrix.array, L = [];
        for (let j = 0; j < m.count; j++) { const w = mm(e, Array.from(a.slice(j * 16, j * 16 + 16))); L.push([r6(w[12]), r6(w[13]), r6(w[14]), r6(w[0]), r6(w[2]), r6(w[5])]); }
        rec.inst = L;
      } else if (m.isBatchedMesh) {
        const L = [], M = { elements: new Array(16) }, n = m.instanceCount ?? m._instanceInfo?.length ?? 0;
        const tmp = new m.matrixWorld.constructor();
        for (let j = 0; j < n; j++) { try { m.getMatrixAt(j, tmp); const w = mm(e, tmp.elements); L.push([r6(w[12]), r6(w[13]), r6(w[14])]); } catch { L.push(null); } }
        rec.inst = L; rec.local = geoStat(m.geometry, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); void M;
      } else if (m.geometry) rec.g = geoStat(m.geometry, e);
      D.meshes.push(rec);
    });
    // ---------------------------------------------------------------- colliders, ground
    for (const [i, c] of G.physics.colliders.entries()) {
      if (!near(c.x, c.z)) continue;
      const rec = { i };
      for (const [k, val] of Object.entries(c)) if (typeof val === 'number') rec[k] = r6(val); else if (typeof val === 'boolean' || typeof val === 'string') rec[k] = val;
      D.colliders.push(rec);
    }
    for (let z = -150; z <= 150; z += 2) for (let x = -150; x <= 150; x += 2) D.ground.push(r6(G.physics.terrain.heightAt(X0 + x, Z0 + z)));
    // ---------------------------------------------------------------- numbers of a structure (Object3Ds by their position only)
    // (one `seen` for a whole walk: a ball target that holds the room is not walked twice; `ms`: a build's timings)
    const flat = (v, pre, into, depth = 0, seen = flat.seen || (flat.seen = new Set())) => {
      if (v == null || /\.ms([A-Z]\w*)?$/.test(pre)) return;
      if (typeof v === 'number') { into[pre] = r6(v); return; }
      if (typeof v === 'boolean' || typeof v === 'string') { if (depth > 0) into[pre] = v; return; }
      if (typeof v !== 'object' || depth > 5 || seen.has(v)) return;
      seen.add(v);
      if (v.isObject3D) { const e = v.matrixWorld.elements; into[pre + '@'] = [r6(e[12]), r6(e[13]), r6(e[14])]; return; }
      if (v.isMaterial || v.isBufferGeometry || v.isTexture || v.isColor) return;
      if (ArrayBuffer.isView(v)) return;
      const ents = Array.isArray(v) ? v.slice(0, 600).map((x, i) => [i, x]) : Object.entries(v);
      for (const [k, x] of ents) flat(x, pre + '.' + k, into, depth + 1, seen);
    };
    const skip = new Set(['group', 'terrain', 'lights', 'updaters', 'env', 'occ', 'H', 'music']);
    flat.seen = new Set([R]); for (const [k, v] of Object.entries(R)) if (!skip.has(k) && typeof v !== 'function') flat(v, k, D.room);
    // ---------------------------------------------------------------- doors and the story's lists
    const doors = (G.story.doors?.() || []).filter((d) => near(d.x, d.z));
    flat.seen = new Set([R]); flat(doors, 'story', D.doors);
    // ---------------------------------------------------------------- the rounds
    flat.seen = new Set([R]);
    const SL = await import('/src/game/storylife.js');
    const ids = new Set(SL.STORY_IDS.desert);
    flat(SL.storyDefs(G).filter((d) => ids.has(d.id)).map((d) => ({ id: d.id, x: d.x, z: d.z, rounds: d.rounds })), 'storylife', D.rounds);
    flat(SL.DIG_YARD, 'DIG_YARD', D.rounds); flat(SL.KESH_LIFE, 'KESH_LIFE', D.rounds);
    const WR = await import('/src/game/walkrounds.js');
    flat(WR.desertRoster(G), 'walkrounds', D.rounds);
    const CR = await import('/src/game/castrounds.js');
    for (const [i, c] of CR.CAST_ROUNDS.entries()) if (c.room === 'desert') { flat({ id: c.id, ch: c.ch.join(), mark: typeof c.mark === 'function' ? c.mark(G) : c.mark, stops: c.stops }, 'cast.' + i, D.rounds); }
    for (const id of ['anatole', 'carlo', 'gleb', 'wiseman']) flat(G.story.n179?.place?.(id), 'n179.' + id, D.rounds);
    // ---------------------------------------------------------------- travel points, quest markers
    for (const p of Object.values(G.travel?.points || {})) if (p.region === 'desert') { const into = {}; flat(p, p.id, into); D.travel.push(into); }
    const mk = [...(G.story.markers?.() || []), ...(G.mapMarkers?.() || [])].filter((m) => near(m.x, m.z));
    for (const m of mk) { const into = {}; flat(m, 'm', into); D.markers.push(into); }
    // the network chapter's landing on the island (story/network.js landing('desert'): R.netArrive)
    const NW = G.story.chapters?.find((c) => c.key === 'network');
    if (NW?.landing) { try { flat(NW.landing('desert'), 'netLanding', D.rounds); } catch (e) { D.rounds.netLanding = 'err ' + e.message; } }
    return JSON.stringify(D);
  });
  await browser.close();
  return JSON.parse(out);
}

const VARIANTS = { now: '', old1812: '&desert1812=old' };
const dump = {};
for (const [k, q] of Object.entries(VARIANTS)) dump[k] = await dumpOne(q);

// ---------------------------------------------------------------- compare
const REF = process.env.D0REF;
if (!REF) {
  const OUT = process.env.D0OUT || path.join(HERE, 'out', 'desert1812d0.json');
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(dump));
  for (const k of Object.keys(dump)) check(`record ${k}: ${dump[k].meshes.length} meshes, ${dump[k].colliders.length} colliders, ${Object.keys(dump[k].room).length} room numbers, ${Object.keys(dump[k].rounds).length} round numbers, ${dump[k].markers.length} markers -> ${OUT}`, dump[k].meshes.length > 50 && dump[k].colliders.length > 50, null);
} else {
  const ref = JSON.parse(fs.readFileSync(REF, 'utf8'));
  for (const k of Object.keys(VARIANTS)) {
    const A = ref[k], B = dump[k];
    let max = 0, maxAt = '';
    const diffs = [], gone = [], added = [];
    const num = (a, b, at) => {
      if (/\.ms([A-Z]\w*)?$/.test(at)) return;
      if (typeof a === 'number' && typeof b === 'number') { const d = Math.abs(a - b); if (d > max) { max = d; maxAt = at; } if (d >= 1e-3) diffs.push(`${at}: ${a} -> ${b}`); return; }
      if (Array.isArray(a) && Array.isArray(b)) { if (a.length !== b.length) diffs.push(`${at}: length ${a.length} -> ${b.length}`); for (let i = 0; i < Math.min(a.length, b.length); i++) num(a[i], b[i], at + '[' + i + ']'); return; }
      if (a && b && typeof a === 'object' && typeof b === 'object') {
        const timing = (key) => /\.ms([A-Z]\w*)?$/.test(key);   // (a build's timings, not places)
        for (const key of Object.keys(a)) { if (!(key in b)) { if (!timing(at + '.' + key)) gone.push(at + '.' + key); } else num(a[key], b[key], at + '.' + key); }
        for (const key of Object.keys(b)) if (!(key in a) && !timing(at + '.' + key)) added.push(at + '.' + key);
        return;
      }
      if (a !== b) diffs.push(`${at}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
    };
    // meshes by their place in the tree (the build's order); the hash says whether any vertex moved by 0.1 mm or more
    if (A.meshes.length !== B.meshes.length) diffs.push(`meshes: ${A.meshes.length} -> ${B.meshes.length}`);
    let hashes = 0;
    for (let i = 0; i < Math.min(A.meshes.length, B.meshes.length); i++) {
      const a = A.meshes[i], b = B.meshes[i];
      if (a.key !== b.key) { diffs.push(`mesh ${i}: ${a.key} -> ${b.key}`); continue; }
      const ga = a.g || a.local, gb = b.g || b.local;
      if (ga && gb && ga.h !== gb.h) hashes++;
      num({ p: a.p, vis: a.vis, n: ga?.n, mn: ga?.mn, mx: ga?.mx, c: ga?.c, inst: a.inst }, { p: b.p, vis: b.vis, n: gb?.n, mn: gb?.mn, mx: gb?.mx, c: gb?.c, inst: b.inst }, 'mesh ' + a.key);
    }
    num(A.colliders, B.colliders, 'colliders');
    num(A.ground, B.ground, 'ground');
    for (const part of ['doors', 'room', 'rounds']) num(A[part], B[part], part);
    num(A.travel, B.travel, 'travel'); num(A.markers, B.markers, 'markers');
    const counts = `${B.meshes.length} meshes, ${B.colliders.length} colliders, ${B.ground.length} ground points, ${Object.keys(B.room).length} room numbers, ${Object.keys(B.doors).length} door numbers, ${Object.keys(B.rounds).length} round numbers, ${B.travel.length} travel points, ${B.markers.length} markers`;
    check(`${k}: every mesh, collider, ground point, door, anchor, round point, travel point and quest marker within 1 mm (max delta ${max.toExponential(2)} m${maxAt ? ' at ' + maxAt : ''}; ${counts})`, diffs.length === 0, diffs.slice(0, 30));
    check(`${k}: every mesh's world vertices the same at 0.1 mm (hash)`, hashes === 0, { hashes });
    check(`${k}: nothing of the old dump gone`, gone.length === 0, gone.slice(0, 30));
    check(`${k}: keys only in the new dump (the new anchors; listed, not failed)`, true, added.slice(0, 40));
  }
}
done();
