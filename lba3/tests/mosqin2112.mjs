// MOSQIN-2112 phase 2 (21.12.2026; docs/lba-maturity/MOSQIN-2112.md; the owner: idea B, the Queen's trial; the whole Nest;
// the Blowtron, or 35 kashes to one who bought it at Nara's): Mosquibee's inside, played by input where it says INPUT
// (tests/lib/player.js: the arrow keys and E). A route over a room's plan (its cells, one-layer steps and flights, the
// cells under a flight's treads left out) gives the waypoints; every step between them is walked by the keys.
//   - the switch: `?mosqin=old` has no door in the keepers' hall's back wall, the hall's pieces, Zuzz's spots and the
//     island's outdoor doors as with it; a save made inside a room loads under the switch too and leads out;
//   - the way in (INPUT): the honey hoist down, the keepers' hall by its door, Zuzz's line, the hall's new door;
//   - the Nest (INPUT): from the keepers' door up through the comb to the Queen's door, no life lost;
//   - chapter 5: the Queen says come back later, the arena's gate shut;
//   - chapter 6 with the blowgun: her outdoor word and the journal's entry; inside, the invitation, the gate opens;
//   - the arena (INPUT): a look down a grate tells the prize's door; a wrong door, the crowd laughs, every door shut till he
//     leaves; out and back in, the prize behind a door anew; the right one: the Blowtron. Again with the Blowtron bought:
//     35 kashes;
//   - after the win: her lines in the crisis and after it, the arena dressed for each;
//   - a save inside each room → Continue: back there, on its floor;
//   - falls: the route loses no life; off the ground pad onto the well floor (2.2 m) costs none; off the top pad 2 life
//     and a knockdown, and the way back up by input;
//   - budget: draw calls and triangles at six spots a room (SwiftShader: counts, no GPU time).
// ISO (logged): chapters are set by their flags, items given by flag (the blowgun, the Blowtron for the paid case), and
// he is put at a room's spawn where a section starts.
import { launch, open, menu, checker, quitAndKeep } from './lib/boot.mjs';
import { hearer, linesOf } from './lib/heard.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
let { browser, context, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const H = hearer(() => page), said = H.said;
const has = (lines, re) => lines.some((l) => re.test(l));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const shot = async (n) => { if (!SHOTS) return; await ev(() => game.renderer.render()); await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 80, timeout: 240000 }); };

