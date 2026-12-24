// HARBOURFLAT-2012 (src/game/desertflat.js; docs/lba-maturity/DESERT-1812-D5.md "HARBOURFLAT-2012"): the harbour's ground
// level and every paved area one plane. Short, chapter 4 (base-07-dig), Desert Island:
//   1  every area of desertflat.js (SAND, PAVED), sampled on a 0.5 m grid inside its rect (1 m in from its edges: the
//      blend is outside it; a narrow area along its middle; not where the ground grid's cell meets the arm's stone or the
//      basin's water, or a crease between two planes): a level area's spread (highest − lowest) under 0.05 m (paving) or 0.1 m (sand), a ramp's
//      worst distance from its plane under 0.05 m; the island's paved patches (desert.js paveW, as the splat draws them),
//      each listed with its spread and its best plane's worst residual, before (?harbourflat=old) and after
//   2  the breakwater: its drawn crest (a ray down onto the drawn meshes) on its colliders' tops within 3 cm at every
//      point 0.3 m inside them (the higher where two overlap; nothing drawn there fails too); by the keys, from the beach
//      up the root and along the crest to the corner, on its top
//   3  the ferry's stop and its board where they were (−81.0, −67.3; the board (−83.7, −68.9)); by the keys from Kesh's
//      fountain down to the plaza, up the north quay's ramp, along the quay to the stop: the ferry's menu offered there
//   4  ?harbourflat=old: the old ground (the apron's dunes, the town's slope, the crest's rubble) back, the stop and the board where they are
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { FERRY_D5 } from '../src/game/desert1812/harbour.js';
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
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol: 0.6, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
      loc: (p) => p && { x: +(p.x - o.x).toFixed(2), z: +(p.z - o.z).toFixed(2) },
    };
    TT.put(-46.5, -31.5, Math.PI); });
  // the areas and the paved patches, measured on the drawn terrain
  const m = await ev(async () => {
    const G = game, D = G.rooms.desert, o = TT.o, T = G.physics.terrain, H = (x, z) => T.heightAt(o.x + x, o.z + z);
    const F = await import('./src/game/desertflat.js'), M = await import('./src/game/desert.js'), RM = await import('./src/game/desertrim2112.js');
    const nearWater = (x, z) => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (H(x + Math.sin(a) * 3, z + Math.cos(a) * 3) < 0) return true; } return false; };
    const yAt = (A, x, z) => { const y = A.y; if (typeof y === 'number') return y; if (typeof y === 'function') return y(x, z); const t = Math.max(0, Math.min(1, ((y.axis === 'x' ? x : z) - y.a) / (y.b - y.a))); return y.ya + (y.yb - y.ya) * t; };
    // a set of points' spread and its best plane's worst residual
    const fit = (pts) => { const n = pts.length; let sx = 0, sz = 0, sh = 0; for (const [x, z, h] of pts) { sx += x; sz += z; sh += h; } sx /= n; sz /= n; sh /= n;
      let a = 0, b = 0, c = 0, d = 0, e = 0; for (const [x, z, h] of pts) { const X = x - sx, Z = z - sz, Y = h - sh; a += X * X; b += X * Z; c += Z * Z; d += X * Y; e += Z * Y; }
      const det = a * c - b * b, gx = det > 1e-6 ? (d * c - e * b) / det : a > 1e-6 ? d / a : 0, gz = det > 1e-6 ? (a * e - b * d) / det : a > 1e-6 ? 0 : c > 1e-6 ? e / c : 0, hs = pts.map((p) => p[2]);   // (collinear points: their line)
      return { spread: +(Math.max(...hs) - Math.min(...hs)).toFixed(3), plane: +Math.max(...pts.map(([x, z, h]) => Math.abs(h - (sh + gx * (x - sx) + gz * (z - sz))))).toFixed(3), mean: +sh.toFixed(2) }; };
    const areas = [];
    for (const A of [...F.SAND, ...F.PAVED]) {
      if (!A.r) continue;
      const kind = A.paved ? 'paved' : 'sand';
      const r = A.r, pts = [], ix = Math.min(1, (r.x1 - r.x0) / 2 - 0.2), iz = Math.min(1, (r.z1 - r.z0) / 2 - 0.2);   // (1 m in from the edges; a narrow area along its middle)
      for (let x = r.x0 + ix; x <= r.x1 - ix + 1e-6; x += 0.5) for (let z = r.z0 + iz; z <= r.z1 - iz + 1e-6; z += 0.5) {
        const h = H(x, z);
        if ((A.dry || A.coast) && (h < 0.1 || nearWater(x, z))) continue;   // (the water and the beach's own run down to it)
        const cell = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => [Math.floor(x) + i, Math.floor(z) + j]);   // (the ground grid's cell the point is in)
        if (cell.some(([cx, cz]) => F.underArmAt(cx, cz) || F.underRingAt?.(cx, cz))) continue;   // (under the arm's stone or the quay ring's floor: he walks on the stone)
        if (RM.RIM && cell.some(([cx, cz]) => RM.rimIn(cx, cz) > 0)) continue;   // (DESERTRIM-2112: under LBA2's rock ring, which stands on the sand's west and south edge now: apron, apron-west and north-beach keep their level up to its foot)
        if (A.basin && cell.some(([cx, cz]) => F.wetAt(cx, cz) > 0)) continue;   // (the quay's edge over the water)   // (the basin's, the ferry's berth's and the boat's water)
        if (A.hill && h - yAt(A, x, z) > 1.2) continue;   // (the hill it keeps)
        if (A.part) { const c = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => A.part(Math.floor(x) + i, Math.floor(z) + j)); if (c.some((q) => q !== c[0])) continue; }   // (a ground cell its planes' crease crosses: the grid's own two triangles there)
        pts.push([x, z, h]);
      }
      if (!pts.length) { areas.push({ kind, id: A.id, n: 0 }); continue; }
      const lvl = typeof A.y === 'number', all = fit(pts);
      let res = 0, worst = null; for (const [x, z, h] of pts) { const e = Math.abs(h - yAt(A, x, z)); if (e > res) { res = e; worst = [x, z, +h.toFixed(2), +yAt(A, x, z).toFixed(2)]; } } res = +res.toFixed(3);
      // (a composite area: each of its parts one plane)
      const groups = {}; for (const p of pts) (groups[A.part ? A.part(p[0], p[1]) : 'all'] ||= []).push(p);
      const parts = Object.fromEntries(Object.entries(groups).map(([k, g]) => [k, g.length >= 3 ? fit(g).plane : 0]));
      areas.push({ kind, id: A.id, n: pts.length, ramp: !lvl, curved: !!A.curved, spread: all.spread, plane: Math.max(...Object.values(parts)), parts: A.part ? parts : undefined, res, worst, mean: all.mean });
    }
    // (KESHBEACH-2412: LBA2 has no street there: the beach before the bar level, and the sand's rise to the lane's end one
    //  plane, each on its design)
    const KB = await import('./src/game/keshbeach2412.js');
    if (KB.KB2412) for (const [id, x0, x1, z0, z1, y] of [['kesh beach', -78, -68, -2, 1, () => KB.KB_BEACH], ['kesh rise', -65, -61.5, -0.9, 1.6, (x) => KB.KB_EDGE.y - 0.4 * (KB.KB_EDGE.x - x)]]) {
      const pts = []; for (let x = x0; x <= x1 + 1e-6; x += 0.5) for (let z = z0; z <= z1 + 1e-6; z += 0.5) pts.push([x, z, H(x, z)]);
      const all = fit(pts); areas.push({ kind: 'paved', id, n: pts.length, ramp: id === 'kesh rise', spread: all.spread, plane: all.plane, res: +Math.max(...pts.map(([x, z, h]) => Math.abs(h - y(x)))).toFixed(3), mean: all.mean });   // (held to the paving's 0.05 m)
    } else
    // the quay street: along its line, 1 m in from its paved width's edges, its dry part; each straight piece one plane
    { const R = F.STREET_RAMP, pts = [], K = R.knots;
      const S = (await import('./src/game/desert1812/kesh.js')).STREET, L = F.STREET_LEN, ux = (S.bx - S.ax) / L, uz = (S.bz - S.az) / L;
      for (let t = R.shore + 1; t <= L - 0.5; t += 0.5) for (let s = -(R.hw - 1); s <= R.hw - 1 + 1e-6; s += 0.5) { const x = S.ax + ux * t - uz * s, z = S.az + uz * t + ux * s, h = H(x, z); if (h > 0.1 && !nearWater(x, z) && K.every(([tk]) => Math.abs(t - tk) > 0.8)) pts.push([x, z, h, t]); }   // (not on a knot's crease)
      const seg = (t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; return i; }, groups = {};
      for (const p of pts) (groups[seg(p[3])] ||= []).push(p);
      const parts = Object.fromEntries(Object.entries(groups).map(([k, g]) => [`${K[k][0]}-${K[+k + 1][0]} m`, g.length >= 3 ? fit(g).plane : 0]));
      const all = pts.length ? fit(pts) : {};
      areas.push({ kind: 'paved', id: 'street', n: pts.length, ramp: true, spread: all.spread, plane: Math.max(...Object.values(parts)), parts, res: pts.length ? +Math.max(...pts.map(([x, z, h, t]) => Math.abs(h - F.streetY(t)))).toFixed(3) : null, mean: all.mean }); }
    // the island's paved patches as drawn (paveW over 0.5, dry), one by one: their spread and best plane's worst residual
    const N = 300, x0 = -150, msk = new Uint8Array(N * N), lab = new Int32Array(N * N), patches = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = x0 + i + 0.5, z = x0 + j + 0.5; msk[j * N + i] = M.paveW(x, z) > 0.5 && H(x, z) > 0.1 ? 1 : 0; }
    let id = 0;
    for (let k = 0; k < N * N; k++) { if (!msk[k] || lab[k]) continue; id++; const st = [k], P3 = []; lab[k] = id;
      while (st.length) { const q = st.pop(), i = q % N, j = (q / N) | 0; P3.push([x0 + i + 0.5, x0 + j + 0.5]); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N || b >= N) continue; const r = b * N + a; if (msk[r] && !lab[r]) { lab[r] = id; st.push(r); } } }
      if (P3.length < 6) continue;
      const pts = P3.map(([x, z]) => [x, z, H(x, z)]), n = pts.length; let sx = 0, sz = 0, sh = 0; for (const [x, z, h] of pts) { sx += x; sz += z; sh += h; } sx /= n; sz /= n; sh /= n;
      let a = 0, b = 0, c = 0, d = 0, e = 0; for (const [x, z, h] of pts) { const X = x - sx, Z = z - sz, Y = h - sh; a += X * X; b += X * Z; c += Z * Z; d += X * Y; e += Z * Y; }
      const det = a * c - b * b, gx = det > 1e-6 ? (d * c - e * b) / det : 0, gz = det > 1e-6 ? (a * e - b * d) / det : 0;
      const hs = pts.map((p) => p[2]);
      patches.push({ at: [+sx.toFixed(1), +sz.toFixed(1)], n, spread: +(Math.max(...hs) - Math.min(...hs)).toFixed(2), planeRes: +Math.max(...pts.map(([x, z, h]) => Math.abs(h - (sh + gx * (x - sx) + gz * (z - sz))))).toFixed(2) }); }
    return { hf: F.HF, areas, patches };
  });
  // the breakwater's drawn crest against its colliders' tops
  const bw = await ev(async () => {
    const G = game, D = G.rooms.desert, o = TT.o, THREE = await import('three');
    const ray = new THREE.Raycaster(), meshes = []; D.group.traverse((q) => { if (q.isMesh && q.visible !== false && q.material?.visible !== false) meshes.push(q); });
    let n = 0, none = 0, on = 0, worst = 0, at = null; const off = [];
    const bws = (D.d5?.solids || []).filter((s) => /^bw/.test(s.piece));   // (where two overlap, the higher: he stands on it)
    for (const q of bws) {
      const c = Math.cos(q.rot || 0), s = Math.sin(q.rot || 0);
      for (let u = -q.hw + 0.3; u <= q.hw - 0.3 + 1e-6; u += 0.5) for (let v = -q.hd + 0.3; v <= q.hd - 0.3 + 1e-6; v += 0.5) {
        const lx = u * c + v * s, lz = -u * s + v * c, x = q.x + lx, z = q.z + lz;   // (inRot's inverse: u = dx c − dz s, v = dx s + dz c)
        ray.set(new THREE.Vector3(o.x + x, q.top + 0.6, o.z + z), new THREE.Vector3(0, -1, 0)); ray.far = 1.6;
        const hit = ray.intersectObjects(meshes, false)[0]; if (!hit) { none++; continue; }
        const top = Math.max(...bws.filter((b) => { const ddx = x - b.x, ddz = z - b.z, cb = Math.cos(b.rot || 0), sb = Math.sin(b.rot || 0); return Math.abs(ddx * cb - ddz * sb) <= b.hw + 1e-3 && Math.abs(ddx * sb + ddz * cb) <= b.hd + 1e-3; }).map((b) => b.top));
        const dy = hit.point.y - top; if (dy > 0.3) { on++; continue; }   // (something standing on the crest: the lighthouse, a lamp)
        n++;
        if (Math.abs(dy) > Math.abs(worst)) { worst = dy; at = [+x.toFixed(1), +z.toFixed(1), q.piece]; }
        if (Math.abs(dy) > 0.03) off.push([+x.toFixed(1), +z.toFixed(1), +dy.toFixed(2)]);
      }
    }
    return { n, none, on, worst: +worst.toFixed(3), at, off: off.length + none, some: off.slice(0, 6) };   // (none: nothing drawn under a collider's top, an invisible floor)
  });
  return { browser, page, ev, m, bw };
}

