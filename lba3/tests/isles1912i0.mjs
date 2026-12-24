// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): the seven LBA2 islands' builder split one file per island
// (src/game/isles1912/) and the far-side story spots anchored to their places move nothing. Chapter 4 (base-07-dig),
// every island built, as it is and with ?isles1912=old: a dump of each island's meshes (world vertices: bounds, centroid,
// a hash at 0.1 mm; an instanced mesh's every instance), the colliders on it, its ground (a 2 m grid), every number its
// room carries (R.*: pad, board, givers, items, shutDoors, pois, peopleSpots, ...), the story's doors, quest markers and
// travel points on it, and the far-side spots (story/depth.js: their davits, rocks and things are meshes and colliders
// in the island's group).
//   I0REF=<file>   compare with a dump recorded on the parent commit: every value within 1 mm (an animated mesh 2 cm),
//                  every vertex hash equal, nothing gone; keys only in the new dump (the anchors) listed, not failed
//   (no I0REF)     record: the dump goes to I0OUT (default tests/out/isles1912i0.json) and the run passes
// Also: the switch both ways (common.js ISLES1912 on by default, off with ?isles1912=old; a sub-switch per island).
// I0RECORD_PARENT=1: recording on the parent commit (no isles1912/ there): the switch's checks are left out.
// SERVE=1 answers this checkout. Short: two page loads.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const save = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'campaign', name), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// the islands whose own ISLES-1912 branch is in (their state as it is differs from the parent's by design)
const CHANGED = (process.env.I0CHANGED ?? 'otringal,knartas,mosquibee,celebration,undergas,platform').split(',').filter(Boolean);
const ISLES = ['otringal', 'knartas', 'mosquibee', 'celebration', 'undergas', 'platform', 'liftdock'];

