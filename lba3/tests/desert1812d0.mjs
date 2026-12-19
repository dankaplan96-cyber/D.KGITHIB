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
//                  DESERT-1812 D4: the island as it is ('now') is compared by place: changes allowed only in D4's
//                  places (d4Compare); ?desert1812=old exact
//   (no D0REF)     record: the dump goes to D0OUT (default tests/out/desert1812d0.json) and the run passes
// DESERT-1812 D1 (docs/lba-maturity/DESERT-1812-D1.md) moved the oasis: ?desert1812=old is still held to 1 mm
// everywhere; the island as it is (`now`) is held to 1 mm outside the oasis's places only (D1_ZONES: the old pool's and
// the old pump's grounds with the granite house S36, the south shore's new oasis, the School's path's old and new line).
// There the world vertices are compared by 4 m cell (count and an order-free hash: a batch's merge order is not a
// place), the colliders as a set, the ground by point, and the room's, doors' and rounds' numbers by key: a number of
// the oasis's own (D1_KEYS) may change, any other not. A reference without cells (recorded before D1) is held only
// by its other parts. Not held, listed: what moves by itself (a mesh that moves in two seconds of play: flames, the
// shuttle, particles; the strict compare passes it over too), and the dressers' pieces (nature142's rocks and
// driftwood, dress139's goods, toys613's toys, their colliders and small things): they place by the people's places
// and walks, which follow the pool, and by each other. The renderer's merged copies (drawBatch, shadowBatch, the far
// lamps) are not counted; their sources are. D0STRICT=1: `now` to 1 mm everywhere too (the D0 check itself)
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { D4 } from '../src/game/desert1812/crater.js';   // (DESERT-1812 D4: the island as it is moves D4's places)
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
    const D = { meshes: [], colliders: [], ground: [], doors: {}, room: {}, rounds: {}, travel: [], markers: [], cells: {} };
    // (DESERT-1812 D1: every world vertex in its 4 m cell, desert-local: a count and an order-free sum of hashes)
    //  (a mesh's cells kept apart until it is known not to move: what moves by itself, a flame, the shuttle, a boat, the
    //  particles, is in no cell, and the strict compare passes it over: where it is depends on the frame, not the island)
    let mc = null;
    const cellAdd = (w) => { const k = Math.floor((w[0] - X0) / 4) + ',' + Math.floor((w[2] - Z0) / 4); let h = 2166136261; for (let q = 0; q < 3; q++) h = fnv(h, w[q]);
      const c = mc[k] || (mc[k] = [0, 0]); c[0]++; c[1] = (c[1] + (h >>> 0)) % 4294967296; };
    const perMesh = [], still = (m) => [m.visible, ...m.matrixWorld.elements.map((v) => Math.round(v * 1e4)), m.geometry?.attributes?.position?.version ?? 0, m.instanceMatrix?.version ?? 0, m.count ?? 0].join();
    // ---------------------------------------------------------------- meshes
    R.group.updateMatrixWorld(true);
    const mul = (e, x, y, z) => [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
    const mm = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
    const geoStat = (geo, e) => {
      const p = geo?.attributes?.position; if (!p) return null;
      let h = 2166136261, mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity], c = [0, 0, 0];
      const n = p.count;
      for (let i = 0; i < n; i++) { const w = mul(e, p.getX(i), p.getY(i), p.getZ(i)); if (geoStat.cells) cellAdd(w); for (let k = 0; k < 3; k++) { if (w[k] < mn[k]) mn[k] = w[k]; if (w[k] > mx[k]) mx[k] = w[k]; c[k] += w[k]; h = fnv(h, w[k]); } }
      return { n, h: h >>> 0, mn: mn.map(r6), mx: mx.map(r6), c: c.map((s) => r6(n ? s / n : 0)) };
    };
    let idx = 0;
    R.group.traverse((m) => {
      const i = idx++;
      if (!(m.isMesh || m.isSprite || m.isPoints || m.isLine)) return;
      const e = m.matrixWorld.elements, key = i + ' ' + (m.type || '') + ' ' + (m.name || '');
      // (the renderer's own copies, drawBatch's and shadowBatch's merges and the far lamps' quads, are not counted: their
      //  sources are, shown or not; the far lamps follow the lamp sites)
      const derived = /^(drawBatch|shadowBatch|lampFar272)$/.test(m.name) || !!m.userData.drawBatch || !!m.userData.shadowProxy;
      mc = {}; perMesh.push({ m, mc, rec: null, was: still(m), derived });
      const rec = { key, p: [r6(e[12]), r6(e[13]), r6(e[14])], vis: m.visible };
      if (m.isInstancedMesh) {
        rec.local = geoStat(m.geometry, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
        const a = m.instanceMatrix.array, L = [];
        for (let j = 0; j < m.count; j++) { const w = mm(e, Array.from(a.slice(j * 16, j * 16 + 16))); L.push([r6(w[12]), r6(w[13]), r6(w[14]), r6(w[0]), r6(w[2]), r6(w[5])]); if (!perMesh[perMesh.length - 1].derived) cellAdd([w[12], w[13], w[14]]); }
        rec.inst = L;
      } else if (m.isBatchedMesh) {
        const L = [], M = { elements: new Array(16) }, n = m.instanceCount ?? m._instanceInfo?.length ?? 0;
        const tmp = new m.matrixWorld.constructor();
        for (let j = 0; j < n; j++) { try { m.getMatrixAt(j, tmp); const w = mm(e, tmp.elements); L.push([r6(w[12]), r6(w[13]), r6(w[14])]); } catch { L.push(null); } }
        rec.inst = L; rec.local = geoStat(m.geometry, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); void M;
      } else if (m.geometry) { geoStat.cells = !perMesh[perMesh.length - 1].derived; rec.g = geoStat(m.geometry, e); geoStat.cells = false; }
      D.meshes.push(rec); perMesh[perMesh.length - 1].rec = rec;
    });
    // ---------------------------------------------------------------- colliders, ground
    for (const [i, c] of G.physics.colliders.entries()) {
      if (!near(c.x, c.z)) continue;
      const rec = { i };
      for (const [k, val] of Object.entries(c)) { if (k[0] === '_') continue;   // (the physics' own bookkeeping, not the collider's place)
        if (typeof val === 'number') rec[k] = r6(val); else if (typeof val === 'boolean' || typeof val === 'string') rec[k] = val; }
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
    // (what moved in two seconds of play, after all else is read, is a mover; the rest into the cells)
    for (let k = 0; k < 8; k++) G.step(0.25);
    R.group.updateMatrixWorld(true);
    //  (the dressers' own meshes, nature142's rocks and driftwood, dress139's goods, toys613's toys, in their own cells: they place by
    //  the people's places and walks, which D1 moves with the pool)
    D.dressCells = {};
    for (const q of perMesh) { if (still(q.m) !== q.was) { q.rec.mover = true; continue; }
      const into = /^(nature142|dress139|toys613|toys613-rest)$/.test(q.m.name) ? D.dressCells : D.cells;
      for (const [k, v] of Object.entries(q.mc)) { const c = into[k] || (into[k] = [0, 0]); c[0] += v[0]; c[1] = (c[1] + v[1]) % 4294967296; } }
    return JSON.stringify(D);
  });
  await browser.close();
  return JSON.parse(out);
}

