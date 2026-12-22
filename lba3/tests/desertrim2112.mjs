// DESERTRIM-2112 (src/game/desertrim2112.js, desertrim2112build.js; docs/lba-maturity/DESERTRIM-2112.md): the north-west
// plain's rock ring and earth as LBA2 has them. Short, chapter 4 (base-07-dig), the island built as in play:
//   1  ring    its rock where the plan has it: every peak drawn to its height, nothing over 3.4 m; the plain painted
//              earth
//   2  plain   walked as level as before (desertflat.js: 0.5 m, 1.3 m north) everywhere off the ring; the glider's landing
//              and 6 m round it to the millimetre as it was, and free
//   3  walks   by the keys: the arm's root to the bell deck's end and back; the landing; out to the shore by every gap
//   4  solid   from all round, Up held (and a jump) toward the ring: never in it, and he walks away; no free spot inside it
//   5  saves   made where the ring stands now: beside it, on the floor, free; the bell's read answers
//   6  ?desertrim2112=old: none of it
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { DECK as DECK2112 } from '../src/game/desertbits2112.js';
const DECK = DECK2112 && !/desertbits2112=old(-deck)?\b(?!-)/.test(process.env.QUERY || '');
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function session(q) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, T = G.physics.terrain;
    window.TT = { o, M: await import('./src/game/desertrim2112.js'),
      H: (x, z) => T.heightAt(o.x + x, o.z + z), G: (x, z, y = 40) => G.physics.groundAt(o.x + x, o.z + z, y),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - o.x).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - o.z).toFixed(2) }),
      put: (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const h = G.hero; h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.vy = 0; h.onGround = true; if (G.camRig.lba) G.camRig.lba.init = false; P.settle(); },
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { r = P.go(o.x + x, o.z + z, { tol: 0.6, maxT: 50 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      land: () => { const L = { x: D.netArrive.x - o.x, z: D.netArrive.z - o.z }, hs = []; let shut = 0; for (let r = 0; r <= 6; r += 0.5) for (let k = 0; k < 16; k++) { const x = L.x + r * Math.sin(k * Math.PI / 8), z = L.z + r * Math.cos(k * Math.PI / 8); hs.push(+TT.H(x, z).toFixed(3)); if (x < -85 && !TT.free(x, z)) shut++; } return { at: L, hs, shut }; },   // (the landing's ground, 6 m round it)
      free: (x, z, y, r = 0.4) => !G.physics.blockedAt(o.x + x, o.z + z, y ?? G.physics.groundAt(o.x + x, o.z + z, 40), r) };
    TT.put(-95, -52, 0); });
  return { browser, ev };
}

let S = await session('');
const m = await S.ev(async () => {
  const G = game, D = G.rooms.desert, o = TT.o, M = TT.M, THREE = await import('three'), F = await import('./src/game/desertflat.js');
  const meshes = []; D.group.traverse((q) => { if (q.isMesh && q.visible !== false && q.material?.visible !== false) meshes.push(q); });
  const ray = new THREE.Raycaster(), top = (x, z) => { ray.set(new THREE.Vector3(o.x + x, 9, o.z + z), new THREE.Vector3(0, -1, 0)); ray.far = 14; return ray.intersectObjects(meshes, false).find((h) => h.object.name !== 'sea')?.point.y ?? -9; };
  const peaks = M.PEAKS.map(([x, z, y, r]) => { let t = -9; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) t = Math.max(t, top(x + i * r / 5, z + j * r / 5)); return { x, z, y, t: +t.toFixed(2) }; });
  // the plain off the ring: its level areas as desertflat.js has them
  // (sampled every metre; an area the ring covers most of, every quarter metre; m2: the open ground left in it. A point is
  //  open where none of its ground cell's four corners is under the ring)
  const plain = []; for (const A of F.SAND.filter((q) => ['apron', 'apron-west', 'north-beach'].includes(q.id))) {
    const scan = (st, ed) => { let n = 0, w = 0, at = null;
      for (let x = A.r.x0 + ed; x <= A.r.x1 - ed + 1e-6; x += st) for (let z = A.r.z0 + ed; z <= A.r.z1 - ed + 1e-6; z += st) { const i = Math.floor(x), j = Math.floor(z); if ([[0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => M.rimIn(i + a, j + b) > 0) || TT.H(x, z) < 0.3) continue;
        if (A.hill && TT.H(x, z) - A.y > 0.4) continue; n++; const e = Math.abs(TT.H(x, z) - A.y); if (e > w) { w = e; at = [x, z, +TT.H(x, z).toFixed(2)]; } }
      return { n, worst: +w.toFixed(3), at }; };
    let r = scan(1, 1), step = 1; if (r.n <= 10) { step = 0.25; r = scan(0.25, 0.125); }
    plain.push({ id: A.id, step, ...r, m2: +(r.n * step * step).toFixed(1) }); }
  const land = TT.land();
  // no free spot inside the ring: every half metre, 0.5 m and more in from its outline
  const holes = []; for (let x = -130; x <= -88; x += 0.5) for (let z = -90; z <= -30; z += 0.5) if (M.rimIn(x, z) > 0.55 && TT.free(x, z, undefined, 0.3)) holes.push([x, z]);
  const paint = { earth: [] }; for (const [x, z] of [[-100, -50], [-92, -45], [-112, -58], [-116, -70], [-119, -80]]) paint.earth.push(+M.earthAt(x, z, TT.H(x, z)).toFixed(2));
  return { peaks, plain, land, holes: holes.length, some: holes.slice(0, 6), paint, solids: D.rim?.solids.length };
});
console.log('INFO', JSON.stringify(m));
check('1 the ring\'s peaks drawn: none more than 0.35 m under its height (a taller neighbour may lean over a low one), none over 3.4 m', m.peaks.every((p) => p.t > p.y - 0.35 && p.t < 3.4), m.peaks.filter((p) => !(p.t > p.y - 0.35 && p.t < 3.4)));
check('1 the plain painted earth', m.paint.earth.every((v) => v > 0.6), m.paint);
check('2 the plain as level as before, off the ring (0.1 m)', m.plain.every((p) => p.n > 10 && p.worst < 0.1), m.plain);
check('4 no free spot inside the ring', m.holes === 0, { n: m.holes, some: m.some });

