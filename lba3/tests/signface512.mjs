// SIGNFACE-512 (GEN-323 plan P-E, FEEDBACK-REGISTRY row 101: "Nell's chalk board shows its back to the quay", made
// general). One boot, every area and room built (as tests/world-sense.mjs: tests/lib/placerec.js records each drawn
// part, placecollect.js / placeout.js gather them per area with their maker's name; PLACE.recover follows the Kit groups
// a merge dropped, Citadel's street dressing). For every sign, notice board, easel, chalk list, info stand, direction
// post, departures and warning board:
//   face      its readable faces: the parts that carry a picture (placerec.js textFaces: a flat mapped part, or the
//             mapped faces of a box drawn with one material per face), their normals on the ground plane. A sign
//             with faces both ways (a post's arms, a board painted on both sides) reads from either side: not judged.
//   ground    a polar grid round it (32 ways, 1.2-10 m): ground he stands on, in sight of it, on a footpath or not
//   ways in   people where they live, travel landings, what E answers, doors and exits (a door within 5 m is the
//             board's own house: left out), each kind's nearest in sight (tests/lib/signface.mjs REACH)
//   FAIL      a one-sided sign that faces no ground he stands on while its back does (a wall, a drop), or whose face
//             points more than 100° from the nearest way in of any kind, or whose back sees 2.5 times the ground its
//             face sees (tests/lib/signface.mjs judgeSign; `node tests/lib/signface.mjs <DUMP>` judges a dump again)
//   holes     a sign piece with no pictured face must be a known kind (FACELESS); every board and post of Citadel's
//             street dressing must be in the census. Not covered: Ballastra's three areas and the p68 area (their
//             builders merge every piece into batches: no census names a sign there; SIGNFACE-512.md, source only)
// Prints every hit (HIT), every faceless sign (FACELESS), every judged sign with CENSUS=1. KNOWN: measured and left.
// QUERY='&signface512=old': the build as before (4 hits FAIL). DUMP=<file>: the census and the judgement; RAW=<file>:
// the raw collection. ONLY=a,b limits the areas. Evidence: automated runtime only (SwiftShader).
// Run: SERVE=1 node tests/signface512.mjs   (~4 min quiet)
import { launch, open, menu, checker } from './lib/boot.mjs';
import { pieces } from './lib/placejudge.mjs';
import { judgeSign, NDIR, RADII } from './lib/signface.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker();
const lib = (f) => fileURLToPath(new URL('./lib/' + f, import.meta.url));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const OLD = /signface512=old/.test(process.env.QUERY || '');
// what a sign is called by its maker (world-sense's SIGN rule, with easels, chalk lists, menu boards and shop boards)
const SIGN = /sign|notice|placard|poster|timetable|departure|^board|Board$|board-|warn|stopPost|CartStops|milestone|waymark|easel|chalkList|menuBoard|sandwich|aFrame|infostand/i;
const NOT_SIGN = /cupboard|sideboard|keyboard|boardwalk|floorboard|clipboard|signal|^design|assign|^boards$|surfboard|skateboard|dashboard|ironingBoard|boarding|toolBoard|blackboard/i;
// on a wall: the shop's own name over its door, a plate by a door (its face is the wall's: never turned away from it)
const WALL = /bladeSign|hangingSign|globeSign|signPlate|plaque|shopSign|fascia|poster/i;
const isSign = (n) => SIGN.test(n) && !NOT_SIGN.test(n);
// measured and left (each with its reason): [area, near [x, z] world, radius, why]
const KNOWN = [
  ['baggage', [8197.2, 4.14], 1.0, "the hall's notice board, turned to the hall by SIGNFACE-512 (it faced the stair it hangs on): the street door is 6 m off at 106°, just behind the stair's side; the room camera sees its cork from the door (captures/signface-512)"],
];
// sign pieces with no pictured face, by kind: [area | '*', name RegExp, why]
const FACELESS = [
  ['citadel', /^custom:chalk$/, "the school's chalk board on its front wall (cschool.js): drawn without a picture, it hangs on the wall facing the street"],
  ['citadel', /^buildCartStops$/, "a cart stop's shelter and bench (towncart.js); its sign plate, judged with its post, reads both ways"],
  ['zeelich', /^board$/, "the street's notice boards (zeelich29.js board): one box whose picture covers its front and its back (notice29Tex)"],
  ['*', /^signShutDoor$/, 'a plate on a shut door (ihomes.js signShutDoor): on the door, facing out'],
];

