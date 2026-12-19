// P239 (Peto, 30.11, two photos in the asylum hostel: "it's a bit misleading what to do here, I cannot jump back"). The
// outer walks east and south of the cell block (LBA1's room 0, cells x 63 / z 62) are slabs at the walk's height in
// LBA1's layout; the camera-side cut read their floor from the first cell and cut the slab away, so the walk ended in a
// ledge 1.7 m down, the cut pillars standing on it like merlons, and from the ledge there was no way back up (a jump
// rises 1.19 m) — he got out only by a two-step hop over a stump. lba1room.js opts.edgeFloors (lba1places.js) cuts
// them at the walk's height; the outer parapet's collider stands 1.9 m (a jump cleared the drawn 0.87 m).
//   A  he walks in by keys from the room's door to the east walk
//   B  at every part of the edge (the east walk at seven places along it, between and at the old stumps; the south walk at
//      three; the south-east corner; the south-west corner's columns; the north end by the office; the upper walk's east end
//      at the two old pits, x 36): walk, Athletic run,
//      and Athletic run + jump at the edge by keys, in Classic and in Modern controls; never below the walk, never
//      over the parapet, never a fall; then back the other way by keys, moving freely
//   C  the photos' places: shots of the east walk and the corner by the office (SHOTS=dir, default
//      captures/hamalayi-239; 0: none); with EDGE=old (the cut ledge as before, ?asylumedge=old) the same, for the
//      before/after sheet
// SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const OLD = process.env.EDGE === 'old';
const ONLY = (process.env.ONLY || 'ABC').toUpperCase();
const SHOTS = process.env.SHOTS === '0' ? null : process.env.SHOTS || 'captures/hamalayi-239';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));

const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(300000);
await open(page, '?nocine' + (OLD ? '&asylumedge=old' : ''));
await menu(page, 'new');
const ev = (f, a) => page.evaluate(f, a);
await ev(() => {
  const G = window.game, I = G.input, keys = I.keys, CH = 0.434;
  G.settings.controls = 'classic'; G.applySettings?.();
  G.enterRoom('asylum', null, true, true);
  for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) G.step(0.1);
  const R = () => G.room, C = (x, z) => R().cell(x, 0, z);   // (a cell's corner: x + 0.5 its middle)
  const falls = (window.__falls = []);
  const h = G.hero, rf = h.respawnFromFall.bind(h);
  h.respawnFromFall = (...a) => { falls.push([+h.pos.x.toFixed(2), +h.pos.y.toFixed(2), +h.pos.z.toFixed(2)]); return rf(...a); };
  const st = () => { const o = C(0, 0); return { x: +((h.pos.x - o.x) / 0.8669).toFixed(2), z: +((h.pos.z - o.z) / 0.8669).toFixed(2), yc: +(h.pos.y / CH).toFixed(2), room: G.room?.id, state: G.state, beh: h.behaviour }; };
  // hold the keys that move him toward world direction (dx, dz) in the scheme in use: Classic turns to face it first
  // (by keys, the harness's P.face) and walks forward; Modern presses the screen-relative keys nearest to it
  const dirKeys = (dx, dz) => {
    if (G.settings.controls === 'classic') { P.face(h.pos.x + dx * 5, h.pos.z + dz * 5); return ['ArrowUp']; }
    const yaw = h.inputYaw({ x: 0, y: 1 }, G), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const my = dx * fx + dz * fz, mx = dx * rx + dz * rz, k = [];
    if (my > 0.38) k.push('ArrowUp'); if (my < -0.38) k.push('ArrowDown'); if (mx > 0.38) k.push('ArrowRight'); if (mx < -0.38) k.push('ArrowLeft');
    return k;
  };
  // a move by keys toward (dx, dz) for s seconds, Space tapped at jumpAt; the lowest he got, any fall
  const push = (dx, dz, s, jumpAt = -1) => {
    const k = dirKeys(dx, dz), f0 = falls.length, s0 = st();
    let low = 99, high = -99;
    for (const c of k) keys.add(c);
    for (let t = 0; t < s; t += 1 / 30) {
      if (jumpAt >= 0 && Math.abs(t - jumpAt) < 1 / 60) { keys.add('Space'); I.taps.add('Space'); }
      if (jumpAt >= 0 && t > jumpAt + 0.1) keys.delete('Space');
      G.frame(1 / 30, false);
      low = Math.min(low, h.pos.y / CH); high = Math.max(high, h.pos.y / CH);
    }
    for (const c of k) keys.delete(c); keys.delete('Space');
    G.step(0.6);
    const s1 = st();
    return { keys: k, from: [s0.x, s0.z], to: [s1.x, s1.z], low: +low.toFixed(2), high: +high.toFixed(2), yc: s1.yc, fell: falls.length > f0, room: s1.room, moved: +Math.hypot(s1.x - s0.x, s1.z - s0.z).toFixed(2) };
  };
  // stand him at a cell (staged: the start of a probe), facing a, settled
  const at = (x, z, a = 0) => { const w = C(x, z); h.pos.set(w.x, G.physics.groundAt(w.x, w.z, (window.AT?.lv ?? 5) * CH + 1.2), w.z); h.angle = a; h.vel?.set(0, 0); h.vy = 0; G.step(0.4); return st(); };
  const beh = (b) => { const code = { normal: 'Digit1', athletic: 'Digit2' }[b]; P.tap(code, 0.2); return h.behaviour; };
  window.AT = { st, push, at, beh, C, falls, go: (x, z, maxT = 120) => { const w = C(x, z); const r = P.go(w.x, w.z, { tol: 0.4, maxT, fight: false }); P.release(); G.step(0.3); return { r: r?.r, ...st() }; } };
});

