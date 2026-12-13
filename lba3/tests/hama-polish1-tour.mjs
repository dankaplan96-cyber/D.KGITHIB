// HAMA-POLISH-1 tours (docs/world-polish/HAMALAYI-AUDIT.he.md): the Hamalayi walked by the game's own keys
// (tests/lib/player.js: Classic tank keys, Up held, F2 Athletic, Space jump), in a chapter-6 and a chapter-7 state:
//   ROUTE   the first route, waypoint to waypoint, as planned walks (P.go): where a walk ends stuck
//   PERIM   the perimeter of every structure (each collider that is a building, a wall run, a shed: a box over 1.2 m both
//           ways and 1.5 m tall, or a drum over 1.5 m round): a ring 1.0 m off its faces, each side walked straight with
//           Up held (no planning). Every stop (input held, under 5 cm in half a second) is listed with what stops him
//           there: the collider (its size, its top, whether anything is drawn on it) or the slope
//   DOORS   every door the story offers out here, in and out by keys: walked straight in from 3 m, run in, in on a
//           slant (0.6 m aside, aimed at the door), jumped in; out each time by its exit, walked: the room and floor each
//           way, the landing clear of the trigger, facing away, 2.5 s still takes him nowhere
// STATES=c6-trip1,c7-vent (c6-land c6-trip1 c6-up c7-start c7-down c7-vent; c7-down: the drone down, the vent shut; c7-vent:
// the vent open, the monastery's gate last on the route and no ring round anything within 9 m of it, as the gate sends him home); PARTS=ROUTE,PERIM,DOORS; QUERY=hamapolish1=old;
// JSON=<file>. Lists; judges only the doors (each must work both ways). Automated runtime only (SwiftShader).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { check } = checker();
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const DOWN7 = { c7_started: true, c7_keeper: true, c7_ice: true, c7_mirrors: true, c7_lit: true, c7_sendell: true, c7_scope: true, c7_droneSeen: true, c7_droneDown: true };
const VENT7 = { ...DOWN7, c7_vent: true };   // (not c7_done: that moves the game on to chapter 8; and with c7_vent, within 4 m of the monastery's gate he leaves for home: observatory.js)
const ALL = { 'c6-land': ['base-09', null], 'c6-trip1': ['base-09-trip1', null], 'c6-up': ['new-09-top', null], 'c7-start': ['base-10', null], 'c7-down': ['base-10', DOWN7], 'c7-vent': ['base-10', VENT7] };
const STATES = (process.env.STATES || 'c6-trip1,c7-vent').split(',');
const PARTS = (process.env.PARTS || 'ROUTE,PERIM,DOORS').split(',');
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
export async function loadState(name) {
  const [fx, flags] = ALL[name];
  await open(page, Q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(fx));
  await open(page, Q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  await ev((flags) => { const G = game; P.settle();
    G.settings.controls = 'classic'; G.settings.autoControls = 'off'; G.applySettings();
    if (flags) { Object.assign(G.flags, flags); G.story.applyFlags(); G.step(0.3); P.settle(); }
    if (G.room?.id !== 'hamalayi') { G.regions.ensure('hamalayi', 'tour'); G.enterRoom('hamalayi', { x: 4334, z: -38, a: 0 }, true, true); P.settle(); }
    G.hero.hp = G.hero.maxHp ?? G.hero.hp; G.step(0.5); P.settle(); }, flags);
  await ev(async () => { const G = game, PH = G.physics, THREE = await import('three');
    const S = { win: [], stuck: [], hold: false, note: '' };
    const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; const m = Array.isArray(o.material) ? o.material[0] : o.material; return !(m && (m.visible === false || (m.transparent && m.opacity < 0.05) || m.colorWrite === false)); };
    const rc = new THREE.Raycaster();
    const L = (x, z) => [+(x - 4300).toFixed(2), +z.toFixed(2)];
    // what stops him at (x, z) going along `a`: the bricks in front of him, or the slope
    const why = (x, z, y, a) => { const ax = x + Math.sin(a) * 0.55, az = z + Math.cos(a) * 0.55, out = [];
      for (const c of PH.near(ax, az)) if (PH.stops(c, y) && PH._inside(c, ax, az, G.hero.radius)) out.push(c);
      if (!out.length) { const st = PH.steepAt(ax, az, y + 0.5); return st ? { slope: +st.slope.toFixed(2) } : { none: true, dy: +(PH.groundAt(ax, az, y + 1) - y).toFixed(2) }; }
      const meshes = [], mine = new Set(); (G.hero.group || G.hero.mesh)?.traverse?.((o) => mine.add(o)); for (const n of G.npcs || []) (n.group || n.mesh)?.traverse?.((o) => mine.add(o));
      G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && !o.isSkinnedMesh && !mine.has(o) && vis(o) && o.geometry && o.position) meshes.push(o); });
      rc.set(new THREE.Vector3(x, y + 0.9, z), new THREE.Vector3(Math.sin(a), 0, Math.cos(a))); rc.far = 1.4;
      const hit = rc.intersectObjects(meshes, false)[0];
      return { by: out.map((c) => ({ type: c.type, at: L(c.x, c.z), size: c.type === 'cyl' ? [+c.r.toFixed(2)] : [+c.hw.toFixed(2), +c.hd.toFixed(2)], top: +(c.top - y).toFixed(2), name: c.name || c.tag || null, noStand: !!c.noStand, block: !!c.block })),
        drawn: hit ? +hit.distance.toFixed(2) : null, mesh: hit ? (hit.object.name || hit.object.parent?.name || hit.object.type) : null }; };
    const step0 = G.step.bind(G);
    G.step = (dt) => { step0(dt);
      const h = G.hero, up = G.input.keys.has('ArrowUp') && G.state === 'play' && !G.trans;
      if (!up) { S.win.length = 0; return; }
      S.win.push({ t: G.time, x: h.pos.x, z: h.pos.z });
      while (S.win.length > 1 && S.win[S.win.length - 1].t - S.win[0].t > 0.5) S.win.shift();
      const a = S.win[0], b = S.win[S.win.length - 1];
      if (b.t - a.t >= 0.48 && Math.hypot(b.x - a.x, b.z - a.z) < 0.05) { S.stuck.push({ room: G.room?.id, at: L(b.x, b.z), y: +h.pos.y.toFixed(2), note: S.note, why: G.room?.id === 'hamalayi' ? why(h.pos.x, h.pos.z, h.pos.y, h.angle) : null }); S.win.length = 0; }
    };
    window.HT = { S, L, why };
  });
}

