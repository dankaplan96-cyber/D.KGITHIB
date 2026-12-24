// ZFIGHT-1812 (the owner 18.12, in the new boss fights: textures fighting again, a jagged stair-step edge on the Water
// Office's chequer and on the School practice room's blocks; docs/lba-maturity/ZFIGHT-1812.md). A short guard, geometry
// only (no picture), of the rooms where the room suite (tests/interior-flicker.mjs, STATE=ch4) found faces in one plane:
//   (1) one plane: every drawn static triangle of the room (merged meshes, plain meshes, every instance; skinned bodies
//       left out), two that face the same way, lie in one plane (within 0.5 mm: in a room the depth range is fitted to
//       it, so only faces that close still fight) and overlap by more than 4 cm², where the two look different (another
//       material, or the same texture at another place in it). Summed per pair of meshes; a pair of 0.02 m² or more
//       FAILS (named, with where it lies in the room's own metres).
//   (2) tile seams: two floor triangles (facing up, at the room's floor, each over 0.5 m²: slabs, not laid planks or
//       flags) of one textured material that meet edge to edge, where the texture
//       jumps across the edge (its place in the texture differs by more than 1 % of a repeat): the chequer half a tile out
//       along a seam. Summed per room; 0.5 m or more of such seams FAILS.
//   (3) ?zfight1812=old (with ?texround2312=old-rooms2, the office's tiles of then): the Water Office and the practice room have both (the guard sees what the owner saw).
// ROOMS=a,b: those rooms; ALL=1: every room the region builder registers (164; ~5 min). Default: the rooms the sweep
// fixed (the list below). Automated runtime only (SwiftShader, headless Chromium). SERVE=1 node tests/zfight1812.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const GUARD = ['office', 'schoolpractice', 'schoolfoyer', 'school', 'monsterroom', 'p68_library', 'tralucave', 'spidercave', 'sewer', 'sewerglobe',
  'sewervault', 'otrhotel', 'otrbar', 'wm_landing', 'wm_gallery', 'ham_hall', 'tavern', 'ticket', 'ih_hacienda', 'hc_court', 'hc_mbath', 'hc_wbath',
  'ih_house_s40', 'ih_kesh_house4', 'nellhouse', 'cschool', 'pharmacy', 'wtent', 'house',
  'well', 'pumproom', 'terminal', 'hc_secret', 'butemple'];   // (the last five: with the office, the sewer and the Hacienda's three above, the ten rooms whose floors TEXROUND-2312 laid anew, 8289ccb29)
const FAIL_M2 = 0.02, SEAM_M = 0.5;
// rooms left as they were (not this order's: a Blender kit's turned shelves, the sewer's turned slime decals, Nell's and
// Twinsen's houses' turned pieces; Twinsen's and the sewer's floors are laid in slabs whose pattern runs on, as before): their seen area and seam length today, a ceiling (FAIL past it + 0.05 m² / 0.5 m), listed
// (the Library's: its kit pieces come in late, so 0.2–0.75 m² by the run; the practice room's: one cushion on a turned piece)
const KNOWN = { p68_library: { m2: 0.8, seam: 0 }, sewer: { m2: 0.9, seam: 9.4 }, nellhouse: { m2: 0.26, seam: 0 }, house: { m2: 0.6, seam: 44.6 }, schoolpractice: { m2: 0.05, seam: 0 },
  butemple: { m2: 0.69, seam: 0 } };   // (the Temple of Bu, found when it came on the list, 24.12: twelve pairs of faces up at 5.26 m, by (-6..-9.4, -17); the same with ?texround2312=old-rooms2, so not the new surfaces': the temple's round's to mend)

