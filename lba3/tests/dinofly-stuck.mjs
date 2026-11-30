// DINOFLY-STUCK (P234; docs/lba-maturity/DINOFLY-STUCK.md): a new tester on v182 walked up to the Dino-Fly in the garden
// and past him, and Twinsen "got stuck for a minute or two, as if in a wall", the view turning. The cause (traced by keys):
// his solid shape (a box and a cylinder at the tail's tip) left a 52° V at the tail's root, 0.45 m wide, that Twinsen
// (0.8 m) walked into and stood wedged in with no slide, and a scattered boulder 0.69 m from the tail made the yard's
// path west past him a dead-end pocket. Fixed in src/game/dinofly.js (SHAPE: the outline fitted to the drawn body, no
// inner corner under 146°) and src/game/world.js (dinoLane: no rock or bush within a lane of him).
// Everything by keys (Classic, the default; Modern where named): the walks up to each start (P.go: held arrows), the
// turn to face the way (P.face), the walk itself (Up held, F2 for a run). Sections:
//   A  a new game (?nocine, out of the house with the ball, the yard's steps open): straight walks past him from 8
//      directions on both sides, grazing his outline (0.25 m of Twinsen's 0.4 m radius into it: he must slide round),
//      walking and running; the same 8 × 2 in Modern; laps round him at 0.5 m both ways, walking and running; the
//      tester's own lines from the trace (into the tail's old V, through the boulder's old gap, into the old pocket);
//      every walk fails on a hold > 1 s (under 0.3 m/s with Up held, or out of play) or the view turning by itself
//      (over 0.35 rad in 1/3 s more than Twinsen turned). Then the step's petting: crept up to in Discreet at his
//      flanks and tail he sleeps on, "Pet" offered, petted (pr_dino)
//   B  a later chapter (base-13-cit: chapter 10, Baldino waiting in the garden by him): the walks past, walking, and
//      a lap
//   C  old saves made where v182 held him (the three wedge spots): Continue, out of every collider, walks off
//   BEFORE=1 puts v182's shape back in the running game (the box, the tail cylinder, the boulder's collider) for the
//   A/B: the same walks then fail. ONLY=ABC. Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const BEFORE = !!process.env.BEFORE;
const ONLY = process.env.ONLY || 'ABC';
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const FIX = 'tests/fixtures/campaign/';
const oldSave = (f) => JSON.parse(fs.readFileSync(FIX + f + '.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

// ---------------------------------------------------------------- page helpers
const helpers = () => ev((before) => {
  const G = game, PH = G.physics, K = G.input.keys;
  const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const D = () => G.world.dinofly;
  const DS = (window.DS = {
    before,
    // his solid pieces (and, BEFORE, the boulder) in force
    pieces() { return PH.colliders.filter((c) => c.dinofly && c.enabled); },
    rocks() { return PH.colliders.filter((c) => c.dinoRock && c.enabled); },
    sd(c, x, z) {
      if (c.type === 'cyl') return Math.hypot(x - c.x, z - c.z) - c.r;
      const dx = x - c.x, dz = z - c.z, ex = Math.abs(dx * c.cos - dz * c.sin) - c.hw, ez = Math.abs(dx * c.sin + dz * c.cos) - c.hd;
      return ex > 0 || ez > 0 ? Math.hypot(Math.max(ex, 0), Math.max(ez, 0)) : Math.max(ex, ez);
    },
    // Twinsen's gap to his outline (his radius taken off: < 0 overlapping it)
    gap(x, z) { let d = Infinity; for (const c of DS.pieces()) d = Math.min(d, DS.sd(c, x, z)); return d - G.hero.radius; },
    centre() { const b = DS.pieces().find((c) => c.type === 'box'); return { x: b.x, z: b.z }; },
    // what he touches at (x, z): his pieces, the boulder (BEFORE), anything else
    contacts(x, z) {
      const r = G.hero.radius + 0.06, y = G.hero.pos.y, out = [];
      for (const c of PH.near(x, z)) if (PH.stops(c, y) && PH._inside(c, x, z, r)) out.push(c.dinofly ? 'dino:' + (c.type === 'box' ? 'body' : c.r.toFixed(2)) : c.dinoRock ? 'boulder' : c.type + '@' + c.x.toFixed(1) + ',' + c.z.toFixed(1));
      return out;
    },
    // the angle (degrees) between the ways the things he touches at (x, z) push him out: over 60 (an inner corner
    // sharper than 120°) he is in a wedge; a shallow inner corner (his outline's are ≥ 146°) is a wall walked into head on
    wedgeAngle(x, z) {
      const r = G.hero.radius + 0.06, y = G.hero.pos.y, n = [], e = 1e-3;
      for (const c of PH.near(x, z)) if (PH.stops(c, y) && PH._inside(c, x, z, r)) {
        const gx = DS.sd(c, x + e, z) - DS.sd(c, x - e, z), gz = DS.sd(c, x, z + e) - DS.sd(c, x, z - e), L = Math.hypot(gx, gz) || 1;
        n.push([gx / L, gz / L]);
      }
      let a = 0;
      for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) a = Math.max(a, Math.acos(Math.max(-1, Math.min(1, n[i][0] * n[j][0] + n[i][1] * n[j][1]))) * 180 / Math.PI);
      return Math.round(a);
    },
    // v182's shape in the running game (BEFORE=1, the A/B): his box and tail cylinder and the boulder's collider
    v182() {
      const R = D(), ry = R.rotation.y, x = R.position.x, z = R.position.z, y = R.position.y + 0.03;
      for (const c of DS.pieces()) c.enabled = false;
      const at = (lx, lz) => ({ x: x + Math.cos(ry) * lx + Math.sin(ry) * lz, z: z - Math.sin(ry) * lx + Math.cos(ry) * lz });
      const bc = at(0, -0.3), tc = at(0.75, -2.5);
      PH.add({ type: 'box', x: bc.x, z: bc.z, hw: 0.9, hd: 1.25, rot: ry, top: y + 1.3, noStand: true, dinofly: true });
      PH.add({ type: 'cyl', x: tc.x, z: tc.z, r: 0.5, top: y + 0.6, noStand: true, dinofly: true });
      PH.add({ type: 'cyl', x: -56.41, z: 68.01, r: 0.8753, top: 3.01, noStand: true, block: true, seeThrough: true, dinoRock: true });
    },
    // is a straight walk from a to b clear of everything but him (and, BEFORE, the boulder)?
    clear(ax, az, bx, bz) {
      const r = G.hero.radius + 0.12, L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.2);
      for (let i = 0; i <= n; i++) {
        const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n, y = PH.groundAt(x, z, G.hero.pos.y + 1);
        if (y < 0.3 || PH.steepAt(x, z, y)) return false;
        for (const c of PH.near(x, z)) if (!c.dinofly && !c.dinoRock && PH.stops(c, y) && PH._inside(c, x, z, r)) return false;
      }
      return true;
    },
    // a walk past him heading `th` on his `side` (±1), grazing his outline by `over` m: { sx, sz, ex, ez } or null
    line(th, side, over = 0.25, back = 6, ahead = 5) {
      const C = DS.centre(), ux = Math.sin(th), uz = Math.cos(th), nx = Math.cos(th), nz = -Math.sin(th);
      const minGap = (s) => { let m = Infinity; for (let k = -6; k <= 6; k += 0.05) m = Math.min(m, DS.gap(C.x + nx * s + ux * k, C.z + nz * s + uz * k)); return m; };
      let lo = 0, hi = 6 * side;   // (minGap(hi) > -over > minGap(lo))
      if (minGap(lo) > -over) return null;
      for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (minGap(m) > -over) hi = m; else lo = m; }
      const s = hi, P0x = C.x + nx * s, P0z = C.z + nz * s;
      for (const [b, a] of [[back, ahead], [back - 1.5, ahead], [back, ahead - 1.5], [back - 1.5, ahead - 1.5]]) {
        const sx = P0x - ux * b, sz = P0z - uz * b, ex = P0x + ux * a, ez = P0z + uz * a;
        if (DS.clear(sx, sz, ex, ez)) return { sx, sz, ex, ez, s: +s.toFixed(2) };
      }
      return null;
    },
    gait(run) { const h = G.hero; if (run && h.behaviour !== 'athletic') P.tap('F2', 0.1); if (!run && h.behaviour !== 'normal') P.tap('F1', 0.1); },
    // measure a held walk: hold = under 0.3 m/s with the keys held (or out of play); spin = the view turning more than he
    // does (over 1/3 s)
    measure(keys, T, done, steer) {
      const h = G.hero, R = G.camRig, dt = 1 / 30;
      let hold = 0, maxHold = 0, holdAt = null, holdWith = null, holdAngle = 0, spin = 0, camMax = 0, py = R.yaw, pa = h.angle, offPlay = null, t = 0;
      const win = [];
      for (const k of keys) K.add(k);
      for (; t < T; t += dt) {
        if (steer) steer();
        const x0 = h.pos.x, z0 = h.pos.z;
        G.step(dt);
        const v = Math.hypot(h.pos.x - x0, h.pos.z - z0) / dt;
        const cd = norm(R.yaw - py), hd = norm(h.angle - pa); py = R.yaw; pa = h.angle;
        camMax = Math.max(camMax, Math.abs(cd) / dt);
        win.push(Math.abs(cd) - Math.abs(hd)); if (win.length > 10) win.shift();
        spin = Math.max(spin, win.reduce((a, b) => a + b, 0));
        const playing = G.state === 'play' && !G.trans;
        if (!playing && !offPlay) offPlay = { state: G.state, text: (document.querySelector('#dialog .text')?.textContent || '').slice(0, 90) };
        if (v < 0.3 || !playing) { hold += dt; if (hold > maxHold) { maxHold = hold; holdAt = [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2)]; holdWith = DS.contacts(h.pos.x, h.pos.z); holdAngle = DS.wedgeAngle(h.pos.x, h.pos.z); } } else hold = 0;
        if (!playing) { for (const k of keys) K.delete(k); P.settle(); for (const k of keys) K.add(k); }
        if (done && done()) break;
      }
      for (const k of ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown', ...keys]) K.delete(k);
      G.step(0.15);
      return { maxHold: +maxHold.toFixed(2), holdAt, holdWith, holdAngle, spin: +spin.toFixed(2), camMax: +camMax.toFixed(2), offPlay, t: +t.toFixed(1) };
    },
    // to a start by keys, facing the way
    toStart(sx, sz, fx, fz) {
      P.settle();
      const r = P.go(sx, sz, { tol: 0.3, maxT: 45 });
      P.settle();
      const h = G.hero, d = Math.hypot(h.pos.x - sx, h.pos.z - sz);
      if (d > 0.9) return { ok: false, d: +d.toFixed(2), r: r?.r };
      P.face(fx, fz); G.step(0.3);
      return { ok: true, d: +d.toFixed(2) };
    },
    // a straight walk past him by keys (Up held; Modern: the same key, the view behind him)
    walk(L, { run = false, modern = false } = {}) {
      DS.gait(run);
      const st = DS.toStart(L.sx, L.sz, L.ex, L.ez);
      if (!st.ok) return { skip: 'start not reached', ...st };
      const h = G.hero, len = Math.hypot(L.ex - L.sx, L.ez - L.sz), ux = (L.ex - L.sx) / len, uz = (L.ez - L.sz) / len;
      const prog = () => (h.pos.x - L.sx) * ux + (h.pos.z - L.sz) * uz;
      if (modern) { G.settings.controls = 'modern'; G.camRig.recenter?.(); G.step(0.8); }
      const minGap = { v: Infinity };
      const m = DS.measure(['ArrowUp'], len / (run ? 4 : 1.8) + 3, () => { minGap.v = Math.min(minGap.v, DS.gap(h.pos.x, h.pos.z)); return prog() >= len - 1.0; });
      if (modern) G.settings.controls = 'classic';
      return { ...m, reached: prog() >= len - 1.2, prog: +prog().toFixed(1), len: +len.toFixed(1), touched: minGap.v < 0.03, minGap: +minGap.v.toFixed(2) };
    },
    // a lap round him at `clear` m from his outline, steered by Left/Right with Up held; dir +1 / -1
    lap(dir, { run = false, clear = 0.5 } = {}) {
      DS.gait(run);
      const C = DS.centre(), h = G.hero;
      const ring = (phi) => { for (let r = 0.5; r < 7; r += 0.02) { const x = C.x + Math.sin(phi) * r, z = C.z + Math.cos(phi) * r; if (DS.gap(x, z) >= clear) return { x, z }; } return null; };
      // start where the ring is clear of everything else
      let phi0 = null;
      for (let k = 0; k < 12 && phi0 == null; k++) { const p = ring(k * Math.PI / 6), q = ring(k * Math.PI / 6 + dir * 0.4); if (p && q && DS.clear(p.x, p.z, q.x, q.z)) phi0 = k * Math.PI / 6; }
      if (phi0 == null) return { skip: 'no clear start on the ring' };
      const p0 = ring(phi0), p1 = ring(phi0 + dir * 0.4);
      const st = DS.toStart(p0.x, p0.z, p1.x, p1.z);
      if (!st.ok) return { skip: 'start not reached', ...st };
      let acc = 0, prev = Math.atan2(h.pos.x - C.x, h.pos.z - C.z), maxOff = 0;
      const steer = () => {
        const a = Math.atan2(h.pos.x - C.x, h.pos.z - C.z);
        acc += norm(a - prev); prev = a;
        const q = ring(a + dir * 0.45), want = Math.atan2(q.x - h.pos.x, q.z - h.pos.z), diff = norm(want - h.angle);
        K.delete('ArrowLeft'); K.delete('ArrowRight');
        if (Math.abs(diff) > 0.1) K.add(diff > 0 ? 'ArrowLeft' : 'ArrowRight');
        maxOff = Math.max(maxOff, DS.gap(h.pos.x, h.pos.z));
      };
      const m = DS.measure(['ArrowUp'], run ? 14 : 22, () => Math.abs(acc) >= 2 * Math.PI, steer);
      return { ...m, laps: +(Math.abs(acc) / (2 * Math.PI)).toFixed(2), spin: m.spin, maxOff: +maxOff.toFixed(1) };
    },
    // the tester's lines from the trace (v182: the ring 6 m round (-53.9, 70.0), heading back across it): [bearing/8 π, offset]
    trace(b, off, run = false) {
      const cx = -53.9, cz = 70.0, a = b * Math.PI / 8, sx = cx + Math.sin(a) * 6 + Math.cos(a) * off, sz = cz + Math.cos(a) * 6 - Math.sin(a) * off;
      const th = a + Math.PI, ex = sx + Math.sin(th) * 11, ez = sz + Math.cos(th) * 11;
      const w = DS.walk({ sx, sz, ex, ez }, { run });
      // stopped at him: a little turn (Left or Right, about 30°) and Up walks him on along him (≥ 0.8 m in 1 s)
      if (!w.skip && !w.reached) {
        const h = G.hero, x0 = h.pos.x, z0 = h.pos.z, a0 = h.angle;
        w.escape = [];
        for (const k of ['ArrowLeft', 'ArrowRight']) {
          h.pos.x = x0; h.pos.z = z0; h.angle = a0; h.resetMotion(); G.step(0.1);   // (back to where he stopped, as stopped)
          P.holdFor([k], 0.33); const x1 = h.pos.x, z1 = h.pos.z; P.holdFor(['ArrowUp'], 1.0); G.step(0.1);
          w.escape.push(+Math.hypot(h.pos.x - x1, h.pos.z - z1).toFixed(2));
        }
      }
      return w;
    },
  });
  if (before) DS.v182();
  P.yardFirst = false;
}, BEFORE);