// ---------------------------------------------------------------- the old ground (?harbourflat=old), measured first
let S = await session('&harbourflat=old');
const old = { m: S.m, bw: S.bw };
const oldWalk = await S.ev(() => ({ stop: TT.loc(game.travel.points.desert_ferry), d5: !!game.rooms.desert.d5 }));
await S.browser.close();

// ---------------------------------------------------------------- the new ground
S = await session('');
const now = { m: S.m, bw: S.bw };
const byId = (m) => Object.fromEntries(m.areas.map((a) => [a.id, a]));
const O = byId(old.m), A = byId(now.m);
console.log('INFO areas (id: before → after; level: spread, ramp: worst residual from its plane, m)');
for (const a of now.m.areas) { const b = O[a.id]; console.log(`INFO   ${a.kind.padEnd(5)} ${a.id.padEnd(16)} n ${String(a.n).padStart(4)}  spread ${b?.spread} → ${a.spread}  plane ${b?.plane} → ${a.plane}  from its design ${a.res}${a.res > 0.05 ? ' at ' + JSON.stringify(a.worst) : ''}${a.ramp ? (a.curved ? '  (sand, two ramps meeting)' : '  (ramp)') : `  (level, ${a.mean} m)`}${a.parts && Object.keys(a.parts).length > 1 ? '  parts ' + JSON.stringify(a.parts) : ''}`); }
console.log('INFO the island\'s paved patches as drawn (paveW > 0.5, dry): [x, z] n, spread, best plane\'s worst residual');
for (const p of old.m.patches) console.log(`INFO   before ${JSON.stringify(p.at)} n ${p.n} spread ${p.spread} plane ${p.planeRes}`);
for (const p of now.m.patches) console.log(`INFO   after  ${JSON.stringify(p.at)} n ${p.n} spread ${p.spread} plane ${p.planeRes}`);
const tol = (a) => (a.kind === 'sand' ? 0.1 : 0.05);
const bad = now.m.areas.filter((a) => a.n > 0 && (a.res > tol(a) || (a.ramp ? !a.curved && a.plane > tol(a) : a.spread > tol(a))));
check('1 every area level (paving spread < 0.05 m, sand < 0.1 m) or straight ramps (each part\'s best plane within 0.05 m), and on its design, sampled 1 m in from its edges', now.m.hf && bad.length === 0 && now.m.areas.filter((a) => a.n > 0).length >= 14, { bad, narrow: now.m.areas.filter((a) => !a.n).map((a) => a.id) });   // (narrow: no point 1 m inside; their edges are the blends)
check('2 the breakwater\'s drawn crest on its colliders\' tops within 3 cm (every point 0.3 m inside them)', now.bw.n > 100 && now.bw.off === 0, now.bw);