async function run(query, ids) {
  const { browser, page } = await launch({ width: 640, height: 360 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + query); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
  await ev(() => { const G = game; G.testFreeze = true; P.settle(); const ci = G.story.chapters.findIndex((c) => c.key === 'dig');
    Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: 'dig' }); G.hero.hasBall = true; G.story.refreshCast?.(); P.settle(); });
  const all = await ev(() => [...game.regions.of.keys()].filter((id) => { const c = game.regions.centreOf(id); return c && !c.outdoor; }));
  const rooms = ids === 'all' ? all : ids.filter((r) => all.includes(r));
  const out = [];
  for (const id of rooms) {
    const r = await ev(async (id) => {
      const T3 = await import(location.origin + '/vendor/three/build/three.module.min.js');
      const G = game, Q = G.regions.ensure(id, 'zfight1812'); if (!Q) return { id, err: 'not built' };
      G.enterRoom(id, null, true, true); G.step(0.1);
      if (G.room !== Q) return { id, err: 'not entered' };
      const root = Q.group, C = Q.center || { x: 0, z: 0 };
      // (the room camera's side: faces turned away from it (undersides, the far walls' backs) are never seen)
      const cp = G.camera.position, look = [cp.x - C.x, cp.y - (C.y || 0), cp.z - C.z], ll = Math.hypot(...look); look[0] /= ll; look[1] /= ll; look[2] /= ll;
      root.updateMatrixWorld(true);
      const shown = (o) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === root) break; } return true; };
      const skin = (o) => { for (let p = o; p; p = p.parent) if (p.isSkinnedMesh || p.isBone) return true; return false; };
      // triangles: corners (world), normal, plane d, uv at the corners, material, mesh key
      const T = [];
      const V = G.hero.pos.constructor, a = new V(), b = new V(), c = new V(), e1 = new V(), e2 = new V(), n = new V();
      const M4 = G.camera.matrixWorld.constructor, im = new M4(), wm = new M4();
      let mk = 0;
      root.traverse((o) => {
        if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || o.userData.drawBatch || o.userData.shadowProxy || skin(o) || !shown(o)) return;
        const g = o.geometry, P0 = g?.attributes?.position; if (!P0) return;
        const UV = g.attributes.uv, I = g.index, nt = (I ? I.count : P0.count) / 3 | 0;
        const mats = [].concat(o.material);
        const matOf = (t) => { if (!Array.isArray(o.material)) return o.material; const gr = g.groups.find((q) => t * 3 >= q.start && t * 3 < q.start + q.count); return gr ? o.material[gr.materialIndex] : mats[0]; };
        const PT = g.userData.parts;   // (a Kit's merged mesh: where each piece's indices start)
        const partOf = (t) => { if (!PT) return ''; let lo = 0, hi = PT.length - 1; while (lo < hi) { const md = (lo + hi + 1) >> 1; if (PT[md] <= t * 3) lo = md; else hi = md - 1; } return ' part ' + lo; };
        const insts = o.isInstancedMesh ? o.count : 1;
        if (nt * insts > 400000) return;
        for (let k = 0; k < insts; k++) {
          if (o.isInstancedMesh) { o.getMatrixAt(k, im); wm.multiplyMatrices(o.matrixWorld, im); } else wm.copy(o.matrixWorld);
          const key = mk++;
          for (let t = 0; t < nt; t++) {
            const m = matOf(t); if (!m || m.visible === false || m.colorWrite === false || (m.transparent && (m.opacity ?? 1) < 0.02)) continue;
            if (m.polygonOffset && (m.polygonOffsetFactor || 0) <= -1) continue;
            const vi = [0, 1, 2].map((j) => (I ? I.getX(t * 3 + j) : t * 3 + j));
            a.fromBufferAttribute(P0, vi[0]).applyMatrix4(wm); b.fromBufferAttribute(P0, vi[1]).applyMatrix4(wm); c.fromBufferAttribute(P0, vi[2]).applyMatrix4(wm);
            e1.subVectors(b, a); e2.subVectors(c, a); n.crossVectors(e1, e2); const ar = n.length() / 2; if (ar < 2e-4) continue; n.normalize();
            const sides = m.side === 2 ? [1, -1] : [m.side === 1 ? -1 : 1];
            for (const s of sides) {
              const nx = n.x * s, ny = n.y * s, nz = n.z * s;
              if (nx * look[0] + ny * look[1] + nz * look[2] < 0.05) continue;
              T.push({ p: [[a.x, a.y, a.z], [b.x, b.y, b.z], [c.x, c.y, c.z]], n: [nx, ny, nz], d: nx * a.x + ny * a.y + nz * a.z, ar,
                uv: UV ? vi.map((v) => [UV.getX(v), UV.getY(v)]) : null, m, map: m.map?.uuid || null, key, name: (o.name || o.parent?.name || o.type) + partOf(t) + ' ' + (m.map ? 'map' : '#' + (m.color?.getHexString?.() || '?')) });
            }
          }
        }
      });
      // in-plane 2D frame per normal; clip of two triangles (convex) in it
      const basis = (nn) => { const u = Math.abs(nn[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const x = [u[1] * nn[2] - u[2] * nn[1], u[2] * nn[0] - u[0] * nn[2], u[0] * nn[1] - u[1] * nn[0]]; const l = Math.hypot(...x); x[0] /= l; x[1] /= l; x[2] /= l; const y = [nn[1] * x[2] - nn[2] * x[1], nn[2] * x[0] - nn[0] * x[2], nn[0] * x[1] - nn[1] * x[0]]; return [x, y]; };
      const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const area2 = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length]; s += x1 * y2 - x2 * y1; } return s / 2; };
      const clip = (A, B) => {
        let out = area2(A) < 0 ? [...A].reverse() : A; const Cc = area2(B) < 0 ? [...B].reverse() : B;
        for (let i = 0; i < Cc.length && out.length; i++) {
          const [ax, ay] = Cc[i], [bx, by] = Cc[(i + 1) % Cc.length], side = ([x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax), inp = out; out = [];
          for (let j = 0; j < inp.length; j++) { const P1 = inp[j], P2 = inp[(j + 1) % inp.length], s1 = side(P1), s2 = side(P2);
            if (s1 >= 0) out.push(P1); if ((s1 >= 0) !== (s2 >= 0)) { const t = s1 / (s1 - s2); out.push([P1[0] + (P2[0] - P1[0]) * t, P1[1] + (P2[1] - P1[1]) * t]); } }
        }
        return out;
      };
      // the uv of a point of a triangle's plane (barycentric, extended past its edges)
      const uvAt = (tr, q2, X, Y) => {
        const P = tr.p.map((p) => [dot(p, X), dot(p, Y)]), [x0, y0] = P[0], [x1, y1] = P[1], [x2, y2] = P[2];
        const den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); if (Math.abs(den) < 1e-12) return null;
        const l0 = ((y1 - y2) * (q2[0] - x2) + (x2 - x1) * (q2[1] - y2)) / den, l1 = ((y2 - y0) * (q2[0] - x2) + (x0 - x2) * (q2[1] - y2)) / den, l2 = 1 - l0 - l1;
        return [tr.uv[0][0] * l0 + tr.uv[1][0] * l1 + tr.uv[2][0] * l2, tr.uv[0][1] * l0 + tr.uv[1][1] * l1 + tr.uv[2][1] * l2];
      };
      const fr = (v) => { const f = v - Math.floor(v); return Math.min(f, 1 - f); };
      // buckets by facing (1/100) and plane (1 mm); pairs within 0.5 mm from this and the next bucket
      const B = new Map(), kq = (t) => `${Math.round(t.n[0] * 100)},${Math.round(t.n[1] * 100)},${Math.round(t.n[2] * 100)}`;
      for (const t of T) { const k = kq(t) + '|' + Math.round(t.d * 1000); let L = B.get(k); if (!L) B.set(k, (L = [])); L.push(t); }
      const pairs = new Map(); let seamLen = 0; const seams = [];
      for (const [k, L] of B) {
        const [nk, dk] = k.split('|'), L2 = [...L, ...(B.get(nk + '|' + (+dk + 1)) || [])];
        if (L2.length < 2) continue;
        const nn = L[0].n, [X, Y] = basis(nn);
        const P2 = L2.map((t) => t.p.map((p) => [dot(p, X), dot(p, Y)]));
        const bb = P2.map((P) => [Math.min(P[0][0], P[1][0], P[2][0]), Math.max(P[0][0], P[1][0], P[2][0]), Math.min(P[0][1], P[1][1], P[2][1]), Math.max(P[0][1], P[1][1], P[2][1])]);
        const ord = L2.map((t, i) => i).sort((i, j) => bb[i][0] - bb[j][0]);
        for (let ii = 0; ii < ord.length; ii++) for (let jj = ii + 1; jj < ord.length && bb[ord[jj]][0] <= bb[ord[ii]][1] + 0.001; jj++) {
          const i = ord[ii], j = ord[jj]; if (i >= L.length && j >= L.length) continue;
          const A = L2[i], Bt = L2[j]; if (Math.abs(A.d - Bt.d) > 0.0005) continue;
          if (bb[j][2] > bb[i][3] + 0.001 || bb[i][2] > bb[j][3] + 0.001) continue;
          const sameTex = A.m === Bt.m || (A.map && A.map === Bt.map);
          const ox = Math.min(bb[i][1], bb[j][1]) - Math.max(bb[i][0], bb[j][0]), oy = Math.min(bb[i][3], bb[j][3]) - Math.max(bb[i][2], bb[j][2]);
          if (ox > 0.02 && oy > 0.02) {
            const poly = clip(P2[i], P2[j]), ov = poly.length >= 3 ? Math.abs(area2(poly)) : 0;
            if (ov > 0.0004) {
              // do they look different there (another material, or the same texture at another place)?
              let differ = !sameTex;
              if (!differ && A.uv && Bt.uv) { const q = poly.reduce((s, p) => [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length], [0, 0]); const ua = uvAt(A, q, X, Y), ub = uvAt(Bt, q, X, Y); differ = !ua || !ub || fr(ua[0] - ub[0]) > 0.01 || fr(ua[1] - ub[1]) > 0.01; }
              if (differ) {
                const pk = [A.key, Bt.key].sort().join('-') + '|' + [A.name, Bt.name].sort().join('/');
                const q = poly[0], w = [X[0] * q[0] + Y[0] * q[1] + nn[0] * A.d, X[1] * q[0] + Y[1] * q[1] + nn[1] * A.d, X[2] * q[0] + Y[2] * q[1] + nn[2] * A.d];
                // (the overlap's middle, world, for the sight test below)
                const qc = poly.reduce((acc, p) => [acc[0] + p[0] / poly.length, acc[1] + p[1] / poly.length], [0, 0]), wc = [X[0] * qc[0] + Y[0] * qc[1] + nn[0] * A.d, X[1] * qc[0] + Y[1] * qc[1] + nn[1] * A.d, X[2] * qc[0] + Y[2] * qc[1] + nn[2] * A.d];
                const e = pairs.get(pk) || { pts: [], m2: 0, at: [+(w[0] - C.x).toFixed(2), +w[1].toFixed(2), +(w[2] - C.z).toFixed(2)], n: nn.map((v) => +v.toFixed(2)), a: A.name, b: Bt.name };
                e.m2 += ov; if (e.pts.length < 6) e.pts.push({ w: wc, n: nn, ov }); pairs.set(pk, e);
              }
            }
          }
          // (2) a floor's tile seam: one textured material, facing up, meeting edge to edge
          if (nn[1] > 0.99 && Math.abs(A.d) < 0.02 && A.ar > 0.5 && Bt.ar > 0.5 && sameTex && A.map && A.uv && Bt.uv && A.key === Bt.key) {
            for (let s = 0; s < 3; s++) {
              const p = P2[i][s], q = P2[i][(s + 1) % 3], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
              const PB = P2[j]; let on = false;
              for (let r2 = 0; r2 < 3 && !on; r2++) { const u = PB[r2], v = PB[(r2 + 1) % 3], dx = v[0] - u[0], dy = v[1] - u[1], L0 = dx * dx + dy * dy; if (L0 < 1e-8) continue; const t = ((mid[0] - u[0]) * dx + (mid[1] - u[1]) * dy) / L0; if (t < 0.02 || t > 0.98) continue; const ex = u[0] + dx * t - mid[0], ey = u[1] + dy * t - mid[1]; on = ex * ex + ey * ey < 1e-6; }
              if (!on) continue;
              const ua = uvAt(A, mid, X, Y), ub = uvAt(Bt, mid, X, Y);
              if (ua && ub && (fr(ua[0] - ub[0]) > 0.01 || fr(ua[1] - ub[1]) > 0.01)) { const len = Math.hypot(q[0] - p[0], q[1] - p[1]); seamLen += len; if (seams.length < 4) seams.push({ at: [+(mid[0]).toFixed(2), +(mid[1]).toFixed(2)], len: +len.toFixed(2) }); }
            }
          }
        }
      }
      // seen: a ray from just in front of an overlap toward the room camera (its direction: the camera is far off with a
      // long lens) leaves the room unblocked, from any of its first overlaps; a pair inside a solid or behind a wall is not
      const RC = new T3.Raycaster();
      const meshes = []; root.traverse((o) => { if (o.isMesh && shown(o) && !skin(o)) meshes.push(o); });
      const O = new V(), D = new V(look[0], look[1], look[2]);
      const seen = (e) => e.pts.some((p) => { O.set(p.w[0] + p.n[0] * 0.004, p.w[1] + p.n[1] * 0.004, p.w[2] + p.n[2] * 0.004); RC.set(O, D); RC.near = 0; RC.far = 60; return RC.intersectObjects(meshes, false).length === 0; });
      const big = [...pairs.values()].filter((e) => e.m2 >= 0.02);
      const fails = big.filter(seen).sort((x, y) => y.m2 - x.m2).map(({ pts, ...e }) => ({ ...e, m2: +e.m2.toFixed(3) }));
      const hidden = big.length - fails.length;
      const small = [...pairs.values()].filter((e) => e.m2 < 0.02).length;
      return { id, tris: T.length, fails, hidden, small, seamLen: +seamLen.toFixed(2), seams };
    }, id).catch((e) => ({ id, err: e.message.slice(0, 200) }));
    out.push(r);
    console.log('ROOM', JSON.stringify({ id: r.id, err: r.err, tris: r.tris, fail: r.fails?.length, hidden: r.hidden, m2: r.fails ? +r.fails.reduce((s, f) => s + f.m2, 0).toFixed(2) : 0, small: r.small, seamM: r.seamLen }));
  }
  await browser.close();
  return out;
}