// ---------------------------------------------------------------- A: in by keys, to the east walk
if (ONLY.includes('A')) {
  const s0 = await ev(() => AT.st());
  const r = await ev(() => AT.go(61.5, 45.5, 180));
  log('A walk in', { s0, r });
  check('A1 from the room\'s door by keys to the east walk (cells 61.5, 45.5), standing at the walk\'s height (5)', Math.hypot(r.x - 61.5, r.z - 45.5) < 0.8 && Math.abs(r.yc - 5) < 0.3 && r.room === 'asylum', r);
}

// ---------------------------------------------------------------- B: the edges, by keys, in both schemes
if (ONLY.includes('B')) {
  // [where he starts (cell coordinates, 1.5 cells inside the walk), the way out over the edge]
  const PROBES = [
    ...[30.5, 34.5, 38.5, 41.5, 45.5, 50.5, 54.5].map((z) => [61.5, z, 1, 0, `east z${z}`]),
    ...[50.5, 55.5, 60.5].map((x) => [x, 60.5, 0, 1, `south x${x}`]),
    [61.5, 60.5, 0.71, 0.71, 'south-east corner'],
    [49.0, 61.0, -0.8, 0.6, 'south-west corner'],
    [62.0, 31.5, 0.3, -0.95, 'north end (office)'],
    // the upper walk's east end (level 14): the old pits by the coat stand and at the door portal's south post
    [35.0, 5.0, 1, 0, 'upper walk by the coat stand', 14],
    [35.0, 15.5, 1, 0.3, 'upper walk at the door\'s south post', 14],
  ];
  for (const scheme of ['classic', 'modern']) {
    await ev((s) => { game.settings.controls = s; game.applySettings?.(); }, scheme);
    for (const [x, z, dx, dz, name, lv = 5] of PROBES) {
      const r = await ev(([x, z, dx, dz, lv]) => {
        const out = {};
        AT.lv = lv; AT.beh('normal'); out.start = AT.at(x, z, Math.atan2(dx, dz)); out.walk = AT.push(dx, dz, 1.6); out.back1 = AT.push(-dx, -dz, 1.0);
        AT.beh('athletic'); AT.at(x, z, Math.atan2(dx, dz)); out.run = AT.push(dx, dz, 1.4); out.back2 = AT.push(-dx, -dz, 0.8);
        AT.at(x - dx * 0.8, z - dz * 0.8, Math.atan2(dx, dz)); out.jump = AT.push(dx, dz, 1.6, 0.35); out.back3 = AT.push(-dx, -dz, 0.8);
        AT.beh('normal');
        return out;
      }, [x, z, dx, dz, lv]);
      const moves = [r.walk, r.run, r.jump], backs = [r.back1, r.back2, r.back3];
      const low = Math.min(...moves.map((m) => m.low), ...backs.map((m) => m.low)), fell = [...moves, ...backs].some((m) => m.fell);
      // (back: he moves, never below the walk; a rim two cells up beside the door's post can be walked onto, so the last
      //  move back ends on the walk, not every one)
      const ok = r.start.yc > lv - 0.3 && low > lv - 0.3 && !fell && backs.every((b) => b.moved > 0.4 && b.yc > lv - 0.3 && b.room === 'asylum') && Math.abs(backs[2].yc - lv) < 0.4;
      log(`B ${scheme} ${name}`, { start: r.start, walk: r.walk, run: r.run, jump: r.jump, backs: backs.map((b) => [b.moved, b.yc]) });
      check(`B ${scheme}: ${name} — walk, run and run-jump at the edge: never below the walk, no fall; back the other way freely`, ok, { low, fell, start: r.start.yc, walk: [r.walk.to, r.walk.low], run: [r.run.to, r.run.low], jump: [r.jump.to, r.jump.low, r.jump.high], backs: backs.map((b) => [b.moved, b.yc]) });
    }
  }
  await ev(() => { game.settings.controls = 'classic'; game.applySettings?.(); });
}

// ---------------------------------------------------------------- C: the photos' places
if (ONLY.includes('C') && SHOTS) {
  const tag = OLD ? 'before' : 'after';
  for (const [x, z, a, name, lv] of [[61.5, 45.5, Math.PI, 'east-walk', 5], [61.0, 33.5, Math.PI, 'office-corner', 5], [34.5, 12.5, Math.PI, 'upper-walk-door', 14]]) {
    await ev(([x, z, a, lv]) => { AT.lv = lv; AT.at(x, z, a); game.camRig?.snap?.(); game.step(0.8); game.renderer.render(); }, [x, z, a, lv]);
    await page.screenshot({ path: path.join(SHOTS, `${tag}-${name}.jpg`), type: 'jpeg', quality: 80 });
  }
  // the ledge as it was: where a step east off the walk takes him (before: down onto the ledge, 4 cells; after: nowhere)
  const r = await ev(() => { AT.lv = 5; AT.beh('normal'); AT.at(61.5, 45.5, Math.PI / 2); const m = AT.push(1, 0, 2.0); const back = AT.push(-1, 0, 1.0); return { m, back }; });
  log(`C ${tag}: a walk east off the walk`, r);
}
done();
await browser.close();