let r = await S.ev(async ([G0]) => { const o = {}, G = game, f = G.travel.points.desert_ferry;
  o.stop = TT.loc(f);
  const D = G.rooms.desert, B = D.group.children.find((q) => Math.hypot(q.position.x - G0[0], q.position.z - G0[1]) < 0.05);
  o.board = !!B;
  TT.put(-46.5, -31.5, Math.PI);   // (Kesh's plaza, by the fountain)
  o.town = TT.walk([[-45, -40], [-45, -47], [-45, -55], [-52, -70], [-60, -69.3], [-66, -68.7]]); o.tat = TT.here();
  o.quay = TT.walk([[-75, -68.8]]); o.qat = TT.here();
  o.walk = TT.walk([[-80.2, -68.6]]); o.sat = TT.here(); o.sclear = TT.clear();
  P.face(f.x, f.z); const it = G.findInteractable(); o.it = it && { kind: it.kind, id: it.point?.id };
  TT.put(-86.0, -6.0, Math.PI);
  o.bw = TT.walk([[-87.0, -10.5], [-88.0, -15.4], [-100, -16.6], [-111, -17.8], [-116.0, -19.6], [-118.3, -22.5]]); o.bat = TT.here(); o.bclear = TT.clear();
  return o; }, [FERRY_D5.board]);