const { browser, page } = await launch({ width: 640, height: 360 });
page.setDefaultTimeout(1800000);
await page.addInitScript({ path: lib('placerec.js') });
const THREE_SRC = fs.readFileSync(fileURLToPath(new URL('../vendor/three/build/three.module.min.js', import.meta.url)), 'utf8');
await page.route('**/vendor/three/build/three.module.min.js', (route) => route.fulfill({ status: 200, headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' },
  body: THREE_SRC + "\nimport * as __PLACE_T from './three.module.min.js'; globalThis.__PLACE_REC?.three?.(__PLACE_T);\n" }));
await open(page, '?nocine' + (process.env.QUERY || ''));
await menu(page, 'new');
await page.addScriptTag({ path: lib('placecollect.js') });
await page.addScriptTag({ path: lib('placeout.js') });

const data = await page.evaluate(async (ONLY) => {
  const G = game; await PLACE.init();
  window.__IH = (await import('./src/game/ihomes.js')).IH;
  for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  G.regions.ensureAll('test'); G.step(0.1);
  const ids = ['citadel', ...Object.keys(G.rooms)].filter((id) => (id === 'citadel' || G.regions.centreOf(id)) && (!ONLY || ONLY.includes(id)));
  PLACE.recover = true;   // (Citadel's street dressing: placecollect.js follows the Kit groups its merge dropped)
  const D = PLACE.collect(ids);
  const outIds = ids.filter((id) => D[id]?.outdoor);
  const O = await PLACE.collectOut(outIds);
  for (const id of outIds) D[id].out = O[id];
  // (Citadel's street dressing draws each piece by one arrow, '() => fn(k)': its items name them, citydress.js)
  D.__dress = (G.world?.cityDress?.items || []).map((i) => ({ name: i.name, x: i.x, z: i.z, ry: i.ry, g: G.physics.groundAt(i.x, i.z, 60) }));
  return D;
}, ONLY);

if (process.env.RAW) fs.writeFileSync(process.env.RAW, JSON.stringify(data));
// ------------------------------------------------------------------ the signs and their faces
const signs = [], pict = [];
const DRESS = data.__dress || []; delete data.__dress;
for (const [area, A] of Object.entries(data)) {
  const cand = [];
  // (a Kit piece's pictured faces: its own parts and its children's, flat ones too: placejudge's pieces() keeps only
  //  the parts with a footprint, and an upright plane has none)
  const kids = new Map(); for (const f of A.frames) { if (!kids.has(f.p)) kids.set(f.p, []); kids.get(f.p).push(f); }
  const faces = (f) => [...f.parts.flatMap((p) => p[4] || []), ...(kids.get(f.i) || []).flatMap(faces)];
  for (const P of pieces(A).list) {
    let nm = P.name === 'custom' ? 'custom:' + (((P.f.src || '').match(/noticeBoard|plaqueTex|signPlate|signMat|hangingSign|chalk|easel|menu/) || [''])[0]) : P.name;
    if (nm === 'fn' && area === 'citadel') { const it = DRESS.find((i) => Math.hypot(i.x - P.f.pos[0], i.z - P.f.pos[2]) < 0.05); if (it) nm = it.name; }
    if (!(isSign(nm) || /^custom:\w/.test(nm))) { if (process.env.PICT) pict.push({ area, name: nm, src: P.f.src.slice(0, 60), mid: P.mid, y0: P.y0, y1: P.y1, g: P.f.g, tn: faces(P.f) }); continue; }
    cand.push({ name: nm, mid: P.mid, y0: P.y0, y1: P.y1, g: P.f.g, tn: faces(P.f), hull: P.hull });
  }
  for (const P of A.out?.pieces || []) {
    if (!isSign(P.name || '')) { if (process.env.PICT) pict.push({ area, name: P.name, src: P.maker, mid: P.mid, y0: P.y0, y1: P.y1, g: P.g?.[0], tn: P.parts.flatMap((p) => p[4] || []) }); continue; }
    cand.push({ name: P.name, maker: P.maker, mid: P.mid, y0: P.y0, y1: P.y1, g: P.g?.[0], tn: P.parts.flatMap((p) => p[4] || []), hull: P.hull });
  }
  for (const c of cand) {
    if (WALL.test(c.name) || !c.mid) continue;
    signs.push({ area, ...c });
  }
}
// a sign's sides: the mean of its faces each way (faces within 60° of one another are one side)
for (const s of signs) {
  const sides = [];
  for (const [x, z] of s.tn) { const q = sides.find((d) => (d.x * x + d.z * z) / Math.hypot(d.x, d.z) > 0.5); if (q) { q.x += x; q.z += z; q.n++; } else sides.push({ x, z, n: 1 }); }
  s.sides = sides.map((d) => { const L = Math.hypot(d.x, d.z) || 1; return [+(d.x / L).toFixed(3), +(d.z / L).toFixed(3), d.n]; });
  s.oneSided = s.sides.length === 1;
}
const judged = signs.filter((s) => s.oneSided);
if (process.env.PICT) {
  const by = {};
  for (const q of pict) { if (!q.tn.length || !Number.isFinite(q.g) || q.y0 - q.g > 0.3 || q.y1 - q.y0 < 0.8 || q.y1 - q.y0 > 3.2) continue; const k = q.area + ' ' + q.name + ' | ' + q.src; by[k] = (by[k] || 0) + 1; }
  for (const [k, n] of Object.entries(by).sort()) console.log('PICT', n, k);
}
console.log(`SIGNS ${signs.length} sign pieces; ${signs.filter((s) => !s.sides.length).length} with no pictured face; ${signs.filter((s) => s.sides.length >= 2).length} read both ways; ${judged.length} one-sided`);

