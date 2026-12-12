// CAM-30 (OPEN-TASKS #30, "two places where the camera goes into a wall"): the play camera against walls, game-wide.
// camclear.mjs covers Citadel's cliffs and its ball targets; this suite walks every outdoor area — Citadel, Zeelich,
// Desert Island and Kesh, the Hamalayi, the nine isles, Ballastra's harbour and its two districts — at the defaults
// (Follow, Far — P100 —, Classic controls), Twinsen moved by input (tests/lib/player.js P.go, held keys) at 60 fps, every
// camera update recorded (tests/lib/camwalk.js, tests/lib/camscan.js):
//   legs   each resident's round, stop to stop (the residents' routes are the area's paths)
//   doors  every door any chapter offers into the area: out of its room by input, recorded from the first frame
//          outside, a walk away, a whole turn on the spot with his back to the house, a stand
//   loops  round every building (the area's scenery volumes, touching pieces as one): its corners 1.0 m off the walls,
//          a whole turn at the first corner, then round by input
// The seeds are the game's own data, frozen in tests/fixtures/cam30-seeds.json on the first run (SEEDS=new builds
// them again), so a fix that adds a camera volume does not change what is walked.
// Per walk, judged (FAIL):
//   - the lens in anything solid the camera knows (a collider, a scenery volume, the terrain: CW.inside)
//   - the lens behind a drawn face of a wall-like solid (inside it)
//   - the near plane (its middle and four corners, at cam.near in front of the lens) inside or within 0.15 m of a
//     wall-like drawn solid: its inside shows, or it is about to
//   - a wall-like drawn solid covering him (the lines to his head and his chest both cut) longer than 0.75 s
//   (wall-like: the solid round the spot, measured by rays along x, y and z to its faces, has two extents of 1.5 m or
//   more — a wall, a roof, a rock face, the ground; an eave's rim, a post, a rail, a branch has one)
// Listed (not judged): the lens within 0.15 m of a wall-like solid but outside it (beside the lens, nothing it draws is
// cut: the near plane's own test above says when it is), the same with smaller solids (NEAR-CUT, camera.js, cuts what stands within 1 m of the lens on
// purpose: an eave's rim, a post, a branch), the camera's own sight test (colliders and volumes), and per walk its
// largest heading step per 60th of a second and its arm rate (the before/after: the view no jumpier).
// LEFT below: what stays, with its reason (printed, never dropped).
// PART=out|in (in: every interior room, the fixed iso camera at each of its exits and its landing: his head and chest
// against the room's own meshes, room-cutaway.mjs's rays); ONLY=<area id regex>; WALK=<walk name regex>; MAX=<walks per
// kind per area>; OUT=<file.json> every walk's numbers; SHOTS=<dir> a picture at each judged walk's worst frame (Follow,
// the play camera); SHOTFROM=<an OUT file> TAG=<before|after> no walks: a picture at each of that run's findings,
// replayed to the same frame (before and after pictures of one moment). Per area it prints the cost of the near plane's
// choice (camera.js _lens) and per walk the near plane's largest change a frame and its reversals (no flicker).
// SERVE=1 answers this checkout's files by request routing. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, checkVisual, done } = checker({ info: 'always' });
const SHOTFROM = process.env.SHOTFROM || '', TAG = process.env.TAG || '', ONLY = process.env.ONLY || '', WALK = process.env.WALK || '', MAX = +(process.env.MAX || 1e9), OUT = process.env.OUT || '', SHOTS = process.env.SHOTS || '', PART = process.env.PART || '';
const SEEDF = fileURLToPath(new URL('./fixtures/cam30-seeds.json', import.meta.url));
const iso = (s) => console.log('ISO  ' + s);
const COV_S = 0.75;   // (wall-like: the solid's second largest extent ≥ 1.5 m, camscan.js CS.extent)
// LEFT: [area, walk name regex, kind regex, reason]
const LEFT = [];
const leftFor = (area, name, kind) => LEFT.find(([a, n, k]) => a === area && new RegExp(n).test(name) && new RegExp(k).test(kind));

