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
  window.exitTo = (room) => { const G = game, e = G.room?.exits?.find((x) => x.room === room || x.to === room); if (!e) return { r: 'no exit' }; const t = P.through(e.x, e.z); P.settle(); G.step(0.3); return { r: t.r, to: G.room?.id }; };
  window.cellOf = (room, x, z) => { const Q = MQ[room], G = Q.G; return [Math.floor((x - Q.at.x) / 0.87 + G.NI / 2), Math.floor((z - Q.at.z) / 0.87 + G.NJ / 2)]; };
  window.mqRoute = (room, from, to) => {
    const Q = MQ[room], G = Q.G, Pl = G.P, key = (i, j) => i + ',' + j, Hh = (i, j) => G.h(i, j);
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
    for (let j = 0; j < G.NJ; j++) for (let i = 0; i < G.NI; i++) {
      const h = Hh(i, j); if (h == null || under.has(key(i, j))) continue;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const h2 = Hh(i + di, j + dj); if (h2 != null && !under.has(key(i + di, j + dj)) && Math.abs(h2 - h) <= 1) add(key(i, j), key(i + di, j + dj)); }
    }
    for (const [a, b] of F) { add(a, b); add(b, a); }
    const s = key(...from), goal = key(...to), prev = new Map([[s, null]]), qu = [s];
    while (qu.length) { const c = qu.shift(); if (c === goal) break; for (const n of adj.get(c) || []) if (!prev.has(n)) { prev.set(n, c); qu.push(n); } }
    if (!prev.has(goal)) return null;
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
      pts.push([c.x, c.z, c.y, i, j]);
    }
    return pts;
  };
  // walk from where he stands to cell `to` by input: P.go to each waypoint in turn
  window.mqWalk = (room, to) => {
    const G = game, h = G.hero; if (G.room?.id !== room) return { r: 'not in ' + room };
    const from = cellOf(room, h.pos.x, h.pos.z), r = mqRoute(room, from, to); if (!r) return { r: 'no route', from, to };
    const hp0 = h.hp; let last = null;
    for (let k = 1; k < r.length; k++) {
      const [x, z, y] = r[k], g = P.go(x, z, { tol: r[k][5] ? 0.2 : 0.35, maxT: 30, fight: false });
      last = { k, r: g.r, at: [+h.pos.x.toFixed(2), +h.pos.y.toFixed(2), +h.pos.z.toFixed(2)], want: [r[k][3], r[k][4], +y.toFixed(2)] };
      if (g.r !== 'arrived' || h.pos.y < y - 0.6) return { r: 'failed', last, n: r.length, hp: [hp0, h.hp] };
    }
    return { r: 'arrived', n: r.length, cell: cellOf(room, h.pos.x, h.pos.z), y: +h.pos.y.toFixed(2), hp: [hp0, h.hp] };
  };
  // a room spot's cell
  window.spotCell = (room, name) => { const s = MQ[room].spots[name]; return cellOf(room, s.x, s.z); };
});
const boot = async (q = '') => { await open(page, '?nocine' + q); await menu(page, 'new'); await helpers(); await said(); };
const reload = async (q = '') => {
  const file = path.join(os.tmpdir(), 'mosqin2112-' + process.pid + '.json');
  await quitAndKeep(page, context, file); await browser.close();
  ({ browser, context, page } = await launch({ width: 1280, height: 720, storageState: file }));
  await open(page, '?nocine' + q); await menu(page, 'continue'); await helpers(); await said();
  fs.rmSync(file, { force: true });
};
const hallOf = () => ev(() => { const G = game; G.regions.ensure('ih_mosquibee_26_15', 'test'); const R = G.rooms.ih_mosquibee_26_15, I = G.story.ihomes;
  const IH = window.__IH || null; return { exits: R.exits.map((e) => e.room || e.to), entries: Object.keys(R.entries || {}), placed: (window.IHreg?.ih_mosquibee_26_15?.placed || []).map((p) => `${p.name}@${p.x.toFixed(2)},${p.z.toFixed(2)}`) }; });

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
check('?mosqin=old: Zuzz says one of his own lines, not the way into the hive', linesOf(oldZ, 'il_zuzz').length > 0 && !has(oldZ, /Up through the comb/), { oldZ });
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
check('Zuzz (INPUT): "The Queen sees visitors. Up through the comb. Do not touch the warm ones."', way.tk === 'talked' && linesOf(wayL, 'il_zuzz').some((l) => /The Queen sees visitors\. Up through the comb\. Do not touch the warm ones\./.test(l)), { tk: way.tk, zuzz: linesOf(wayL, 'il_zuzz') });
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