// ---------------------------------------------------------------- the first route (local Hamalayi metres)
const ROUTE6 = [['landing', 4, 84], ['old gate', -3, 60], ['bridge S', -6, 50], ['bridge N', -6, 35], ['trail foot', 16, 34], ['bend', 30, 25], ['trail top', 12, 9],
  ['square', -8, 9], ['notice', -8.2, 1], ['falls', -9, -10], ['heat post', 20.8, -18], ['lift foot', 24, -19.5]];
const ROUTE7 = [['lift top', 24, -31], ['gate', 34, -33.5], ['yard', 34, -40], ['porch', 34, -42.4], ['camp', 50, -38], ['ridge', 18, -40], ['ridge mid', 6, -56], ['obs door', -14, -64.5],
  ['shutter', -11, -60.5], ['descent', -22, -66], ['descent 2', -34, -58], ['vent', -46, -46], ['basin E', -36, -44]];
// (the vent open: the climb without the monastery; its gate is walked to last, after the doors: there he leaves for home,
//  by the story's design)
const ROUTE7V = [['lift top', 24, -31], ['ridge', 18, -40], ['ridge mid', 6, -56], ['obs door', -14, -64.5], ['shutter', -11, -60.5], ['descent', -22, -66], ['descent 2', -34, -58],
  ['vent', -46, -46], ['basin E', -36, -44], ['ridge back', 18, -40]];
const GATE = [34, -36];   // (about; the rings round anything within 9 m of it are left out in c7-vent)

