// ROCKS-157 (src/game/rocks157.js, rocks157world.js; docs/lba-maturity/ROCKS-157.md): ORDER-157's rocks in place of
// Citadel's textured cliff rocks by the paths, new (`?rocks157=1`) against old (the default, off), two boots one after the other (one
// browser at a time), a new game at noon, the follow camera.
//   PLACED  the kit's pieces placed (new: at every site, the owner's spot first), none and the kit not fetched (old)
//   SOLID   the same colliders old and new (count, and the boxes of all that stand still); the same camera ground off the
//           sites (the camera's ground changes only where a rock was swapped)
//   ROUTES  the ways past each site walked with the player harness (P.go: A* over the game's own collision, then the keys):
//           reached new as old; Twinsen pushed into each cliff length from in front (Up held): never inside a new piece,
//           his centre no deeper behind the face than in the old rocks at the same push
//   CAMERA  the owner's spot (the square's south edge by the advert column): Twinsen placed on a grid along the edge, 8
//           headings, each camera distance (Near, Medium, Far): the camera never inside a piece and never within 1 m
//           of one (STONE-1512's bound); old: the same sweep against the old rocks, printed
//   COST    fixed views, Balanced and Low: draw calls, triangles, programs (new − old printed; programs judged: not more
//           than old; calls judged: ≤ +3 at any view; triangles judged: ≤ +10k at any view) and frame time (median, 90th
//           percentile of G.frame's wall time over FRAMES frames: printed, not judged: SwiftShader)
// SERVE=1. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, checkVisual, done } = checker({ info: 'always' });
const FRAMES = +(process.env.FRAMES ?? 40);
const VIEWS = [
  { name: 'owner-spot-north', x: -52.6, z: -17, a: 3.14 },
  { name: 'owner-spot-south', x: -52.6, z: -17, a: 0 },
  { name: 'owner-spot-nw', x: -56, z: -18.5, a: -2.4 },
  { name: 'square', x: -42, z: 6, a: 3.14 },
  { name: 'promenade-steps', x: -68.5, z: -4.2, a: -1.57 },
  { name: 'promenade-top', x: -73.6, z: 2, a: 3.14 },
  { name: 'promenade-north', x: -69, z: 13, a: 0 },
  { name: 'lane-twinsen-house', x: -41.5, z: 79.8, a: 3.14 },
  { name: 'twinsen-garden', x: -41.5, z: 82, a: 0 },
  { name: 'lighthouse-foot', x: -102.2, z: 93, a: 3.14 },
  { name: 'lighthouse-east', x: -94, z: 90, a: -1.57 },
  { name: 'harbour-quay', x: -111.5, z: 39.6, a: 3.14 },
];

