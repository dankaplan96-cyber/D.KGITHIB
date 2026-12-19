// WALL512-JUMP (testers 5.12, itch "Clipping / teleporting out of bounds when jumping against wall", 96ede8bf-image.jpg:
// Twinsen standing on the wall top by the filing cabinets beside Vesk's office in the asylum). LBA1's walls in the
// asylum stand 0.87–1.3 m over the floors beside them (the camera side's cut rims; the walls of the upper hall, 3 cells
// over its floor; the slab over the corridor, 2). A jump rises 1.19 m and its last 0.25 m was let onto a top: he landed on
// the wall, walked along it and down on the far side, out of the room (the corridor's roof, the porch past the doors, the
// cells' block). physics.js: a brick marked `wall` (lba1room.js: every top the walk reach of the room's cells does not
// reach) stops him in the air when his jump left from more than a step under its top, at any height of the jump.
//   A  the walk reach (a flood over a 0.35 m grid by the hero's own physics.move, door triggers not crossed) from the
//      room's ways in, the corridor and the office; then at every reached spot within 0.5 m of a solid (every STRIDE-th),
//      a run-up of 1 m and an Athletic run-jump at the wall in DIRS ways (Hero.update with the game's input): he must end
//      in the grid (out of it only through a door's trigger) and never on a top the walk does not reach more than 0.6 m
//      over where he jumped (a slope's top, a bed's, is listed apart; so are landings at his level or lower off the
//      reach, and a fall still going at the end: ledges and pits he can walk off too). From a landing half in a wall (a
//      crate's push on foot can leave him there), a standing jump and a run-jump 8 ways: never onto such a top either.
//      (30 fps steps)
//   B  the photo's place, by keys in the running game: the upper hall's north wall over Vesk's office and its cabinets
//      (cells z 19, 1.3 m over the hall's floor), from the hall and from the office, Classic and Modern, a run and a jump
//      8 ways: never on a top more than a step over where he jumped (Vesk's office has the dais's steps, under that)
//   C  jumps that are his: onto nothing, in the open, he rises 1.19 m and lands where he jumped from; and a jump down off
//      the chair by the doors lands on the hall's floor (a jump from a top at the wall's height is as before)
// With WALL512=old (?wall512=old) the same, for the before. STRIDE (default 2), DIRS (default 8). SERVE=1 answers this
// checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const OLD = process.env.WALL512 === 'old';
const STRIDE = +(process.env.STRIDE || 2), DIRS = +(process.env.DIRS || 8);
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));

const { browser, page } = await launch({ width: 640, height: 360 });
page.setDefaultTimeout(1800000);
await open(page, '?nocine' + (OLD ? '&wall512=old' : ''));
await menu(page, 'new');
await page.evaluate(() => {
  const G = window.game;
  G.regions.ensure('asylum', 'x');
  G.enterRoom('asylum', G.rooms.asylum.ways.front, true, true);
  for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) G.step(0.1);
  window.__exits = G.room.exits; G.room.exits = [];   // (no door taken while he is probed)
});