// ------------------------------------------------------------------ where a player comes from
// (a polar grid round each sign: NDIR ways × RADII; per spot 0 nothing he stands on or behind a wall from the sign,
//  1 ground he stands on in sight of it, 2 the same on a footpath (Citadel: world.js pathDist under 1.5 m))
const ground = await page.evaluate(([L, NDIR, RADII]) => {
  const G = game, PH = G.physics, W = G.world, out = [];
  const doorsAll = (G.story?.doors?.() || []).filter((d) => Number.isFinite(d.x) && Number.isFinite(d.z));
  for (const s of L) {
    const R = s.area === 'citadel' ? null : G.rooms[s.area];
    const [mx, mz] = s.mid, g0 = Number.isFinite(s.g) ? s.g : PH.groundAt(mx, mz, s.y0 + 0.3);
    const inB = (x, z) => !R?.bounds?.length || R.outdoor || R.bounds.some((b) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1);
    // (a wall between: a collider over his head that is not see-through, from his knee up, at the point)
    const wallAt = (qx, qz) => { for (const c of PH.near(qx, qz)) { if (!c.enabled || c.sign || c.seeThrough) continue; if (c.top > g0 + 1.9 && (c.bottom ?? -1e9) < g0 + 1.2 && PH._inside(c, qx, qz, 0)) return true; } return false; };
    const grid = [];
    for (let k = 0; k < NDIR; k++) {
      const a = k / NDIR * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a), row = [];
      let shut = false, last = 0.45;
      for (const r of RADII) {
        // (the line out from the sign: shut at the first wall on it; past a wall nothing is in sight)
        for (let t = last; t < r && !shut; t += 0.3) if (wallAt(mx + dx * t, mz + dz * t)) shut = true;
        last = r;
        const x = mx + dx * r, z = mz + dz * r;
        let v = 0;
        if (!shut && inB(x, z)) {
          const y = PH.groundAt(x, z, g0 + 1.0);
          if (Number.isFinite(y) && Math.abs(y - g0) <= 1.2 && !PH.blockedAt(x, z, y, 0.25)) v = s.area === 'citadel' && W?.pathDist && W.pathDist(x, z) < 1.5 ? 2 : 1;
        }
        row.push(v);
      }
      grid.push(row);
    }
    // the ways in within 8 m: doors (the story's and Citadel's houses'), a room's exits
    const ways = [];
    const reg = s.area === 'citadel' ? undefined : s.area;
    for (const d of doorsAll) if ((d.region || undefined) === reg || (R && !R.outdoor)) { const dd = Math.hypot(d.x - mx, d.z - mz); if (dd < 8 && dd > 0.3) ways.push({ kind: 'door', to: d.room || d.to || '', x: d.x, z: d.z, d: dd }); }
    if (s.area === 'citadel') for (const h of W.houses || []) if (h.door) { const dd = Math.hypot(h.door.x - mx, h.door.z - mz); if (dd < 8 && dd > 0.3) ways.push({ kind: 'house', to: h.id, x: h.door.x, z: h.door.z, d: dd }); }
    for (const e of R?.exits || []) { const dd = Math.hypot(e.x - mx, e.z - mz); if (dd < 8 && dd > 0.3) ways.push({ kind: 'exit', to: e.to || e.room || '', x: e.x, z: e.z, d: dd }); }
    ways.sort((a, b) => a.d - b.d);
    out.push({ g0, grid, ways: ways.slice(0, 4) });
  }
  return out;
}, [judged.map((s) => ({ area: s.area, mid: s.mid, g: s.g, y0: s.y0 })), NDIR, RADII]);