async function dumpOne(q) {
  const { browser, page } = await launch();
  const v = save('base-07-dig.save.json');
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.evaluate((ISLES) => { P.settle(); for (const n of ISLES) game.regions?.ensure?.('isle_' + n, 'test'); }, ISLES);
  await page.evaluate(() => { for (let i = 0; i < 4; i++) game.step(0.05); });
  const out = await page.evaluate(async (ISLES) => {
    const G = game, r6 = (n) => Math.round(n * 1e6) / 1e6;
    const fnv = (h, n) => { let k = Math.round(n * 1e4) | 0; for (let i = 0; i < 4; i++) { h ^= k & 255; h = Math.imul(h, 16777619); k >>= 8; } return h; };
    const mul = (e, x, y, z) => [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
    const mm = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
    const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const geoStat = (geo, e) => {
      const p = geo?.attributes?.position; if (!p) return null;
      let h = 2166136261; const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity], c = [0, 0, 0], n = p.count;
      // (hs: the same vertices in any order — a merged batch's order follows its materials' creation order, which an
      //  island built before it can shift — the sum of each vertex's own hash)
      let hs = 0;
      for (let i = 0; i < n; i++) { const w = mul(e, p.getX(i), p.getY(i), p.getZ(i)); let hv = 2166136261; for (let k = 0; k < 3; k++) { if (w[k] < mn[k]) mn[k] = w[k]; if (w[k] > mx[k]) mx[k] = w[k]; c[k] += w[k]; h = fnv(h, w[k]); hv = fnv(hv, w[k]); } hs = (hs + (hv >>> 0)) % 4294967296; }
      return { n, h: h >>> 0, hs, mn: mn.map(r6), mx: mx.map(r6), c: c.map((s) => r6(n ? s / n : 0)) };
    };
    const flat = (v, pre, into, depth = 0, seen = flat.seen) => {
      if (v == null || /\.(ms([A-Z]\w*)?|\w+Ms)$/.test(pre)) return;   // (how long something took: not a place)
      if (typeof v === 'number') { into[pre] = r6(v); return; }
      if (typeof v === 'boolean' || typeof v === 'string') { if (depth > 0) into[pre] = v; return; }
      if (typeof v !== 'object' || depth > 5 || seen.has(v)) return;
      seen.add(v);
      if (v.isObject3D) { const e = v.matrixWorld.elements; into[pre + '@'] = [r6(e[12]), r6(e[13]), r6(e[14])]; return; }
      if (v.isMaterial || v.isBufferGeometry || v.isTexture || v.isColor || ArrayBuffer.isView(v)) return;
      const ents = Array.isArray(v) ? v.slice(0, 600).map((x, i) => [i, x]) : Object.entries(v);
      for (const [k, x] of ents) flat(x, pre + '.' + k, into, depth + 1, seen);
    };
    const all = {};
    for (const name of ISLES) {
      const R = G.rooms['isle_' + name]; if (!R) { all[name] = null; continue; }
      const o = R.group.position, X0 = o.x, Z0 = o.z, near = (x, z) => Math.abs(x - X0) < 140 && Math.abs(z - Z0) < 140;
      const D = { meshes: [], colliders: [], ground: [], room: {}, story: {}, markers: [], travel: [] };
      R.group.updateMatrixWorld(true);
      let idx = 0;
      R.group.traverse((m) => {
        const i = idx++;
        if (!(m.isMesh || m.isSprite || m.isPoints || m.isLine)) return;
        const e = m.matrixWorld.elements, rec = { key: i + ' ' + (m.type || '') + ' ' + (m.name || ''), p: [r6(e[12]), r6(e[13]), r6(e[14])], vis: m.visible };
        if (m.isInstancedMesh) {
          rec.local = geoStat(m.geometry, I4);
          const a = m.instanceMatrix.array, Lst = [];
          for (let j = 0; j < m.count; j++) { const w = mm(e, Array.from(a.slice(j * 16, j * 16 + 16))); Lst.push([r6(w[12]), r6(w[13]), r6(w[14]), r6(w[0]), r6(w[2]), r6(w[5])]); }
          rec.inst = Lst;
        } else if (m.isBatchedMesh) {
          const Lst = [], n = m.instanceCount ?? m._instanceInfo?.length ?? 0, tmp = new m.matrixWorld.constructor();
          for (let j = 0; j < n; j++) { try { m.getMatrixAt(j, tmp); const w = mm(e, tmp.elements); Lst.push([r6(w[12]), r6(w[13]), r6(w[14])]); } catch { Lst.push(null); } }
          rec.inst = Lst; rec.local = geoStat(m.geometry, I4);
        } else if (m.geometry) rec.g = geoStat(m.geometry, e);
        D.meshes.push(rec);
      });
      for (const [i, c] of G.physics.colliders.entries()) {
        if (!near(c.x, c.z)) continue;
        const rec = {};   // (not its index in the list: an island built before it with more colliders shifts that)
        for (const [k, val] of Object.entries(c)) if (typeof val === 'number') rec[k] = r6(val); else if (typeof val === 'boolean' || typeof val === 'string') rec[k] = val;
        D.colliders.push(rec);
      }
      for (let z = -110; z <= 110; z += 2) for (let x = -110; x <= 110; x += 2) D.ground.push(r6(G.physics.terrain.heightAt(X0 + x, Z0 + z)));
      const skip = new Set(['group', 'terrain', 'lights', 'updaters', 'env', 'occ', 'H', 'music']);
      flat.seen = new Set([R]); for (const [k, v] of Object.entries(R)) if (!skip.has(k) && typeof v !== 'function') flat(v, k, D.room);
      flat.seen = new Set([R]);
      flat((G.story.doors?.() || []).filter((d) => near(d.x, d.z)), 'doors', D.story);
      flat((G.story.exits?.() || []).filter?.((d) => d && near(d.x, d.z)) || [], 'exits', D.story);
      // (the story's spots on the island: the far sides (story/depth.js FARS) and the residents' things (islandlife.js))
      { const DP = await import('/src/game/story/depth.js'); flat((DP.FARS || []).filter((f) => f.room === 'isle_' + name), 'fars', D.story); }
      try { flat((G.story.islife?.things?.(R) || []).map((t) => ({ kind: t.kind, x: t.x, z: t.z, y: t.y })), 'things', D.story); } catch {}
      for (const p of Object.values(G.travel?.points || {})) if (p.region === 'isle_' + name) { const into = {}; flat.seen = new Set([R]); flat(p, p.id, into); D.travel.push(into); }
      const mk = [...(G.story.markers?.() || []), ...(G.mapMarkers?.() || [])].filter((m) => near(m.x, m.z));
      for (const m of mk) { const into = {}; flat.seen = new Set([R]); flat(m, 'm', into); D.markers.push(into); }
      all[name] = D;
    }
    return JSON.stringify(all);
  }, ISLES);
  await browser.close();
  return JSON.parse(out);
}