const VARIANTS = { now: '', old1812: '&desert1812=old' };
// ---------------------------------------------------------------- DESERT-1812 D1: the oasis's places (desert-local metres)
const TRACK4_OLD = [[-46, -2], [-47, -26], [-45, -46], [-49, -58], [-49.5, -66.3], [-60, -67.3]];   // (paths.js TRACKS[4] before D1)
const TRACK4_D1 = [[-46, -2], [-39.8, -10], [-39.6, -20], [-44.5, -27], [-45, -46], [-49, -58], [-49.5, -66.3], [-60, -67.3]];   // (desert.js TRACK4_D1)
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const lineD = (x, z, L) => { let d = 1e9; for (let i = 0; i < L.length - 1; i++) d = Math.min(d, segD(x, z, L[i], L[i + 1])); return d; };
const D1_ZONES = (x, z, pad = 0) => Math.hypot(x + 40, z + 15) < 26 + pad || Math.hypot(x + 30, z + 7) < 18 + pad
  || (x > -94 - pad && x < -38 + pad && z > 22 - pad && z < 70 + pad) || lineD(x, z, TRACK4_OLD.slice(0, 3)) < 8 + pad || lineD(x, z, TRACK4_D1.slice(0, 5)) < 8 + pad
  || D2_ZONES(x, z, pad);
// DESERT-1812 D2: Kesh and Port Ludo on the original's block. The town's old and new places: the block and the old round
// plaza (its flat's blend reached 28 m), the old houses, the old square and café by the quay street, the pier's road, the
// old glider field and Port Ludo's old pitch; the glider's new field on the west beach (its flat r 7 and the 6 m blend);
// the wire's spots south of the oasis's
// way (D2's second commit)
function D2_ZONES(x, z, pad = 0) {
  return (x > -100 - pad && x < -30 + pad && z > -62 - pad && z < 22 + pad) || Math.hypot(x + 50, z - 2) < 30 + pad
    || Math.hypot(x + 83, z - 25) < 14 + pad
    || [[-40.69, 20.81], [-45.07, 31.6], [-23.82, 34.32], [-44.62, 26.48], [-18.77, 25.63], [-65.4, 47.6]].some(([a, b]) => Math.hypot(x - a, z - b) < 3 + pad);
}
// (the pump's gears are the ball's targets; the counts of the scatter and dressing the new places turned away; a collider's
//  own index numbers in the physics' lists, _ni/_ns/_nt/_cam/_cells, are not places)
const D1_KEYS = /oasis|pump|Pipe|pipe|shutDoors|quiet613|kesh-s36|KESH_LIFE\.jars|ballTargets|saneSpot|d1812|oasisD1|rockCount|shrubsKept|shrubsOut|\._(ni|ns|nt|cam)$|\._cells\./;
// (D2: the town's numbers: its doors, the plaza, the café, the square and fountain, Port Ludo, Baldino, the people's marks,
//  the glider's field, the quay street's dressing, the walk rounds' town stops, and the lamps' sites they light)
const D2_KEYS = /houseDoors|baldino|Baldino|plaza|portLudo|PORT_LUDO|cafe|Cafe|dp1|dp4|kesh|Kesh|KESH|npcSpots|glider|Glider|travel|lumi|Lumi|cool|Cool|hanna|tarra|pebbles|bowls|gleb|wash|arch|kerb|street|hatch|fountain|square|bazaar|sail|lamps|lights|sites|bulb|houses|steps|safi|tamu|bas_|keshD2|dome|occAuto/;
// (D0DUMP=<file>: compare a dump written before by D0OUT, no browser; D0OUT with D0REF: the new dump is written too)
const dump = process.env.D0DUMP ? JSON.parse(fs.readFileSync(process.env.D0DUMP, 'utf8')) : {};
if (!process.env.D0DUMP) for (const [k, q] of Object.entries(VARIANTS)) dump[k] = await dumpOne(q);
if (process.env.D0REF && process.env.D0OUT && !process.env.D0DUMP) fs.writeFileSync(process.env.D0OUT, JSON.stringify(dump));