// the walks of a section: lines past him from 8 directions on both sides; returns the rows
const pastLines = async (tag, { run = false, modern = false } = {}) => {
  const rows = await ev(({ run, modern }) => {
    const out = [];
    for (let k = 0; k < 8; k++) for (const side of [1, -1]) {
      const th = k * Math.PI / 4 + 0.2;   // (a little off the axes)
      const L = DS.line(th, side);
      if (!L) { out.push({ k, side, skip: 'no clear line' }); continue; }
      out.push({ k, side, s: L.s, ...DS.walk(L, { run, modern }) });
    }
    return out;
  }, { run, modern });
  const walked = rows.filter((r) => !r.skip), dirs = new Set(walked.map((r) => r.k)).size;
  const bad = walked.filter((r) => r.maxHold > 1 || !r.reached || r.spin > 0.35 || r.offPlay);
  log(`${tag}: ${walked.length} walked (${dirs} directions), ${rows.length - walked.length} not walked`, rows.filter((r) => r.skip));
  for (const r of walked) log(`  k${r.k} side ${r.side}: hold ${r.maxHold} s${r.holdWith?.length ? ' with ' + r.holdWith.join('+') : ''} reached ${r.reached} (${r.prog}/${r.len}) touched ${r.touched} spin ${r.spin} cam ${r.camMax} rad/s ${r.offPlay ? 'OFF PLAY ' + JSON.stringify(r.offPlay) : ''}`);
  return { rows, walked, dirs, bad };
};

