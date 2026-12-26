// SOFTLOCK-VK613 (the tester Vkurbs on itch, build v229; registry rows 263, 264): two places he fell into and could not
// get out of. src/game/softlock613.js has the causes and the switches.
//   A. The crystal galleries (chapter 3, c3gallery; ?gallery613=old). With all three sets of stones up, their row walls
//      the chasm floor off; the one stair of ledges up was north of it.
//      1. Flood fill (tests/lib/upfill.js: walk, drop, Athletic jump) from the start shelf and the far shelf, stones down,
//         then with the story's pillar flags one set at a time (0; 0 and 2; all three): every group of chasm-floor cells
//         he can fall to climbs back to the start shelf; while a set is still down none reaches the far shelf (the
//         puzzle is not skipped).
//      2. By keys (Classic: Up walks, arrows turn): off the start shelf's south half and off the middle stone into the
//         chasm, then up to the start shelf; from each chasm group's four outermost cells, up to the start shelf. The
//         climb: to the stair's foot by A* over the game's own collision (tests/lib/player.js P.go), then as a player
//         walks a stair: onto its first ledge, straight up, off its top onto the shelf, turning with the arrow keys.
//      3. Save & quit standing south of the row, stones up → Continue: the stones are up, he walks up.
//      4. The stuck sweep (tests/lib/stucksweep.js) with the stones up, both ways: nothing trapped, and no judged notch
//         by the chasm or the new stair; any other is found under =old too.
//   B. The School of Magic (Desert Island, school; ?schoolpit613=old). The pit in front of the classroom.
//      1. Ways in, by keys: from every 0.6 m along the teacher's dais's edge and the classroom's edge, the rock heap's
//         sides, the stair's steps and the walkway along the ridge, each a walk, a run and a running jump: none falls
//         into the pit (a drop over 0.6 m; down the new stair's steps is the way in), ends under a floor or in a solid.
//      2. The pit: a flood fill from a grid over all of it: every spot stands, and every group of cells climbs to the
//         classroom; by keys from five spots up to the classroom; Jump, dodge and inventory pressed over and over with
//         Up held (the tester's way out) leaves him on the pit's floor, not under the hall or in a solid.
//      3. Save & quit in the pit, on the new stair (two steps) and on the edge's line → Continue: standing clear, he
//         walks up (a save on a stair loads at the room's spawn, as it does anywhere: main.js onRoomFloor).
//      4. The play camera at the classroom's edge and on the dais: as far from him as under =old.
//   Each part is run twice, the second time under the =old switches: the trap's checks must fail there (each printed as
//   "=old reproduces: …"). Draw calls and triangles at each picture's spot, both ways. Pictures for the user:
//   captures/softlock-vk613/ (new-*.jpg, old-*.jpg, sheet.jpg).
// Not every cell was walked by keys: the fill proves the connection, the keys walk from each group's outermost cells.
// Evidence: automated runtime only (SwiftShader, headless Chromium). Nobody played this.
//   SERVE=1 node tests/softlock-vk613.mjs   (ONLY=gallery|school; MODES=new|old)
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const UPFILL = fileURLToPath(new URL('./lib/upfill.js', import.meta.url));
const SWEEP = fileURLToPath(new URL('./lib/stucksweep.js', import.meta.url));
const SHOTS = process.env.SHOTS ?? 'captures/softlock-vk613';
const ONLY = process.env.ONLY || '';
const MODES = (process.env.MODES || 'new,old').split(',');
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const iso = (s, o) => console.log(`ISO  [${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(0);
const ev = (f, a) => page.evaluate(f, a);

const SHELL = { c3_started: true, c3_deepSeen: true, c3_gallerySeen: true };
const COOLED = { ...SHELL, c3_diagram: true, c3_ladder: true, c3_cooled: true, c3_valves: { A: true, C: true } };

const helpers = () => ev(() => {
  const G = game, PH = G.physics;
  G.settings.controls = 'classic'; P.yardFirst = false;
  // (under-bar.mjs's: a chapter's state by its flags, the room entered)
  window.setChapter = (key, flags, room) => {
    const f = G.flags;
    for (const k of Object.keys(f)) if (/^c\d+_|^ep_/.test(k)) delete f[k];
    Object.assign(f, { prologueDone: true, intro: true, chapterKey: key, chapter: G.story.chapters.findIndex((c) => c.key === key), c1_water: true, c1_done: true, c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, c10_done: true }, flags);
    G.hero.hasBall = true; G.regions.ensure('underground', 'test');
    G.story.applyFlags(); G.step(0.2);
    if (room) G.enterRoom(room, null, true); else if (G.room) G.exitRoom({ x: 0, z: 0 }, true, true);
    P.settle(); G.story.refreshCast(); G.updateObjective(); G.step(0.3); P.settle(); calm();
  };
  window.calm = () => { for (const e of G.enemies) if (/^c3(drone|mite)/.test(e.def?.id || '')) { e.alive = false; e.present = false; if (e.mesh) e.mesh.visible = false; } };
  window.toRoom = (id) => { P.release(); G.regions.ensure(id, 'test'); G.enterRoom(id, null, true, true); G.doorCool = 999; G.step(0.3); P.settle(); return G.room?.id; };
  // the room's own frame: c3gallery's builder at (2000, 0), the School's at its bounds' middle
  window.C0 = () => { const R = G.room, b = R?.bounds?.[0]; return R?.id === 'c3gallery' ? { x: 2000, z: 0 } : b ? { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 } : { x: 0, z: 0 }; };
  window.W = (lx, lz) => { const c = C0(); return [c.x + lx, c.z + lz]; };
  window.L = (x, z) => { const c = C0(); return [+(x - c.x).toFixed(2), +(z - c.z).toFixed(2)]; };
  window.xyz = () => { const h = G.hero.pos, c = C0(); return [+(h.x - c.x).toFixed(2), +h.y.toFixed(2), +(h.z - c.z).toFixed(2)]; };
  // a start placed once (a test's setup; every move after it is by keys): standing, facing a, unhurt
  window.place = (x, z, a = 0, y = null) => {
    const h = G.hero; P.release();
    if (h.dead) { h.dead = false; h.deathT = 0; }
    h.hp = Math.max(h.hp, h.maxHp || 10);
    const gy = y ?? PH.groundAt(x, z);
    h.pos.set(x, gy, z); h.prevPos?.copy(h.pos); h.angle = a; h.resetMotion?.(); h.vy = 0; h.onGround = true; h.gravity = null; h.rescue = null;
    G.camRig?.snap?.(); G.step(0.15);
  };
  window.beh = (b) => { const h = G.hero; if (b === 'athletic' && h.behaviour !== 'athletic') P.tap('F2', 0.05); if (b === 'normal' && h.behaviour !== 'normal') P.tap('F1', 0.05); };
  // keys held from where he stands: Up for t s (a run: F2 first; a jump: Space at 0.2 s), then let go and 1 s more
  window.keysOff = (kind, t = 1.6) => {
    beh(kind === 'walk' ? 'normal' : 'athletic');
    const h = G.hero; h.hp = Math.max(h.hp, h.maxHp || 10);
    G.input.keys.add('ArrowUp');
    // (keysOff.drop: the biggest fall, from where his feet last were on the ground to where they land; a walk down a
    //  stair's steps drops 0.47 m at most, a fall off an edge more)
    let lastY = h.pos.y; window.keysOff.drop = 0;
    const look = () => { if (h.onGround) { window.keysOff.drop = Math.max(window.keysOff.drop, lastY - h.pos.y); lastY = h.pos.y; } };
    for (let s = 0; s < t; s += 1 / 30) { if (kind === 'jump' && Math.abs(s - 0.2) < 0.017) { G.input.keys.add('Space'); G.input.taps.add('Space'); } G.step(1 / 30); G.input.keys.delete('Space'); look(); }
    P.release(); for (let s = 0; s < 1; s += 1 / 30) { G.step(1 / 30); look(); } beh('normal');
  };
  // under a floor: lower than the highest floor over where he stands; inside a solid: what move() pushes him out of
  window.under = () => { const p = G.hero.pos; return p.y < PH.groundAt(p.x, p.z) - 0.6; };
  // (each solid's own push out; physics.overlapAt counts a box's square corner as a whole radius where the push is none)
  window.inSolid = () => { const p = G.hero.pos; let w = 0; for (const c of PH.near(p.x, p.z)) { if (!PH.stops(c, p.y)) continue; const q = PH._push(c, p.x, p.z, G.hero.radius); if (q) w = Math.max(w, Math.hypot(q.x, q.z)); } return +w.toFixed(3); };
  // P.go by keys to (x, z): arrived within tol, at about height y
  window.walkTo = (x, z, y, { maxT = 45, tol = 0.7 } = {}) => {
    const h = G.hero; h.hp = Math.max(h.hp, h.maxHp || 10); calm();
    const r = P.go(x, z, { tol, maxT, fight: false });
    return { r: r.r, t: +(r.t || 0).toFixed(1), end: xyz(), ok: r.r === 'arrived' && Math.abs(h.pos.y - y) < 0.4 };
  };
  // draw calls and triangles where he stands, the camera settled
  // the galleries: from where he stands on the chasm floor, up a stair of ledges to the start shelf by keys, as a player
  // goes: to the stair's foot, onto its first ledge from the side, straight up it, off its top onto the shelf. North of
  // the stones' row the old stair, south of it the new one (there is no other way up; under =old the walk ends below)
  window.northOfRow = (lx, lz) => (lx < -3.6 ? lz > 2.6 : (3.85 + 3.6) * (lz - 2.6) - (-1.9 - 2.6) * (lx + 3.6) > 0);
  window.straight = (x, z, maxT) => {
    const h = G.hero; let t = 0, best = Infinity, still = 0;
    while (t < maxT) {
      const d = Math.hypot(x - h.pos.x, z - h.pos.z);
      if (d < 0.15) { P.release(); G.step(0.3); return { r: 'arrived', t }; }
      if (d < best - 0.05) { best = d; still = 0; } else if ((still += 0.25) > 2) break;
      P.face(x, z, 1); G.input.keys.add('ArrowUp'); G.step(d < 0.6 ? 0.1 : 0.25); G.input.keys.delete('ArrowUp'); t += d < 0.6 ? 0.1 : 0.25;
    }
    P.release(); G.step(0.3); return { r: t >= maxT ? 'timeout' : 'stuck', t };
  };
  window.climb = () => {
    const [lx, lz] = L(G.hero.pos.x, G.hero.pos.z), north = northOfRow(lx, lz), legs = [];
    // (the top waypoints stand on each stair's top, clear of the kerb on its chasm side: the north one's at z 4.3–4.5, the
    //  new one's at −5.3 to −5.1; the leg up the stair ends within 0.15 m, so on the top and not one below)
    const pts = north ? [[-3.1, 9.3], [-4.35, 9.3], [-4.35, 5.15], [-6.4, 5.15]] : [[-3.1, -8.75], [-4.35, -8.75], [-4.35, -5.85], [-6.4, -5.85]];
    for (const [i, [px, pz]] of pts.entries()) {
      const [x, z] = W(px, pz); G.hero.hp = Math.max(G.hero.hp, G.hero.maxHp || 10); calm();
      // (across the chasm floor to the stair's foot by the path; then each leg straight, as a player walks a stair: turn
      //  to face it with the arrow keys, hold Up, turn again on the way)
      const r = i === 0 ? P.go(x, z, { tol: 0.3, maxT: 30, fight: false }) : straight(x, z, 8); legs.push(r.r);
      if (r.r !== 'arrived') break;
    }
    return { stair: north ? 'north' : 'south', legs, end: xyz(), ok: legs.length === 4 && legs.every((r) => r === 'arrived') && Math.abs(G.hero.pos.y - 3.0) < 0.2 };
  };
  window.calls = () => { const R = G.renderer.renderer; for (let i = 0; i < 8; i++) G.step(0.1); R.info.reset(); R.info.autoReset = false; G.frame(1 / 30, true); const c = R.info.render.calls, t = R.info.render.triangles; R.info.autoReset = true; return { calls: c, tris: t }; };
  window.camDist = () => { for (let i = 0; i < 20; i++) G.step(0.1); const c = G.camera.position, p = G.hero.pos; return +Math.hypot(c.x - p.x, c.y - p.y - 1, c.z - p.z).toFixed(2); };
});
const addLibs = async () => { await page.addScriptTag({ path: UPFILL }); await page.addScriptTag({ path: SWEEP }); };
const newGame = async (qs) => {
  await open(page, '?nocine' + qs);
  await page.click('[data-act="new"]', { timeout: 60000 });
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
  await ev(() => { game.testFreeze = true; game.step(0.5); P.settle(); });
  await helpers(); await addLibs();
};
// Save & quit from the pause menu, then Continue from the title (as a player does)
// (at: [x, z] in the world, written into the autosave before Continue: a save made where the old build's boulders had
//  pushed him aside still loads where the tester stood; the save holds x and z only, the load puts him on the ground)
const saveQuitContinue = async (at) => {
  await ev(() => { P.release(); game.step(0.1); P.tap('Escape', 0.1); });
  const reloaded = page.waitForEvent('load', { timeout: 600000 });
  await page.click('#pause [data-act="quit"]', { timeout: 60000, noWaitAfter: true });
  await reloaded;
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 900000 });
  await ev(() => { game.testFreeze = true; });
  if (at) await ev(([x, z]) => { const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.hero.x = x; s.hero.z = z; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); }, at);
  await page.addScriptTag({ path: HARNESS });
  await menu(page, 'continue');
  await page.waitForFunction(() => game.state === 'play' && !game.trans, null, { timeout: 600000 });
  await ev(() => { for (let i = 0; i < 20; i++) game.step(0.05); P.settle(); });
  await helpers(); await addLibs();
};
const shot = async (name) => { if (!SHOTS) return; await ev(() => { game.renderer.render(); }); const f = path.join(SHOTS, name + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 82 }); return f; };
// a check that defines the trap: PASS by default; under =old it must FAIL (printed as reproduced)
const trap = (old, name, ok, info) => (old ? check('=old reproduces: ' + name, !ok, info) : check(name, ok, info));
// a check of the new build only; under =old printed as information
const fresh = (old, name, ok, info) => (old ? iso(`=old (not judged): ${ok ? 'holds' : 'does not hold'}: ${name}`, info) : check(name, ok, info));
const shotsDone = [];
const draws = {};
const sweeps = {};

for (const mode of MODES) {
  const old = mode === 'old', qs = old ? '&gallery613=old&schoolpit613=old' : '';
  iso(`---------------- ${mode}${qs}`);
  await newGame(qs);

  // ================================================================ A. the crystal galleries
  if (!ONLY || ONLY === 'gallery') {
    iso('A1. chapter 3, the deep installation cooled, the galleries; the mites set aside');
    const fills = [];
    for (const [name, pillars] of [['none', []], ['set 0', [0]], ['sets 0 and 2', [0, 2]], ['all three', [0, 1, 2]]]) {
      const r = await ev(([C, pl]) => {
        const f = { ...C }; for (const i of pl) f['c3_pillar' + i] = true;
        setChapter('shell', f, 'c3gallery');
        const G = game, R = G.room; G.step(2.5);   // (the stones rise over 1.5 s)
        const [sx, sz] = W(-11.2, 5), [fx, fz] = W(9, 0);
        const { node } = UF.fill([{ x: sx, z: sz, y: 3 }, { x: fx, z: fz, y: 3 }]);
        const gs = UF.groups(node, (c) => c.y < 1.0);
        const groups = gs.filter((g) => g.length > 2).map((g) => {
          const s = g[0];
          const up = UF.fill([s], { goal: (c) => c.y > 2.9 && L(c.x, c.z)[0] < -5 }).hit;
          const far = UF.fill([s], { goal: (c) => c.y > 2.9 && L(c.x, c.z)[0] > 5 }).hit;
          const xs = g.map((c) => L(c.x, c.z)[0]), zs = g.map((c) => L(c.x, c.z)[1]);
          const ext = [g[xs.indexOf(Math.min(...xs))], g[xs.indexOf(Math.max(...xs))], g[zs.indexOf(Math.min(...zs))], g[zs.indexOf(Math.max(...zs))]].map((c) => [c.x, c.y, c.z]);
          return { n: g.length, x: [Math.min(...xs), Math.max(...xs)], z: [Math.min(...zs), Math.max(...zs)], up: !!up, far: !!far, ext };
        });
        return { raised: R.stones.raised.slice(), cells: node.size, low: gs.reduce((a, g) => a + g.length, 0), groups };
      }, [COOLED, pillars]);
      fills.push({ name, ...r });
      iso(`A1 ${name}: stones ${JSON.stringify(r.raised)}, ${r.cells} cells, ${r.low} on the chasm floor`, r.groups.map((g) => ({ n: g.n, x: g.x, z: g.z, up: g.up, far: g.far })));
    }
    const allUp = fills[3];
    check(`${mode}: the stones rise with the story's pillar flags (none, set 0, sets 0 and 2, all three)`, fills[0].raised.every((b) => !b) && fills[3].raised.every(Boolean) && fills[1].raised[0] && !fills[1].raised[1] && fills[2].raised[2] && !fills[2].raised[1], fills.map((f) => f.raised));
    check(`${mode}: with a set still down, no chasm-floor cell reaches the far shelf (the crossing is not skipped)`, fills.slice(0, 3).every((f) => f.groups.length && f.groups.every((g) => !g.far)), fills.slice(0, 3).map((f) => f.groups.map((g) => g.far)));
    check(`${mode}: with a set still down, every chasm-floor group climbs to the start shelf`, fills.slice(0, 3).every((f) => f.groups.every((g) => g.up)), fills.slice(0, 3).map((f) => f.groups.map((g) => [g.n, g.up])));
    trap(old, 'all three sets up: every chasm-floor group (north and south of the row) climbs to the start shelf (flood fill)', allUp.groups.length >= 2 && allUp.groups.every((g) => g.up), allUp.groups.map((g) => ({ n: g.n, x: g.x, z: g.z, up: g.up })));

    iso('A2. by keys, all three sets up');
    const keys = await ev((ext) => {
      const G = game, out = {};
      // off the start shelf's south half, walking east
      { const [x, z] = W(-6.2, -2.5); place(x, z, Math.PI / 2); keysOff('walk', 2.5); out.offShelf = { landed: xyz(), up: climb() }; }
      // off the middle stone, walking south
      { const [x, z] = W(0, 0); place(x, z, Math.PI, G.physics.groundAt(x, z, 3.5)); const on = xyz(); keysOff('walk', 1.5); out.offStone = { on, landed: xyz(), up: climb() }; }
      // each group's outermost cells
      out.ext = [];
      for (const [gi, cells] of ext.entries()) for (const [x, y, z] of cells) {
        place(x, z, 0, y);
        out.ext.push({ g: gi, from: [...L(x, z), +y.toFixed(2)], ...climb() });
      }
      return out;
    }, allUp.groups.map((g) => g.ext));
    iso('A2 off the shelf', keys.offShelf); iso('A2 off the stone', keys.offStone); iso('A2 from each group\'s outermost cells', keys.ext);
    const southFell = (o) => o.landed[1] < 0.5 && o.landed[2] < 2;
    fresh(old, `off the start shelf's south half and off the middle stone, by keys, he lands on the chasm floor south of the row`, southFell(keys.offShelf) && southFell(keys.offStone), [keys.offShelf.landed, keys.offStone.landed]);
    trap(old, 'from those two falls he walks up to the start shelf by keys', keys.offShelf.up.ok && keys.offStone.up.ok, [keys.offShelf.up, keys.offStone.up]);
    trap(old, `from each chasm group's four outermost cells (${keys.ext.length} starts) he walks up to the start shelf by keys`, keys.ext.length >= 8 && keys.ext.every((e) => e.ok), keys.ext.filter((e) => !e.ok));
    // the pictures: on the new stair (under =old the chasm floor where it stands), and on the start shelf above it
    for (const [n, lx, lz, a, y] of [['gallery-chasm', -4.35, -7.0, 0, null], ['gallery-shelf', -6.6, -3.6, 2.4, null]]) {
      const d = await ev(([lx, lz, a]) => { const [x, z] = W(lx, lz); place(x, z, a); return calls(); }, [lx, lz, a]);
      draws[`${n} ${mode}`] = d;
      const f = await shot(`${mode}-${n}`); if (f) shotsDone.push(f);
    }

    {
      iso('A4. the stuck sweep, the stones up');
      const sw = await ev(() => { const r = SW.area('c3gallery', { confirm: 25 }); return { err: r.err, cells: r.cells, samples: r.samples, trapped: r.trapped, notches: r.notches.map((n) => ({ local: n.local, y: n.y, angle: n.angle, held: n.held, through: n.through })), raised: game.room.stones.raised.slice() }; });
      sweeps[mode] = sw; iso(`A4 ${mode}`, sw);
    }

    iso('A3. save & quit south of the row, the stones up → Continue');
    await ev(() => { const [x, z] = W(2.5, -4.0); place(x, z, 0); });
    const before = await ev(() => ({ at: xyz(), raised: game.room.stones.raised.slice() }));
    await saveQuitContinue();
    const after = await ev(() => { const G = game; calm(); const at = xyz(), room = G.room?.id; G.step(2); return { room, at, raised: G.room?.stones?.raised.slice(), solid: inSolid(), up: climb() }; });
    iso('A3', { before, after });
    fresh(old, 'the save loads in the galleries, where it was made, the stones up, standing clear', after.room === 'c3gallery' && Math.hypot(after.at[0] - before.at[0], after.at[2] - before.at[2]) < 0.6 && after.raised?.every(Boolean) && after.solid < 0.03, after);
    trap(old, 'from that save he walks up to the start shelf by keys', after.up.ok, after.up);
    // an old save made where the chasm floor was open and the new stair or the moved crystal now stand: written into
    // the autosave (x, z) before Continue; it loads standing clear, and he walks up
    for (const [n, lx, lz] of [['the new stair\'s footprint', -4.35, -7.0], ['the moved crystal by the back wall', -2.3, -8.9]]) {
      const at = await ev(([lx, lz]) => W(lx, lz), [lx, lz]);
      await saveQuitContinue(at);
      const a2 = await ev(() => { const G = game; calm(); const at = xyz(), room = G.room?.id; G.step(2); return { room, at, settled: xyz(), solid: inSolid(), under: under(), up: climb() }; });
      iso(`A3 ${n}`, a2);
      fresh(old, `an old save on ${n} (${lx}, ${lz}) loads in the galleries standing clear, and he walks up to the start shelf by keys`, a2.room === 'c3gallery' && a2.solid < 0.03 && !a2.under && a2.up.ok, a2);
    }
  }

  // ================================================================ B. the School of Magic
  if (!ONLY || ONLY === 'school') {
    iso('B. the School of Magic');
    await ev(() => toRoom('school'));
    await ev(() => {
      const s = 0.63, Wd = 41 * s, Dd = 39 * s;
      window.SX = (lx) => (lx - 22) * s - Wd / 2; window.SZ = (lz) => (lz - 3) * s - Dd / 2;
      window.SW2 = (lx, lz) => W(SX(lx), SZ(lz));
      window.inPit = () => { const [x, y, z] = xyz(); return x < SX(42) && z > SZ(18) + 0.1 && y < 2.6; };
    });
    iso('B1. ways in, by keys');
    const ways = await ev(() => {
      const out = [], CL = 3.2, open0 = SX(38.5) - 1.1, open1 = SX(38.5) + 1.1;
      const spots = [];
      for (let x = SX(22) + 0.6; x < SX(29) - 0.2; x += 0.6) spots.push(['dais', x, SZ(18) - 0.7, 0]);
      for (let x = SX(29) + 0.3; x < SX(40) - 0.2; x += 0.6) spots.push([x > open0 && x < open1 ? 'stairhead' : 'classroom', x, SZ(18) - 0.7, 0]);
      for (let z = SZ(13) + 0.3; z < SZ(18); z += 0.6) spots.push(['heap', SX(40) - 0.6, z, Math.PI / 2], ['heap', SX(40) - 0.6, z, Math.PI / 4]);
      for (const lx of [40, 41, 42]) for (const a of [0, Math.PI / 4]) spots.push(['stair', SX(lx) + 0.31, SZ(12.6), a]);
      // (the other rock heap, by the back wall east of the classroom, the same kind of solid: at it from the classroom's
      //  east edge and from the walkway stair's steps, toward the back wall)
      for (let z = SZ(3) + 0.5; z < SZ(8); z += 0.6) spots.push(['heap2', SX(40) - 0.6, z, Math.PI / 2], ['heap2', SX(40) - 0.6, z, Math.PI * 0.75]);
      for (const lx of [40, 41, 42]) for (const a of [Math.PI, Math.PI * 0.75]) spots.push(['heap2', SX(lx) + 0.31, SZ(8.6), a]);
      for (let z = SZ(18) + 0.4; z < SZ(41) - 0.3; z += 1.2) spots.push(['walkway', SX(43) + 0.6, z, -Math.PI / 2], ['walkway', SX(43) + 0.6, z, -Math.PI / 4]);
      for (const [kind, lx, lz, a] of spots) for (const how of ['walk', 'run', 'jump']) {
        const [x, z] = W(lx, lz); place(x, z, a); const from = xyz();
        keysOff(how);
        const w = { kind, how, from, end: xyz(), pit: inPit(), drop: +keysOff.drop.toFixed(2), under: under(), solid: inSolid() };
        if (kind === 'heap2') { const [bx, bz] = SW2(36, 10); w.back = walkTo(bx, bz, 3.2); }
        out.push(w);
      }
      return out;
    });
    const byKind = (k) => ways.filter((w) => w.kind === k);
    // (in the pit by a fall: down the new stair's steps is the way in that has a way out)
    const inPitOf = (k) => byKind(k).filter((w) => w.pit && w.drop > 0.6).map((w) => ({ how: w.how, from: w.from, end: w.end, drop: w.drop }));
    iso('B1 tries', Object.fromEntries(['dais', 'classroom', 'stairhead', 'heap', 'heap2', 'stair', 'walkway'].map((k) => [k, { tries: byKind(k).length, fellIn: inPitOf(k).length, downTheStair: byKind(k).filter((w) => w.pit && w.drop <= 0.6).length }])));
    trap(old, `the teacher's dais's edge (${byKind('dais').length} walks, runs and running jumps): none falls into the pit`, byKind('dais').length > 10 && !inPitOf('dais').length, inPitOf('dais'));
    trap(old, `the classroom's edge, its sides, the stair's steps and the walkway by the ridge (${byKind('classroom').length + byKind('heap').length + byKind('stair').length + byKind('walkway').length} tries): none falls into the pit (down the new stair's steps is allowed)`, ['classroom', 'heap', 'stair', 'walkway'].every((k) => !inPitOf(k).length), ['classroom', 'heap', 'stair', 'walkway'].flatMap(inPitOf));
    // (inside a solid: 0.1 m in or more. A running jump from the walkway stair toward the back wall lands on the walkway
    //  pressed 6.5 cm against the heap's face, the same under =old; he walks off it, checked below)
    const SOLID = 0.1;
    fresh(old, `at the rock heap by the back wall (${byKind('heap2').length} walks, runs and running jumps from the classroom and the walkway stair): none ends in the pit, under a floor or in a solid, and from each he walks back into the classroom by keys`, byKind('heap2').length > 20 && byKind('heap2').every((w) => !w.pit && !w.under && w.solid < SOLID && w.back?.ok), byKind('heap2').filter((w) => w.pit || w.under || w.solid >= SOLID || !w.back?.ok));
    fresh(old, 'no try ends under a floor or inside a solid', ways.every((w) => !w.under && w.solid < SOLID), ways.filter((w) => w.under || w.solid >= SOLID));
    if (!old) check('new: at the new stair\'s head a walk goes down into the pit (the way in that has a way out)', byKind('stairhead').some((w) => w.pit && w.how === 'walk'), byKind('stairhead').map((w) => [w.how, w.end]));

    iso('B2. the pit');
    const pit = await ev(() => {
      const G = game, PH = G.physics, R = G.room, b = R.bounds[0], box = { x0: b.x0 - 1, x1: b.x1 + 1, z0: b.z0 - 1, z1: b.z1 + 1 };
      const pitC = (c) => { const [x, z] = L(c.x, c.z); return x < SX(42) && z > SZ(18) + 0.1 && c.y < 2.6; };
      const seeds = []; for (let x = SX(22) + 0.6; x < SX(42) - 0.4; x += 1.2) for (let z = SZ(18) + 0.6; z < SZ(42) - 0.4; z += 1.2) { const [wx, wz] = W(x, z); seeds.push({ x: wx, z: wz, y: PH.groundAt(wx, wz) }); }
      // (a spot on the new stair's footprint, or against its unseen side walls, is not the pit's floor)
      const onStair = (s) => { const [x, z] = L(s.x, s.z); return Math.abs(x - SX(38.5)) < 0.9 + 0.1 + 0.45 && z < SZ(18) + 4 * 0.62 + 0.45; };
      const stairSeeds = seeds.filter(onStair).map((s) => [...L(s.x, s.z)]);
      for (let i = seeds.length - 1; i >= 0; i--) if (onStair(seeds[i])) seeds.splice(i, 1);
      const blocked = seeds.filter((s) => PH.blockedAt(s.x, s.z, s.y, G.hero.radius - 0.05)).map((s) => [...L(s.x, s.z), +s.y.toFixed(2)]);
      const standing = seeds.length - blocked.length;
      const { node } = UF.fill(seeds, { box });
      const gs = UF.groups(node, pitC);
      const groups = gs.map((g) => ({ n: g.length, at: [...L(g[0].x, g[0].z), +g[0].y.toFixed(2)], up: !!UF.fill([g[0]], { box, goal: (c) => c.y > 3.1 && L(c.x, c.z)[1] < SZ(18) }).hit }));
      // by keys from five spots up to the classroom
      const [cx, cz] = SW2(35, 15.5), walks = [];
      for (const [lx, lz] of [[23, 19.5], [41, 19.5], [23, 40.5], [41, 40.5], [32, 30]]) { const [x, z] = SW2(lx, lz); place(x, z, 0); const at = xyz(); G.step(1); walks.push({ from: [lx, lz], at, settled: xyz(), ...walkTo(cx, cz, 3.2) }); }
      // the tester's way out ("Jump, Shift, Jump, Shift": Shift dodges in the Modern keys, X in Classic): Up held, Jump
      // (Athletic) and dodge pressed over and over, turning now and then
      const [mx, mz] = SW2(32, 25); place(mx, mz, 0); const spam0 = xyz();
      beh('athletic'); G.input.keys.add('ArrowUp');
      for (let i = 0; i < 48; i++) {
        P.tap(i % 2 ? 'KeyX' : 'Space', 0.15);
        if (i % 8 === 7) { G.input.keys.add('ArrowLeft'); G.step(0.5); G.input.keys.delete('ArrowLeft'); }
      }
      P.release(); P.settle(); G.step(1); beh('normal');
      const spam = { from: spam0, end: xyz(), state: G.state, under: under(), solid: inSolid(), pit: inPit() };
      spam.out = walkTo(cx, cz, 3.2);
      return { seeds: seeds.length, standing, blocked, stairSeeds, cells: node.size, groups, walks, spam };
    });
    iso('B2 fill', { seeds: pit.seeds, standing: pit.standing, blocked: pit.blocked, leftOutOnTheStair: pit.stairSeeds, cells: pit.cells, groups: pit.groups });
    iso('B2 walks', pit.walks); iso('B2 Jump/dodge spam', pit.spam);
    trap(old, `every spot of the pit stands (${pit.seeds} on a 1.2 m grid) and every group of pit cells climbs to the classroom (flood fill)`, pit.standing === pit.seeds && pit.groups.length > 0 && pit.groups.every((g) => g.up), { standing: pit.standing, seeds: pit.seeds, blocked: pit.blocked, groups: pit.groups });
    trap(old, 'from five spots in the pit (its four corners and its middle) he walks up to the classroom by keys', pit.walks.every((w) => w.ok), pit.walks.filter((w) => !w.ok));
    trap(old, 'Up held with Jump, dodge and inventory pressed over and over in the pit: he stays on its floor (not under the hall, not in a solid) and walks out', !pit.spam.under && pit.spam.solid < 0.05 && pit.spam.out.ok, pit.spam);

    iso('B4. the play camera, draw calls, pictures');
    const cam = await ev(() => { const r = {}; for (const [n, lx, lz] of [['classroom', 35, 17], ['dais', 25.5, 17]]) { const [x, z] = SW2(lx, lz); place(x, z, 0); r[n] = camDist(); } return r; });
    draws[`camera ${mode}`] = cam;
    for (const [n, lx, lz, a] of [['school-edge', 36, 16.5, 0.4], ['school-pit', 35.5, 22.5, -2.6]]) {
      const d = await ev(([lx, lz, a]) => { const [x, z] = SW2(lx, lz); place(x, z, a); return { ...calls(), at: xyz() }; }, [lx, lz, a]);
      draws[`${n} ${mode}`] = d;
      const f = await shot(`${mode}-${n}`); if (f) shotsDone.push(f);
    }

    iso('B3. saves in the pit, on the new stair, on the edge\'s line → Continue');
    const spots = old ? [['pit', 32, 25]] : [['pit', 32, 25], ['stair', 38.5, 19.5], ['stairtop', 38.5, 18.49], ['edge', 31, 18.06]];
    for (const [n, lx, lz] of spots) {
      if (await ev(() => game.room?.id) !== 'school') await ev(() => toRoom('school'));
      const before = await ev(([lx, lz]) => { const [x, z] = SW2(lx, lz); place(x, z, 0); return xyz(); }, [lx, lz]);
      // (a spot the load judges off the room's floor, main.js onRoomFloor: a step with a higher one within 0.3 m, loads at
      //  the room's own spawn, as every save on a stair has; that is a way out too)
      const spawn = await ev(() => { const s = game.room.spawn; return s ? [...L(s.x, s.z)] : null; });
      const pitAt = n === 'pit' ? await ev(([lx, lz]) => ({ world: SW2(lx, lz), local: [SX(lx), SZ(lz)] }), [lx, lz]) : null;
      if (pitAt) { before[0] = +pitAt.local[0].toFixed(2); before[2] = +pitAt.local[1].toFixed(2); before[1] = null; }
      await saveQuitContinue(pitAt?.world);
      const after = await ev(() => {
        const s = 0.63, Wd = 41 * s, Dd = 39 * s;
        window.SX = (lx) => (lx - 22) * s - Wd / 2; window.SZ = (lz) => (lz - 3) * s - Dd / 2; window.SW2 = (lx, lz) => W(SX(lx), SZ(lz));
        const G = game, room = G.room?.id, at = xyz(), solid = inSolid(); G.step(2);
        const [cx, cz] = SW2(35, 15.5);
        return { room, at, solid, settled: xyz(), under: under(), up: walkTo(cx, cz, 3.2) };
      });
      iso(`B3 ${n}`, { before, after });
      const here = Math.hypot(after.at[0] - before[0], after.at[2] - before[2]) < 0.8, atSpawn = !!spawn && Math.hypot(after.at[0] - spawn[0], after.at[2] - spawn[1]) < 1.0;
      const clear = after.room === 'school' && after.solid < 0.03 && !after.under && after.up.ok;
      // (under =old a save among the boulders already loads at the room's spawn, onRoomFloor: no trap there to reproduce)
      if (n === 'pit') fresh(old, 'a save in the pit loads there, on the pit\'s floor, standing clear, and he walks up to the classroom by keys', clear && here && after.at[1] < 2.6, { ...after, spawn });
      else if (n === 'edge') check('new: a save on the edge\'s line (the new wall) loads there standing clear, and he walks up to the classroom by keys', clear && here, after);
      else check(`new: a save on the new stair (${n === 'stair' ? 'its third step' : 'its top step'}) loads standing clear, there or at the room's spawn, and he walks up to the classroom by keys`, clear && (here || atSpawn), { ...after, spawn, here, atSpawn });
    }
  }
}