const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const t0 = Date.now();
// (?allregions builds every area at the start: needed to gather the seeds; replaying frozen seeds, each area is built
//  when a walk first goes there — the same areas, less memory on a shared machine)
const seedsKnown = !process.env.SEEDS && fs.existsSync(SEEDF);
await open(page, seedsKnown ? '?nocine' : '?nocine&allregions');
await menu(page, 'new');
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/camwalk.js', import.meta.url)) });
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/camscan.js', import.meta.url)) });
const setup = await ev(async () => {
  const r0 = CW.setup(); const G = game;
  G.settings.camDist = 'far'; G.settings.autoControls = 'off'; G.applySettings(); G.camRig.cut = false; G.hero.hasBall = true;
  try { (await import('/src/engine/viewinst.js')).setViewInst(false); } catch (e) { /* (every instance in the triangle store) */ }
  return { cam: G.settings.camera, dist: G.settings.camDist, controls: G.settings.controls, state: G.state, follow: G.camRig.mode };
});
iso((seedsKnown ? 'each area built when a walk first goes there' : 'every outdoor area built at the start (?allregions)') + '; a new game, the prologue done (flags); Twinsen put at each walk\'s start (CW.place), then moved by input');
check('the defaults: Follow camera, Far (P100), Classic controls', setup.cam === 'follow' && setup.dist === 'far' && setup.controls === 'classic', setup);
console.log('boot', ((Date.now() - t0) / 1000).toFixed(0), 's');

// ---------------------------------------------------------------- the seeds (frozen)
let SEEDS = !process.env.SEEDS && fs.existsSync(SEEDF) ? JSON.parse(fs.readFileSync(SEEDF, 'utf8')) : null;
if (!SEEDS) {
  SEEDS = {};
  const areas = await ev(() => CS.areas());
  console.log('doors offered across the chapters: ' + await ev(() => CS.collectDoors()) + '; Citadel\'s houses: ' + await ev(() => game.world.houses?.length));
  for (const a of areas) { SEEDS[a] = await ev((a) => { CS.enter(a); return CS.seeds(a); }, a); console.log(`seeds ${a}: ${SEEDS[a].legs.length} legs, ${SEEDS[a].doors.length} doors, ${SEEDS[a].loops.length} buildings`); }
  fs.writeFileSync(SEEDF, JSON.stringify(SEEDS));
  console.log('seeds written to', SEEDF);
}