check('3 the ferry\'s stop and its board where they were', Math.hypot(r.stop.x - FERRY_D5.x, r.stop.z - FERRY_D5.z) < 0.1 && r.board, { stop: r.stop, board: r.board });
check('3 by the keys from Kesh\'s fountain to the plaza, up the north quay\'s ramp, along the quay to the stop, on the quay\'s top: the ferry\'s menu offered', r.town.r === 'arrived' && r.quay.r === 'arrived' && r.walk.r === 'arrived' && Math.abs(r.qat.y - 2.3) < 0.15 && r.sclear < 0.03 && (r.it?.kind === 'isleShuttle' || r.it?.kind === 'ftBoard') && r.it?.id === 'desert_ferry', r);   // (FERRYTICKET-2112: the stop's E reads its board)
check('2 by the keys from the beach up the breakwater\'s root and along its crest to the corner, on its top', r.bw.r === 'arrived' && Math.abs(r.bat.y - 2.64) < 0.1 && r.bclear < 0.03, { walk: r.bw, at: r.bat });
await S.browser.close();

// ---------------------------------------------------------------- 4 ?harbourflat=old
const OA = Object.fromEntries(old.m.areas.map((a) => [a.id, a]));
check('4 ?harbourflat=old: the old ground back (the apron\'s dunes, the town\'s slope), the crest\'s rubble off its colliders, the stop where it is', !old.m.hf && OA.apron.spread > 0.5 && OA.town.spread > 0.5 && old.bw.off > 20 && oldWalk.d5 && Math.hypot(oldWalk.stop.x - FERRY_D5.x, oldWalk.stop.z - FERRY_D5.z) < 0.1, { apron: OA.apron, town: OA.town, crestOff: old.bw.off, stop: oldWalk.stop });
done();