// ---------------------------------------------------------------- in the page: chapters, rooms, the route over a plan
const helpers = () => ev(async () => {
  const ZI = await import('/src/game/zislands.js'), M = await import('/src/game/mosqin.js'); window.ZI = ZI; window.MQ = M.MQ; window.MQ_ON = M.MOSQIN;
  window.BASE ??= JSON.parse(JSON.stringify(game.flags));
  window.setChapter = (key, extra = {}) => {
    const G = game, f = G.flags; P.settle();
    for (const k of Object.keys(f)) delete f[k];
    Object.assign(f, JSON.parse(JSON.stringify(BASE)), { prologueDone: true, intro: true, chapterKey: key, c1_water: true, c1_done: true }, extra);
    f.chapter = G.story.chapters.findIndex((c) => c.key === key); G.hero.hasBall = true;
    G.story.applyFlags(); G.story.refreshCast(); G.step(0.5); P.settle();
  };
  window.toIsle = (n) => { const G = game, reg = 'isle_' + n; G.regions.ensure(reg, 'test'); const R = G.rooms[reg]; G.enterRoom(reg, R.spawn, true); P.settle(); G.story.refreshCast(); G.step(0.3); return R; };
  window.toRoom = (id, spot) => { const G = game; G.regions.ensure(id, 'test'); const R = G.rooms[id], s = spot ? MQ[id]?.spots[spot] : null; G.enterRoom(id, s ? { x: s.x, z: s.z, a: s.a } : R.spawn, true); P.settle(); G.step(0.3); P.settle(); return R; };
  window.here = () => { const G = game, h = G.hero.pos; return { room: G.room?.id, y: +h.y.toFixed(2), floor: Math.abs(h.y - G.physics.groundAt(h.x, h.z, h.y + 0.5)) < 0.15, hp: G.hero.hp }; };
  window.walkIn = (rid) => { const G = game, d = G.story.doors().find((q) => q.room === rid); if (!d) return { r: 'no door' };
    const sd = G.room?.shutDoors?.find((q) => q.id === d.house); if (sd) { const a = sd.ry ?? 0, h = G.hero, l = 2.2, sx = d.x + Math.sin(a) * l, sz = d.z + Math.cos(a) * l; h.pos.set(sx, G.physics.groundAt(sx, sz, h.pos.y + 8), sz); h.angle = Math.atan2(d.x - sx, d.z - sz); G.camRig.snap(); G.step(0.3); P.settle(); }
    const t = P.through(d.x, d.z); P.settle(); G.step(0.5); return { r: t.r, room: G.room?.id }; };
  window.exitTo = (room) => { const G = game, e = G.room?.exits?.find((x) => x.room === room || x.to === room); if (!e) return { r: 'no exit' }; 
    // (beside it: turned to it and forward, as a player; P.through's planner takes the point past a pad's edge for one on the well's floor)
    let t = null; if (Math.hypot(e.x - G.hero.pos.x, e.z - G.hero.pos.z) < 4) { const r0 = G.room.id; P.face(e.x, e.z); for (let k = 0; k < 35 && !G.trans && G.room?.id === r0; k++) P.holdFor(['ArrowUp'], 0.1); if (G.trans || G.room?.id !== r0) t = { r: 'transition' }; }
    t ??= P.through(e.x, e.z); P.settle(); G.step(0.3); return { r: t.r, to: G.room?.id }; };
  window.cellOf = (room, x, z) => { const Q = MQ[room], G = Q.G; return [Math.floor((x - Q.at.x) / 0.87 + G.NI / 2), Math.floor((z - Q.at.z) / 0.87 + G.NJ / 2)]; };
  window.mqRoute = (room, from, to, floor0 = false, loose = false) => {   // (floor0: the well's floor, at 0 under every open cell, walked too)
    const Q = MQ[room], G = Q.G, Pl = G.P, key = (i, j) => i + ',' + j, Hh = (i, j) => G.h(i, j) ?? (floor0 && i >= 0 && j >= 0 && i < G.NI && j < G.NJ ? 0 : null);
    const adj = new Map(), under = new Set(), F = [], VIA = new Map();
    const add = (a, b) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push(b); };
    for (const f of Pl.flights) {
      if (f[0] === 'P') {   // along a face: up from (i, j) toward (di, dj), off its head on the side away from its rail
        const [, i, j, di, dj, , hi, lo] = f, vx = Math.abs(dj), vz = Math.abs(di), kk = Math.floor((hi - lo - 1) * 0.37 / 0.87);
        for (let k = 0; k <= kk; k++) under.add(key(i + di * k, j + dj * k));
        const top = [i + di * (kk + 0.3), j + dj * (kk + 0.3)], foot = [i - di * 0.35, j - dj * 0.35];
        for (const [bi, bj] of [[i - di, j - dj], [i + vx, j + vz]]) if (Hh(bi, bj) === lo) { const A = key(bi, bj), B = key(i + di * kk - vx, j + dj * kk - vz); F.push([A, B]); VIA.set(A + '>' + B, [foot, top]); VIA.set(B + '>' + A, [top, foot]); }
        continue;
      }
      const [i, j, di, dj, w, hi, lo] = f, vx = Math.abs(dj), vz = Math.abs(di), kk = Math.floor((hi - lo - 1) * 0.42 / 0.87 - 0.05);
      for (let q = 0; q < w; q++) {
        const ti = i + vx * q, tj = j + vz * q;
        for (let k = 1; k <= kk; k++) under.add(key(ti + di * k, tj + dj * k));
        for (let k = kk + 1; k < kk + 6; k++) { const bi = ti + di * k, bj = tj + dj * k; if (Hh(bi, bj) === lo) { F.push([key(ti, tj), key(bi, bj)]); break; } }
      }
    }
    // (a cell with something standing in its middle, a pod, a lamp, someone, is walked round; loose: where that leaves no way, not)
    const ends = [key(...from), key(...to)], taken = (i, j) => { if (ends.includes(key(i, j))) return false; const c = Q.cell(i, j); const y = (Hh(i, j) ?? 0) * 0.434; return game.physics.blockedAt(c.x, c.z, y, 0.3) || game.npcs.some((n) => n.present && Math.abs(n.pos.y - y) < 1 && Math.hypot(n.pos.x - c.x, n.pos.z - c.z) < 0.95); };
    if (!loose) for (let j = 0; j < G.NJ; j++) for (let i = 0; i < G.NI; i++) if (Hh(i, j) != null && !under.has(key(i, j)) && !F.some((f) => f.includes(key(i, j))) && taken(i, j)) under.add(key(i, j));
    for (let j = 0; j < G.NJ; j++) for (let i = 0; i < G.NI; i++) {
      const h = Hh(i, j); if (h == null || under.has(key(i, j))) continue;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const h2 = Hh(i + di, j + dj); if (h2 != null && !under.has(key(i + di, j + dj)) && Math.abs(h2 - h) <= 1) add(key(i, j), key(i + di, j + dj)); }
    }
    for (const [a, b] of F) { add(a, b); add(b, a); }
    const s = key(...from), goal = key(...to), prev = new Map([[s, null]]), qu = [s];
    while (qu.length) { const c = qu.shift(); if (c === goal) break; for (const n of adj.get(c) || []) if (!prev.has(n)) { prev.set(n, c); qu.push(n); } }
    if (!prev.has(goal)) return loose ? null : mqRoute(room, from, to, floor0, true);
    const path = []; for (let c = goal; c; c = prev.get(c)) path.unshift(c.split(',').map(Number));
    const pts = [];
    for (let q = 0; q < path.length; q++) {
      const [i, j] = path[q], c = Q.cell(i, j);
      if (q) {   // (a flight: its treads one by one)
        const [pi, pj] = path[q - 1], via = VIA.get(key(pi, pj) + '>' + key(i, j)), seq = [Q.cell(pi, pj), ...(via || []).map(([a, b]) => Q.cell(a, b)), c];
        for (let m = 1; m < seq.length; m++) {
          const p = seq[m - 1], e = seq[m], d = Math.hypot(e.x - p.x, e.z - p.z);
          if (d > 1.2 || via) for (let t = 0.4; t < d - 0.2; t += 0.4) pts.push([p.x + (e.x - p.x) * t / d, p.z + (e.z - p.z) * t / d, Math.min(c.y, p.y), i, j, 'tread']);
          if (m < seq.length - 1) pts.push([e.x, e.z, Math.min(c.y, p.y), i, j, 'tread']);
        }
      }
      // (along a drop he keeps off the edge, as a player does: 0.3 m in from the open side, the middle of a two-cell bridge)
      const safe = (a, b) => { const q2 = Hh(a, b), q1 = Hh(i, j); return q2 != null && Math.abs(q2 - q1) <= 1 && !under.has(key(a, b)); };
      const ox = safe(i - 1, j) === safe(i + 1, j) ? 0 : safe(i + 1, j) ? 0.3 : -0.3, oz = safe(i, j - 1) === safe(i, j + 1) ? 0 : safe(i, j + 1) ? 0.3 : -0.3;
      const onF = q + 1 < path.length && F.some(([A, B]) => (A === key(i, j) && B === key(...path[q + 1])) || (B === key(i, j) && A === key(...path[q + 1]))) || q && F.some(([A, B]) => (A === key(i, j) && B === key(...path[q - 1])) || (B === key(i, j) && A === key(...path[q - 1])));
      const last = q === path.length - 1 || onF;   // (the goal itself, and a flight's head and foot, at their middles)
      pts.push([c.x + (last ? 0 : ox), c.z + (last ? 0 : oz), c.y, i, j]);
    }
    return pts;
  };
  // on a flight's treads: turned to the point (the arrow keys) and forward, as a player picks his way up (the harness's
  // planner does not plan a flight's treads)
  window.steer = (x, z, tol, maxT = 8) => { const h = game.hero; let t = 0;
    while (t < maxT) { const d = Math.hypot(x - h.pos.x, z - h.pos.z); if (d <= tol) return { r: 'arrived', t }; P.face(x, z, 0.5); P.holdFor(['ArrowUp'], Math.min(0.1, d / 6 + 0.02)); t += 0.1; }
    return { r: 'timeout', t }; };
  // from cell to cell (under a metre and a half, in a straight line) by plain keys: turned to it, ArrowUp held. Not P.go, the
  // harness's planner, which this room defeats twice (23.12): it takes a slow turn for being stuck and backs off a pad's
  // edge, and where the point is beside a rail's foot it takes the same point on the well's floor, under the pad, for it.
  // (a longer way, over the floor between the stilts: P.go)
  window.turnGo = (x, z, tol, maxT) => { const h = game.hero, d = Math.hypot(x - h.pos.x, z - h.pos.z); if (d < 1.6) { const r = steer(x, z, tol, 6); if (r.r === 'arrived') return r; } if (d > tol) P.face(x, z); return P.go(x, z, { tol, maxT, fight: false, planTol: 0.3 }); };
  // walk from where he stands to cell `to` by input: P.go to each waypoint in turn (steer on the treads)
  window.mqWalk = (room, to, floor0 = false) => {
    const G = game, h = G.hero; if (G.room?.id !== room) return { r: 'not in ' + room };
    const from = cellOf(room, h.pos.x, h.pos.z), r = mqRoute(room, from, to, floor0); if (!r) return { r: 'no route', from, to };
    const hp0 = h.hp; let last = null;
    for (let k = 1; k < r.length; k++) {
      const [x, z, y] = r[k], g = r[k][5] ? steer(x, z, 0.2) : turnGo(x, z, 0.35, 30);
      last = { k, r: g.r, at: [+h.pos.x.toFixed(2), +h.pos.y.toFixed(2), +h.pos.z.toFixed(2)], want: [r[k][3], r[k][4], +y.toFixed(2)] };
      if (g.r !== 'arrived' || h.pos.y < y - 0.6) return { r: 'failed', last, n: r.length, hp: [hp0, h.hp] };
    }
    return { r: 'arrived', n: r.length, cell: cellOf(room, h.pos.x, h.pos.z), y: +h.pos.y.toFixed(2), hp: [hp0, h.hp] };
  };
  // from the well's floor after a fall, by input: under the high pads (their tops alone over his head) and between their
  // stilts to the low step (a pad one layer high), up it; then the comb's way to cell `to`
  window.floorWalk = (room, to) => {
    const G = game, h = G.hero, Q = MQ[room], Pl = Q.G, L = 0.434, key = (i, j) => i + ',' + j, under = new Set();
    for (const f of Pl.P.flights) { if (f[0] === 'P') { const [, i, j, di, dj, , hi, lo] = f, kk = Math.floor((hi - lo - 1) * 0.37 / 0.87); for (let k = 0; k <= kk; k++) under.add(key(i + di * k, j + dj * k)); continue; }
      const [i, j, di, dj, w, hi, lo] = f, vx = Math.abs(dj), vz = Math.abs(di), kk = Math.floor((hi - lo - 1) * 0.42 / 0.87 - 0.05);
      for (let q = 0; q < w; q++) for (let k = 0; k <= kk + 1; k++) under.add(key(i + vx * q + di * k, j + vz * q + dj * k)); }
    const open = (i, j) => i >= 0 && j >= 0 && i < Pl.NI && j < Pl.NJ && !under.has(key(i, j)) && (Pl.h(i, j) == null || Pl.h(i, j) * L - 0.25 > 1.75) && !G.physics.blockedAt(Q.cell(i, j).x, Q.cell(i, j).z, 0, 0.36);   // (and no stilt in its middle)
    const s = cellOf(room, h.pos.x, h.pos.z), prev = new Map([[key(...s), null]]), qu = [s]; let goal = null, step = null;
    while (qu.length && !goal) { const [a, b] = qu.shift(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + di, z = b + dj;
      if (Pl.h(x, z) === 1) { goal = [a, b]; step = [x, z]; break; } if (open(x, z) && !prev.has(key(x, z))) { prev.set(key(x, z), key(a, b)); qu.push([x, z]); } } }
    if (!goal) return { r: 'no way to a step', from: s };
    const path = []; for (let c = key(...goal); c; c = prev.get(c)) path.unshift(c.split(',').map(Number));
    const track = []; for (const [i, j] of [...path, step]) { const c = Q.cell(i, j), g = turnGo(c.x, c.z, i === step[0] && j === step[1] ? 0.2 : 0.6, 20); track.push([i, j, +h.pos.y.toFixed(2)]); if (g.r !== 'arrived') return { r: 'stuck on the floor', at: [i, j], n: path.length, hero: [+(h.pos.x - c.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - c.z).toFixed(2)], g: g.r, track: track.slice(-10) }; }
    const up = here(); const w = mqWalk(room, to); return { r: w.r, floorCells: path.length, step, up, w };
  };
  // walk off a pad's edge by input: turn to face the point (the arrow keys), forward until he has dropped and landed
  window.walkOff = (tx, tz, y0) => { const h = game.hero; P.face(tx, tz); for (let s = 0; s < 60 && h.pos.y > y0 - 1; s++) P.holdFor(['ArrowUp'], 0.1);
    for (let s = 0; s < 120 && !h.onGround; s++) game.step(1 / 30); game.step(2); P.settle(); };
  // every flight of a room up and down by a plain held key: set at its foot (by hand), turned to it (the arrow keys), then
  // ArrowUp alone, held till he is up; turned round, ArrowUp held till he is down
  window.flightRuns = (room) => { const G = game, h = G.hero, Q = MQ[room], Pl = Q.G, L = 0.434, C = 0.87, out = [];
    for (const f of Pl.P.flights) { const al = f[0] === 'P', [i, j, di, dj, w, hi, lo, r0] = al ? f.slice(1) : f, run = r0 || (al ? 0.37 : 0.42), n = hi - lo - 1; if (n < 1) continue;
      const vx = Math.abs(dj), vz = Math.abs(di), ux = al ? -di : di, uz = al ? -dj : dj, m = (al ? 0 : (w - 1) / 2);   // (u: down the flight)
      const e = Q.cell(i + vx * m, j + vz * m), face = al ? { x: e.x - di * C / 2 + di * n * run, z: e.z - dj * C / 2 + dj * n * run } : { x: e.x + di * C / 2, z: e.z + dj * C / 2 };
      const at = (d) => ({ x: face.x + ux * d, z: face.z + uz * d }), line = al && Pl.h(i - di, j - dj) === lo, bare = (d) => Math.abs(G.physics.groundAt(at(d).x, at(d).z, lo * L + 0.6) - lo * L) < 0.1,
        foot = line ? Q.cell(i - di, j - dj) : al ? Q.cell(i + vx, j + vz) : at(n * run + (bare(n * run + 0.5) ? 0.5 : 0.3));   // (along a face: from the floor in line with it, or the pad beside its lowest treads; not from a neighbour flight's tread)
      const hold = (p, done) => { P.face(p.x, p.z); let t = 0; while (t < 12 && !done()) { P.holdFor(['ArrowUp'], 0.1); t += 0.1; } G.step(0.2); return +t.toFixed(1); };
      toRoom(room); h.hp = h.maxHp; h.pos.set(foot.x, lo * L + 0.02, foot.z); h.vy = 0; G.lastSafe = { x: foot.x, z: foot.z, y: lo * L }; G.camRig.snap(); G.step(0.3); P.settle();
      const y0 = +h.pos.y.toFixed(2); if (al && !line) hold(at(n * run - 0.35), () => Math.hypot(h.pos.x - at(n * run - 0.35).x, h.pos.z - at(n * run - 0.35).z) < 0.2);
      const t1 = hold(at(-1.5), () => h.pos.y > hi * L - 0.03), y1 = +h.pos.y.toFixed(2);
      const t2 = hold(at(n * run + 1), () => h.pos.y < lo * L + 0.03), y2 = +h.pos.y.toFixed(2);
      out.push({ f: f.join(), y: [y0, y1, y2], t: [t1, t2], ok: Math.abs(y0 - lo * L) < 0.1 && Math.abs(y1 - hi * L) < 0.1 && Math.abs(y2 - lo * L) < 0.1 && h.hp === h.maxHp }); }
    return out; };
  // a room spot's cell
  window.spotCell = (room, name) => { const s = MQ[room].spots[name]; return cellOf(room, s.x, s.z); };
});
let BASE0 = null;   // (a new game's flags: setChapter's base, carried over a reload, where the page's own would be the save's)
const boot = async (q = '') => { await open(page, '?nocine' + q); await menu(page, 'new'); await helpers(); BASE0 ??= await ev(() => BASE); await said(); };
const reload = async (q = '') => {
  const file = path.join(os.tmpdir(), 'mosqin2112-' + process.pid + '.json');
  await quitAndKeep(page, context, file); await browser.close();
  ({ browser, context, page } = await launch({ width: 1280, height: 720, storageState: file }));
  await open(page, '?nocine' + q); await menu(page, 'continue'); await ev((b) => { window.BASE = b; }, BASE0); await helpers(); await said();
  fs.rmSync(file, { force: true });
};
const hallOf = () => ev(() => { const G = game; G.regions.ensure('ih_mosquibee_26_15', 'test'); const R = G.rooms.ih_mosquibee_26_15, I = G.story.ihomes;
  const IH = window.__IH || null; return { exits: R.exits.map((e) => e.room || e.to), entries: Object.keys(R.entries || {}), placed: (window.IHreg?.ih_mosquibee_26_15?.placed || []).map((p) => `${p.name}@${p.x.toFixed(2)},${p.z.toFixed(2)}`) }; });