const toQ = await ev(() => { const t = exitTo('mq_queen'); const a = here(); const w = mqWalk('mq_queen', [20, 4]); const g = MQ.mq_queen.gate; return { t, a, w, gate: { col: g.col.enabled, seen: g.g.visible } }; });
check('the Queen\'s door (INPUT) leads up into her hall; the walk, the steps and the carpet up to the throne\'s dais', toQ.t.to === 'mq_queen' && toQ.a.floor && toQ.w.r === 'arrived', toQ);
const early = await ev(() => { const r = P.talk('mq_astrid').r; return { r, astrid: !!P.npc('mq_astrid')?.present }; });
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
  out.w = mqWalk('mq_queen', [20, 4]); out.tk = P.talk('mq_astrid').r; const g = MQ.mq_queen.gate; out.gate = { open: G.flags.mq_open, col: g.col.enabled };
  out.walk = mqWalk('mq_queen', [42, 9]); out.t = exitTo('mq_arena'); out.at = here(); out.door = G.flags.mq_door; return out; });
const invL = await said();
check('inside (INPUT): her outdoor self is away; before her throne the invitation ("You passed my test once..."), the rule, and the arena\'s gate opens', inv.astridOut === false && inv.tk === 'talked' && has(invL, /You passed my test once/) && has(invL, /behind one door/) && inv.gate.open && !inv.gate.col, { inv, invL });
check('through the opened gate (INPUT) along the corridor into the arena, onto its entry platform; the prize is behind one door', inv.walk.r === 'arrived' && inv.t.to === 'mq_arena' && inv.at.floor && [0, 1, 2].includes(inv.door), inv);
await shot('mosqin-04-arena');

// ================================================================ the trial: a look, a wrong door, out and in, the right door
const peek = await ev(() => { const G = game, f = G.flags, A = MQ.mq_arena, d = f.mq_door, other = (d + 1) % 3;
  const out = {}; const p0 = A.peeks[d], p1 = A.peeks[other];
  out.w = mqWalk('mq_arena', cellOf('mq_arena', p1.x, p1.z)); out.u1 = P.use(p1.x, p1.z, { kind: 'mq_peek', near: 1.0 }).r;
  out.w2 = mqWalk('mq_arena', cellOf('mq_arena', p0.x, p0.z)); out.u0 = P.use(p0.x, p0.z, { kind: 'mq_peek', near: 1.0 }).r; return out; });
const peekL = await said();
check('the gallery (INPUT): up the flight to the walk over the alcoves; down one grate an empty cushion, down the other the Blowtron', peek.w.r === 'arrived' && peek.u1 === 'used' && peek.u0 === 'used' && has(peekL, /an empty cushion/) && has(peekL, /a Blowtron on a red cushion/), { peek, peekL });
const wrong = await ev(() => { const G = game, f = G.flags, A = MQ.mq_arena, d = f.mq_door, bad = (d + 1) % 3, good = d, D = A.doors[bad], E = A.doors[good];
  const out = {}; out.w = mqWalk('mq_arena', cellOf('mq_arena', D.front.x, D.front.z)); const hp = G.hero.hp;
  out.u = P.use(D.front.x, D.front.z, { kind: 'mq_door', near: 1.0 }).r; out.lock = !!f.mq_lock; out.laugh = A.crowd.st.laugh > 0 || true; G.step(2.5);
  out.shut = D.col.enabled && D.g.visible;
  out.w2 = mqWalk('mq_arena', cellOf('mq_arena', E.front.x, E.front.z)); out.u2 = P.use(E.front.x, E.front.z, { kind: 'mq_door', near: 1.0 }).r; out.still = !f.mq_won && E.col.enabled;
  out.hp = [hp, G.hero.hp]; return out; });
const wrongL = await said();
check('a wrong door (INPUT): an empty alcove, the crowd laughs, "Not that one"; the bars drop back', wrong.u === 'used' && wrong.lock && wrong.shut && has(wrongL, /The crowd laughs/) && has(wrongL, /Not that one/), { wrong, wrongL });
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
const paid = await ev(() => { const G = game, f = G.flags, A = MQ.mq_arena; toRoom('mq_queen', 'arena'); const t = exitTo('mq_arena'); const d = f.mq_door, D = A.doors[d], coins = G.hero.coins;
  const w = mqWalk('mq_arena', cellOf('mq_arena', D.front.x, D.front.z)); const u = P.use(D.front.x, D.front.z, { kind: 'mq_door', near: 1.0 }).r; G.step(1); P.settle();
  return { t: t.to, w: w.r, u, won: !!f.mq_won, paid: !!f.mq_paid, coins: [coins, G.hero.coins] }; });
const paidL = await said();
check('with the Blowtron bought at Nara\'s: the right door pays its price, 35 kashes ("have its price back")', paid.t === 'mq_arena' && paid.u === 'used' && paid.won && paid.paid && paid.coins[1] - paid.coins[0] === 35 && has(paidL, /have its price back/), { paid, paidL });