// both ways: the camera at the classroom's edge and on the dais; draw calls and triangles at each picture's spot
iso('draw calls and triangles, the camera', draws);
if (draws['camera new'] && draws['camera old']) {
  const a = draws['camera new'], b = draws['camera old'];
  check('the play camera at the classroom\'s edge and on the dais stands as far from him as under =old (within 0.3 m): the new wall is not in its way', Object.keys(a).every((k) => Math.abs(a[k] - b[k]) <= 0.3), { new: a, old: b });
}

// the galleries' stuck sweep both ways: the new build traps nothing, and a judged notch (held at a shallow angle, or
// through) is either away from the chasm and the new stair and found under =old as well, or there is none
if (sweeps.new) {
  const judged = (sw) => sw.notches.filter((n) => n.through || (n.held && n.angle < 60));
  const mine = (n) => n.local[0] > -5.6 && n.local[0] < 5.2 && (n.y < 2.9 || n.local[1] < -4.6);   // (the chasm, its walls, the new stair)
  const inOld = (n) => !!sweeps.old && judged(sweeps.old).some((o) => Math.hypot(o.local[0] - n.local[0], o.local[1] - n.local[1]) < 0.8 && Math.abs(o.y - n.y) < 0.3);
  const j = judged(sweeps.new), bad = j.filter((n) => mine(n) || !inOld(n));
  check('new: the stuck sweep with all three sets up traps nothing, and adds no judged notch by the chasm or the new stair (any other is the same under =old)', !sweeps.new.err && sweeps.new.raised.every(Boolean) && !sweeps.new.trapped.length && !bad.length, { judgedNew: j, judgedOld: sweeps.old ? judged(sweeps.old) : 'not run', bad });
}

// the pictures in one sheet (new on top, =old below)
if (SHOTS && shotsDone.length) {
  const names = [...new Set(shotsDone.map((f) => path.basename(f).replace(/^(new|old)-/, '').replace(/\.jpg$/, '')))];
  const img = (m, n) => { const f = path.join(SHOTS, `${m}-${n}.jpg`); return fs.existsSync(f) ? 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64') : ''; };
  const cell = (m, n) => `<div><img src="${img(m, n)}"><p>${m === 'new' ? 'now' : 'before (=old)'}: ${n}</p></div>`;
  await page.setViewportSize({ width: 480 * names.length, height: 2 * 300 });
  await page.setContent(`<html><body style="margin:0;background:#111;color:#ddd;font:13px sans-serif;display:grid;grid-template-columns:repeat(${names.length},480px)">${['new', 'old'].map((m) => names.map((n) => cell(m, n)).join('')).join('')}<style>img{width:480px;height:270px;display:block}p{margin:2px 6px 8px}</style></body></html>`);
  await page.screenshot({ path: path.join(SHOTS, 'sheet.jpg'), type: 'jpeg', quality: 80, fullPage: true });
}
await browser.close();
process.exit(done() ? 1 : 0);