// (the things players walk to round each sign, in sight of it within POI_R m: people, everything E answers (the story's
//  interactables: doors, shops, searches, signs, stalls), doors and a room's exits. Gathered with him in the area: some
//  story files list their things only there)
const POI_R = 14;
const byArea = {}; judged.forEach((s, i) => (byArea[s.area] ||= []).push(i));
for (const [area, idx] of Object.entries(byArea)) {
  const res = await page.evaluate(([area, L, POI_R]) => {
    const G = game, PH = G.physics, W = G.world, h = G.hero;
    const [x0, z0] = L[0].mid;
    if (area === 'citadel') { if (G.room) G.exitRoom({ x: x0, z: z0 + 2, a: 0 }, true, true); else { h.pos.set(x0, PH.groundAt(x0, z0 + 2), z0 + 2); } }
    else if (G.room?.id !== area) G.enterRoom(area, { x: x0, z: z0 + 2, a: 0 }, true, true);
    G.step(0.2);
    const poi = [];
    // (people where they live, not where a walk has taken them this moment; the travel points' landings)
    for (const n of G.npcs) if (n.present) { const q = n.home && Number.isFinite(n.home.x) ? n.home : n.pos; poi.push({ kind: 'npc:' + n.def.id, x: q.x, z: q.z }); }
    for (const t of Object.values(G.travel?.points || {})) if ((t.region || 'citadel') === area) { poi.push({ kind: 'landing:' + t.id, x: t.x, z: t.z }); if (t.landing) poi.push({ kind: 'landing:' + t.id, x: t.landing.x, z: t.landing.z }); }
    let px = NaN, pz = NaN;
    const dist = (x, z) => { px = x; pz = z; return Math.hypot(x - h.pos.x, z - h.pos.z); };
    const consider = (d, max, o) => { if (px === px) poi.push({ kind: (o.kind || '?') + (o.which ? ':' + o.which : ''), x: px, z: pz }); px = pz = NaN; };
    try { G.story.interactables(consider, dist); G.story.chapters[0].baseInteractables(consider, dist, G.story.cur); } catch (e) { poi.push({ kind: 'error ' + e.message, x: NaN, z: NaN }); }
    if (!G.room) for (const s of W.signs || []) poi.push({ kind: 'sign', x: s.x, z: s.z });
    for (const d of G.story?.doors?.() || []) if (Number.isFinite(d.x)) poi.push({ kind: 'door:' + (d.room || d.to || ''), x: d.x, z: d.z });
    if (area === 'citadel') for (const q of W.houses || []) if (q.door) poi.push({ kind: 'house:' + q.id, x: q.door.x, z: q.door.z });
    for (const e of G.rooms[area]?.exits || []) poi.push({ kind: 'exit:' + (e.to || e.room || ''), x: e.x, z: e.z });
    return L.map((s) => {
      const [mx, mz] = s.mid, g0 = s.g0;
      const wallAt = (qx, qz) => { for (const c of PH.near(qx, qz)) { if (!c.enabled || c.sign || c.seeThrough) continue; if (c.top > g0 + 1.9 && (c.bottom ?? -1e9) < g0 + 1.2 && PH._inside(c, qx, qz, 0)) return true; } return false; };
      const out = [];
      for (const q of poi) {
        const dx = q.x - mx, dz = q.z - mz, d = Math.hypot(dx, dz);
        if (!(d > 1.2 && d < POI_R)) continue;
        let shut = false; for (let t = 0.45; t < d - 0.5 && !shut; t += 0.3) if (wallAt(mx + dx / d * t, mz + dz / d * t)) shut = true;
        if (!shut) out.push([+dx.toFixed(2), +dz.toFixed(2), q.kind]);
      }
      return out;
    });
  }, [area, idx.map((i) => ({ mid: judged[i].mid, g0: ground[i].g0 })), POI_R]);
  idx.forEach((i, j) => { ground[i].poi = res[j]; });
}
const rows = judged.map((s, i) => judgeSign(s, ground[i]));
const hits = rows.filter((r) => r.why && !KNOWN.find(([a, [kx, kz], rad]) => a === r.area && Math.hypot(r.at[0] - kx, r.at[1] - kz) < rad));
if (process.env.CENSUS) for (const r of rows) console.log('SIGN ' + JSON.stringify(r));
for (const s of signs.filter((s) => s.sides.length !== 1)) if (process.env.CENSUS) console.log(`SIGN2 ${s.area} ${s.name} ${s.mid.map((v) => v.toFixed(1))} sides ${s.sides.length}`);
for (const h of hits) console.log(`HIT ${h.area} ${h.name} at (${h.at.join(', ')}) face ry ${h.ry}: ${h.why}`);
const areas = [...new Set(signs.map((s) => s.area))];
console.log(`AREAS ${areas.length}: ${areas.join(' ')}`);
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify({ signs, rows, hits, ground }));
check(`the census found signs in the areas (${signs.length} pieces, ${judged.length} one-sided, ${areas.length} areas)`, signs.length >= (ONLY ? 1 : 60) && judged.length >= (ONLY ? 1 : 15), { n: signs.length, judged: judged.length });
check(`no one-sided sign shows its back to the way players come (${hits.length})`, hits.length === 0, hits.slice(0, 30).map((h) => `${h.area} ${h.name} (${h.at.join(', ')}): ${h.why}`));
// the census's holes, each with why: a sign piece with no pictured face is not judged (FACELESS: known kinds)
const faceless = signs.filter((s) => !s.sides.length);
const unknownFaceless = faceless.filter((s) => !FACELESS.find(([a, n]) => (a === '*' || a === s.area) && n.test(s.name)));
for (const s of faceless) console.log(`FACELESS ${s.area} ${s.name} (${s.mid.map((v) => v.toFixed(1)).join(', ')}): ${(FACELESS.find(([a, n]) => (a === '*' || a === s.area) && n.test(s.name)) || [, , 'NOT KNOWN'])[2]}`);
check(`every sign piece with no pictured face is a known kind (${faceless.length}, ${unknownFaceless.length} not known)`, unknownFaceless.length === 0, unknownFaceless.map((s) => `${s.area} ${s.name} (${s.mid.map((v) => v.toFixed(1)).join(', ')})`));
// Citadel's street dressing: every board and post it built is in the census (within 1 m)
if (!ONLY || ONLY.includes('citadel')) {
  const miss = DRESS.filter((i) => /^(board-|signpost|infostand)/.test(i.name) && !signs.find((s) => s.area === 'citadel' && Math.hypot(s.mid[0] - i.x, s.mid[1] - i.z) < 1.0));
  for (const i of DRESS.filter((i) => /^(board-|signpost|infostand)/.test(i.name))) console.log(`DRESS ${i.name} (${i.x.toFixed(1)}, ${i.z.toFixed(1)})${miss.includes(i) ? ' MISSING from the census' : ''}`);
  check(`every board and post of Citadel's street dressing is in the census (${miss.length} missing)`, miss.length === 0, miss);
}
await browser.close();
done();