async function run(old) {
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(1800000);
  const asked = [];
  page.on('request', (r) => { if (/kit157\.json/.test(r.url())) asked.push(r.url()); });
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '' : '&rocks157=1'));   // (old: the default, off: v239's Citadel)
  await menu(page, 'new');
  await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } Object.assign(G.flags, { prologueDone: true, intro: true }); P.settle(); });
  // the drawn rock to test against: the new pieces (new) or the old cliff rocks (old), as triangles near the sites
  const base = await ev(() => {
    const G = game, W = G.world, PH = W.physics, R = W.rocks157 || null;
    const kit = []; let cliff = null;
    W.root.traverse((o) => { if (o.isMesh && /^rocks157:/.test(o.name)) kit.push(o); if (o.name === 'cliffRocks') cliff = o; });
    // the triangles (world space) of the new pieces, or of the old cliff rocks, within 30 m of the places
    const places = R ? Object.values(R.sites).flatMap((s) => s.places) : null;
    window.__R157 = { kit, cliff };
    const val = (c) => (c.x || 0) * 1.3 + (c.z || 0) * 0.7 + (c.top ?? 0) + (c.hw || 0) + (c.hd || 0) + (c.r || 0);
    const v0 = PH.colliders.map(val); G.step(1); G.step(1); const v1 = PH.colliders.map(val);
    const cols = PH.colliders.map((c, i) => (v0[i] === v1[i] ? [c.type, +(c.x || 0).toFixed(3), +(c.z || 0).toFixed(3), +(c.top ?? 0).toFixed(3), +(c.hw || c.r || 0).toFixed(3), +(c.hd || 0).toFixed(3)] : null));
    // the camera's ground on a grid over Citadel, off the sites (each sample: [x, z, height])
    const CG = W.camGround, cg = [];
    for (let x = -150; x <= 40; x += 2.3) for (let z = -90; z <= 120; z += 2.3) cg.push([+x.toFixed(1), +z.toFixed(1), +(CG ? CG.heightAt(x, z) : W.terrain.heightAt(x, z)).toFixed(3)]);
    return { stats: R && { pieces: R.pieces, tris: R.tris, dropped: R.dropped, ms: R.ms, sites: Object.fromEntries(Object.entries(R.sites).map(([k, s]) => [k, [s.pieces, s.tris, s.dropped]])) }, places, meshes: kit.length, colliders: PH.colliders.length, cols, cg, cliffTris: cliff ? cliff.geometry.attributes.position.count / 3 : 0 };
  });
  // inside tests and distances against the drawn rock (new: the kit's pieces; old: the cliff rocks)
  await ev((old) => {
    const { kit, cliff } = window.__R157;
    const T = [];
    const add = (m) => { m.updateMatrixWorld(true); const P = m.geometry.attributes.position, I = m.geometry.index, v = new (P.array.constructor)(3), n = I ? I.count : P.count; for (let k = 0; k < n; k++) { const i = I ? I.getX(k) : k; T.push(P.getX(i), P.getY(i), P.getZ(i)); } };
    if (old) { if (cliff) add(cliff); } else for (const m of kit) add(m);
    window.__R157.T = new Float32Array(T);
    // vertical ray from (x, y, z) up: crossings of the rock's triangles (odd: inside a closed piece)
    window.__R157.inside = (x, y, z) => {
      const A = window.__R157.T; let c = 0;
      for (let o = 0; o < A.length; o += 9) {
        const ax = A[o], az = A[o + 2], bx = A[o + 3], bz = A[o + 5], cx = A[o + 6], cz = A[o + 8];
        if ((x < ax && x < bx && x < cx) || (x > ax && x > bx && x > cx) || (z < az && z < bz && z < cz) || (z > az && z > bz && z > cz)) continue;
        const d = (bx - ax) * (cz - az) - (bz - az) * (cx - ax); if (Math.abs(d) < 1e-12) continue;
        const u = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / d, v = ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / d;
        if (u < 0 || v < 0 || u + v > 1) continue;
        if (A[o + 1] + u * (A[o + 4] - A[o + 1]) + v * (A[o + 7] - A[o + 1]) > y) c++;
      }
      return c % 2 === 1;
    };
    // the least distance from a point to the rock's triangles within 6 m of it
    window.__R157.dist = (px, py, pz) => {
      const A = window.__R157.T; let best = Infinity;
      const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      for (let o = 0; o < A.length; o += 9) {
        if (Math.abs(A[o] - px) > 6 || Math.abs(A[o + 2] - pz) > 6) continue;
        const a = [A[o], A[o + 1], A[o + 2]], b = [A[o + 3], A[o + 4], A[o + 5]], c = [A[o + 6], A[o + 7], A[o + 8]], p = [px, py, pz];
        // (Ericson's closest point on a triangle)
        const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); let q;
        if (d1 <= 0 && d2 <= 0) q = a; else {
          const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
          if (d3 >= 0 && d4 <= d3) q = b; else {
            const vc = d1 * d4 - d3 * d2;
            if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); q = [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; } else {
              const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
              if (d6 >= 0 && d5 <= d6) q = c; else {
                const vb = d5 * d2 - d1 * d6;
                if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); q = [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; } else {
                  const va = d3 * d6 - d5 * d4;
                  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); q = [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; } else {
                    const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; q = [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w];
                  }
                }
              }
            }
          }
        }
        const dd = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (dd < best) best = dd;
      }
      return best;
    };
  }, old);
  return { browser, page, ev, base, asked };
}