let first = true;
const boot = async (query = '?nocine') => {
  if (!first) await page.goto('about:blank');
  first = false;
  await open(page, query);
};

// ================================================================ A: a new game, the yard's first minutes
if (ONLY.includes('A') || ONLY.includes('C')) {
  await boot();
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
  await ev(() => { game.testFreeze = true; game.step(1.2); });
  await helpers();
  const out = await ev(() => {
    const sp = game.room.searches.find((x) => x.id === 'cupboard'); P.use(sp.x, sp.z);
    for (let i = 0; i < 40 && game.state !== 'play'; i++) { if (game.state === 'found') P.tap('KeyE', 0.2); P.settle(); }
    game.step(0.5);
    const e = game.room.exits.find((x) => x.to === 'outdoor'); P.through(e.x, e.z); game.step(1.0); P.settle();
    // (the lane's copper pipe knocks as he first passes it, and he says so: heard first, as a player would, so its line
    //  does not open in the middle of a measured walk)
    const Kk = game.story.cur.home?.parts?.kiosk; if (Kk) { P.go(Kk.pipe.x + 2.5, Kk.pipe.z, { tol: 0.8, maxT: 30 }); P.settle(); game.step(1.5); P.settle(); }
    const D = game.world.dinofly;
    return { room: game.room?.id ?? 'citadel', state: game.state, ball: game.hero.hasBall, tut: !!game.flags.pr_tut2, pieces: DS.pieces().length, rocks: DS.rocks().length, d: +Math.hypot(game.hero.pos.x - D.position.x, game.hero.pos.z - D.position.z).toFixed(1) };
  });
  check('A0 a new game: out of the house with the ball, in the yard (the opening\'s steps on); his shape in force' + (BEFORE ? ' (BEFORE: v182\'s box, tail cylinder and boulder)' : ''), out.room === 'citadel' && out.state === 'play' && out.ball && out.tut && (BEFORE ? out.pieces === 2 && out.rocks === 1 : out.pieces === 6), out);
  if (!BEFORE) {
    const sh = await ev(() => {
      const C = DS.centre(), D = game.world.dinofly, PH = game.physics;
      // the nearest Twinsen can stand to his pivot (HEAR_SNEAK 1.2 m) and the nearest rock or bush to his outline
      let near = 9; for (let i = -80; i <= 80; i++) for (let j = -80; j <= 80; j++) { const x = D.position.x + i * 0.04, z = D.position.z + j * 0.04; if (DS.gap(x, z) >= 0) near = Math.min(near, Math.hypot(x - D.position.x, z - D.position.z)); }
      let obst = 9; for (const c of PH.colliders) if (!c.dinofly && c.enabled && c.block && c.type === 'cyl' && Math.hypot(c.x - C.x, c.z - C.z) < 8) obst = Math.min(obst, DS.gap(c.x, c.z) + game.hero.radius - c.r);
      return { near: +near.toFixed(2), obstacleGap: +obst.toFixed(2) };
    });
    check('A0b his outline keeps Twinsen ≥ 1.25 m from his pivot (crept up to in Discreet he sleeps on: HEAR_SNEAK 1.2) and every low obstacle (rock, bush) ≥ 1.2 m from it (a lane wider than Twinsen)', sh.near >= 1.25 && sh.obstacleGap >= 1.2, sh);
  }
  if (ONLY.includes('A')) {
    const W = await pastLines('A1 Classic, walking');
    check('A1 Classic, walking: past him from ≥ 8 directions on both sides, grazing his outline: no hold over 1 s, every walk past him, the view never turning by itself', W.dirs >= 8 && W.walked.length >= 12 && W.bad.length === 0, { walked: W.walked.length, dirs: W.dirs, bad: W.bad.map((r) => ({ k: r.k, side: r.side, hold: r.maxHold, at: r.holdAt, with: r.holdWith, reached: r.reached, spin: r.spin, off: r.offPlay })) });
    const R = await pastLines('A2 Classic, running', { run: true });
    check('A2 Classic, running (Athletic): the same', R.dirs >= 8 && R.walked.length >= 12 && R.bad.length === 0, { walked: R.walked.length, dirs: R.dirs, bad: R.bad.map((r) => ({ k: r.k, side: r.side, hold: r.maxHold, at: r.holdAt, with: r.holdWith, reached: r.reached, spin: r.spin, off: r.offPlay })) });
    const M = await pastLines('A3 Modern, walking', { modern: true });
    check('A3 Modern controls, walking: the same', M.dirs >= 8 && M.walked.length >= 12 && M.bad.length === 0, { walked: M.walked.length, dirs: M.dirs, bad: M.bad.map((r) => ({ k: r.k, side: r.side, hold: r.maxHold, at: r.holdAt, with: r.holdWith, reached: r.reached, spin: r.spin, off: r.offPlay })) });
    const laps = await ev(() => [[1, false], [-1, false], [1, true], [-1, true]].map(([dir, run]) => ({ dir, run, ...DS.lap(dir, { run }) })));
    for (const l of laps) log(`A4 lap dir ${l.dir} ${l.run ? 'run' : 'walk'}`, l);
    check('A4 round him (0.5 m off his outline, steered by Left/Right, Up held), both ways, walking and running: a whole lap, no hold over 1 s, the view never turning by itself', laps.every((l) => !l.skip && l.laps >= 1 && l.maxHold <= 1 && l.spin <= 0.35 && !l.offPlay), laps.map((l) => ({ dir: l.dir, run: l.run, skip: l.skip, laps: l.laps, hold: l.maxHold, at: l.holdAt, with: l.holdWith, spin: l.spin, cam: l.camMax })));
    // the tester's lines (v182's trace): b8 +1.4 through the boulder's gap (held 4.1 s, then for as long as Up was held),
    // b4 +0.7 into the tail's V (3.1 s), b12 -0.7 into the pocket (3.2 s), b5 -1.4 along the flank into the V (3.7 s), b13 +0.7
    const tr = await ev(() => [[8, 1.4], [4, 0.7], [12, -0.7], [5, -1.4], [13, 0.7], [9, 0.7], [11, -0.7]].map(([b, off]) => ({ b, off, ...DS.trace(b, off) })));
    for (const r of tr) log(`A5 trace b${r.b} ${r.off}`, r);
    // (a walk straight at him stops at him, as at a wall, also in one of his outline's shallow inner corners, ≥ 146°;
    //  what must never happen is a hold in a wedge (touching things that push him out more than 60° apart: v182's V was
    //  128°), against the boulder, or with nothing of his to stop him)
    const wedge = (r) => (r.escape && Math.max(...r.escape) < 0.8) || r.maxHold > 1 && (!r.holdWith?.length || r.holdWith.includes('boulder') || !r.holdWith.every((w) => w.startsWith('dino')) || r.holdAngle > 60);
    check('A5 the tester\'s lines from v182\'s trace (into the tail\'s V, through the boulder\'s gap, into the pocket, along the flank): never wedged (a hold over 1 s between things pushing him out > 60° apart, against the boulder, or with nothing of his); straight at him he stops as at a wall, and a 30° turn walks him on, the view never turning by itself', tr.every((r) => !r.skip && !wedge(r) && r.spin <= 0.35 && !r.offPlay), tr.map((r) => ({ b: r.b, off: r.off, skip: r.skip, hold: r.maxHold, at: r.holdAt, with: r.holdWith, angle: r.holdAngle, escape: r.escape, reached: r.reached, spin: r.spin })));
    // the step's petting (BEHAVIOUR-MODES): Discreet, crept up to at each side and the tail he sleeps on; "Pet"; petted
    const pet = await ev(() => {
      const D = game.world.pets.find((q) => q.id === 'dinofly'), S = D.state, C = DS.centre(), out = [];
      P.settle(); game.step(4);   // (asleep again after the walks: SETTLE 3 s)
      if (game.hero.behaviour !== 'discreet') P.tap('F4', 0.1);
      for (const phi of [Math.PI / 2 + 0.54, -Math.PI / 2 + 0.54, Math.PI + 0.54]) {
        let p = null; for (let r = 0.5; r < 5 && !p; r += 0.02) { const x = C.x + Math.sin(phi) * r, z = C.z + Math.cos(phi) * r; if (DS.gap(x, z) >= 0.05) p = { x, z }; }
        P.go(p.x, p.z, { tol: 0.3, maxT: 30 }); P.face(C.x, C.z); game.step(0.4);
        out.push({ phi: +phi.toFixed(2), d: +Math.hypot(game.hero.pos.x - D.x, game.hero.pos.z - D.z).toFixed(2), asleep: S.asleep(), prompt: document.querySelector('#prompt.show')?.textContent || '' });
      }
      P.tap('KeyE', 0.1); P.settle(); game.step(0.4);
      return { at: out, pr_dino: !!game.flags.pr_dino };
    });
    check('A6 Discreet: crept up to his two flanks and his tail he sleeps on and offers "Pet"; petted (pr_dino)', pet.at.every((a) => a.asleep && /Pet/.test(a.prompt)) && pet.pr_dino, pet);
  }
  // ============================================================ C: old saves made where v182 held him
  if (ONLY.includes('C') && !BEFORE) {
    await ev(() => { P.settle(); game.save(false); });
    const base = await ev(() => localStorage.getItem('lba3_save_v1'));
    const spots = [[-55.18, 67.75], [-53.53, 68.46], [-54.66, 68.91]];
    const res = [];
    for (const [x, z] of spots) {
      const sv = JSON.parse(base); sv.hero.x = x; sv.hero.z = z;
      await ev((v) => localStorage.setItem('lba3_save_v1', v), JSON.stringify(sv));
      await open(page, '?nocine');
      await page.click('[data-act="continue"]', { timeout: 60000 });
      await page.waitForFunction(() => game.state === 'play' && !game.trans, null, { timeout: 600000 });
      await ev(() => { game.testFreeze = true; game.step(0.6); });
      await helpers();
      res.push(await ev(({ x, z }) => {
        const G = game, h = G.hero, PH = G.physics;
        P.settle(); G.step(0.5);
        const at = { x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2) }, overlap = +PH.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius).toFixed(3);
        const moves = [];
        if (h.behaviour !== 'normal') P.tap('F1', 0.1);   // (the save was made in Discreet, after A6's petting)
        for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
          P.face(h.pos.x + Math.sin(a) * 5, h.pos.z + Math.cos(a) * 5);
          const x0 = h.pos.x, z0 = h.pos.z; G.input.keys.add('ArrowUp'); for (let i = 0; i < 36; i++) G.step(1 / 30); G.input.keys.delete('ArrowUp'); G.step(0.1);
          moves.push(+Math.hypot(h.pos.x - x0, h.pos.z - z0).toFixed(2));
        }
        return { saved: [x, z], at, overlap, moves };
      }, { x, z }));
    }
    for (const r of res) log('C old save', r);
    check('C1 old saves made where v182 held him (the boulder\'s gap, the tail\'s V, the pocket): Continue puts him clear of every collider and he walks off (≥ 1 m in 1.2 s) in at least 3 of 4 directions', res.every((r) => r.overlap < 0.02 && r.moves.filter((m) => m >= 1).length >= 3), res);
  }
}