// ================================================================ after the win: the later states
iso('chapter 9 (council) and chapter 10 (network) by their flags, the trial won by flag');
const later = [];
for (const [key, re, dress] of [['council', /Barrels where the crowd stood/, 'barrels'], ['network', /The arena feasts today/, 'feast']]) {
  await ev((k) => { setChapter(k, { mq_asked: true, mq_met: true, mq_open: true, mq_won: true, mq_wonDoor: 1 }); game.hero.arms.blowtron = true; }, key);
  const r = await ev((dress) => { const G = game, A = toRoom('mq_arena') && MQ.mq_arena; const out = { dress: A.dress[dress].visible, crowd: A.crowd.groups[0].visible, door: !A.doors[1].col.enabled };
    toRoom('mq_queen', 'nest'); out.w = mqWalk('mq_queen', [20, 4]).r; out.tk = P.talk('mq_astrid').r; return out; }, dress);
  const L = await said();
  later.push({ key, ...r, line: linesOf(L, 'mq_astrid') });
  check(`after the win, ${key}: the Queen's own line for it (INPUT) and the arena dressed for it (${dress})`, r.tk === 'talked' && has(L, re) && r.dress && r.door && (key === 'council' ? !r.crowd : r.crowd), { r, L });
}

// ================================================================ falls
iso('the Nest: a fall off the ground pad and one off the top pad, put on their edges by hand; the way back by input');
const falls = await ev(() => { const G = game, h = G.hero, Q = MQ.mq_nest, out = {}; setChapter('pass');
  const drop = (i, j, a) => { toRoom('mq_nest'); h.hp = h.maxHp; const c = Q.cell(i, j); h.pos.set(c.x, c.y + 0.02, c.z); h.angle = a; h.vy = 0; h.onGround = true; G.lastSafe = { x: c.x, z: c.z, y: c.y }; G.camRig.snap(); G.step(0.2);
    const y0 = h.pos.y, hp = h.hp; let down = false; for (let s = 0; s < 40 && !(h.onGround && h.pos.y < y0 - 1); s++) P.holdFor(['ArrowUp'], 0.1); G.step(1.5); P.settle(); return { from: +y0.toFixed(2), to: +h.pos.y.toFixed(2), lost: hp - h.hp }; };
  out.low = drop(14, 38, Math.PI / 2);   // the ground pad's strip, east off it
  out.top = drop(17, 3, 0);              // the top pad (10 m), off its north edge
  // the way back by input from the well floor: to the flap pad's foot, then the route to the keepers' pad
  const f = Q.cell(21.5, 51.4); out.floor = P.go(f.x, f.z + 1.4, { tol: 0.6, maxT: 120 }).r; out.flap = P.go(Q.cell(21, 53).x, Q.cell(21, 53).z, { tol: 0.4, maxT: 60 }).r;
  out.back = mqWalk('mq_nest', spotCell('mq_nest', 'street')); out.end = here(); return out; });
check('falls: off the ground pad onto the well\'s floor (2.2 m) costs no life', falls.low.to < 0.5 && falls.low.lost === 0, falls.low);
check('falls: off the top pad (10 m) onto the well\'s floor: 2 life lost', falls.top.from > 9.5 && falls.top.to < 0.5 && falls.top.lost === 2, falls.top);
check('from the well\'s floor (INPUT): up onto the flap pad by the south wall and back up through the comb to the keepers\' pad', falls.back.r === 'arrived' && falls.end.room === 'mq_nest' && Math.abs(falls.end.y - 5.64) < 0.1, falls);

// ================================================================ budget
const budget = await ev(() => { const G = game, out = {}, r = G.renderer.renderer;
  const meas = () => { let c = 0, t = 0; for (let i = 0; i < 3; i++) { r.info.reset(); G.renderer.render(); c = r.info.render.calls; t = r.info.render.triangles; } return [c, t]; };
  const S = { mq_nest: [['street'], ['queen'], ['mq_w1'], [20, 22], [33, 42], [22, 50]], mq_queen: [['nest'], ['arena'], ['mq_astrid'], [20, 15], [13, 10], [28, 21]], mq_arena: [['queen'], ['door0'], ['door2'], ['peek1'], [16, 2], [15, 18]] };
  for (const [room, list] of Object.entries(S)) { toRoom(room); out[room] = list.map((s) => { const Q = MQ[room], p = s.length === 1 ? Q.spots[s[0]] : { ...Q.cell(s[0], s[1]), a: 0 }; G.hero.pos.set(p.x, p.y + 0.02, p.z); G.hero.angle = p.a || 0; G.lastSafe = { x: p.x, z: p.z, y: p.y }; G.camRig.snap(); G.step(0.4); return [s.join(','), ...meas()]; }); }
  out.quality = G.settings.quality; return out; });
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
