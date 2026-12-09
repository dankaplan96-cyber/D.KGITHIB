// PERF-167 B (H2): the main pass's draw calls looking across the town from up top. On the user's GTX 1050 the
// plateau's render submission was 8.2 ms of a 14.7 ms p95 (616 calls); the street's worst view draws ~310 main calls,
// the plateau / depot / station worst views ~455–503. Counts only (three.js's renderBufferDirect calls, by pass), so the
// shared machine's load does not matter. Automated runtime only (SwiftShader): draw counts, never GPU times.
//
// Twinsen at each place faces 8 headings, the play camera (Follow) behind him; 4 frames counted per heading after 40
// settling frames. Per place: main draws, shadow + post draws, triangles per heading, and the worst heading's draws by
// owner (people, enemies, instanced, draw batches, far batches, plain meshes); its plain meshes by name and by the reason
// they are not in a batch (drawbatch.js explain), with their distance from the camera (near ≤ 60 m / far).
// The depot is counted in its fight (the watch hostile), as ORDER-84 played it.
//   node tests/draws-up-top.mjs            High chosen by hand; SERVE=1 serves this checkout
//   Q=medium  another preset · PLACES=plateau,depot  only those · NOFAR=1  far batches off (drawbatch.js FAR: the "before")
//   UPTOP_MAX=<n>  the threshold (default below) · JSON=<file>  writes the numbers
// PASS: the worst up-top view (plateau, depot, station) ≤ UPTOP_MAX main draws, and no place's worst view more than
// before (the street and the lane: their near cells are untouched).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const E = process.env, PLACES = (E.PLACES || 'street,lane,plateau,depot,station').split(','), Q = E.Q || 'high';
// (the before, first: this suite with NOFAR=1 on perf167ab after the 28.11 merge, High: street 309.5, lane 278, plateau
//  472, depot 502, station 490. With the far batches: 305.5, 277, 453, 484, 470.5. UPTOP_MAX is a regression guard at
//  that level, not the goal: PERF-167's ~310 was not reached — PERF-167AB.md says what stands in the way)
// (9.12, approved by the user: the ceilings restated to the worst of two runs of this suite as it stands, far batches on,
//  after PERF-RESEARCH-613 §12 (Citadel's lifts built with the town) and §13 (the lamps' glass back in its batches), +2 as
//  before: street 316.5 / 316, lane 294 / 294, plateau 481 / 480, depot 510 / 511.5, station 495.5 / 496; UPTOP_MAX the
//  worst up-top view, the depot's 511.5, + 2, as 484 → 486 was. What raised them since 28.11 (PERF-RESEARCH-613 §12, by
//  release): the moving parts of Citadel's two lifts (LIFTS-69: deck, rope, wheel, gates, levers' handles, drawn alone as
//  they move), the townspeople added since 28.11 (Zed, Gleb, Amos, Felix, Tosk, the sleepers' Zzz sprites), the boat
//  stage, the cart stops. The lamps' glass by day (LAMPDAY-289) is folded again by §13: none of it left)
const UPTOP_MAX = +(E.UPTOP_MAX || 513.5), BEFORE = { street: 316.5, lane: 294, plateau: 481, depot: 511.5, station: 496 };
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch({ width: 1280, height: 720 });
await page.addInitScript((q) => { try { if (!localStorage.getItem('dut_init')) { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: q, qPicked: true, qv: 4, v: 2, fps: 'auto' })); localStorage.setItem('dut_init', '1'); } } catch {} }, Q);
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (E.NOFAR ? '&nofarbatch' : '') + (E.QUERY || ''));
await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
await ev(async () => { window.__DB = await import('/src/engine/drawbatch.js'); });
if (E.FARFORCE) await ev(() => { game.drawBatch.farOk = () => true; });   // (a probe's upper bound: the far batches whatever the distance detail)
const all = {};
for (const place of PLACES) {
  const r = await ev((place) => {
    const G = game, SP = { street: [-42, 2], lane: [-43.5, 61.5], plateau: [-46, -57], depot: [-75, -68.5], station: [-40, -62] }, [sx, sz] = SP[place];
    G.exitRoom({ x: sx, z: sz, a: 0 }, true, true); G.bench.setCamera('follow'); G.bench.camera(); G.state = 'play';
    if (place === 'depot') { G.flags.c1_depotWarned = true; G.story.depot?.goHostile?.(); }
    const h = G.hero, RD = G.renderer.renderer, rbd = RD.renderBufferDirect, cam = G.camera, P = new (cam.position.constructor)();
    const owner = new Map(); for (const n of G.npcs) if (n.rig?.root) owner.set(n.rig.root, 'person'); for (const e of G.enemies) if (e.rig?.root) owner.set(e.rig.root, 'enemy'); if (h.rig?.root) owner.set(h.rig.root, 'hero');
    const ownerOf = (o) => { if (o.userData?.farBatch) return 'farbatch'; if (o.userData?.drawBatch) return 'drawbatch'; for (let x = o; x; x = x.parent) { const k = owner.get(x); if (k) return k; } if (o.isInstancedMesh) return 'instanced'; if (o.isBatchedMesh) return 'batched'; return 'mesh'; };
    let cur = null;
    RD.renderBufferDirect = function (c, scene, geo, mat, obj) {
      if (cur) {
        const pass = c.isOrthographicCamera ? 'S' : 'M', ow = ownerOf(obj), k = pass + ':' + ow; cur.d[k] = (cur.d[k] || 0) + 1; cur[pass]++;
        if (pass === 'M' && ow === 'mesh') {
          let x = obj, nm = ''; for (let i = 0; x && i < 3; i++, x = x.parent) if (x.name) { nm = x.name; break; }
          const why = window.__DB.explain(obj, G.room?.group || G.world.root);
          if (!obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
          P.copy(obj.geometry.boundingSphere.center).applyMatrix4(obj.matrixWorld);
          const far = P.distanceTo(cam.position) - obj.geometry.boundingSphere.radius * obj.matrixWorld.getMaxScaleOnAxis() > 60 ? 'far' : 'near';
          const kk = (nm || '(unnamed)') + ' — ' + why + ' [' + far + ']'; cur.names[kk] = (cur.names[kk] || 0) + 1;
          cur.why[why.replace(/ \(.*\)/, '')] = (cur.why[why.replace(/ \(.*\)/, '')] || 0) + 1;
        }
      }
      return rbd.apply(this, arguments);
    };
    const out = [];
    try {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4; h.angle = a; h.vel.set(0, 0); G.camRig.yaw = a + Math.PI; G.camRig.snap?.();
        for (let i = 0; i < 40; i++) { h.angle = a; G.doorCool = 1; if (place === 'depot') { h.hp = h.maxHp; h.dead = false; } G.frame(1 / 60, i % 4 === 0); }
        cur = { d: {}, names: {}, why: {}, M: 0, S: 0 }; const t0 = RD.info.render.triangles;
        const N = 4; for (let i = 0; i < N; i++) { h.angle = a; G.frame(1 / 60, true); }
        const tri = (RD.info.render.triangles - t0) / N, c = cur; cur = null;
        const d = cam.getWorldDirection(new (cam.position.constructor)()); const hd = Math.round(((Math.atan2(d.x, d.z) * 180 / Math.PI) + 360) % 360);
        out.push({ k, hd, M: c.M / N, S: c.S / N, tri: Math.round(tri), d: Object.fromEntries(Object.entries(c.d).map(([x, v]) => [x, v / N])), why: Object.fromEntries(Object.entries(c.why).map(([x, v]) => [x, v / N])), names: Object.entries(c.names).sort((a, b) => b[1] - a[1]).slice(0, 16).map(([x, v]) => (v / N) + ' ' + x) });
      }
    } finally { RD.renderBufferDirect = rbd; }
    return out;
  }, place);
  all[place] = r;
  // the picture A/B at the worst heading: the same frame drawn with the far batches off and on (nothing else moves:
  // the game's clock stands; renderer.render only), every pixel of the canvas compared
  if (!E.NOFAR && !E.NOAB) {
    const worst = r.reduce((a, b) => (b.M > a.M ? b : a));
    r.ab = await ev(async (k) => {
      const G = game, h = G.hero, gl = G.renderer.renderer.getContext(), { FAR } = window.__DB;
      const a = k * Math.PI / 4; h.angle = a; h.vel.set(0, 0); G.camRig.yaw = a + Math.PI; G.camRig.snap?.();
      for (let i = 0; i < 40; i++) { h.angle = a; G.doorCool = 1; h.hp = h.maxHp; h.dead = false; G.frame(1 / 60, i % 4 === 0); }
      G.frame(1 / 60, true);
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, shot = () => { G.renderer.render(); const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
      FAR.off = true; shot(); const A0 = shot(); FAR.off = false; shot(); const B = shot(); const A1 = (FAR.off = true, shot()); FAR.off = false; G.renderer.render();
      // (A0 and A1: the same picture twice with the far batches off — what changes between two draws of one frame by itself)
      const cmp = (X, Y) => { let n = 0, n16 = 0, x0 = W, y0 = H, x1 = -1, y1 = -1; const pts = [];
        for (let i = 0; i < W * H; i++) { const d = Math.max(Math.abs(X[i * 4] - Y[i * 4]), Math.abs(X[i * 4 + 1] - Y[i * 4 + 1]), Math.abs(X[i * 4 + 2] - Y[i * 4 + 2]));
          if (d > 2) { n++; if (d > 16) n16++; const x = i % W, y = H - 1 - Math.floor(i / W); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (pts.length < 6 && d > 16) pts.push([x, y, d]); } }
        return { changed: n, over16: n16, pct: +(100 * n / (W * H)).toFixed(4), box: n ? [x0, y0, x1, y1] : null, pts }; };
      const st = Object.values(G.drawBatch.stats()).reduce((s, x) => ({ far: s.far + (x.far || 0), farShown: s.farShown + (x.farShown || 0), farPieces: s.farPieces + (x.farPieces || 0), farVerts: s.farVerts + (x.farVerts || 0) }), { far: 0, farShown: 0, farPieces: 0, farVerts: 0 });
      return { size: [W, H], farVsNot: cmp(A0, B), noise: cmp(A0, A1), far: st };
    }, worst.k);
    console.log(`PIXELS ${place} worst heading ${worst.hd}°: far batches on vs off — ${JSON.stringify(r.ab.farVsNot)} · same frame twice (noise) ${JSON.stringify(r.ab.noise)} · far batches ${JSON.stringify(r.ab.far)}`);
  }
  console.log(`DRAWS ${place} ${Q}${E.NOFAR ? ' (far batches off)' : ''}: per heading (camera's compass °): main draws / shadow+post draws / triangles`);
  for (const x of r) console.log(`  ${String(x.hd).padStart(3)}°  main ${String(x.M).padStart(5)} · shadow+post ${String(x.S).padStart(4)} · tris ${(x.tri / 1000).toFixed(0)}k · ${JSON.stringify(x.d)}`);
  const worst = r.reduce((a, b) => (b.M > a.M ? b : a));
  console.log(`  worst heading ${worst.hd}°: ${worst.M} main draws; its plain meshes by reason ${JSON.stringify(worst.why)}; by name:\n    ${worst.names.join('\n    ')}`);
}
if (E.JSON) fs.writeFileSync(E.JSON, JSON.stringify(all, null, 1));
const W = (p) => (all[p] ? Math.max(...all[p].map((x) => x.M)) : null);
const top = ['plateau', 'depot', 'station'].filter((p) => all[p]);
console.log('DRAWS worst views:', JSON.stringify(Object.fromEntries(PLACES.map((p) => [p, W(p)]))));
if (!E.NOFAR && Q === 'high') {
  if (top.length) check(`the worst up-top view (${top.join(', ')}) ≤ ${UPTOP_MAX} main draws (before: ${top.map((p) => p + ' ' + BEFORE[p]).join(', ')})`, Math.max(...top.map(W)) <= UPTOP_MAX, Object.fromEntries(top.map((p) => [p, W(p)])));
  for (const p of PLACES) if (BEFORE[p]) check(`${p}: worst view not above before (${BEFORE[p]} main draws, +2 for people's motion)`, W(p) <= BEFORE[p] + 2, W(p));
  if (!E.NOAB) for (const p of PLACES) { const ab = all[p]?.ab; if (!ab) continue; const px = ab.size[0] * ab.size[1];
    check(`${p}: the far batches change no visible pixel at the worst heading (over 16/255 on a channel, beyond the same frame drawn twice: ≤ 0.02 % of the frame)`, ab.farVsNot.over16 - ab.noise.over16 <= px * 0.0002, { far: ab.farVsNot, noise: ab.noise }); }
}
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