const ids = process.env.ALL ? 'all' : process.env.ROOMS ? process.env.ROOMS.split(',') : GUARD;
const NEW = await run('', ids);
const bad = NEW.filter((r) => r.err);
check('(0) every room built and entered', !bad.length && NEW.length > 0, bad);
const fails = NEW.filter((r) => !KNOWN[r.id]).flatMap((r) => (r.fails || []).map((f) => ({ room: r.id, ...f })));
const over = NEW.filter((r) => KNOWN[r.id] && ((r.fails || []).reduce((s, f) => s + f.m2, 0) > KNOWN[r.id].m2 + 0.05 || r.seamLen > KNOWN[r.id].seam + 0.5)).map((r) => ({ room: r.id, m2: r.fails.reduce((s, f) => s + f.m2, 0), seam: r.seamLen }));
console.log('LISTED (known, not this order\'s)', JSON.stringify(NEW.filter((r) => KNOWN[r.id]).map((r) => ({ room: r.id, m2: +(r.fails || []).reduce((s, f) => s + f.m2, 0).toFixed(2), seam: r.seamLen, top: (r.fails || []).slice(0, 2) }))));
check('(1b) the rooms left as they were no worse than today', over.length === 0, over);
check(`(1) no two faces in one plane (0.5 mm) that look different overlap by ${FAIL_M2} m² or more (${NEW.length} rooms)`, fails.length === 0, fails.slice(0, 12));
const seams = NEW.filter((r) => !KNOWN[r.id] && r.seamLen >= SEAM_M).map((r) => ({ room: r.id, m: r.seamLen, at: r.seams }));
check(`(2) no floor whose tiles jump half a tile along a seam (${SEAM_M} m or more)`, seams.length === 0, seams);
if (!process.env.NOOLD) {
  const OLD = await run('&zfight1812=old&texround2312=old-rooms2', ['office', 'schoolpractice']);   // (with the office's tiles as they were: since TEXROUND-2312, 8289ccb29, every piece of its floor is laid in the room's own frame, so no seam can jump there with the switch either)
  const of = OLD.find((r) => r.id === 'office'), pr = OLD.find((r) => r.id === 'schoolpractice'), nw = NEW.find((r) => r.id === 'office') || (await run('', ['office']))[0];   // (today's floor beside the old one)
  console.log('INFO old', JSON.stringify(OLD.map((r) => ({ id: r.id, fail: r.fails?.length, seamM: r.seamLen, top: r.fails?.slice(0, 3) }))));
  check('(3) ?zfight1812=old: the Water Office\'s chequer jumps at its seams, today\'s floor does not, and the practice room\'s blocks fight their caps (the guard sees them)', of?.seamLen >= SEAM_M && nw?.seamLen < SEAM_M && (pr?.fails?.length || 0) > 0, { office: of?.seamLen, today: nw?.seamLen, practice: pr?.fails?.length });
}
process.exit(done() ? 1 : 0);