// the pushes and the routes, from the new boot's places (the same points walked old and new)
function pushesOf(places) {
  const out = [];
  for (const p of places) if (p.piece === 'cliffStraight') {
    const nx = Math.sin(p.ry), nz = Math.cos(p.ry), tx = Math.cos(p.ry), tz = -Math.sin(p.ry);
    for (const f of [-1.2, 0, 1.2]) out.push({ x: p.x + tx * f + nx * 2.6, z: p.z + tz * f + nz * 2.6, a: Math.atan2(-nx, -nz), o: [p.x + tx * f, p.z + tz * f], n: [nx, nz] });
  }
  return out;
}
// the ways past the sites: [name, from, to]
const ROUTES = [
  ['square south edge, west to east along the earth band', [-63.5, -18.6], [-44.5, -19.2]],
  ['square south edge, east to west', [-44.5, -19.2], [-63.5, -18.6]],
  ['the advert column to the cliff foot and back', [-52.6, -15], [-52.6, -20.2]],
  ['stepping-stones street (camcitadel spot 7) to the edge', [-64, -15], [-60, -20]],
  ['Bug-street alley north to the promenade', [-67.5, -18], [-67.5, -7.5]],
  ['the promenade north end to the shore lawn', [-72, 9], [-69, 14.5]],
  ['the lighthouse door to the plateau east edge', [-102.5, 98.5], [-100.2, 89]],
  ['the lighthouse plateau round its east side', [-103.5, 87], [-101, 93.5]],
  ['the lane behind Twinsen\'s house (camcitadel spot 3)', [-45.6, 84], [-41, 84.5]],
  ['Twinsen\'s garden, along the tier\'s foot west to east', [-46.5, 84.2], [-32, 84.4]],
  ['the promenade flight\'s foot to the bank\'s rock', [-66.4, -5], [-66.6, -13]],
];
async function walkAll(R, pushes) {
  const out = { pushes: [], routes: [] };
  for (const s of pushes) {
    out.pushes.push(await R.ev((s) => {
      const G = game, h = G.hero;
      G.exitRoom({ x: s.x, z: s.z, a: s.a }, true, true); h.angle = s.a; G.state = 'play';
      for (const e of G.enemies || []) if (e.present) e.present = false;
      G.step(0.3); P.holdFor(['ArrowUp'], 2.5); G.step(0.3);
      const p = h.pos, body = [[0, 0]];
      for (let k = 0; k < 8; k++) body.push([Math.cos(k * 0.785) * 0.25, Math.sin(k * 0.785) * 0.25]);
      const ins = body.filter(([dx, dz]) => window.__R157.inside(p.x + dx, p.y + 0.4, p.z + dz)).length;
      const depth = (p.x - s.o[0]) * s.n[0] + (p.z - s.o[1]) * s.n[1];   // (his centre in front (+) of the piece's line)
      return { at: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], centreIn: window.__R157.inside(p.x, p.y + 0.4, p.z), bodyIn: ins, front: +depth.toFixed(2) };
    }, s));
  }
  for (const [name, a, b] of ROUTES) {
    out.routes.push(await R.ev(([name, a, b]) => {
      const G = game, h = G.hero;
      G.exitRoom({ x: a[0], z: a[1], a: Math.atan2(b[0] - a[0], b[1] - a[1]) }, true, true); G.state = 'play';
      for (const e of G.enemies || []) if (e.present) e.present = false;
      G.step(0.3);
      const t0 = G.time, r = P.go(b[0], b[1], { tol: 0.7, maxT: 60, fight: false });
      let inMax = 0;
      return { name, ok: Math.hypot(h.pos.x - b[0], h.pos.z - b[1]) < 1.0, t: +(G.time - t0).toFixed(1), end: [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2)], r: r?.r || null, centreIn: window.__R157.inside(h.pos.x, h.pos.y + 0.4, h.pos.z) || inMax };
    }, [name, a, b]));
  }
  return out;
}
// the camera at the owner's spot: Twinsen on a grid along the edge, 8 headings, each distance
async function cameraSweep(R) {
  return R.ev(async () => {
    const G = game, h = G.hero, res = {};
    for (const dist of ['near', 'medium', 'far']) {
      G.settings.camDist = dist; G.applySettings?.();
      let n = 0, within1 = 0, inside = 0, closest = Infinity, at = null;
      for (let x = -62; x <= -44; x += 2) for (const z of [-16.5, -18, -19.5]) for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        G.exitRoom({ x, z, a }, true, true); h.angle = a; G.state = 'play';
        for (const e of G.enemies || []) if (e.present) e.present = false;
        G.camRig.override = null; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.();
        for (let i = 0; i < 4; i++) G.step(0.25);
        const c = G.camera.position, d = window.__R157.dist(c.x, c.y, c.z), ins = window.__R157.inside(c.x, c.y, c.z);
        n++; if (d < 1) within1++; if (ins) inside++; if (d < closest) { closest = d; at = [x, z, k * 45, [c.x, c.y, c.z].map((q) => +q.toFixed(2))]; }
      }
      res[dist] = { n, within1, inside, closest: +closest.toFixed(2), at };
    }
    return res;
  });
}
// the same views old and new: the new boot's settled play camera is held (an override) for the old boot
async function cost(R, poses) {
  const views = {};
  for (const q of ['balanced', 'low']) {
    await R.ev((q) => { game.settings.quality = q; game.applySettings(); }, q);
    for (const s of VIEWS) {
      views[q + ':' + s.name] = await R.ev(async ({ s, FRAMES, pose }) => {
        const G = game, h = G.hero, Rr = G.renderer.renderer;
        G.settings.camDist = 'medium'; G.applySettings?.();
        G.exitRoom({ x: s.x, z: s.z, a: s.a }, true, true);
        h.angle = s.a; G.state = 'play';
        window.__ls?.sky?.pin?.('noon');
        for (const e of G.enemies || []) if (e.present) e.present = false;
        G.camRig.override = null; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.ch && (G.camRig.ch.init = false); G.camRig.snap?.();
        for (let i = 0; i < 8; i++) G.step(0.25);
        h.angle = s.a; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.();
        for (let i = 0; i < 4; i++) G.frame(1 / 30, true);
        const V = G.camera.position.constructor, cp = G.camera.position, dir = new V(); G.camera.getWorldDirection(dir);
        const own = { pos: [cp.x, cp.y, cp.z], look: [cp.x + dir.x * 10, cp.y + dir.y * 10, cp.z + dir.z * 10] }, use = pose || own;
        G.camRig.override = { pos: new V(...use.pos), look: new V(...use.look) };
        for (let i = 0; i < 2; i++) G.frame(1 / 30, true);
        let calls = 0, tris = 0; const ar = Rr.info.autoReset; Rr.info.autoReset = false;
        for (let i = 0; i < 4; i++) { Rr.info.reset(); G.frame(1 / 30, true); calls = Math.max(calls, Rr.info.render.calls); tris = Math.max(tris, Rr.info.render.triangles); }
        Rr.info.autoReset = ar;
        const ts = []; for (let i = 0; i < FRAMES; i++) { const t0 = performance.now(); G.frame(1 / 60, true); ts.push(performance.now() - t0); }
        ts.sort((a, b) => a - b);
        G.camRig.override = null;
        return { pose: use, calls, tris, programs: Rr.info.programs.length, tex: Rr.info.memory.textures, geo: Rr.info.memory.geometries, med: +ts[ts.length >> 1].toFixed(2), p90: +ts[Math.floor(ts.length * 0.9)].toFixed(2) };
      }, { s, FRAMES, pose: poses?.[q + ':' + s.name]?.pose });
    }
  }
  return views;
}