const walksOf = (area, S) => [
  ...S.legs.slice(0, MAX).map((w, i) => ({ kind: 'leg', name: `${area} leg ${i} ${w.who}`, ...w, pts: [w.from, w.to] })),
  ...S.doors.slice(0, MAX).map((w, i) => ({ kind: 'door', name: `${area} door ${w.room}@${Math.round(w.x)},${Math.round(w.z)}`, ...w, pts: [[w.x, w.z]] })),
  ...S.loops.slice(0, MAX).map((w, i) => ({ kind: 'loop', name: `${area} building ${i} @${w.at.join(',')} ${w.size.join('x')}`, ...w })),
];
const results = [];
const findings = [];
// SHOTFROM=<an OUT file>: no walks, a picture at each of that run's findings (WALK / ONLY narrow them), replayed by input
// to the frame it was found at (the same walk, the same frame: before and after pictures of one moment; TAG= names them)
if (SHOTFROM) for (const f of JSON.parse(fs.readFileSync(SHOTFROM, 'utf8')).findings) {
  if ((ONLY && !new RegExp(ONLY).test(f.area)) || (WALK && !new RegExp(WALK).test(f.walk)) || !SEEDS[f.area]) continue;
  const w = walksOf(f.area, SEEDS[f.area]).find((q) => q.name === f.walk); if (w) findings.push({ ...f, w });
}
if (PART !== 'in') {
  for (const [area, S] of Object.entries(SEEDS)) {
    if (ONLY && !new RegExp(ONLY).test(area)) continue;
    const room = area === 'citadel' ? undefined : area;
    const walks = SHOTFROM ? [] : walksOf(area, S).filter((w) => !WALK || new RegExp(WALK).test(w.name));
    console.log(`---- ${area}: ${walks.length} walks`);
    let box = null;
    const ta = Date.now();
    for (const w of walks) {
      const xs = w.pts.map((p) => p[0]), zs = w.pts.map((p) => p[1]);
      const need = { x0: Math.min(...xs) - 20, x1: Math.max(...xs) + 20, z0: Math.min(...zs) - 20, z1: Math.max(...zs) + 20 };
      if (!box || need.x0 < box.x0 || need.x1 > box.x1 || need.z0 < box.z0 || need.z1 > box.z1) {
        box = { x0: Math.floor(need.x0 - 10), x1: Math.ceil(need.x1 + 10), z0: Math.floor(need.z0 - 10), z1: Math.ceil(need.z1 + 10) };
        const n = await ev(([b, a, p]) => { CS.enter(a, { x: p[0], z: p[1] }); return CS.tris(b); }, [box, area, w.pts[0]]);
        if (n.skipped) console.log('  surfaces', JSON.stringify(n));
      }
      const run = (w, stopAt = -1) => ev(([w, area, room, stopAt]) => {
        const G = game; CW.stopAt = stopAt;
        const r = w.kind === 'leg' ? CS.leg({ ...w, room }) : w.kind === 'door' ? CS.door(w, area) : CS.loop({ ...w, room });
        CW.on = false;
        return { r, st: r.skip ? null : CS.stats(CW.F) };
      }, [w, area, room, stopAt]);
      let res;
      try { res = await run(w); } catch (e) { res = { r: { skip: 'error ' + e.message.split('\n')[0].slice(0, 160) } }; }
      const st = res.st;
      if (!st || st.frames < 30) { results.push({ area, name: w.name, kind: w.kind, skip: res.r.skip || 'no frames' }); console.log(`- ${w.name}: SKIP ${res.r.skip || 'no frames ' + st?.frames}`); continue; }
      const F = [];
      if (st.inside) F.push(['inside', st.insWhy, st.insAt2]);
      if (st.lensWall) F.push(['lens', `${st.lensWallWho} (${st.lensWall} frames; least ${st.lensMin} m)`, st.lensWallAt]);
      if (st.npWall) F.push(['nearplane', 'inside ' + Object.entries(st.npInWho).filter(([k]) => /wall-like/.test(k)).map(([k, n]) => `${k} ${n}f`).join(', '), st.npWallAt]);
      if (st.np15Wall) F.push(['nearplane', 'within 0.15 m of ' + Object.entries(st.np15Who).filter(([k]) => /wall-like/.test(k)).map(([k, n]) => `${k} ${n}f`).join(', '), st.np15WallAt]);
      if (st.covWallMax > COV_S) F.push(['cover', `${st.covWallWho} ${st.covWallMax} s`, st.covWallAt]);
      const row = { area, name: w.name, kind: w.kind, r: res.r.r, frames: st.frames, minArm: st.minArm, maxStep: st.maxStepDeg60, maxArmRate: st.maxArmRate, nearStep: st.nearStep, nearRev: st.nearRev, inside: st.inside, lens15: st.lens15, lensMin: st.lensMin, behind: st.behindFace, npIn: st.npIn, npInWho: st.npInWho, np15: st.np15, np15Who: st.np15Who, covMax: st.covMax, covWho: st.covWho, covWallMax: st.covWallMax, npWall: st.npWall, np15Wall: st.np15Wall, lensWall: st.lensWall, lensNear: st.lensNear, unseenMax: st.unseenMax, hidMax: st.hidMax, xray: st.xray, F };
      results.push(row);
      for (const f of F) { const left = leftFor(area, w.name, f[0]); findings.push({ area, walk: w.name, kind: f[0], what: f[1], at: f[2], left: left?.[3] || null, w }); }
      const brief = F.length ? ' FINDINGS ' + F.map((f) => `${f[0]}: ${f[1]}${f[2] ? ' cam ' + JSON.stringify(f[2].c) + ' hero ' + JSON.stringify(f[2].h) + ' #' + f[2].i : ''}`).join(' | ') : '';
      console.log(`- ${w.name} [${res.r.r}] ${st.frames}f arm≥${st.minArm} step ${st.maxStepDeg60}°/f lens ${st.lensMin} np-in ${st.npIn} np15 ${st.np15} cover ${st.covMax}s ${st.covWho || ''} unseen ${st.unseenMax}f${brief}`);
    }
    const LT = await ev(() => { const L = { ...CS.lensT }; CS.lensT = { ms: 0, n: 0, max: 0 }; return L; });
    console.log(`  (${area}: ${((Date.now() - ta) / 1000).toFixed(0)} s; the near plane's choice, camera.js _lens: ${LT.n ? (LT.ms / LT.n * 1000).toFixed(1) : '-'} µs a frame on average, ${(LT.max * 1000).toFixed(0)} µs at most, over ${LT.n} frames — SwiftShader's CPU, automated)`);
  }
  // the verdict per area and kind (none for a picture run)
  const areas = SHOTFROM ? [] : [...new Set(results.map((r) => r.area))];
  for (const a of areas) {
    const R = results.filter((r) => r.area === a), walked = R.filter((r) => !r.skip);
    for (const [k, label] of [['inside', 'the lens never inside a collider, a scenery volume or the terrain'], ['lens', 'the lens never inside a wall-like drawn solid'], ['nearplane', 'the near plane never inside or within 0.15 m of a wall-like drawn solid'], ['cover', `no wall-like drawn solid covers him longer than ${COV_S} s`]]) {
      const bad = findings.filter((f) => f.area === a && f.kind === k && !f.left), left = findings.filter((f) => f.area === a && f.kind === k && f.left);
      checkVisual(`${a} (${walked.length} walks: ${walked.filter((r) => r.kind === 'leg').length} route legs, ${walked.filter((r) => r.kind === 'door').length} doors, ${walked.filter((r) => r.kind === 'loop').length} buildings; ${R.length - walked.length} skipped): ${label}`, bad.length === 0, bad.slice(0, 6).map((f) => `${f.walk}: ${f.what}${f.at ? ' cam ' + f.at.c.join(',') : ''}`).concat(left.length ? [`LEFT ${left.length}`] : []));
    }
  }
  for (const f of findings.filter((f) => f.left)) console.log(`LEFT ${f.area} ${f.walk} ${f.kind}: ${f.what} — ${f.left}`);
  const skips = results.filter((r) => r.skip);
  console.log(`skipped walks: ${skips.length}`); for (const s of skips.slice(0, 40)) console.log(`  ${s.name}: ${s.skip}`);
  // pictures at the worst frames (re-run to that frame, rendered)
  if (SHOTS) {
    fs.mkdirSync(SHOTS, { recursive: true });
    const seen = new Set();
    for (const f of findings) {
      const key = f.walk; if (seen.has(key) || !f.at || (process.env.SHOTKIND && f.kind !== process.env.SHOTKIND)) continue; seen.add(key);   // (SHOTKIND=nearplane: that kind's frame)
      const room = f.area === 'citadel' ? undefined : f.area, w = f.w || walksOf(f.area, SEEDS[f.area]).find((q) => q.name === f.walk);
      const xs = w.pts.map((p) => p[0]), zs = w.pts.map((p) => p[1]);
      await ev(([b, a, p]) => { CS.enter(a, { x: p[0], z: p[1] }); return CS.tris(b); }, [{ x0: Math.min(...xs) - 30, x1: Math.max(...xs) + 30, z0: Math.min(...zs) - 30, z1: Math.max(...zs) + 30 }, f.area, w.pts[0]]);
      const idx = await ev(([w, area, room, t]) => {
        CW.stopAt = -1; const G = game;
        // (stop at the recorded frame whose time matches the finding)
        const up = CW.step; let hit = false;
        CW.step = (s, fps = 60) => { const dt = 1 / fps; for (let q = 0; q < s - 1e-9; q += dt) { if (hit) return true; G.frame(dt, false); if (CW.on && CW.F.length > t) { hit = true; CW.on = false; } } return hit; };
        const gs = G.step.bind(G); G.step = (s, dt = 1 / 60) => { for (let q = 0; q < s; q += dt) { if (hit) return; G.frame(dt, false); if (CW.on && CW.F.length > t) { hit = true; CW.on = false; } } };
        try { w.kind === 'leg' ? CS.leg({ ...w, room }) : w.kind === 'door' ? CS.door(w, area) : CS.loop({ ...w, room }); } finally { CW.step = up; G.step = gs; }
        G.renderer.render();
        return hit;
      }, [w, f.area, room, f.at.i]).catch((e) => 'error ' + e.message.slice(0, 100));
      const file = path.join(SHOTS, ((TAG ? TAG + ' ' : '') + f.walk + ' ' + f.kind).replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.png');
      await page.screenshot({ path: file, timeout: 300000 });
      console.log('picture', file, idx);
      for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) await page.keyboard.up(k);
    }
  }
}