for (const st of STATES) {
  await loadState(st);
  const out = { state: st };
  if (PARTS.includes('ROUTE')) {
    const route = st.startsWith('c6') ? ROUTE6 : st === 'c7-vent' ? ROUTE7V : ROUTE7;
    out.route = await ev((route) => { const G = game, h = G.hero, res = [];
      if (route[0]) { const [, x, z] = route[0]; h.pos.set(4300 + x, G.physics.groundAt(4300 + x, z, 80), z); h.vy = 0; G.step(0.3); P.settle(); }
      for (const [n, x, z] of route.slice(1)) { HT.S.note = 'route ' + n; const r = P.go(4300 + x, z, { tol: 0.8, maxT: 90, fight: false }); P.settle(); res.push({ n, r: r.r, at: HT.L(h.pos.x, h.pos.z), room: G.room?.id });
        if (G.room?.id !== 'hamalayi') { G.enterRoom('hamalayi', { x: 4300 + x, z, a: 0 }, true, true); P.settle(); } }
      return res; }, route);
    console.log(`ROUTE ${st}: ` + out.route.map((q) => `${q.n}:${q.r}${q.r !== 'arrived' ? '@' + q.at : ''}`).join(' | '));
    if (st.startsWith('c7')) { out.drone = await ev(() => { const G = game, list = G.enemies?.list || G.enemies || [], d = list.find?.((e) => e.id === 'heavydrone');
        return { chapter: G.flags.chapterKey, present: !!(d && d.present !== false && d.alive !== false && G.room?.id === 'hamalayi'), seen: !!G.flags.c7_droneSeen, down: !!G.flags.c7_droneDown, room: G.room?.id ?? 'citadel' }; });
      console.log(`DRONE ${st}: ${JSON.stringify(out.drone)}`);
      if (st !== 'c7-start') check(`${st}: back at the monastery and the vent after the drone came down, the glacier's drone does not come again`, !out.drone.present, out.drone); }
  }
  if (PARTS.includes('PERIM')) {
    out.perim = await ev((st) => { const G = game, PH = G.physics, h = G.hero, res = [], gate = G.rooms.hamalayi.monastery?.gate;
      const nearGate = (x, z) => st === 'c7-vent' && gate && Math.hypot(x - gate.x, z - gate.z) < 9;
      const inPatch = (x, z) => Math.abs(x - 4300) < 112 && Math.abs(z) < 112;
      const seen = [];
      const big = PH.colliders.filter((c) => c.enabled !== false && !c.stair && inPatch(c.x, c.z) && (c.type === 'box' ? c.hw > 1.2 && c.hd > 1.2 : c.type === 'cyl' && c.r > 1.5) && c.top - Math.max(c.bottom, PH.terrain.heightAt(c.x, c.z)) > 1.5);
      for (const c of big) {
        if (seen.some((s) => Math.hypot(s.x - c.x, s.z - c.z) < 0.5)) continue; seen.push(c);
        const off = 1.0 + h.radius, pts = [];
        if (c.type === 'cyl') { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; pts.push([c.x + Math.sin(a) * (c.r + off), c.z + Math.cos(a) * (c.r + off)]); } }
        else { const cs = c.cos ?? 1, sn = c.sin ?? 0; for (const [lx, lz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = lx * (c.hw + off), Z = lz * (c.hd + off); pts.push([c.x + X * cs + Z * sn, c.z - X * sn + Z * cs]); } }
        if (nearGate(c.x, c.z) || pts.some(([x, z]) => nearGate(x, z))) { res.push({ at: HT.L(c.x, c.z), type: c.type, sides: 0, walked: 0, skipped: 0, stops: [], gateSkip: true }); continue; }
        const ring = { at: HT.L(c.x, c.z), type: c.type, size: c.type === 'cyl' ? [+c.r.toFixed(1)] : [+c.hw.toFixed(1), +c.hd.toFixed(1)], sides: 0, walked: 0, skipped: 0, stops: [] };
        const ok = (x, z) => { const g = PH.groundAt(x, z, PH.terrain.heightAt(x, z) + 3); return Number.isFinite(g) && !PH.blockedAt(x, z, g, h.radius) && !PH.steepAt(x, z, g + 0.3) ? g : null; };
        for (let i = 0; i < pts.length; i++) {
          const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length];
          ring.sides++;
          const ga = ok(ax, az); if (ga == null || ok(bx, bz) == null) { ring.skipped++; continue; }
          h.pos.set(ax, ga, az); h.vy = 0; h.angle = Math.atan2(bx - ax, bz - az); G.step(0.1);
          const n0 = HT.S.stuck.length; HT.S.note = 'perim ' + ring.at;
          const len = Math.hypot(bx - ax, bz - az);
          P.face(bx, bz);
          for (let t = 0; t < len / 2.0 + 2 && Math.hypot(h.pos.x - bx, h.pos.z - bz) > 0.5 && G.room?.id === 'hamalayi'; t += 1 / 30) {
            const want = Math.atan2(bx - h.pos.x, bz - h.pos.z), d = Math.atan2(Math.sin(want - h.angle), Math.cos(want - h.angle));
            G.input.keys.delete('ArrowLeft'); G.input.keys.delete('ArrowRight'); if (d > 0.08) G.input.keys.add('ArrowLeft'); else if (d < -0.08) G.input.keys.add('ArrowRight');
            G.input.keys.add('ArrowUp'); G.step(1 / 30);
            if (HT.S.stuck.length > n0) break;
          }
          P.release(); G.step(0.05);
          if (G.state !== 'play') P.settle();
          if (G.room?.id !== 'hamalayi') { ring.stops.push({ left: G.room?.id }); G.enterRoom('hamalayi', { x: ax, z: az, a: 0 }, true, true); P.settle(); continue; }
          if (HT.S.stuck.length > n0) ring.stops.push(...HT.S.stuck.slice(n0)); else ring.walked++;
        }
        res.push(ring);
      }
      return res; }, st);
    const stops = out.perim.flatMap((r) => r.stops.map((s) => ({ ring: r.at, ...s })));
    console.log(`PERIM ${st}: ${out.perim.length} structures (${out.perim.filter((r) => r.gateSkip).length} by the gate left out), ${out.perim.reduce((a, r) => a + r.sides, 0)} sides, walked ${out.perim.reduce((a, r) => a + r.walked, 0)}, skipped ${out.perim.reduce((a, r) => a + r.skipped, 0)}, stops ${stops.length}`);
    for (const s of stops) console.log('  STOP ' + JSON.stringify(s));
  }
  if (PARTS.includes('DOORS')) {
    out.doors = await ev(() => { const G = game, S = G.story, PH = G.physics, h = G.hero, res = [];
      const doors = S.doors().filter((d) => d.region === 'hamalayi');
      const onFloor = () => Math.abs(h.pos.y - PH.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.3;
      for (const d of doors) {
        const row = { room: d.room, at: HT.L(d.x, d.z), ways: [] };
        if (!G.regions.has(d.room)) { row.err = 'no room'; res.push(row); continue; }
        G.regions.ensure(d.room, 'tour');
        // out first (from the room's own spot, by its exit, walked): where he lands tells the door's way
        G.enterRoom(d.room, d.spawn || null, true, true); P.settle();
        const R = G.room, ex = R?.exits?.find((e) => !e.room) || R?.exits?.[0];
        if (!ex || R.id !== d.room) { row.err = 'not entered by the game: ' + (G.room?.id); res.push(row); G.enterRoom('hamalayi', { x: d.x, z: d.z + 3, a: 0 }, true, true); P.settle(); continue; }
        const o1 = P.through(ex.x, ex.z); P.settle();
        const land = { room: G.room?.id, at: HT.L(h.pos.x, h.pos.z), a: h.angle, floor: onFloor(), clear: Math.hypot(h.pos.x - d.x, h.pos.z - d.z) - d.r };
        G.step(2.5); land.still = G.room?.id === 'hamalayi' && Math.hypot(h.pos.x - 4300 - land.at[0], h.pos.z - land.at[1]) < 0.3;
        land.away = Math.cos(Math.atan2(h.pos.x - d.x, h.pos.z - d.z) - land.a) > 0.5;
        row.out = land;
        if (land.room !== 'hamalayi') { row.err = 'out by the exit did not reach the Hamalayi: ' + o1.r; res.push(row); continue; }
        const ux = Math.sin(land.a), uz = Math.cos(land.a), sx = h.pos.x, sz = h.pos.z, sy = h.pos.y;
        for (const way of ['walk', 'run', 'slant', 'jump']) {
          const back = 2.6, side = way === 'slant' ? 0.6 : 0;
          const px = d.x + ux * back + uz * side, pz = d.z + uz * back - ux * side, gy = PH.groundAt(px, pz, sy + 1.5);
          if (G.room?.id !== 'hamalayi') { G.enterRoom('hamalayi', { x: sx, z: sz, a: land.a }, true, true); P.settle(); }
          h.pos.set(px, gy, pz); h.vy = 0; G.step(0.2); P.face(d.x, d.z);
          HT.S.note = `door ${d.room} ${way}`;
          let t = 0;
          if (way === 'run' || way === 'jump') P.tap('F2');
          G.input.keys.add('ArrowUp');
          if (way === 'jump') { G.step(0.25); P.tap('Space', 0); G.input.keys.add('ArrowUp'); }
          for (; t < 4 && G.room?.id === 'hamalayi' && !G.trans; t += 1 / 30) G.step(1 / 30);
          P.release(); if (h.behaviour !== 'normal') P.tap('F1');
          for (let k = 0; k < 60 && G.trans; k++) G.step(0.05);
          P.settle();
          const w = { way, in: G.room?.id, t: +t.toFixed(2), floor: onFloor() };
          if (G.room?.id === d.room) { const ex2 = G.room.exits.find((e) => !e.room) || G.room.exits[0]; const o = P.through(ex2.x, ex2.z); w.back = G.room?.id ?? null; w.backFloor = onFloor(); w.br = o.r; }
          else w.stopAt = HT.L(h.pos.x, h.pos.z);
          row.ways.push(w);
        }
        res.push(row);
      }
      return res; });
    for (const r of out.doors) console.log(`DOOR ${st} ${r.room}@${r.at}: ${r.err || ''} out ${JSON.stringify(r.out)} | ` + (r.ways || []).map((w) => `${w.way}:${w.in}${w.in === r.room ? '>' + w.back : '@' + w.stopAt}`).join(' '));
    for (const r of out.doors) check(`${st} door ${r.room}: out by its exit onto the Hamalayi's ground, clear, facing away, still; in by walking, running, on a slant and jumping, and out again`,
      !r.err && r.out.floor && r.out.clear > 0.3 && r.out.away && r.out.still && r.ways.every((w) => w.in === r.room && w.floor && w.back === 'hamalayi' && w.backFloor), r);
  }
  if (st === 'c7-vent') {   // (last: the gate sends him home)
    out.gate = await ev(() => { const G = game, h = G.hero, PH = G.physics; if (G.room?.id !== 'hamalayi') { G.enterRoom('hamalayi', { x: 4318, z: -40, a: 0 }, true, true); P.settle(); }
      h.pos.set(4318, PH.groundAt(4318, -40, 30), -40); h.vy = 0; G.step(0.2); P.settle(); const r = P.go(4334, -33.5, { tol: 0.8, maxT: 40, fight: false });
      for (let i = 0; i < 400 && G.flags.chapterKey === 'observatory'; i++) { if (G.state === 'dialog') P.settle(); G.step(0.05); }
      return { r: r.r, chapter: G.flags.chapterKey, done: !!G.flags.c7_done }; });
    console.log(`GATE ${st}: ${JSON.stringify(out.gate)}`);
    check(`${st}: the vent open, the walk to the monastery's gate takes him home (chapter 7 ends)`, out.gate.done, out.gate);
  }
  out.stuck = await ev(() => HT.S.stuck);
  if (process.env.JSON) { const f = process.env.JSON.replace(/(\.json)?$/, `-${st}.json`); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(out, null, 1)); }
}
await browser.close();
done();