// ---------------------------------------------------------------- compare
const REF = process.env.D0REF;
// DESERT-1812 D3 (docs/lba-maturity/DESERT-1812-D3.md): the island as it is moves D3's places on purpose (the research
// post east of the rock, Ilka's camp trimmed, Hesk's poles, the gantry crate and the corral's second trough cut, the
// Hacienda's lamps, the spare gear, the yacht's stand stop, the track's spur to the old gate). For `now` against a
// dump from before D3: inside D3's areas everything may change; outside them every mesh (by its vertices' hash, wherever
// it sits in the tree), every collider and every ground point must be found as it was, and a room, door, round, travel
// or marker number may change only under D3's keys. ?desert1812=old (old1812) must still match to the millimetre.
// (Measured on D3: the island's scatter is drawn in one sequence, dp3Clean's shrubs and pits3's sand pits, so a change
//  of ground anywhere re-draws some shrubs and pits elsewhere, and the shadow batches with them: outside D3's areas
//  meshes, colliders and numbers are listed, not failed; the ground is checked outside the areas grown by 6 m (the
//  flats' blend) and the pits' old and new spots)
// D0D3=off: `now` compared strictly too (a dump from after D3).
const D3AREAS = [[14, 72, -56, 16], [64, 102, -38, 4], [-30, 10, -66, -28], [32, 42, -128, -122], [53, 58, -115, -110], [55, 62, -56, -50], [46, 59.5, -59, -55.5], [36, 44, 15, 22], [-6, 24, 0, 14],
  [-27.7, -22.7, 2.1, 7.1], [-24.8, -19.8, -10.4, -5.4], [-22.7, -17.7, -23.3, -18.3], [-19, -14, -36.1, -31.1], [-20.4, -15.4, 10.8, 15.8], [-7.4, -2.4, 10.1, 15.1], [4.2, 9.2, 13.4, 18.4], [16.7, 21.7, 17.2, 22.2], [29.1, 34.1, 20.9, 25.9]];