// (ONLY=falls: the falls, the budget and the ?mosqin=old load alone, for a quick look; the verdict needs the whole run)
if (!process.env.ONLY) {
// ================================================================ the switch off: today's interiors exactly
await boot('&mosqin=old');
await ev(async () => { window.IHreg = (await import('/src/game/ihomes.js')).IH; });
iso('?mosqin=old: chapter 6 by its flags');
await ev(() => setChapter('pass'));
const old = await ev(() => { const G = game, f = G.flags; toIsle('mosquibee');
  const doors = G.story.doors().filter((d) => d.region === 'isle_mosquibee').map((d) => `${d.room}@${d.x.toFixed(2)},${d.z.toFixed(2)}`).sort();
  toRoom('ih_mosquibee_26_15'); const R = G.room, Z = P.npc('il_zuzz');
  return { on: MQ_ON, doors, exits: R.exits.map((e) => e.room || e.to), placed: (IHreg.ih_mosquibee_26_15?.placed || []).map((p) => `${p.name}@${p.x.toFixed(2)},${p.z.toFixed(2)}`), zuzz: Z?.present ? [+Z.placed.x.toFixed(2), +Z.placed.z.toFixed(2)] : null, stops: (Z?.placed?.track || []).filter((s) => s.op === 'goto').map((s) => [+s.x.toFixed(2), +s.z.toFixed(2)]) }; });
await ev(() => { const Z = P.npc('il_zuzz'); return P.talk('il_zuzz').r; });
const oldZ = await said();
check('?mosqin=old: the switch reads off; the keepers\' hall has its street door only (no door into the hive)', old.on === false && old.exits.length === 1 && /-out$/.test(old.exits[0]), old);
check('?mosqin=old: Zuzz says one of his own lines, not the way into the hive', linesOf(oldZ, 'il_zuzz').length > 0 && !has(oldZ, /up through the comb/i), { oldZ });
// a save made inside the Nest (with the switch on) loads under the switch too and leads out: below, after the climb
await browser.close();
({ browser, context, page } = await launch({ width: 1280, height: 720 }));

// ================================================================ the switch on
await boot();
await ev(async () => { window.IHreg = (await import('/src/game/ihomes.js')).IH; });
iso('chapter 5 by its flags (steam): before the Queen\'s invitation');
await ev(() => setChapter('steam', { c5_started: true }));
const way = await ev(() => { const G = game, R = toIsle('mosquibee'), Hs = R.hoists?.[0];
  const doors = G.story.doors().filter((d) => d.region === 'isle_mosquibee').map((d) => `${d.room}@${d.x.toFixed(2)},${d.z.toFixed(2)}`).sort();
  const g = P.go(Hs.head.x, Hs.head.z, { tol: 0.6 }); const u = P.use(Hs.head.x, Hs.head.z, { kind: 'il_hoist', near: 1.0 }); for (let i = 0; i < 90 && G.trans; i++) G.step(1 / 30); P.settle(); G.step(0.5);
  const w = walkIn('ih_mosquibee_26_15'); const R2 = G.room, Z = P.npc('il_zuzz');
  const out = { on: MQ_ON, doors, hoist: [g.r, u.r], hall: w.room, exits: R2.exits.map((e) => e.room || e.to), placed: (IHreg.ih_mosquibee_26_15?.placed || []).map((p) => `${p.name}@${p.x.toFixed(2)},${p.z.toFixed(2)}`), zuzz: Z?.present ? [+Z.placed.x.toFixed(2), +Z.placed.z.toFixed(2)] : null, stops: (Z?.placed?.track || []).filter((s) => s.op === 'goto').map((s) => [+s.x.toFixed(2), +s.z.toFixed(2)]) };
  out.tk = Z?.present ? P.talk('il_zuzz').r : null;
  return out; });
const wayL = await said();
check('switch on: the island\'s outdoor doors are the same (ids and places)', JSON.stringify(way.doors) === JSON.stringify(old.doors), { on: way.doors.length, old: old.doors.length });
check('the way in (INPUT): the honey hoist down, the keepers\' hall by its door; a second door in its back wall leads into the hive', way.hoist.join() === 'arrived,used' && way.hall === 'ih_mosquibee_26_15' && way.exits.includes('mq_nest') && way.exits.length === 2, way);
check('the hall\'s pieces stand where they stood with the switch off, and Zuzz\'s work spots are the same', JSON.stringify(way.placed) === JSON.stringify(old.placed) && JSON.stringify(way.zuzz) === JSON.stringify(old.zuzz) && JSON.stringify(way.stops) === JSON.stringify(old.stops), { on: way.placed, old: old.placed, zuzz: [way.zuzz, old.zuzz], stops: [way.stops, old.stops] });
check('Zuzz (INPUT): "The Queen sees visitors. Follow the lamps up through the comb. Do not touch the warm ones."', way.tk === 'talked' && linesOf(wayL, 'il_zuzz').some((l) => /The Queen sees visitors\. Follow the lamps up through the comb\. Do not touch the warm ones\./.test(l)), { tk: way.tk, zuzz: linesOf(wayL, 'il_zuzz') });
await shot('mosqin-01-hall-door');

const nest = await ev(() => { const G = game; const t = exitTo('mq_nest'); const a = here();
  const w = mqWalk('mq_nest', spotCell('mq_nest', 'queen')); const b = here(); return { t, a, w, b }; });
check('into the hive (INPUT): the back door leads onto the Nest\'s keepers\' pad (5.6 m over the well), feet on it', nest.t.to === 'mq_nest' && nest.a.floor && Math.abs(nest.a.y - 5.64) < 0.1, nest);
check('the Nest (INPUT): from the keepers\' pad down the flight, along the ground pad, up the comb\'s flights to the walk and north to the Queen\'s door; no life lost', nest.w.r === 'arrived' && nest.w.hp[0] === nest.w.hp[1] && nest.b.floor, nest.w);
await shot('mosqin-02-nest');
// a save in the Nest
await ev(() => game.save(false));
await reload();
const backN = await ev(() => here());
check('a save in the Nest → Continue: back in the Nest, on its floor', backN.room === 'mq_nest' && backN.floor, backN);

const toQ = await ev(() => { const t = exitTo('mq_queen'); const a = here(); const w = mqWalk('mq_queen', [20, 6]); const g = MQ.mq_queen.gate; return { t, a, w, gate: { col: g.col.enabled, seen: g.g.visible } }; });
check('the Queen\'s door (INPUT) leads up into her hall; the walk, the steps and the carpet up to the throne\'s dais', toQ.t.to === 'mq_queen' && toQ.a.floor && toQ.w.r === 'arrived', toQ);
const early = await ev(() => { const S = game.story, dbg = ['mq_astrid', 'mq_guard1'].map((id) => { const n = P.npc(id); return { id, n: !!n, pr: n?.present, pl: S.mq.place(id), open: S.mq.open(), built: !!game.regions.built('mq_queen') }; }); const r = P.talk('mq_astrid').r; return { r, astrid: !!P.npc('mq_astrid')?.present, dbg }; });
const earlyL = await said();
check('chapter 5: Queen Astrid before her throne; she says come back later (no blowgun); the arena\'s gate stays barred', early.r === 'talked' && has(earlyL, /Come back when you can shoot a dart/) && toQ.gate.col && toQ.gate.seen, { early, earlyL });
await shot('mosqin-03-queen');
await ev(() => game.save(false));
await reload();
const backQ = await ev(() => here());
check('a save in the Queen\'s hall → Continue: back in it, on its floor', backQ.room === 'mq_queen' && backQ.floor, backQ);

// ================================================================ chapter 6 with the blowgun: the invitation
iso('chapter 6 by its flags (pass), the blowgun given by flag');
await ev(() => { setChapter('pass', { c6_started: true }); game.hero.arms.blowgun = true; game.hero.arms.darts = 6; });
const ask = await ev(() => { const G = game; toIsle('mosquibee'); const n = P.npc('mb_astrid'); const r = n?.present ? P.talk('mb_astrid').r : 'absent'; return { r, asked: !!G.flags.mq_asked, journal: G.story.journal().flatMap((s) => s.lines.map((l) => l.key)) }; });
const askL = await said();
check('chapter 6, the blowgun carried (INPUT): Queen Astrid by her great hive: "Not here. Come to my hall." The journal has the test', ask.r === 'talked' && ask.asked && has(askL, /Come to my hall/) && ask.journal.includes('mq_j_trial'), { ask, askL });
const inv = await ev(() => { const G = game; toRoom('mq_queen', 'nest'); const out = { astridOut: P.npc('mb_astrid')?.present ?? null };
  out.w = mqWalk('mq_queen', [20, 6]); out.tk = P.talk('mq_astrid').r; const g = MQ.mq_queen.gate; out.gate = { open: G.flags.mq_open, col: g.col.enabled };
  out.walk = mqWalk('mq_queen', [42, 9]); out.t = exitTo('mq_arena'); out.at = here(); out.door = G.flags.mq_door; return out; });
const invL = await said();
check('inside (INPUT): her outdoor self is away; before her throne the invitation ("You passed my test once..."), the rule, and the arena\'s gate opens', inv.astridOut === false && inv.tk === 'talked' && has(invL, /You passed my test once/) && has(invL, /behind one door/) && inv.gate.open && !inv.gate.col, { inv, invL });
check('through the opened gate (INPUT) along the corridor into the arena, onto its entry platform; the prize is behind one door', inv.walk.r === 'arrived' && inv.t.to === 'mq_arena' && inv.at.floor && [0, 1, 2].includes(inv.door), inv);
await shot('mosqin-04-arena');

// ================================================================ the trial: a look, a wrong door, out and in, the right door
const peek = await ev(() => { const G = game, f = G.flags, A = MQ.mq_arena, d = f.mq_door, other = (d + 1) % 3;
  const out = {}; const p0 = A.peeks[d], p1 = A.peeks[other];
  out.w = mqWalk('mq_arena', cellOf('mq_arena', p1.x, p1.z)); out.u1 = P.use(p1.x, p1.z, { kind: 'mq_peek', near: 1.0 }).r;
  out.w2 = mqWalk('mq_arena', cellOf('mq_arena', p0.x, p0.z)); out.u0 = P.use(p0.x, p0.z, { kind: 'mq_peek', near: 1.0 }).r;
  // (the look itself: the view goes to the grate while the line stands, and comes back to the room's own after it)
  P.settle(); out.free = !G.camRig.override; G.story.mq.peek(d); out.held = !!G.camRig.override; out.down = +(G.camera.position.y - A.doors[d].y).toFixed(1); P.settle(); G.step(0.3); out.back = !G.camRig.override; return out; });
const peekL = await said();
check('the gallery (INPUT): up the flight to the walk over the alcoves; down one grate an empty cushion, down the other the Blowtron', peek.w.r === 'arrived' && peek.u1 === 'used' && peek.u0 === 'used' && has(peekL, /an empty cushion/) && has(peekL, /a Blowtron on a red cushion/), { peek, peekL });
check('the look down a grate is a look: the view goes over the bars while the line stands, then back to the room\'s own', peek.free && peek.held && peek.down > 5 && peek.back, { free: peek.free, held: peek.held, down: peek.down, back: peek.back });
const wrong = await ev(() => { const G = game, f = G.flags, A = MQ.mq_arena, d = f.mq_door, bad = (d + 1) % 3, good = d, D = A.doors[bad], E = A.doors[good];
  const out = {}; out.w = mqWalk('mq_arena', cellOf('mq_arena', D.front.x, D.front.z)); const hp = G.hero.hp;
  let laughs = 0; const L0 = A.crowd.laugh; A.crowd.laugh = (s) => { laughs++; L0(s); };
  out.u = P.use(D.front.x, D.front.z, { kind: 'mq_door', near: 1.0 }).r; out.lock = !!f.mq_lock; out.laugh = laughs; A.crowd.laugh = L0;
  // (while the bars are up: a push in under them, 1.5 s forward; he must not get into the alcove, they would shut him in)
  D.anim = { t: 0, back: 1.9 }; P.face(D.front.x, D.front.z - 3); P.holdFor(['ArrowUp'], 1.5); out.inside = +(D.front.z - G.hero.pos.z).toFixed(2); G.step(2.5);
  out.shut = D.col.enabled && D.g.visible;
  out.w2 = mqWalk('mq_arena', cellOf('mq_arena', E.front.x, E.front.z)); out.u2 = P.use(E.front.x, E.front.z, { kind: 'mq_door', near: 1.0 }).r; out.still = !f.mq_won && E.col.enabled;
  out.hp = [hp, G.hero.hp]; return out; });
const wrongL = await said();
check('a wrong door (INPUT): an empty alcove, the crowd laughs, "Not that one"; the bars drop back', wrong.u === 'used' && wrong.lock && wrong.laugh === 1 && wrong.shut && has(wrongL, /The crowd laughs/) && has(wrongL, /Not that one/), { wrong, wrongL });
check('while a wrong door\'s bars are up he cannot step in under them (INPUT) and be shut in the alcove', wrong.inside < 1.0, { inside: wrong.inside });
check('after it every door stays shut until he leaves the arena, the right one too', wrong.u2 === 'used' && wrong.still && has(wrongL, /bars won't move/), wrong);
const again = await ev(() => { const G = game, f = G.flags, A = MQ.mq_arena; const out = {};
  out.w = mqWalk('mq_arena', spotCell('mq_arena', 'queen')); out.t = exitTo('mq_queen'); out.lockGone = !f.mq_lock && f.mq_door == null;
  out.t2 = exitTo('mq_arena'); out.door = f.mq_door; out.lock = !!f.mq_lock;
  const d = f.mq_door, p = A.peeks[d]; out.w2 = mqWalk('mq_arena', cellOf('mq_arena', p.x, p.z)); out.u0 = P.use(p.x, p.z, { kind: 'mq_peek', near: 1.0 }).r;
  const D = A.doors[d]; out.w3 = mqWalk('mq_arena', cellOf('mq_arena', D.front.x, D.front.z)); const blow0 = !!G.hero.arms.blowtron, coins = G.hero.coins;
  out.u = P.use(D.front.x, D.front.z, { kind: 'mq_door', near: 1.0 }).r; G.step(1); P.settle();
  out.won = !!f.mq_won; out.blow = [blow0, !!G.hero.arms.blowtron]; out.coins = [coins, G.hero.coins]; out.open = !D.col.enabled; out.prize = A.doors.some((q) => q.prize.visible); out.journal = G.story.journal().flatMap((s) => s.lines.filter((l) => l.key === 'mq_j_trial').map((l) => l.done)); return out; });
const againL = await said();
check('out to the hall and back in (INPUT): the doors open again, the prize behind a door picked anew', again.t.to === 'mq_queen' && again.lockGone && again.t2.to === 'mq_arena' && !again.lock && [0, 1, 2].includes(again.door), again);
check('the right door (INPUT, after a look down its grate): the stands roar, the hive\'s Blowtron is his; the door stays open, the journal\'s line done', again.u === 'used' && again.won && again.blow.join() === 'false,true' && again.coins[0] === again.coins[1] && again.open && !again.prize && again.journal[0] === true && has(againL, /The stands roar/) && has(againL, /Blowtron/), { again, againL });
await shot('mosqin-05-won');
await ev(() => game.save(false));
await reload();
const backA = await ev(() => ({ ...here(), won: !!game.flags.mq_won, open: !MQ.mq_arena.doors[game.flags.mq_wonDoor].col.enabled }));
check('a save in the arena after the win → Continue: back in it, on its floor; the won door still open', backA.room === 'mq_arena' && backA.floor && backA.won && backA.open, backA);

// ================================================================ the Blowtron bought already: its price
iso('chapter 6 again by its flags, the gate opened by flag (mq_open), the Blowtron bought at Nara\'s (by flag)');
await ev(() => { setChapter('pass', { c6_started: true, mq_asked: true, mq_met: true, mq_open: true }); Object.assign(game.hero.arms, { blowgun: true, darts: 6, blowtron: true }); });
const paid = await ev(() => { const G = game, f = G.flags, A = MQ.mq_arena; toRoom('mq_queen'); const w0 = mqWalk('mq_queen', [42, 9]); const t = exitTo('mq_arena'); if (t.to !== 'mq_arena') return { w0, t }; const d = f.mq_door, D = A.doors[d], coins = G.hero.coins;
  const w = mqWalk('mq_arena', cellOf('mq_arena', D.front.x, D.front.z)); P.go(D.front.x, D.front.z, { tol: 0.6 }); P.face(D.front.x, D.front.z - 2); const u = P.target()?.kind === 'mq_door' ? 'used' : 'no prompt'; P.tap('KeyE', 0.9); const open = [G.state, +D.shut.toFixed(2)]; P.settle(); G.step(1); P.settle();
  return { t: t.to, w: w.r, u, open, won: !!f.mq_won, paid: !!f.mq_paid, coins: [coins, G.hero.coins] }; });
const paidL = await said();
check('with the Blowtron bought at Nara\'s: the right door pays its price, 35 kashes ("have its price back")', paid.t === 'mq_arena' && paid.u === 'used' && paid.won && paid.paid && paid.coins[1] - paid.coins[0] === 35 && has(paidL, /have its price back/), { paid, paidL });

check('the bars go up while the crowd\'s line stands, not after it', paid.open?.[0] === 'dialog' && paid.open[1] < 0.1, paid.open);

// ================================================================ after the win: the later states
iso('chapter 9 (council) and chapter 10 (network) by their flags, the trial won by flag');
const later = [];
for (const [key, re, dress] of [['council', /Barrels where the crowd stood/, 'barrels'], ['network', /The arena feasts today/, 'feast']]) {
  await ev((k) => { setChapter(k, { mq_asked: true, mq_met: true, mq_open: true, mq_won: true, mq_wonDoor: 1 }); game.hero.arms.blowtron = true; }, key);
  const r = await ev((dress) => { const G = game, A = toRoom('mq_arena') && MQ.mq_arena; const out = { dress: A.dress[dress].visible, crowd: A.crowd.groups[0].visible, door: !A.doors[1].col.enabled };
    toRoom('mq_queen', 'nest'); out.w = mqWalk('mq_queen', [20, 6]).r; out.tk = P.talk('mq_astrid').r; return out; }, dress);
  const L = await said();
  later.push({ key, ...r, line: linesOf(L, 'mq_astrid') });
  check(`after the win, ${key}: the Queen's own line for it (INPUT) and the arena dressed for it (${dress})`, r.tk === 'talked' && has(L, re) && r.dress && r.door && (key === 'council' ? !r.crowd : r.crowd), { r, L });
}

} else { await boot(); await ev(async () => { window.IHreg = (await import('/src/game/ihomes.js')).IH; }); }

// ================================================================ falls
iso('the Nest: a fall off the ground pad and one off the top pad, put on their edges by hand; the way back by input');
const falls = await ev(() => { const G = game, h = G.hero, out = {}; setChapter('pass'); toRoom('mq_nest'); const Q = MQ.mq_nest;
  // (put on a pad's cell by hand, then walked off its edge by input: P.go to a point two cells out)
  const drop = (i, j, di, dj) => { toRoom('mq_nest'); h.hp = h.maxHp; const c = Q.cell(i, j); h.pos.set(c.x, c.y + 0.02, c.z); h.vy = 0; h.onGround = true; G.lastSafe = { x: c.x, z: c.z, y: c.y }; G.camRig.snap(); G.step(0.3);
    const y0 = h.pos.y, hp = h.hp, t = Q.cell(i + 2 * di, j + 2 * dj); walkOff(t.x, t.z, y0);
    return { from: +y0.toFixed(2), to: +h.pos.y.toFixed(2), lost: hp - h.hp, room: G.room?.id }; };
  out.low = drop(14, 38, 1, 0);   // (the ground pad's west strip, off its east side)
  out.top = drop(17, 3, 0, -1);   // (the top pad, 10 m, off its north side)
  // the way back by input: over the well's floor to the flap pad by the south wall, its steps, the comb up to the keepers' pad
  out.back = floorWalk('mq_nest', spotCell('mq_nest', 'street')); out.end = here();
  // and in the Queen's hall and the arena: off a high pad to the floor, the way back up by input
  for (const [room, from, to, dir] of [['mq_queen', [27, 11], [20, 6], [0, 1]], ['mq_arena', [3, 7], [8, 14], [0, 1]]]) {
    toRoom(room); const Qr = MQ[room], c = Qr.cell(...from); h.hp = h.maxHp; h.pos.set(c.x, c.y + 0.02, c.z); h.vy = 0; G.lastSafe = { x: c.x, z: c.z, y: c.y }; G.camRig.snap(); G.step(0.3);
    const t = Qr.cell(from[0] + 3 * dir[0], from[1] + 3 * dir[1]); walkOff(t.x, t.z, c.y);
    const land = here(); out[room] = { land, back: floorWalk(room, to), end: here() }; }
  return out; });
check('falls: off the ground pad onto the well\'s floor (2.2 m) costs no life', falls.low.to < 0.5 && falls.low.lost === 0, falls.low);
check('falls: off the top pad (10 m) onto the well\'s floor: 2 life lost, and he stays in the Nest', falls.top.from > 9.5 && falls.top.to < 0.5 && falls.top.lost === 2 && falls.top.room === 'mq_nest', falls.top);
check('from the well\'s floor (INPUT): under the high pads to the low pad by the south wall, up it and back up through the comb to the keepers\' pad', falls.back.r === 'arrived' && falls.end.room === 'mq_nest' && Math.abs(falls.end.y - 5.64) < 0.1, falls.back);
for (const room of ['mq_queen', 'mq_arena']) check(`${room}: a fall to the well's floor, and the way back up by input (under the pads, the low step)`, falls[room].land.y < 0.1 && falls[room].back.r === 'arrived' && falls[room].end.floor, falls[room]);

// ================================================================ budget
const budget = await ev(() => { const G = game, out = {}, r = G.renderer.renderer;
  const meas = () => { let c = 0, t = 0; for (let i = 0; i < 3; i++) { r.info.reset(); G.renderer.render(); c = r.info.render.calls; t = r.info.render.triangles; } return [c, t]; };
  const S = { mq_nest: [['street'], ['queen'], ['mq_w1'], [20, 22], [33, 42], [22, 50]], mq_queen: [['nest'], ['arena'], ['mq_astrid'], [20, 15], [13, 10], [28, 21]], mq_arena: [['queen'], ['door0'], ['door2'], ['peek1'], [16, 2], [15, 18]] };
  for (const [room, list] of Object.entries(S)) { toRoom(room); out[room] = list.map((s) => { const Q = MQ[room], p = s.length === 1 ? Q.spots[s[0]] : { ...Q.cell(s[0], s[1]), a: 0 }; G.hero.pos.set(p.x, p.y + 0.02, p.z); G.hero.angle = p.a || 0; G.lastSafe = { x: p.x, z: p.z, y: p.y }; G.camRig.snap(); G.step(0.4); return [s.join(','), ...meas()]; }); }
  out.quality = G.settings.quality;
  // every spot, bonus pot and person of the three rooms stands on the floor under it (none in the air or in a pad)
  out.floor = [];
  for (const room of Object.keys(S)) { toRoom(room); G.story.refreshCast(); const Q = MQ[room], R = G.rooms[room];
    const pts = [...Object.entries(Q.spots).map(([k, p]) => ['spot ' + k, p]), ...(R.givers || []).map((g) => ['pot ' + g.id, g]),
      ...G.npcs.filter((n) => n.present && n.def.id.startsWith('mq_')).map((n) => ['npc ' + n.def.id, n.pos])];
    for (const [k, p] of pts) { const gy = G.physics.groundAt(p.x, p.z, p.y + 0.5); if (Math.abs(gy - p.y) > 0.06) out.floor.push([room, k, +p.y.toFixed(2), +gy.toFixed(2)]); } }
  return out; });
check('every spot, bonus pot and person of the three rooms stands on the floor under it', budget.floor.length === 0, budget.floor);
const fl = await ev(() => Object.fromEntries(['mq_nest', 'mq_queen', 'mq_arena'].map((r) => [r, flightRuns(r)])));
for (const r of Object.keys(fl)) check(`${r}: every flight (${fl[r].length}) up and down by a held key (INPUT), no life lost`, fl[r].length > 0 && fl[r].every((q) => q.ok), fl[r].filter((q) => !q.ok));
// no crack: along every row and column of the three rooms, at three lines a cell, each centimetre: a dip under 12 cm wide
// between floors at most a step apart is a crack he drops through to the well (23.12: the joints were 1-2 cm holes)
const cracks = await ev(() => { const G = game, out = []; let n = 0;
  for (const room of ['mq_nest', 'mq_queen', 'mq_arena']) { const Q = MQ[room], g = Q.G, C = 0.87, wx = (i) => Q.at.x + (i - g.NI / 2) * C, wz = (j) => Q.at.z + (j - g.NJ / 2) * C;
    for (const ax of [0, 1]) for (let v = 0.25; v < (ax ? g.NI : g.NJ); v += 0.25) { let y = null, dip = 0, from = 0;
      for (let u = 0; u < (ax ? g.NJ : g.NI); u += 0.01 / C) { const i = ax ? v : u, j = ax ? u : v, x = wx(i), z = wz(j), h = g.h(Math.floor(i), Math.floor(j)); n++;
        if (y == null) { if (h != null && G.physics.groundAt(x, z, h * 0.434) > h * 0.434 - 0.1) { y = h * 0.434; dip = 0; } else continue; }
        const q = G.physics.groundAt(x, z, y); if (q >= y - 0.56) { if (dip > 0 && dip < 12) out.push([room, ax ? 'z' : 'x', +i.toFixed(2), +j.toFixed(2), dip, +from.toFixed(2)]); y = q; dip = 0; } else { if (!dip) from = y; dip++; if (dip >= 12) { y = null; dip = 0; } } } } }
  return { n, out: out.slice(0, 12), bad: out.length }; });
check('no crack in the floors: every row and column of the three rooms, each centimetre', cracks.n > 100000 && cracks.bad === 0, cracks);
const LIM = { mq_nest: [95, 250000], mq_queen: [85, 200000], mq_arena: [95, 250000] };
for (const room of Object.keys(LIM)) check(`budget (SwiftShader, 1280x720, ${budget.quality}): ${room} at six spots within ${LIM[room][0]} draw calls and ${LIM[room][1]} triangles`, budget[room].every(([, c, t]) => c <= LIM[room][0] && t <= LIM[room][1]), budget[room]);

// ================================================================ a save inside, loaded with ?mosqin=old
await ev(() => { toRoom('mq_nest'); game.save(false); });
await reload('&mosqin=old');
const oldLoad = await ev(() => { const a = here(); const t = exitTo('ih_mosquibee_26_15'); return { a, on: MQ_ON, t, b: here() }; });
check('a save in the Nest loaded with ?mosqin=old: back in the Nest, on its floor; its door leads out to the keepers\' hall', oldLoad.on === false && oldLoad.a.room === 'mq_nest' && oldLoad.a.floor && oldLoad.t.to === 'ih_mosquibee_26_15' && oldLoad.b.floor, oldLoad);

H.report();
await done();
await browser.close();