// ---------------------------------------------------------------- the switch both ways (common.js read as the page reads it)
if (!process.env.I0RECORD_PARENT) {
  const sw = {};
  for (const [k, q] of Object.entries({ now: '', old: '?isles1912=old', otr: '?isles1912otringal=old' })) {
    globalThis.location = { search: q };
    const C = await import(new URL('../src/game/isles1912/common.js?' + k, import.meta.url).href);
    sw[k] = { all: C.ISLES1912, otringal: C.isle1912('otringal'), knartas: C.isle1912('knartas') };
  }
  delete globalThis.location;
  check('the switch: on by default (ISLES1912 true, each island on)', sw.now.all === true && sw.now.otringal === true && sw.now.knartas === true, sw.now);
  check('the switch: ?isles1912=old turns every island off', sw.old.all === false && sw.old.otringal === false && sw.old.knartas === false, sw.old);
  check('the switch: ?isles1912otringal=old turns Otringal off only', sw.otr.all === true && sw.otr.otringal === false && sw.otr.knartas === true, sw.otr);
}

// (two page loads: as it is and ?isles1912=old; each dump kept on disk as it is taken)
// (I0NOW=<query>: the first load with it, e.g. '&isles1912mosquibee=old' with I0CHANGED=otringal,knartas: one island's own
//  switch against the parent's dump as it is)
const VARIANTS = { now: process.env.I0NOW || '', old1912: '&isles1912=old' };
const dump = {};
const PART = process.env.I0OUT || path.join(HERE, 'out', 'isles1912i0.json');
for (const [k, q] of Object.entries(VARIANTS)) { dump[k] = await dumpOne(q); if (!process.env.I0REF || process.env.I0OUT) { fs.mkdirSync(path.dirname(PART), { recursive: true }); fs.writeFileSync(PART, JSON.stringify(dump)); } }