// ---------------------------------------------------------------- A: the walk reach, then a run-jump at every wall
const A = await page.evaluate(([STRIDE, DIRS]) => {
  const G = window.game, PH = G.physics, H = G.hero, R = G.room, L = R.layout;
  const inGrid = (x, z) => { const c = R.toCell(x, 0, z); return !!L.cols[`${Math.floor(c.x)},${Math.floor(c.z)}`]; };
  // (out of the grid: no column within half a cell — the floors' colliders reach 7 cm past the grid's last row)
  const inGridNear = (x, z) => { const c = R.toCell(x, 0, z); return [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].some(([a, b]) => !!L.cols[`${Math.floor(c.x + a)},${Math.floor(c.z + b)}`]); };
  const probe = { pos: new H.pos.constructor(), radius: H.radius, onGround: true, vy: 0 };
  const walk = (x, y, z, nx, nz) => { probe.pos.set(x, y, z); probe.onGround = true; const n = Math.max(1, Math.ceil(Math.hypot(nx - x, nz - z) / 0.1)); for (let i = 1; i <= n; i++) { const px = x + (nx - x) * i / n, pz = z + (nz - z) * i / n; PH.move(probe, px - probe.pos.x, pz - probe.pos.z); if (Math.hypot(probe.pos.x - px, probe.pos.z - pz) > 0.04) return null; probe.pos.y = PH.groundAt(px, pz, probe.pos.y); } return probe.pos.y; };
  const doors = window.__exits.map((e) => ({ x: e.x, z: e.z, r: e.r + 0.2 }));
  const inDoor = (x, z) => doors.some((d) => Math.hypot(x - d.x, z - d.z) < d.r);
  // (where a player comes in, and where the room's people stand: Vesk in his office, the nurses, the guards)
  const seeds = [R.spawn, R.ways?.front, ...(R.spots || [])].filter(Boolean).map((s) => ({ x: s.x, z: s.z, y: PH.groundAt(s.x, s.z, (s.y ?? 99) + 0.6) }));
  const cell = 0.35, ox = seeds[0].x, oz = seeds[0].z, key = (i, j, y) => i + ',' + j + ',' + Math.round(y * 2), node = new Map(), q = [];
  for (const s of seeds) { const i = Math.round((s.x - ox) / cell), j = Math.round((s.z - oz) / cell), x = ox + i * cell, z = oz + j * cell, y = PH.groundAt(x, z, s.y + 0.6); const k = key(i, j, y); if (!node.has(k)) { node.set(k, { i, j, x, z, y }); q.push(k); } }
  const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (let qi = 0; qi < q.length && node.size < 200000; qi++) { const c = node.get(q[qi]); for (const [di, dj] of D8) { const ni = c.i + di, nj = c.j + dj, nx = ox + ni * cell, nz = oz + nj * cell; if (!inGrid(nx, nz) || inDoor(nx, nz)) continue; const ny = walk(c.x, c.y, c.z, nx, nz); if (ny == null || ny < c.y - 0.6) continue; const k = key(ni, nj, ny); if (node.has(k)) continue; node.set(k, { i: ni, j: nj, x: nx, z: nz, y: ny }); q.push(k); } }
  const cellsXZ = new Map(); for (const c of node.values()) { const k = c.i + ',' + c.j; (cellsXZ.get(k) || cellsXZ.set(k, []).get(k)).push(c.y); }
  const walkable = (x, z, y) => { const i = Math.round((x - ox) / cell), j = Math.round((z - oz) / cell); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const ys = cellsXZ.get((i + a) + ',' + (j + b)); if (ys && ys.some((v) => Math.abs(v - y) < 0.3)) return true; } return false; };
  // the game's own input, faked: the Classic stick forward, the action key (Athletic: the jump) for a moment
  const fake = { mv: { x: 0, y: 1 }, act: false, move() { return this.mv; }, down() { return false; }, pressed(k) { return k === 'action' && this.act; }, padAction: false, lastDevice: 'keyboard' };
  // (revived first: a fall off a wall top in the old build can take his last life, and a dead hero does not move)
  const place = (x, y, z, a) => { if (H.dead) { H.dead = false; H.deathT = 0; } H.hp = Math.max(H.hp, 8); G.heroHold = null; H.knock = null; G.state = 'play'; H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion(); H.vy = 0; H.onGround = true; H.gravity = null; H.rescue = null; H.actT = 0; H.actCb = null; H.steer = null; H.stuckAt = null; H.slideAnchor = null; H.sliding = false; H.airFrom = y; };
  const near = (x, z, y, r) => PH.blockedAt(x, z, y, r);
  // (from a landing off the reach: a walk back to it? the same flood, from there, up to 600 spots)
  const rejoin = (x0, y0, z0) => {
    const seen = new Set(), qq = [[x0, y0, z0]];
    for (let qi = 0; qi < qq.length && qi < 600; qi++) {
      const [x, y, z] = qq[qi]; if (walkable(x, z, y)) return true;
      for (const [di, dj] of D8) { const nx = x + di * cell, nz = z + dj * cell; if (!inGrid(nx, nz) || inDoor(nx, nz)) continue; const ny = walk(x, y, z, nx, nz); if (ny == null || ny < y - 0.6) continue; const k = Math.round(nx / cell) + ',' + Math.round(nz / cell) + ',' + Math.round(ny * 2); if (seen.has(k)) continue; seen.add(k); qq.push([nx, ny, nz]); }
    }
    return false;
  };
  const samples = [...node.values()].filter((c) => near(c.x, c.z, c.y, H.radius + 0.5));
  const ctl = G.settings.controls, beh = H.behaviour; G.settings.controls = 'classic'; H.behaviour = 'athletic';
  const bad = [], bad2 = []; let tries = 0, inWall = 0, tries2 = 0;
  for (let si = 0; si < samples.length; si += STRIDE) {
    const s = samples[si];
    for (let k = 0; k < DIRS; k++) {
      const a = k * 2 * Math.PI / DIRS;
      let sx = s.x - Math.sin(a) * 1.0, sz = s.z - Math.cos(a) * 1.0, sy = PH.groundAt(sx, sz, s.y + 0.3);
      if (!(Math.abs(sy - s.y) < 0.3) || near(sx, sz, sy, H.radius) || !walkable(sx, sz, sy) || !inGrid(sx, sz)) { sx = s.x; sz = s.z; sy = s.y; }
      place(sx, sy, sz, a); tries++;
      let out = null, door = false;
      for (let t = 0; t < 2.6; t += 1 / 30) {
        fake.act = t > 0.25 && t < 0.3;
        H.update(1 / 30, fake);
        if (inDoor(H.pos.x, H.pos.z)) door = true;
        if (!inGridNear(H.pos.x, H.pos.z)) { out = door ? 'out through a door\'s trigger' : 'left the grid'; break; }
        if (H.pos.y < sy - 12) { out = 'fell'; break; }
      }
      const onSlope = () => PH.near(H.pos.x, H.pos.z).some((c) => c.stair && Math.abs(c.top - H.pos.y) < 0.03 && PH._inside(c, H.pos.x, H.pos.z, 0));
      if (!out && !H.onGround) out = 'fell';
      if (!out && H.onGround && !walkable(H.pos.x, H.pos.z, H.pos.y)) out = H.pos.y > sy + 0.6 ? (onSlope() ? 'on a slope\'s top (a bed, a stair)' : 'on a top not walked to') : rejoin(H.pos.x, H.pos.y, H.pos.z) ? 'off the reach, walks back to it' : 'off the reach, no walk back';
      if (out) { const c = R.toCell(H.pos.x, H.pos.y, H.pos.z), c0 = R.toCell(s.x, s.y, s.z); bad.push({ why: out, from: [+c0.x.toFixed(1), +c0.z.toFixed(1), +c0.y.toFixed(1)], dir: Math.round(a * 180 / Math.PI), to: [+c.x.toFixed(1), +c.z.toFixed(1), +c.y.toFixed(1)] }); }
      // a landing on the ground half in a wall (a prop's push can leave him there): from it, a standing jump and a
      // run-jump each of 8 ways, never onto a top the walk does not reach
      else if (H.onGround && PH.near(H.pos.x, H.pos.z).some((c) => { if (!c.enabled || !c.wall || c.top <= H.pos.y + 0.55 || c.bottom > H.pos.y + 1.7) return false; const p = PH._push(c, H.pos.x, H.pos.z, H.radius); return !!p && Math.hypot(p.x, p.z) > 0.05; })) {
        const L0 = { x: H.pos.x, y: H.pos.y, z: H.pos.z }; inWall++;
        for (let k2 = -1; k2 < 8; k2++) {
          place(L0.x, L0.y, L0.z, k2 < 0 ? a : k2 * Math.PI / 4); tries2++;
          fake.mv = k2 < 0 ? { x: 0, y: 0 } : { x: 0, y: 1 };
          for (let t = 0; t < 2.2; t += 1 / 30) { fake.act = k2 < 0 ? t < 0.05 : t > 0.25 && t < 0.3; H.update(1 / 30, fake); }
          if (H.onGround && H.pos.y > L0.y + 0.6 && !walkable(H.pos.x, H.pos.z, H.pos.y) && !onSlope()) { const c = R.toCell(H.pos.x, H.pos.y, H.pos.z), c0 = R.toCell(L0.x, L0.y, L0.z); bad2.push(`${c0.x.toFixed(1)},${c0.z.toFixed(1)},${c0.y.toFixed(1)}@${k2 < 0 ? 'stand' : k2 * 45} → ${c.x.toFixed(1)},${c.z.toFixed(1)},${c.y.toFixed(1)}`); }
        }
        fake.mv = { x: 0, y: 1 };
      }
    }
  }
  fake.act = false; G.settings.controls = ctl; H.behaviour = beh;
  const by = {}; for (const b of bad) by[b.why] = (by[b.why] || 0) + 1;
  const office = [...node.values()].filter((c) => { const k = R.toCell(c.x, c.y, c.z); return k.x > 37 && k.x < 44 && k.z > 20 && k.z < 30 && Math.abs(k.y - 5) < 0.5; }).length;
  const ex = {}; for (const b of bad) (ex[b.why] ||= []).length < 6 && ex[b.why].push(b);
  return { nodes: node.size, samples: samples.length, tries, bad: bad.length, by, office, inWall, tries2, bad2: bad2.slice(0, 12), bad2n: bad2.length, first: bad.slice(0, 30), ex, wallTops: R.wallTops || null };
}, [STRIDE, DIRS]);
log('A', { nodes: A.nodes, samples: A.samples, tries: A.tries, bad: A.bad, by: A.by, office: A.office, wallTops: A.wallTops });
log('A again from half in a wall', { landings: A.inWall, jumps: A.tries2, onTop: A.bad2n, e: A.bad2 });
const groups = {}; for (const b of A.first) { const k = `${b.why} at ${b.to.map(Math.round).join(',')}`; (groups[k] ||= []).push(`${b.from.join(',')}@${b.dir}`); }
for (const [k, v] of Object.entries(groups)) log(`  ${v.length}× ${k}`, v.slice(0, 3));
for (const [k, v] of Object.entries(A.ex)) log(`  e.g. ${k}`, v.map((b) => `${b.from.join(',')}@${b.dir} → ${b.to.join(',')}`));
check(`A1 the walk reach covers the asylum from its ways in and its people's places (${A.nodes} spots; Vesk's office behind its door: ${A.office})`, A.nodes > 5000, { nodes: A.nodes, office: A.office });
check(`A2 ${A.tries} run-jumps at the walls (every ${STRIDE}th of ${A.samples} spots by a solid, ${DIRS} ways): never out of the grid`, !A.by['left the grid'], A.by);
check('A3 never on a top the walk does not reach, over 0.6 m above where he jumped (a wall top, the roof over the corridor)', !A.by['on a top not walked to'], A.by);
check(`A4 from each landing half in a wall (${A.inWall}; a crate's push can leave him there), a standing jump and a run-jump each of 8 ways (${A.tries2}): never onto a top the walk does not reach`, A.bad2n === 0, { onTop: A.bad2n, e: A.bad2 });
// (not judged, listed: a landing at his own level or lower off the reach that walks back to it (behind a prop, under a
//  beam the 0.35 m grid did not pass), a way out of the grid through a door's trigger (the exits are off while he is
//  probed: the game would have taken the door), and a slope's top more than a step up (a bed's, a stair's))
log('A not judged', { back: A.by['off the reach, walks back to it'] || 0, door: A.by['out through a door\'s trigger'] || 0, slope: A.by['on a slope\'s top (a bed, a stair)'] || 0 });
// (listed, not judged: still falling at the end, and a landing at his level or lower off the reach with no walk back.
//  Both come from ledges and pits he can walk off as well — the east hall's floor (x 60-63, z 21-29, level 10) under the
//  bench he drops from, open to the east; the pit at x 10-11, z 42-43 — not from a jump over a wall: stuck-sweep's job)
log('A listed', { falling: A.by.fell || 0, noWalkBack: A.by['off the reach, no walk back'] || 0 });