// (DESERTBITS-2112: the original's deck, its sea end at x -128.65, the bell in the gate on the shore)
const w = await S.ev((DECK) => { const r = {}, go = (id, from, pts) => { TT.put(...from); r[id] = TT.walk(pts); };
  go('arm\'s root to the bell deck\'s end', [-84, -61], [[-88, -56], [-104, -58], [-116, -67], [-122, -67], [DECK ? -128 : -129.6, -67]]);
  go('and back to the landing', [DECK ? -128 : -129.6, -67], [[-121, -67], [-108, -60], [-89.5, -52.5]]);
  go('the landing up the arm\'s ramp onto the quay', [-89.5, -52.5], [[-85.2, -51.8], [-84.6, -38], [-82.6, -38]]);
  go('the gap at x -101 to the shore', [-98, -46], [[-100.6, -40], [-101, -36.2]]);
  go('by the arm\'s tip to the shore', [-88, -42], [[-86.5, -33], [-86.5, -30.5]]);
  go('the north gap to the shore', [-116.5, -80], [[-119.5, -86], [-122, -90.5], [-125, -91.6]]);
  return r; }, DECK);
console.log('INFO walks', JSON.stringify(w));
check('3 by the keys: arm to bell deck and back, the landing to the quay, the shore by every gap', Object.values(w).every((q) => q.r === 'arrived'), Object.fromEntries(Object.entries(w).filter(([, q]) => q.r !== 'arrived')));
const b = await S.ev((DECK) => { TT.put(DECK ? -123.4 : -129.4, -67, DECK ? Math.PI / 2 : -Math.PI / 2); const it = game.findInteractable(); return { it: it?.kind || null, id: it?.point?.id || it?.id || it?.read?.id || null, at: TT.here() }; }, DECK);
check('3 the bell on the deck answers', !!b.it, b);

// the find on the plain (story/depth.js): from over each lighthouse, where its look goes, the drift in sight over the ring
const gz = await S.ev(async () => { const G = game, D = G.rooms.desert, THREE = await import('three'), Z = Object.values(G.story).find((v) => v?.gz)?.gz; if (!Z) return null;
  const meshes = []; D.group.traverse((q) => { if (q.isMesh && q.visible !== false && q.material?.visible !== false) meshes.push(q); });
  const look = new THREE.Vector3(Z.x, Z.gy + 0.35, Z.z), ray = new THREE.Raycaster();
  return Z.figs.map((F) => { const dx = Math.sin(F.gaze), dz = Math.cos(F.gaze), pos = new THREE.Vector3(F.x + dx * 2.6, F.y + 6.0, F.z + dz * 2.6), d = look.clone().sub(pos), L = d.length(); ray.set(pos, d.normalize()); ray.far = L + 1; const h = ray.intersectObjects(meshes, false)[0]; return { L: +L.toFixed(1), hit: h ? +h.distance.toFixed(1) : null }; }); });
check('3 the survey hatch\'s drift in sight from both lighthouses, over the ring', !!gz && gz.length === 2 && gz.every((q) => q.hit != null && q.L - q.hit < 2.2), gz);