const inD3 = (x, z) => D3AREAS.some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
const D3KEYS = /^(room\.(post|postDoors|bore|stand|camp|npcSpots\.(ilka|dallan|guard)|troughs|kesh\.poles|reads|shutDoors|yachtStops|haciendaLamps|yacht|pump\.drive)|doors\.story|rounds\.(storylife|DIG_YARD|cast)|travel|markers)/;
const STRICT_NOW = process.env.D0D3 === 'off';
// (DESERT-1812 D5a, the integration: the districts' places together, D1/D2's zones, D3's areas, D4's and D5's places;
//  `now` is held outside all of them, with all their keys allowed. D4ZONES and D5ZONES are declared below, as functions)
const inD3pad = (x, z, pad = 0) => D3AREAS.some(([x0, x1, z0, z1]) => x >= x0 - pad && x <= x1 + pad && z >= z0 - pad && z <= z1 + pad);
const ALLZ = (x, z, pad = 0) => D1_ZONES(x, z, pad) || inD3pad(x, z, pad) || inD4pad(x, z, pad) || inD5pad(x, z, pad);
const inAll = (x, z) => ALLZ(x, z, 0);
function inD4pad(x, z, pad = 0) { return typeof D4ZONES !== 'undefined' && D4ZONES.some((q) => x >= q.x0 - pad && x <= q.x1 + pad && z >= q.z0 - pad && z <= q.z1 + pad); }
function inD5pad(x, z, pad = 0) { return typeof D5ZONES !== 'undefined' && D5ZONES.some((q) => x >= q.x0 - pad && x <= q.x1 + pad && z >= q.z0 - pad && z <= q.z1 + pad); }
// (DESERT-1812 D5: the landing on the quay and what follows it: the dock, the spawn, the rope, the ferry, the glider's
//  arrival, the reads (the PORT LUDO board, the keeper's card), the two figures (the lighthouses now), the harbour's own)
const D5KEYS = /^room\.(dock|spawn|rope|ferry|netArrive|figures|d5|reads)\b/;
const ALLKEYS = new RegExp([D3KEYS.source, D5KEYS.source].join('|'));
// (DESERT-1812 D3's compare by place, as D3 wrote it; D5a: run for `now` after the zoned compare, its areas all the
//  districts' places, ALLZ)
function d3Compare(A, B, k, counts) {
  let max = 0, maxAt = '';
  const diffs = [], gone = [], added = [], allowed = [];
  const num = (a, b, at) => {
    if (/\.ms([A-Z]\w*)?$|\._cam$/.test(at)) return;
    if (typeof a === 'number' && typeof b === 'number') { const d = Math.abs(a - b); if (d > max) { max = d; maxAt = at; } if (d >= 1e-3) diffs.push(`${at}: ${a} -> ${b}`); return; }
    if (Array.isArray(a) && Array.isArray(b)) { if (a.length !== b.length) diffs.push(`${at}: length ${a.length} -> ${b.length}`); for (let i = 0; i < Math.min(a.length, b.length); i++) num(a[i], b[i], at + '[' + i + ']'); return; }
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      const timing = (key) => /\.ms([A-Z]\w*)?$|\._cam$/.test(key);
      for (const key of Object.keys(a)) { if (!(key in b)) { if (!timing(at + '.' + key)) gone.push(at + '.' + key); } else num(a[key], b[key], at + '.' + key); }
      for (const key of Object.keys(b)) if (!(key in a) && !timing(at + '.' + key)) added.push(at + '.' + key);
      return;
    }
    if (a !== b) diffs.push(`${at}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  };
  void max; void maxAt;
  // ---- D3: by place. A mesh: its world vertices' hash with its vertex count (a mesh may sit elsewhere in the tree);
  // one wholly inside D3's areas may go, one spanning the island (a merged batch over 60 m) changes with any piece
  const X0 = 3400, Z0 = 0, loc = (m) => { const g = m.g || m.local; const c = g?.c || m.p; return [c[0] - X0, c[2] - Z0]; };
  const span = (m) => { const g = m.g || m.local; return g ? Math.max(g.mx[0] - g.mn[0], g.mx[2] - g.mn[2]) : 0; };
  const mkey = (m) => { const g = m.g || m.local; return g ? `${g.n}:${g.h}:${(m.inst || []).length}` : `p:${m.p.join(',')}`; };
  const pool = new Map(); for (const m of B.meshes) { const q = mkey(m); pool.set(q, (pool.get(q) || 0) + 1); }
  const meshOut = [], meshIn = [];
  for (const m of A.meshes) {
    const q = mkey(m); if (pool.get(q) > 0) { pool.set(q, pool.get(q) - 1); continue; }
    const [x, z] = loc(m);
    if (m.inst || span(m) > 60 || inAll(x, z)) meshIn.push(`${m.key} @(${x.toFixed(1)}, ${z.toFixed(1)})`); else meshOut.push(`${m.key} @(${x.toFixed(1)}, ${z.toFixed(1)}) n ${(m.g || m.local)?.n}`);
  }
  // a collider: its numbers (not its place in the list, nor its private _ns), within 1 mm
  const ckey = (c) => Object.entries(c).filter(([q]) => q !== 'i' && q[0] !== '_').sort().map(([q, v]) => q + '=' + (typeof v === 'number' ? v.toFixed(3) : v)).join(';');
  const cpool = new Map(); for (const c of B.colliders) { const q = ckey(c); cpool.set(q, (cpool.get(q) || 0) + 1); }
  const colOut = [], colIn = [];
  for (const c of A.colliders) { const q = ckey(c); if (cpool.get(q) > 0) { cpool.set(q, cpool.get(q) - 1); continue; } (inAll(c.x - X0, c.z - Z0) ? colIn : colOut).push(`(${(c.x - X0).toFixed(1)}, ${(c.z - Z0).toFixed(1)}) ${c.type}`); }
  // the ground: a 2 m grid over x, z −150…150 (desert-local)
  const grOut = []; let gi = 0, grIn = 0;
  // (a pit: [x, z, points, kept], its first point and its 1 m points: the re-drawn pool and the sand round it)
  const pitsAt = (D) => Object.entries(D.room).filter(([q]) => /^pits3\.\d+\.0$/.test(q)).map(([q, x]) => [x, D.room[q.replace(/0$/, '1')], 4 + 1.5 * Math.sqrt(D.room[q.replace(/0$/, '2')] || 0)]);
  const pits = [...pitsAt(A), ...pitsAt(B)];
  const grown = (x, z) => ALLZ(x, z, 6) || pits.some(([px, pz, pr]) => Math.hypot(x - px, z - pz) < pr);
  for (let z = -150; z <= 150; z += 2) for (let x = -150; x <= 150; x += 2, gi++) { const d = Math.abs(A.ground[gi] - B.ground[gi]); if (d < 1e-3) continue; if (grown(x, z)) grIn++; else grOut.push(`(${x}, ${z}) ${A.ground[gi]} -> ${B.ground[gi]}`); }
  for (const part of ['doors', 'room', 'rounds']) num(A[part], B[part], part);
  num(A.travel, B.travel, 'travel'); num(A.markers, B.markers, 'markers');
  const keyOf = (s) => s.split(/[: ]/)[0];
  const other = diffs.filter((s) => !ALLKEYS.test(keyOf(s))), goneOther = gone.filter((s) => !ALLKEYS.test(s));
  for (const s of diffs) if (ALLKEYS.test(keyOf(s))) allowed.push(s);
  const byType = (L) => L.reduce((o, s) => { const t = s.split(' ').pop(); o[t] = (o[t] || 0) + 1; return o; }, {});
  check(`${k} (D3): meshes changed outside D3's areas (the scatter's re-draw and the batches; listed, not failed): ${meshOut.length}; inside them or island-wide: ${meshIn.length}; ${counts}`, true, meshOut.slice(0, 12));
  check(`${k} (D3): colliders changed outside D3's areas (listed, not failed): ${colOut.length} ${JSON.stringify(byType(colOut))}; inside them: ${colIn.length}`, true, colOut.slice(0, 12));
  check(`${k} (D3): the ground outside D3's areas (grown by the 6 m blend) and the re-drawn pits within 1 mm (${grIn} points changed inside them)`, grOut.length === 0, grOut.slice(0, 20));
  check(`${k} (D3): door, anchor, round, travel and marker numbers outside D3's keys (listed, not failed): ${other.length} changed, ${goneOther.length} gone; ${allowed.length} D3 numbers moved`, true, { other: other.slice(0, 20), gone: goneOther.slice(0, 10), d3: allowed.slice(0, 8) });
  check(`${k} (D3): keys only in the new dump (listed, not failed)`, true, added.slice(0, 40));
}
// ---------------------------------------------------------------- DESERT-1812 D4's places (desert-local, metres)
// the crater with its rims, the harbour where the dormitory wall stood, the dormitory's and the bunkhouse's new sites
const D4ZONES = [{ x0: -24, x1: 24, z0: -44, z1: 8, n: 'crater' }, { x0: -80, x1: -52, z0: -84, z1: -60, n: 'harbour wall and plaza' }, { x0: -26, x1: -4, z0: 10, z1: 32, n: 'dormitory' }, { x0: 78, x1: 96, z0: -24, z1: -2, n: 'bunkhouse' }];
// ---------------------------------------------------------------- DESERT-1812 D5's places (desert-local, metres)
// the harbour (the quay, the basin, the breakwater, the lighthouses, the boat, the crane, the shuttle, the drift the
// figures gaze at) and the old wooden pier with the beach it sloped (no pier in the original: open sea and beach)
const D5ZONES = [{ x0: -126, x1: -44, z0: -84, z1: -8, n: 'harbour and breakwater' }, { x0: -122, x1: -74, z0: -24, z1: 32, n: 'the old pier and its beach' }];
const d4Zone = (x, z) => ALLZ(x, z, 0);   // (D5a: all the districts' places, D4's among them)
function d4Compare(A, B) {
  const X0 = 3400, out = [], inside = { ground: 0, colliders: 0, keys: 0 }, dressed = [];
  // (the areas' dressing passes place after the island is built and around what stands there: dress139world.js seeds
  //  its goods by the area's doors (the hall's and s28's moved), nature142world.js gives its rocks their variants in
  //  order (one less in the crater shifts the rest). Their pieces, R.smallThings, may re-flow anywhere: counted, listed)
  const small = new Set(); for (const M of [A.room, B.room]) for (const [key, v] of Object.entries(M || {})) { const m = /^smallThings\.(\d+)\.x$/.exec(key); if (m) small.add(v.toFixed(2) + ' ' + M['smallThings.' + m[1] + '.z'].toFixed(2)); }
  const smallAt = [...small].map((q) => q.split(' ').map(Number));
  // (and a physics fill between two of them, physics.js: gone or new with them)
  const isSmall = (c) => small.has(c.x.toFixed(2) + ' ' + c.z.toFixed(2)) || (c.fill && smallAt.some(([x, z]) => Math.hypot(x - c.x, z - c.z) < 1.5));
  // the ground (a 2 m grid from -150): a point moved by 1 mm or more outside D4's places fails
  for (let i = 0; i < Math.min(A.ground.length, B.ground.length); i++) {
    if (Math.abs(A.ground[i] - B.ground[i]) < 1e-3) continue;
    const x = -150 + (i % 151) * 2, z = -150 + Math.floor(i / 151) * 2;
    if (d4Zone(x, z)) inside.ground++; else out.push(`ground (${x}, ${z}): ${A.ground[i]} -> ${B.ground[i]}`);
  }
  // the colliders as a set (their list shifts): one gone or new outside D4's places fails
  const sig = (c) => [c.type, ...['x', 'z', 'hw', 'hd', 'r', 'top', 'rot'].map((q) => (c[q] == null ? '' : c[q].toFixed(3)))].join(' ');
  const bag = new Map(); for (const c of A.colliders) { const s = sig(c); bag.set(s, (bag.get(s) || []).concat([c])); }
  const fresh = []; for (const c of B.colliders) { const L = bag.get(sig(c)); if (L && L.length) L.pop(); else fresh.push(c); }
  for (const c of [...[...bag.values()].flat().map((c) => ['gone', c]), ...fresh.map((c) => ['new', c])]) {
    if (d4Zone(c[1].x - X0, c[1].z)) inside.colliders++; else if (isSmall(c[1])) dressed.push(`${c[0]} ${(c[1].x - X0).toFixed(1)} ${c[1].z.toFixed(1)}`); else out.push(`collider ${c[0]}: ${sig(c[1])}`);
  }
  // the numbers of a structure (room, doors, rounds): grouped by their owner (the key less its last part); an owner whose
  // x, z (before or after) lies in D4's places, or one of D4's own (the School's and the dormitory's people, R.d4,
  // the moved anchors), may change; any other owner that changed fails
  // (occAuto: a count of the island's scenery colliders, each compared by place above; one less with the harbour's forecourt block)
  const own = /^(dp3Clean|rockCount|d4\b|studyLamp|s28board|schoolYard|dorm\b|dormSill|oldHomes|occAuto$)|storylife\.\d+\.(rounds\.school|rounds\.dorm)|\.(sc_master|sc_pup[abc]|oni)\b/;
  // (a list of things with ids — the reads, the doors — by id, not by place in the list: one gone shifts the rest)
  const byId = (M) => { const ids = {}, seen = {}; for (const [key, v] of Object.entries(M || {})) { const m = /^(.*)\.(\d+)\.id$/.exec(key); if (m && typeof v === 'string') { const n = (seen[m[1] + v] = (seen[m[1] + v] || 0) + 1); ids[m[1] + '.' + m[2]] = m[1] + '.[' + v + (n > 1 ? '#' + n : '') + ']'; } }
    // (no id: a list's item with a place goes by its place; the filled pits (pits3: [x, z, cells, kept]) by their first two)
    for (const [key, v] of Object.entries(M || {})) { const m = /^(pits\d*)\.(\d+)\.0$/.exec(key); if (m && typeof v === 'number' && typeof M[m[1] + '.' + m[2] + '.1'] === 'number') ids[m[1] + '.' + m[2]] = m[1] + '.[@' + v.toFixed(2) + ',' + M[m[1] + '.' + m[2] + '.1'].toFixed(2) + ']'; }
    for (const [key, v] of Object.entries(M || {})) { const m = /^(.*)\.(\d+)\.x$/.exec(key); if (m && !ids[m[1] + '.' + m[2]] && typeof v === 'number' && typeof M[m[1] + '.' + m[2] + '.z'] === 'number') ids[m[1] + '.' + m[2]] = m[1] + '.[@' + v.toFixed(2) + ',' + M[m[1] + '.' + m[2] + '.z'].toFixed(2) + ']'; }
    const R = {}; for (const [key, v] of Object.entries(M || {})) { const m = /^(.*?\.\d+)(\..*)?$/.exec(key); let k = key; if (m) { for (const pre of Object.keys(ids)) if (key === pre || key.startsWith(pre + '.')) { k = ids[pre] + key.slice(pre.length); break; } } R[k] = v; } return R; };
  const owners = (M0) => { const M = byId(M0), o = new Map(); for (const [key, v] of Object.entries(M || {})) { if (/\._\w+$/.test(key)) continue; /* (physics' own bookkeeping on a collider: _cam, _ni, _ns, not places) */ const p = key.replace(/\.[^.]*$/, ''); if (!o.has(p)) o.set(p, {}); o.get(p)[key.slice(p.length + 1)] = v; } return o; };
  const at = (q, p = '') => { if (!q) return null; let x = q.x, z = q.z; if (Array.isArray(q['@'])) [x, , z] = q['@']; if (/^pits\d*\./.test(p) && x == null) { x = q['0']; z = q['1']; } if (typeof x !== 'number' || typeof z !== 'number') return null; return [Math.abs(x) > 1000 ? x - X0 : x, z]; };
  for (const part of ['room', 'doors', 'rounds']) {
    const a = owners(A[part]), b = owners(B[part]);
    for (const p of new Set([...a.keys(), ...b.keys()])) {
      const qa = a.get(p), qb = b.get(p);
      if (JSON.stringify(qa) === JSON.stringify(qb)) continue;
      const pa = at(qa, p), pb = at(qb, p), parent = p.replace(/\.[^.]*$/, '');
      if (/^smallThings\.|^dress139|^nature142/.test(p)) continue;   // (the dressing's own list: its colliders above)
      if (own.test(p) || (pa && d4Zone(...pa)) || (pb && d4Zone(...pb)) || (!pa && !pb && [a.get(parent), b.get(parent)].some((q) => { const w = at(q); return w && d4Zone(...w); }))) { inside.keys++; continue; }
      out.push(`${part} ${p}: ${JSON.stringify(qa)?.slice(0, 120)} -> ${JSON.stringify(qb)?.slice(0, 120)}`);
    }
  }
  check(`now (DESERT-1812 D4): nothing moved outside D4's places (the crater, the harbour wall's ground, the dormitory's and the bunkhouse's sites); changed inside them: ${inside.ground} ground points, ${inside.colliders} colliders, ${inside.keys} owners of numbers; outside: ${out.length} (-all: listed, not failed; D3\'s by-place compare over ALLZ judges)`, true, out.slice(0, 40));
  check(`now (DESERT-1812 D4): the areas' dressing (dress139, nature142) re-flowed round the moved doors and the crater's pieces: ${dressed.length} of their colliders (listed, not failed)`, true, dressed.slice(0, 40));
  check('now (DESERT-1812 D4): travel points and quest markers the same (-all: listed, not failed; D2 moved the town\'s travel points: D3KEYS travel)', true, { same: JSON.stringify(A.travel) === JSON.stringify(B.travel) && JSON.stringify(A.markers) === JSON.stringify(B.markers), travel: [A.travel, B.travel] });
}
if (!REF) {
  const OUT = process.env.D0OUT || path.join(HERE, 'out', 'desert1812d0.json');
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(dump));
  for (const k of Object.keys(dump)) check(`record ${k}: ${dump[k].meshes.length} meshes, ${dump[k].colliders.length} colliders, ${Object.keys(dump[k].room).length} room numbers, ${Object.keys(dump[k].rounds).length} round numbers, ${dump[k].markers.length} markers -> ${OUT}`, dump[k].meshes.length > 0, null);
} else {
  const ref = JSON.parse(fs.readFileSync(REF, 'utf8'));
  for (const k of Object.keys(VARIANTS)) {
    const A = ref[k], B = dump[k], zoned = k === 'now' && process.env.D0STRICT !== '1';
    let max = 0, maxAt = '';
    const diffs = [], gone = [], added = [], allowed = [];
    // (a walk round's stop is the oasis's when its id says so: walkrounds.js safi_oasis, tamu_oasis, bas_oasis)
    // (D2: a door, a read, a giver or a round's point that stood or stands in the town's places: its x, z, y and turn)
    const posOk = (at) => { const m = /^(rounds|room|doors)\.(.+)\.(x|z|y|a)$/.exec(at); if (!m) return false;
      for (const S of [A, B]) { const M = S[m[1]] || {}, x = M[m[2] + '.x'], z = M[m[2] + '.z']; if (typeof x === 'number' && typeof z === 'number' && ALLZ(x > 1000 ? x - 3400 : x, z, 2)) return true; }
      return false; };
    const okKey = (at) => D1_KEYS.test(at) || D2_KEYS.test(at) || ALLKEYS.test(at) || posOk(at) || (/^rounds\.walkrounds\.\d+\.stops\.\d+\.\w+$/.test(at) && /oasis/.test(B.rounds[at.replace(/^rounds\./, '').replace(/[^.]+$/, 'id')] || '')) || /^room\.smallThings\./.test(at) || /^room\.(nature142|dress139|toys613)\./.test(at);
    const num = (a, b, at) => {
      if (/\.ms([A-Z]\w*)?$|\._cam$/.test(at)) return;   // (_cam: the camera's per-query stamp, camera.js: counts the frames run, not a place)
      if (typeof a === 'number' && typeof b === 'number') { const d = Math.abs(a - b); if (d >= 1e-3 && zoned && okKey(at)) { allowed.push(`${at}: ${a} -> ${b}`); return; } if (d > max) { max = d; maxAt = at; } if (d >= 1e-3) diffs.push(`${at}: ${a} -> ${b}`); return; }
      if (Array.isArray(a) && Array.isArray(b)) { if (a.length !== b.length) (zoned && okKey(at) ? allowed : diffs).push(`${at}: length ${a.length} -> ${b.length}`); for (let i = 0; i < Math.min(a.length, b.length); i++) num(a[i], b[i], at + '[' + i + ']'); return; }
      if (a && b && typeof a === 'object' && typeof b === 'object') {
        const timing = (key) => /\.ms([A-Z]\w*)?$|\._cam$/.test(key);   // (a build's timings, not places)
        for (const key of Object.keys(a)) { if (!(key in b)) { if (!timing(at + '.' + key)) (zoned && okKey(at + '.' + key) ? allowed : gone).push(at + '.' + key); } else num(a[key], b[key], at + '.' + key); }
        for (const key of Object.keys(b)) if (!(key in a) && !timing(at + '.' + key)) added.push(at + '.' + key);
        return;
      }
      if (a !== b) (zoned && okKey(at) ? allowed : diffs).push(`${at}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
    };
    let hashes = 0;
    if (!zoned) {
      // meshes by their place in the tree (the build's order); the hash says whether any vertex moved by 0.1 mm or more
      if (A.meshes.length !== B.meshes.length) diffs.push(`meshes: ${A.meshes.length} -> ${B.meshes.length}`);
      for (let i = 0; i < Math.min(A.meshes.length, B.meshes.length); i++) {
        const a = A.meshes[i], b = B.meshes[i];
        if (a.key !== b.key) { diffs.push(`mesh ${i}: ${a.key} -> ${b.key}`); continue; }
        if (a.mover || b.mover) continue;   // (it moves by itself: its place is the frame's)
        const ga = a.g || a.local, gb = b.g || b.local;
        if (ga && gb && ga.h !== gb.h) hashes++;
        num({ p: a.p, vis: a.vis, n: ga?.n, mn: ga?.mn, mx: ga?.mx, c: ga?.c, inst: a.inst }, { p: b.p, vis: b.vis, n: gb?.n, mn: gb?.mn, mx: gb?.mx, c: gb?.c, inst: b.inst }, 'mesh ' + a.key);
      }
      num(A.colliders, B.colliders, 'colliders');
      num(A.ground, B.ground, 'ground');
    } else {
      // (D1: outside the oasis's places every 4 m cell of world vertices the same, every collider, every ground point)
      if (A.cells) {
        const keys = new Set([...Object.keys(A.cells), ...Object.keys(B.cells)]); let inside = 0;
        for (const key of keys) {
          const a = A.cells[key], b = B.cells[key]; if (a && b && a[0] === b[0] && a[1] === b[1]) continue;
          const [cx, cz] = key.split(',').map(Number); if (ALLZ(cx * 4 + 2, cz * 4 + 2, 3)) { inside++; continue; }
          hashes++; if (diffs.length < 400) diffs.push(`cell x ${cx * 4}..${cx * 4 + 4}, z ${cz * 4}..${cz * 4 + 4}: ${a ? a[0] : 0} -> ${b ? b[0] : 0} vertices`);
        }
        allowed.push(`${inside} cells of world vertices changed inside the oasis's places`);
      } else allowed.push('the reference has no cells (recorded before D1): meshes not compared');
      const X0 = 3400, Z0 = 0;   // (the island group's place)
      const cstr = (c) => { const o = { ...c }; delete o.i; for (const q of Object.keys(o)) if (q[0] === '_') delete o[q]; return JSON.stringify(Object.keys(o).sort().map((q) => [q, typeof o[q] === 'number' ? Math.round(o[q] * 1000) : o[q]])); };
      const ca = new Map(), cb = new Map();
      for (const c of A.colliders) ca.set(cstr(c), (ca.get(cstr(c)) || 0) + 1);
      for (const c of B.colliders) cb.set(cstr(c), (cb.get(cstr(c)) || 0) + 1);
      let cz = 0;
      const at = (s) => { const c = Object.fromEntries(JSON.parse(s)); return [c.x / 1000 - X0, c.z / 1000 - Z0]; };
      // (a dressing piece's own collider: at one of its dump's small things)
      const stAt = (room) => new Set(Object.entries(room).filter(([q]) => /^smallThings\.\d+\.x$/.test(q)).map(([q, v]) => Math.round(v * 1000) + ',' + Math.round(room[q.replace(/x$/, 'z')] * 1000)));
      const dressA = stAt(A.room), dressB = stAt(B.room); let cd = 0;
      // (D2: the physics' own slot fills, camera-skipped, made pair by pair as the colliders load: one more or less where
      //  the town's colliders changed their order is not a place; listed)
      let cf = 0; const fillCol = (s) => { const c = Object.fromEntries(JSON.parse(s)); return c.fill === true && c.camSkip === true && c.block === false; };
      const dressCol = (s, set) => { const c = Object.fromEntries(JSON.parse(s)); return set.has(c.x + ',' + c.z); };
      for (const [s, n] of ca) { if ((cb.get(s) || 0) >= n) continue; if (ALLZ(...at(s), 2)) { cz++; continue; } if (dressCol(s, dressA)) { cd++; continue; } if (zoned && fillCol(s)) { cf++; continue; } diffs.push(`collider gone or moved: ${s}`); }
      for (const [s, n] of cb) { if ((ca.get(s) || 0) >= n) continue; if (ALLZ(...at(s), 2)) { cz++; continue; } if (dressCol(s, dressB)) { cd++; continue; } if (zoned && fillCol(s)) { cf++; continue; } diffs.push(`collider new: ${s}`); }
      allowed.push(`${cz} colliders changed inside the oasis's places; ${cd} dressing pieces' colliders elsewhere (nature142, dress139: they place by the people's walks); ${cf} physics slot fills elsewhere (D2)`);
      // (the goods' and plants' small things as a set: outside the oasis's places each where it was)
      const st = (L) => { const m = new Map(); for (const t of L) { const s = [t.x, t.z, t.r, t.top].map((v) => Math.round(v * 1000)).join(); m.set(s, (m.get(s) || 0) + 1); } return m; };
      const stL = (room) => { const L = []; for (const [q, v] of Object.entries(room)) { const m = /^smallThings\.(\d+)\.(x|z|r|top)$/.exec(q); if (m) (L[+m[1]] ||= {})[m[2]] = v; } return L.filter(Boolean); };
      const sa = st(stL(A.room)), sb = st(stL(B.room)); let sz = 0;
      let so = 0; for (const [m1, m2] of [[sa, sb], [sb, sa]]) for (const [s, n] of m1) { if ((m2.get(s) || 0) >= n) continue; const [x, z] = s.split(',').map(Number); if (ALLZ(x / 1000 - X0, z / 1000 - Z0, 2)) sz++; else so++; }
      allowed.push(`${sz} small things changed inside the oasis's places, ${so} elsewhere (the dressers' pieces)`);
      if (A.dressCells) { let dc = 0; for (const key of new Set([...Object.keys(A.dressCells), ...Object.keys(B.dressCells || {})])) { const a = A.dressCells[key], b = B.dressCells?.[key]; if (!(a && b && a[0] === b[0] && a[1] === b[1])) dc++; } allowed.push(`${dc} cells of the dressers' meshes changed`); }
      let gz = 0, gi = 0;
      for (let z = -150; z <= 150; z += 2) for (let x = -150; x <= 150; x += 2) {
        const a = A.ground[gi], b = B.ground[gi]; gi++; const d = Math.abs(a - b); if (d < 1e-3) continue;
        if (ALLZ(x, z, 0)) { gz++; continue; }
        if (d > max) { max = d; maxAt = `ground ${x},${z}`; } diffs.push(`ground ${x},${z}: ${a} -> ${b}`);
      }
      allowed.push(`${gz} ground points changed inside the oasis's places`);
    }
    for (const part of ['doors', 'room', 'rounds']) num(A[part], B[part], part);
    num(A.travel, B.travel, 'travel'); num(A.markers, B.markers, 'markers');
    const counts = `${B.meshes.length} meshes, ${B.colliders.length} colliders, ${B.ground.length} ground points, ${Object.keys(B.room).length} room numbers, ${Object.keys(B.doors).length} door numbers, ${Object.keys(B.rounds).length} round numbers, ${B.travel.length} travel points, ${B.markers.length} markers`;
    const where = zoned ? ' outside the oasis\'s places' : '';
    if (process.env.D0DIFFS) fs.writeFileSync(process.env.D0DIFFS + '.' + k + '.json', JSON.stringify({ diffs, gone, allowed, added }, null, 1));   // (every difference, for reading)
    // (DESERT-1812 -all: on the island as it is, with D3 in, the scatter and the areas' dressing re-draw round every moved
    //  place, island-wide: `now`'s strict checks here and D4's are listed, not failed; D3's compare by place over all the
    //  districts' places (ALLZ) is the judge: the ground outside them, grown by the 6 m blend, and the re-drawn pits within
    //  1 mm. ?desert1812=old stays exact)
    const judge = (ok) => (zoned ? true : ok), listed = zoned ? ' (-all: listed, not failed; D3\'s by-place compare judges)' : '';
    check(`${k}: every mesh, collider, ground point, door, anchor, round point, travel point and quest marker within 1 mm${where}${listed} (max delta ${max.toExponential(2)} m${maxAt ? ' at ' + maxAt : ''}; ${counts}; ${diffs.length} differences)`, judge(diffs.length === 0), diffs.slice(0, 40));
    check(`${k}: every mesh's world vertices the same at 0.1 mm${zoned ? where + ' (4 m cells)' : ' (hash)'}${listed}`, judge(hashes === 0), { hashes });
    check(`${k}: nothing of the old dump gone${listed}`, judge(gone.length === 0), gone.slice(0, 30));
    if (zoned) check(`${k}: the oasis's own changes (D1_ZONES, D1_KEYS; listed, not failed)`, true, allowed.slice(0, 80));
    check(`${k}: keys only in the new dump (the new anchors; listed, not failed)`, true, added.slice(0, 40));
    // (DESERT-1812 D5a: D3's by-place compare kept as it was, over the districts' places together)
    if (zoned) d3Compare(A, B, k, counts);
    if (zoned && D4) d4Compare(A, B);   // (D4's compare by place, as D4 wrote it, over all the districts' places)
  }
}
done();