// ================================================================ B: a later chapter (chapter 10, Baldino in the garden)
if (ONLY.includes('B')) {
  await boot('?nocine');
  await ev((v) => localStorage.setItem('lba3_save_v1', v), oldSave('base-13-cit'));
  await open(page, '?nocine');
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans, null, { timeout: 600000 });
  await ev(() => { game.testFreeze = true; game.step(0.6); });
  await helpers();
  const st = await ev(() => {
    P.settle();
    const D = game.world.dinofly;
    if (game.room) { P.go(D.position.x + 4, D.position.z + 3, { tol: 1.0, maxT: 200 }); P.settle(); }
    P.go(D.position.x + 4, D.position.z + 3, { tol: 1.0, maxT: 200 }); P.settle();
    const b = P.npc?.('baldino');
    return { chapter: game.flags.chapterKey, room: game.room?.id ?? 'citadel', d: +Math.hypot(game.hero.pos.x - D.position.x, game.hero.pos.z - D.position.z).toFixed(1), baldino: b?.present ? [+b.pos.x.toFixed(1), +b.pos.z.toFixed(1)] : null };
  });
  log('B0', st);
  const W = await pastLines('B1 chapter 10, walking');
  const laps = await ev(() => [1, -1].map((dir) => ({ dir, ...DS.lap(dir) })));
  for (const l of laps) log(`B2 lap dir ${l.dir}`, l);
  check('B1 chapter 10 (Baldino waiting in the garden by him): past him from ≥ 8 directions on both sides, no hold over 1 s, every walk past, the view never turning by itself', st.room === 'citadel' && st.d < 7 && W.dirs >= 8 && W.walked.length >= 12 && W.bad.length === 0, { st, walked: W.walked.length, dirs: W.dirs, bad: W.bad.map((r) => ({ k: r.k, side: r.side, hold: r.maxHold, at: r.holdAt, with: r.holdWith, reached: r.reached, spin: r.spin, off: r.offPlay })) });
  check('B2 chapter 10: round him both ways, a whole lap, no hold over 1 s', laps.every((l) => !l.skip && l.laps >= 1 && l.maxHold <= 1 && l.spin <= 0.35 && !l.offPlay), laps.map((l) => ({ dir: l.dir, skip: l.skip, laps: l.laps, hold: l.maxHold, at: l.holdAt, with: l.holdWith, spin: l.spin })));
}

await browser.close();
done();