const p = await S.ev(() => { const G = game, M = TT.M, h = G.hero, out = []; let n = 0;
  for (const run of M.RUNS) for (let i = 0; i < run.rows.length; i += 2) { const [z, , e] = run.rows[i]; for (const side of [1]) {
    let x = e + 1.6; if (TT.H(x, z) < 0.1 || !TT.free(x, z)) continue; n++;
    for (const jump of [false, true]) { TT.put(x, z, -Math.PI / 2); for (let k = 0; k < 6; k++) { h.angle = -Math.PI / 2; P.holdFor(jump && k === 1 ? ['ArrowUp', 'Space'] : ['ArrowUp'], 0.35); } P.release?.(); P.settle();
      const a = TT.here(), inn = +M.rimIn(a.x, a.z).toFixed(2), y = +(a.y - TT.G(a.x, a.z, a.y + 0.6)).toFixed(2); const back = TT.walk([[x + 1.5, z + (z < -62 ? 0 : -1)]]);
      if (inn > 0.75 || Math.abs(y) > 0.1 || back.r !== 'arrived') out.push({ from: [x, z], jump, at: a, inn, y, back: back.r }); } } }
  return { n, out }; });
check('4 Up held toward the ring, and a jump at it, from every side of the plain: he stays out of it and walks away', p.n >= 14 && p.out.length === 0, p);

// beside the bell deck, where the rock stands 0.6 to 0.8 m from it: from every spot he can stand on there, and off the
// deck's root on both sides with Up held, he comes back to the plain
const bd = await S.ev(() => { const G = game, o = TT.o, h = G.hero, bad = []; let n = 0; const back = (id) => { n++; const at = TT.here(), r = P.go(o.x - 117, o.z - 67, { tol: 0.8, maxT: 25 }); if (r.r !== 'arrived') bad.push([id, at, r.r, TT.here()]); };
  for (let x = -131; x <= -121; x += 0.5) for (const z of [-69.5, -69, -68.7, -68.4, -68.15, -65.9, -65.6, -65.3, -65, -64.6]) { const g = TT.H(x, z); if (g < -0.8 || TT.M.rimIn(x, z) > 0.2 || !TT.free(x, z, g, 0.33)) continue; TT.put(x, z); if (Math.abs(TT.here().y - g) > 0.3) continue; back([x, z]); }
  for (const x of [-124.4, -123.6, -122.8]) for (const a of [Math.PI, 0]) { TT.put(x, -67, a); for (let k = 0; k < 5; k++) { h.angle = a; P.holdFor(['ArrowUp'], 0.3); } P.settle(); back([x, a ? 'north' : 'south']); }
  return { n, bad }; });
check('4 beside the bell deck: from every spot he can stand on, and stepped off its root on both sides, he walks back to the plain', bd.n >= 12 && bd.bad.length === 0, bd);

const sv = await S.ev(() => { const D = game.rooms.desert, o = TT.o, out = [];
  for (const [x, z, y] of [[-116, -52, 0.5], [-120, -58, 0.5], [-107, -43, 0.5], [-94, -34, 0.6], [-124.5, -80, 1.1], [-103.5, -40, 0.5], [-100, -50, 0.5], [-89.5, -52.5, 0.5]]) {
    const s = D.saneSpot?.({ x: o.x + x, z: o.z + z, a: 0, loadFloor: y }) || { x: o.x + x, z: o.z + z }, h = game.hero; h.pos.set(s.x, game.physics.groundAt(s.x, s.z, 40), s.z); h.vy = 0; game.step(0.5); P.settle();
    const at = TT.here(); let ways = 0; for (let k = 0; k < 8; k++) if (TT.free(at.x + 0.6 * Math.sin(k * Math.PI / 4), at.z + 0.6 * Math.cos(k * Math.PI / 4), at.y, 0.35)) ways++;
    out.push({ from: [x, z], at, moved: +Math.hypot(at.x - x, at.z - z).toFixed(1), rim: +TT.M.rimIn(at.x, at.z).toFixed(2), floor: +(at.y - TT.G(at.x, at.z, at.y + 0.5)).toFixed(3), ways }); }
  return out; });
check('5 old saves where the ring stands now: beside it, on the floor, free; on the plain: where they were', sv.every((s) => s.rim < 0 && Math.abs(s.floor) < 0.03 && s.ways >= 3 && s.moved < 9) && sv.slice(-2).every((s) => s.moved < 0.3), sv);
await S.browser.close();

S = await session('&desertrim2112=old');
const old = await S.ev(() => ({ land: TT.land(), rim: !!game.rooms.desert.rim, h: [[-116, -52], [-107, -43], [-94, -40]].map(([x, z]) => +TT.H(x, z).toFixed(2)), rock: +game.rooms.desert.rockWeight(TT.o.x - 116, TT.o.z - 52).toFixed(2) }));
check('2 the glider\'s landing and 6 m round it: the ground as it was (?desertrim2112=old), nothing in the way', m.land.shut === 0 && m.land.hs.every((v, i) => Math.abs(v - old.land.hs[i]) < 0.002), { shut: m.land.shut, worst: Math.max(...m.land.hs.map((v, i) => Math.abs(v - old.land.hs[i]))) });
delete old.land;
check('6 ?desertrim2112=old: flat sand, no ring', !old.rim && old.h.every((v) => Math.abs(v - 0.5) < 0.12) && old.rock < 0.3, old);
await S.browser.close();
done();