// ---------------------------------------------------------------- interiors (the fixed iso camera at the doors)
if ((!PART || PART === 'in') && !SHOTFROM) {
  const rooms = await ev(async () => {
    const G = game, T = (window.T3 = await import('three'));
    const rc = new T.Raycaster(); rc.layers.enableAll();
    window.blocked = (R, from, to) => {
      rc.camera = G.camera;
      const d = to.clone().sub(from), L = d.length(); rc.set(from, d.normalize()); rc.near = G.camera.near; rc.far = L - 0.35;
      for (const x of rc.intersectObject(R.group, true)) {
        const o = x.object; if (!o.isMesh || o.isSprite || o.userData.drawBatch || o.isSkinnedMesh) continue;
        let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) { vis = false; break; }
        if (!vis) continue;
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if ((m?.transparent && m.opacity < 0.6) || m?.colorWrite === false || m?.alphaTest > 0) continue;   // (a wire mesh, a leaf card: seen through)
        return o.name || o.parent?.name || '?';
      }
      return '';
    };
    return [...G.regions.of.keys()].filter((id) => { const c = G.regions.centreOf(id); return c && !c.outdoor && !id.startsWith('isle_'); });
  });
  const IN = [];
  for (const id of rooms) {
    if (ONLY && !new RegExp(ONLY).test(id)) continue;
    const r = await ev((id) => {
      const G = game, T = window.T3, PH = G.physics, h = G.hero, cam = G.camera;
      let R; try { R = G.regions.ensure(id, 'cam30'); } catch (e) { return { id, err: 'build ' + e.message.slice(0, 80) }; }
      if (!R || R.outdoor) return { id, err: 'not a room' };
      G.enterRoom(id, null, true, true); G.step(0.1);
      const spots = [];
      const c = R.center || R.spawn || { x: h.pos.x, z: h.pos.z };
      if (R.spawn) spots.push({ k: 'landing', x: R.spawn.x, z: R.spawn.z });
      for (const e of R.exits || []) { const dx = c.x - e.x, dz = c.z - e.z, L = Math.hypot(dx, dz) || 1; for (const dd of [(e.r || 0.8) + 0.25, (e.r || 0.8) + 0.9]) spots.push({ k: 'exit ' + (e.room || e.to || '?') + ' +' + dd.toFixed(1), x: e.x + dx / L * dd, z: e.z + dz / L * dd, y: e.y }); }
      for (const [k, s] of Object.entries(R.entries || {})) if (s && Number.isFinite(s.x)) spots.push({ k: 'entry from ' + k, x: s.x, z: s.z });
      const y0 = PH.groundAt(R.spawn?.x ?? c.x, R.spawn?.z ?? c.z);
      const out = [];
      for (const s of spots) {
        const gy = PH.groundAt(s.x, s.z, (s.y ?? y0) + 1.5);
        if (!Number.isFinite(gy) || gy < y0 - 1.5 || PH.blockedAt(s.x, s.z, gy + 0.3, 0.3)) { out.push({ ...s, skip: true }); continue; }
        h.pos.set(s.x, gy, s.z); h.vy = 0; h.onGround = true; G.doorCool = 9;
        G.camRig.snap(); for (let k = 0; k < 6; k++) { G.camRig.update(1 / 60, h.pos, h.angle, false, null); R.updateLids?.(h, 1); } cam.updateMatrixWorld();   // (the lids as room-cutaway.mjs settles them: at once)
        const P0 = cam.position.clone(), hit = [1.5, 1.0, 0.55].map((hy) => window.blocked(R, P0, new T.Vector3(s.x, gy + hy, s.z)));
        const sc = new T.Vector3(s.x, gy + 0.9, s.z).project(cam);
        out.push({ k: s.k, x: +(s.x - c.x).toFixed(1), z: +(s.z - c.z).toFixed(1), head: hit[0], chest: hit[1], waist: hit[2], hidden: !!(hit[0] && hit[1]), onScreen: Math.abs(sc.x) <= 0.95 && Math.abs(sc.y) <= 0.95 });
      }
      return { id, n: out.filter((o) => !o.skip).length, bad: out.filter((o) => !o.skip && (o.hidden || !o.onScreen)), waist: out.filter((o) => !o.skip && !o.hidden && o.waist).map((o) => `${o.k}: ${o.waist}`) };
    }, id).catch((e) => ({ id, err: e.message.slice(0, 160) }));
    IN.push(r);
    console.log('ROOM ' + JSON.stringify(r).slice(0, 400));
  }
  const ok = IN.filter((r) => !r.err), bad = ok.filter((r) => r.bad.length);
  checkVisual(`interiors (${ok.length} rooms, ${ok.reduce((a, r) => a + r.n, 0)} door spots, the fixed iso camera): at every exit and landing he is on screen and no wall or rim hides his head and chest`, bad.length === 0 && ok.length > 50, bad.slice(0, 8).map((r) => ({ id: r.id, bad: r.bad.slice(0, 3) })));
  console.log('rooms not built or not rooms: ' + IN.filter((r) => r.err).map((r) => `${r.id} (${r.err})`).join(', '));
  console.log('listed: a rim over his waist at a door spot (head and chest seen): ' + ok.filter((r) => r.waist.length).map((r) => `${r.id} [${r.waist.slice(0, 3).join('; ')}]`).join(', '));
  results.push({ interiors: IN });
}
if (OUT) fs.writeFileSync(OUT, JSON.stringify({ results, findings: findings.map(({ w, ...f }) => f) }, null, 1));
await browser.close();
done();