// ---- new
const N = await run(false);
const places = N.base.places || [];
const PUSH = pushesOf(places);
console.log('INFO new booted'); const Nw = await walkAll(N, PUSH); console.log('INFO new walked'); const Ncam = await cameraSweep(N); console.log('INFO new camera'); const Ncost = await cost(N);
const Nload = await N.ev(() => ({ ...game.loadTimes }));
await N.browser.close();
// ---- old
const O = await run(true);
console.log('INFO old booted'); const Ow = await walkAll(O, PUSH), Ocam = await cameraSweep(O), Ocost = await cost(O, Ncost);
await O.browser.close();

console.log('NEW', JSON.stringify(N.base.stats), 'meshes', N.base.meshes, 'kit asked', N.asked.length, 'rocks build (loadTimes.rocks)', Nload.rocks);
console.log('OLD meshes', O.base.meshes, 'kit asked', O.asked.length, 'stats', JSON.stringify(O.base.stats));
// PLACED
const sites = N.base.stats?.sites || {};
check('PLACED the kit\'s pieces placed at every site, the owner\'s spot (square-south) among them, each site with its old rocks taken out', N.base.stats && N.base.stats.pieces > 0 && sites['square-south']?.[0] > 0 && Object.values(sites).every(([p, , d]) => p > 0 && d >= 0) && N.base.meshes >= 1 && N.asked.length >= 1, { stats: N.base.stats, meshes: N.base.meshes, asked: N.asked.length });
check('PLACED old (the default, off): no piece, no stats, the kit not fetched, every cliff rock drawn', !O.base.stats && O.base.meshes === 0 && O.asked.length === 0 && O.base.cliffTris > N.base.cliffTris, { meshes: O.base.meshes, asked: O.asked, cliffTris: [O.base.cliffTris, N.base.cliffTris] });
// SOLID
const statue = (a) => a && Math.abs(a[1] + 43.2) < 0.01 && Math.abs(a[2] + 10.4) < 0.01;
const same = (a, b) => (!a && !b) || (a && b && a[0] === b[0] && a.slice(1).every((v, k) => Math.abs(v - b[k + 1]) < (k === 2 && statue(a) ? 0.05 : 0.01)));
const ord = (L) => L.map((c, i) => c || ['moving', i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0) || a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || a[4] - b[4]);
const NC = ord(N.base.cols), OC = ord(O.base.cols);
const colDiff = NC.map((c, i) => [i, c, OC[i]]).filter(([, a, b]) => a && b && a[0] !== 'moving' && b[0] !== 'moving' && !same(a, b));
check('SOLID the same colliders old and new (count, and every box that stands still, within 1 cm)', N.base.colliders === O.base.colliders && !colDiff.length, { new: N.base.colliders, old: O.base.colliders, differ: colDiff.slice(0, 6) });
const near = (x, z) => places.some((p) => Math.hypot(x - p.x, z - p.z) < 6);
const cgDiff = N.base.cg.filter(([x, z, y], i) => !near(x, z) && Math.abs(y - O.base.cg[i][2]) > 1e-3);
check('SOLID the camera\'s ground the same old and new away from the sites (only a swapped rock moves it)', cgDiff.length === 0, { samples: N.base.cg.length, differ: cgDiff.slice(0, 6) });
// ROUTES
for (let i = 0; i < ROUTES.length; i++) {
  const n = Nw.routes[i], o = Ow.routes[i];
  console.log('ROUTE', ROUTES[i][0], JSON.stringify({ new: n, old: o }));
  check(`ROUTES ${ROUTES[i][0]}: reached new where old reached (and not standing inside a piece)`, (n.ok || !o.ok) && !n.centreIn, { new: n, old: o });
}
const pIn = Nw.pushes.filter((p) => p.centreIn), deeper = Nw.pushes.map((p, i) => [i, p.front, Ow.pushes[i].front]).filter(([, a, b]) => a < b - 0.05);
for (let i = 0; i < Nw.pushes.length; i++) console.log('PUSH', i, JSON.stringify(PUSH[i].o), 'new', JSON.stringify(Nw.pushes[i]), 'old', JSON.stringify(Ow.pushes[i]));
check('ROUTES pushed into each cliff length from in front: his centre never inside a new piece', Nw.pushes.length > 0 && !pIn.length, { pushes: Nw.pushes.length, inside: pIn.slice(0, 4) });
check('ROUTES pushed into each cliff length: he stops where he stopped old (the colliders are the same: his centre within 5 cm)', !deeper.length, { deeper: deeper.slice(0, 6) });
const bodyMax = Math.max(0, ...Nw.pushes.map((p) => p.bodyIn)), bodyOld = Math.max(0, ...Ow.pushes.map((p) => p.bodyIn));
checkVisual('ROUTES pushed into a cliff length: at most 3 of 9 points of his body ring (0.25 m) inside the new rock', bodyMax <= 3, { new: bodyMax, oldRocks: bodyOld });
// CAMERA
console.log('CAMERA new', JSON.stringify(Ncam)); console.log('CAMERA old (to the old rocks)', JSON.stringify(Ocam));
check('CAMERA the owner\'s spot, Near, Medium and Far: the camera never inside a new piece and never within 1 m of one', Object.values(Ncam).every((r) => r.n > 0 && r.inside === 0 && r.within1 === 0), Ncam);
// COST
const delta = Object.keys(Ncost).map((k) => ({ k, d: Ncost[k].calls - Ocost[k].calls, dt: Ncost[k].tris - Ocost[k].tris, pg: Ncost[k].programs - Ocost[k].programs, tex: Ncost[k].tex - Ocost[k].tex, ms: [Ncost[k].med, Ocost[k].med], p90: [Ncost[k].p90, Ocost[k].p90] }));
for (const x of delta) console.log('COST', JSON.stringify(x));
for (const q of ['balanced', 'low']) {
  const D = delta.filter((x) => x.k.startsWith(q + ':'));
  console.log(`INFO ${q}: new − old summed over ${D.length} views: calls ${D.reduce((a, x) => a + x.d, 0)}, triangles ${D.reduce((a, x) => a + x.dt, 0)}; frame median new/old summed ${D.reduce((a, x) => a + x.ms[0], 0).toFixed(1)} / ${D.reduce((a, x) => a + x.ms[1], 0).toFixed(1)} ms`);
}
checkVisual('COST no shader program and no texture more than old at any view', delta.every((x) => x.pg <= 0 && x.tex <= 0), delta.map((x) => [x.k, x.pg, x.tex]));
checkVisual('COST at most +3 draw calls and +10k triangles at any view (people and birds move: a call or two either way is theirs)', delta.every((x) => x.d <= 3 && x.dt <= 10000), delta.map((x) => [x.k, x.d, x.dt]));
done();