// ---------------------------------------------------------------- B: the photo's wall by keys
const B = await page.evaluate(() => {
  const G = window.game, PH = G.physics, H = G.hero, R = G.room, CH = 0.434, out = [];
  const place = (x, y, z, a) => { if (H.dead) { H.dead = false; H.deathT = 0; } H.hp = Math.max(H.hp, 8); G.heroHold = null; G.state = 'play'; H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion(); H.vy = 0; H.onGround = true; H.gravity = null; H.stuckAt = null; H.rescue = null; H.actT = 0; };
  const COMBOS = [['ArrowUp'], ['ArrowUp', 'ArrowRight'], ['ArrowRight'], ['ArrowDown', 'ArrowRight'], ['ArrowDown'], ['ArrowDown', 'ArrowLeft'], ['ArrowLeft'], ['ArrowUp', 'ArrowLeft']];
  // (the upper hall's floor (14) under its north wall (cells z 19, top 17), over Vesk's office and its cabinets, and by the
  //  door's rim; the office's own floor (5) by its wall)
  const STARTS = [[24.5, 14, 18.2], [29.5, 14, 18.2], [33.0, 14, 15.4], [35.4, 14, 15.4], [40.5, 5, 21.0], [43.0, 5, 25.5]];
  let n = 0;
  for (const ctl of ['classic', 'modern']) for (const [cx, cy, cz] of STARTS) for (let k = 0; k < 8; k++) {
    G.settings.controls = ctl; H.behaviour = 'athletic';
    const s = R.cell(cx, cy, cz), y0 = PH.groundAt(s.x, s.z, cy * CH + 0.3); place(s.x, y0, s.z, 0);
    P.release();
    if (ctl === 'classic') { H.angle = k * Math.PI / 4; G.input.keys.add('ArrowUp'); } else for (const key of COMBOS[k]) G.input.keys.add(key);
    let high = 0;
    for (let t = 0; t < 2.4; t += 1 / 30) {
      if (t > 0.3 && t < 0.35) { G.input.keys.add('Space'); G.input.taps.add('Space'); }
      G.step(1 / 30, 1 / 30); G.input.keys.delete('Space');
      if (H.onGround) high = Math.max(high, H.pos.y - y0);
    }
    P.release(); G.step(0.3);
    n++;
    const c = R.toCell(H.pos.x, H.pos.y, H.pos.z);
    // (on the ground over 1 m above the floor he jumped from: on a wall top (1.3 m up; the rim, 0.87 m, is wall512-rim's); the
    //  chair's slope by the doors (0.67 m) and the table beside it (0.87 m) he walks onto as well)
    if (high > 1.0) out.push({ ctl, start: [cx, cz, cy], k, high: +high.toFixed(2), end: [+c.x.toFixed(2), +c.z.toFixed(2), +c.y.toFixed(2)] });
  }
  G.settings.controls = 'classic'; H.behaviour = 'normal';
  return { n, bad: out };
});
log('B', { n: B.n, bad: B.bad.length, first: B.bad.slice(0, 8) });
check(`B1 at the wall over Vesk's office by the cabinets (the photo), ${B.n} runs and jumps by keys, Classic and Modern: never standing on a top`, B.bad.length === 0, { bad: B.bad.length, e: B.bad.slice(0, 4) });