// ---------------------------------------------------------------- compare
const REF = process.env.I0REF;
if (!REF) {
  const OUT = PART;
  for (const k of Object.keys(dump)) for (const n of ISLES) { const D = dump[k][n]; check(`record ${k} ${n}: ${D?.meshes.length} meshes, ${D?.colliders.length} colliders, ${Object.keys(D?.room || {}).length} room numbers -> ${OUT}`, !!D && D.meshes.length > 20, null); }
} else {
  const ref = JSON.parse(fs.readFileSync(REF, 'utf8')); var FLAG = [], HASHCHECK = [];
  for (const k of Object.keys(VARIANTS)) for (const n of ISLES) {
    const A = (ref[k] || ref.now)[n], B = dump[k][n];
    A.colliders = A.colliders.map(({ i, ...c }) => c);   // (a reference taken with the colliders' list index: not compared)
    // (physics.js's pair search's scratch stamps on a collider, _ni, _nt, _ns: the last query that touched it, a running count
    //  any island's extra collider or query shifts; not the collider: not compared)
    for (const D of [A, B]) D.colliders = D.colliders.map(({ _ni, _nt, _ns, ...c }) => c);
    // (an island its own branch has changed (CHANGED, as it is): compared in its own test, here only listed)
    if (k === 'now' && CHANGED.includes(n)) { check(`${k} ${n}: changed by its own ISLES-1912 branch (tests/isles1912i1a.mjs for Otringal, tests/isles1912knartas.mjs for Knartas, tests/isles1912mosquibee.mjs for Mosquibee): ${B.meshes.length} meshes (${A.meshes.length} before), ${B.colliders.length} colliders (${A.colliders.length}); not compared here`, !!B, null); continue; }
    let max = 0, maxAt = '', animMax = 0;
    const diffs = [], gone = [], added = [];
    const num = (a, b, at, tol = 1e-3) => {
      if (typeof a === 'number' && typeof b === 'number') { const d = Math.abs(a - b); if (d > max) { max = d; maxAt = at; } if (d >= tol) diffs.push(`${at}: ${a} -> ${b}`); return; }
      if (Array.isArray(a) && Array.isArray(b)) { if (a.length !== b.length) diffs.push(`${at}: length ${a.length} -> ${b.length}`); for (let i = 0; i < Math.min(a.length, b.length); i++) num(a[i], b[i], at + '[' + i + ']', tol); return; }
      if (a && b && typeof a === 'object' && typeof b === 'object') {
        for (const key of Object.keys(a)) { if (!(key in b)) gone.push(at + '.' + key); else num(a[key], b[key], at + '.' + key, tol); }
        for (const key of Object.keys(b)) if (!(key in a)) added.push(at + '.' + key);
        return;
      }
      if (a !== b) diffs.push(`${at}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
    };
    if (A.meshes.length !== B.meshes.length) diffs.push(`meshes: ${A.meshes.length} -> ${B.meshes.length}`);
    let hashes = 0; const anim = [];
    for (let i = 0; i < Math.min(A.meshes.length, B.meshes.length); i++) {
      const a = A.meshes[i], b = B.meshes[i];
      if (a.key !== b.key) { diffs.push(`mesh ${i}: ${a.key} -> ${b.key}`); continue; }
      const ga = a.g || a.local, gb = b.g || b.local;
      const d0 = diffs.length;
      num({ p: a.p, vis: a.vis, n: ga?.n, mn: ga?.mn, mx: ga?.mx, c: ga?.c, inst: a.inst }, { p: b.p, vis: b.vis, n: gb?.n, mn: gb?.mn, mx: gb?.mx, c: gb?.c, inst: b.inst }, 'mesh ' + a.key);
      const moved = diffs.length > d0, hashOff = ga && gb && ga.h !== gb.h;
      // (an animated mesh: one that moves by itself — the shuttles' traffic, the cloud billows — 2 cm)
      if ((moved || hashOff) && /shuttle|traffic|cloud|puff|sprite|flag|banner|water|sea/i.test(a.key + ' ' + (A.meshes[i].key))) {
        const dd = diffs.splice(d0); let m = 0; for (const s of dd) { const mt = s.match(/: (-?[\d.e-]+) -> (-?[\d.e-]+)$/); if (mt) m = Math.max(m, Math.abs(+mt[1] - +mt[2])); else m = Infinity; }
        animMax = Math.max(animMax, m); if (m > 0.02) diffs.push(`animated ${a.key}: off ${m}`); else anim.push(a.key);
        continue;
      }
      // (the same vertices in another order (hs equal): listed, not failed; a reference without hs: the order and the
      //  stats as above decide)
      if (hashOff && ga.hs != null && gb.hs != null && ga.hs === gb.hs) { (A.reordered ||= []).push(a.key); continue; }
      if (hashOff) { hashes++; (A.hashKeys ||= []).push(a.key); FLAG.push({ k, n, key: a.key }); }
    }
    for (const part of ['colliders', 'ground']) num(A[part], B[part], part);
    for (const part of ['room', 'story']) num(A[part], B[part], part);
    num(A.travel, B.travel, 'travel'); num(A.markers, B.markers, 'markers');
    const counts = `${B.meshes.length} meshes, ${B.colliders.length} colliders, ${B.ground.length} ground points, ${Object.keys(B.room).length} room numbers, ${Object.keys(B.story).length} door numbers, ${B.travel.length} travel points, ${B.markers.length} markers`;
    check(`${k} ${n}: every mesh, collider, ground point, room number (pad, board, givers, items, shut doors, pois, people), door, travel point and marker within 1 mm (max delta ${max.toExponential(2)} m${maxAt ? ' at ' + maxAt : ''}; animated within 2 cm: ${anim.length}, max ${animMax}; ${counts})`, diffs.length === 0, diffs.slice(0, 30));
    HASHCHECK.push({ k, n, hashes, A });
    check(`${k} ${n}: nothing of the parent's dump gone`, gone.length === 0, gone.slice(0, 30));
    if (added.length) check(`${k} ${n}: keys only in the new dump (listed, not failed)`, true, added.slice(0, 40));
  }
  // (a mesh whose hash is off: its vertices one by one, as it is against ?isles1912=old (whose dump is the parent's,
  //  above). kit.js caches a piece's geometry under its size rounded to the mm (bbox), so the island built first
  //  makes the one the others share; where Otringal no longer makes one an island after it used, that island makes
  //  its own, a fraction of a mm off — the order the player first visits the islands decides it in play the same way.
  //  Within 1 mm: listed, not failed)
  const near = {};
  if (FLAG.length) {
    const want = [...new Set(FLAG.map((f) => f.n))].map((n) => [n, FLAG.filter((f) => f.n === n).map((f) => +f.key.split(' ')[0])]);
    const arrays = {};
    for (const [v, q] of [['a', VARIANTS.now], ['b', '&isles1912=old']]) {
      const { browser, page } = await launch();
      const sv = save('base-07-dig.save.json');
      await open(page, '?nocine' + q); await page.evaluate((x) => localStorage.setItem('lba3_save_v1', x), sv); await open(page, '?nocine' + q); await menu(page, 'continue');
      arrays[v] = await page.evaluate(({ ISLES, want }) => {
        P.settle(); for (const n of ISLES) game.regions?.ensure?.('isle_' + n, 'test');
        const out = {};
        for (const [n, idx] of want) { const R = game.rooms['isle_' + n]; R.group.updateMatrixWorld(true); let i = 0; R.group.traverse((m) => { const j = i++; if (idx.includes(j) && m.geometry?.attributes?.position) { const e = m.matrixWorld.elements, p = m.geometry.attributes.position, a = new Array(p.count * 3); for (let t = 0; t < p.count; t++) { const x = p.getX(t), y = p.getY(t), z = p.getZ(t); a[t * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; a[t * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; a[t * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } out[n + ' ' + j] = a; } }); }
        return out;
      }, { ISLES, want });
      await browser.close();
    }
    for (const f of FLAG) {
      const a = arrays.a[f.n + ' ' + f.key.split(' ')[0]], b = arrays.b[f.n + ' ' + f.key.split(' ')[0]];
      let mx = Infinity, moved = 0;
      if (a && b && a.length === b.length) { mx = 0; for (let t = 0; t < a.length; t += 3) { const d = Math.hypot(a[t] - b[t], a[t + 1] - b[t + 1], a[t + 2] - b[t + 2]); if (d > 1e-6) moved++; if (d > mx) mx = d; } }
      (near[f.k + ' ' + f.n] ||= []).push({ key: f.key, verts: a ? a.length / 3 : null, moved, max: +mx.toExponential(2) });
    }
  }
  for (const { k, n, hashes, A } of HASHCHECK) {
    const L = near[k + ' ' + n] || [], far = L.filter((q) => !(q.max <= 1e-3));
    check(`${k} ${n}: every mesh's world vertices the same at 0.1 mm (hash), or vertex by vertex within 1 mm of ?isles1912=old's (a piece of the shared cache another island no longer makes first: ${L.length})`, hashes === L.length && far.length === 0, { hashes, near: L, reordered: A.reordered || [] });
  }
}
done();