// ---------------------------------------------------------------- C: his own jumps
const C = await page.evaluate(() => {
  const G = window.game, PH = G.physics, H = G.hero, R = G.room, CH = 0.434;
  const place = (x, y, z, a) => { if (H.dead) { H.dead = false; H.deathT = 0; } H.hp = Math.max(H.hp, 8); G.heroHold = null; G.state = 'play'; H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion(); H.vy = 0; H.onGround = true; H.gravity = null; H.stuckAt = null; H.rescue = null; H.actT = 0; };
  G.settings.controls = 'classic'; H.behaviour = 'athletic'; P.release();
  const s = R.cell(31.5, 14, 11.5), y0 = PH.groundAt(s.x, s.z, 14 * CH + 0.3); place(s.x, y0, s.z, 0);
  let peak = y0; G.input.keys.add('Space'); G.input.taps.add('Space');
  for (let t = 0; t < 1.2; t += 1 / 30) { G.step(1 / 30, 1 / 30); G.input.keys.delete('Space'); peak = Math.max(peak, H.pos.y); }
  const open = { rise: +(peak - y0).toFixed(2), back: +Math.hypot(H.pos.x - s.x, H.pos.z - s.z).toFixed(2), ground: H.onGround };
  // off the chair's slope by the doors (level 15.5) north onto the hall's floor (14)
  const c = R.cell(35.5, 15.5, 16.5), y1 = PH.groundAt(c.x, c.z, 15.5 * CH + 0.3); place(c.x, y1, c.z, Math.PI);
  G.input.keys.add('ArrowUp');
  for (let t = 0; t < 1.6; t += 1 / 30) { if (t > 0.2 && t < 0.25) { G.input.keys.add('Space'); G.input.taps.add('Space'); } G.step(1 / 30, 1 / 30); G.input.keys.delete('Space'); }
  P.release(); G.step(0.3);
  const e = R.toCell(H.pos.x, H.pos.y, H.pos.z);
  H.behaviour = 'normal';
  return { open, down: { from: +(y1 / CH).toFixed(2), end: [+e.x.toFixed(2), +e.z.toFixed(2), +e.y.toFixed(2)], ground: H.onGround } };
});
log('C', C);
check('C1 a standing jump in the open hall rises as before (1.19 m at its apex; 1.13 m sampled at 30 fps) and lands where it left', C.open.rise > 1.1 && C.open.rise < 1.25 && C.open.back < 0.3 && C.open.ground, C.open);
check('C2 a run-jump off the chair\'s slope by the doors lands on the hall\'s floor (14), north of it', C.down.ground && Math.abs(C.down.end[2] - 14) < 0.3 && C.down.end[1] < 15.6, C.down);

done();
await browser.close();
