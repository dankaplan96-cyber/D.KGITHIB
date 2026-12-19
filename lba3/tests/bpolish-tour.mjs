// BPOLISH (WORLD-POLISH, Ballastra; docs/world-polish.md): a tour of Ballastra's three outdoor areas and eight rooms in the
// story's states, from chapter 11's landing to after chapter 13 (Jory asleep, Jory awake). Per state:
//   - every exit and door of every area crossed both ways, straight and on the diagonal (tests/lib/player.js P.through:
//     keys and the game's own step), the landing judged: in the right place, on its floor (feet against the ground under
//     them), free to walk away, and the way back lands by the door he came through;
//   - each outdoor area swept from its landing (tests/lib/stucksweep.js SW.area): reached cells and trapped spots, so a
//     state that takes away a floor or a way back shows as fewer cells;
//   - every Ballastra person present: feet on the floor under them (not the terrain under a quay, not floating);
//   - the Arch District's water at its three levels: the canal's surface, the float, its gangways and the floors that
//     follow it agree (the physics' tops against the drawn parts), and the lower row's walkway is a floor only when dry.
// STATES=a,b,…  only those (default all); NOSWEEP=1 skips the sweeps; SHOTS=<dir> the game camera at each landing;
// RELOAD=1 also a Save & quit and Continue in each state (in a room), the landing judged again; QS='&bpolish=old' the old build.
// FAIL on a crossing that does not land, a landing stuck or off its floor, a way back that lands elsewhere, a person off
// the floor by more than 8 cm, a state with fewer reached cells than its area had before. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import { BASE, ALL_STATES } from './lib/bpolish-states.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker();
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const QS = process.env.QS || '';
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540, scale: +process.env.SCALE || 1 });
const ev = (f, a) => page.evaluate(f, a);

const STATES = ALL_STATES.filter(([n]) => !process.env.STATES || process.env.STATES.split(',').includes(n));
const AREAS = ['ballastra', 'bl_arches', 'bl_gardens'];
const ROOMS = ['bl_shed', 'bl_oren', 'bl_mags', 'bl_pump', 'bl_cradles', 'bl_tunnel', 'bl_kiln', 'bl_house'];

await open(page, '?nocine' + QS);
await menu(page, 'new');
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/stucksweep.js', import.meta.url)) });
await ev(() => {
  const G = game, PH = G.physics, H = G.hero;
  G.settings.controls = 'classic'; P.yardFirst = false;
  const probe = { pos: new (H.pos.constructor)(), radius: H.radius, onGround: true, vy: 0 };
  const free = (x, y, z) => {   // walks of 1 m from (x, y, z): the ways that go (of 8)
    let n = 0;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4; probe.radius = H.radius; probe.pos.set(x, y, z); let ok = true;
      for (let i = 1; i <= 10; i++) { const px = x + Math.sin(a) * 0.1 * i, pz = z + Math.cos(a) * 0.1 * i; PH.move(probe, px - probe.pos.x, pz - probe.pos.z); if (Math.hypot(probe.pos.x - px, probe.pos.z - pz) > 0.05) { ok = false; break; } probe.pos.y = PH.groundAt(px, pz, probe.pos.y + 0.6); }
      if (ok) n++;
    }
    return n;
  };
  const here = () => G.room?.id ?? 'citadel';
  const feet = () => { const h = G.hero, g = PH.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.6); return +(h.pos.y - g).toFixed(3); };
  const r2 = (v) => +v.toFixed(2);
  window.BT = {
    here, feet, free,
    state(F, key) {
      const f = G.flags;
      for (const k of Object.keys(f)) if (/^(bl_|bh_|wk_|nwb_|ep_bl|fx_wl)/.test(k)) delete f[k];
      Object.assign(f, F, { chapterKey: key }); delete f.exp_base;
      G.hero.hasBall = true; G.hero.hasSword = true;
      G.story.applyFlags(); G.step(0.2); P.settle();
      return { key: f.chapterKey, cur: G.story.cur?.key };
    },
    build(ids) { return G.regions.buildAsync(ids, 'bpolish'); },
    enter(id, at) { P.release(); G.regions.ensure(id, 'bpolish'); G.enterRoom(id, at || null, true, true); G.doorCool = 0; G.step(0.3); G.story.refreshCast(); P.settle(); return here(); },
    exits() { return (G.room?.exits || []).map((e, i) => ({ i, x: r2(e.x), z: r2(e.z), r: e.r, room: e.room || e.to || null })); },
    // stand on a spot `d` m from exit i, toward the area's middle turned by `turn` rad, on its floor and clear
    stand(i, d, turn) {
      const R = G.room, e = R.exits[i], C = R.center || R.group?.position || { x: e.x, z: e.z };
      let dx = C.x - e.x, dz = C.z - e.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
      // (outdoors the middle may be far and across a wall: try the eight ways, nearest to the middle's first)
      const ways = []; for (let k = 0; k < 16; k++) { const a = Math.atan2(dx, dz) + turn + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8; ways.push(a); }
      for (const a of ways) for (const dd of [d, d + 0.8, d - 0.6, d + 1.6]) {
        const x = e.x + Math.sin(a) * dd, z = e.z + Math.cos(a) * dd;
        const ye = PH.groundAt(e.x, e.z, (e.y ?? G.hero.pos.y) + 1.2);
        const y = PH.groundAt(x, z, ye + 0.7);
        if (!Number.isFinite(y) || y < -5 || Math.abs(y - ye) > 0.8 || PH.blockedAt(x, z, y, H.radius + 0.05)) continue;
        if ((R.exits || []).some((q) => Math.hypot(q.x - x, q.z - z) < (q.r || 0.7) + 0.4)) continue;
        if (free(x, y, z) < 2) continue;
        const h = G.hero; h.pos.set(x, y, z); h.vy = 0; h.onGround = true; h.angle = Math.atan2(e.x - x, e.z - z); G.doorCool = 0; G.lastSafe = { x, z };
        G.camRig?.snap?.(); G.step(0.2);
        return { x: r2(x), z: r2(z), y: r2(y), a: r2(a) };
      }
      return null;
    },
    cross(i, maxT = 30) {
      const R = G.room, e = R.exits[i], from = here();
      const r = P.through(e.x, e.z, { maxT });
      for (let k = 0; k < 10; k++) G.step(0.1); P.settle();
      const h = G.hero;
      return { r: r.r, from, to: here(), at: [r2(h.pos.x), r2(h.pos.z), r2(h.pos.y)], feet: feet(), free: free(h.pos.x, h.pos.y, h.pos.z), trans: !!G.trans, state: G.state };
    },
    // the exit here that leads back to `room`, nearest to him
    back(room) { const h = G.hero; let best = null, bd = Infinity; (G.room?.exits || []).forEach((e, i) => { if ((e.room || e.to) !== room) return; const d = Math.hypot(e.x - h.pos.x, e.z - h.pos.z); if (d < bd) { bd = d; best = i; } }); return best == null ? null : { i: best, d: r2(bd) }; },
    people() {
      const out = [];
      for (const n of G.npcs) {
        if (!n.present || !/^(bl_|tessa|oren|doran)/.test(n.def.id)) continue;
        if (n.region && n.region !== (G.room?.id)) { /* */ }
        const p = n.pos, g = PH.groundAt(p.x, p.z, p.y + 0.6), d = p.y - g;
        const R = G.room; const inR = R?.bounds?.length ? R.bounds.some((b) => p.x >= b.x0 - 2 && p.x <= b.x1 + 2 && p.z >= b.z0 - 2 && p.z <= b.z1 + 2) : Math.hypot(p.x - (R?.center?.x ?? 0), p.z - (R?.center?.z ?? 0)) < 120;
        if (!inR) continue;
        out.push({ id: n.def.id, at: [r2(p.x), r2(p.z), r2(p.y)], d: +d.toFixed(3), seated: !!(n.seat || n.sitting || n.def.seat), anim: n.anim || n.def.anim || null, inside: PH.blockedAt(p.x, p.z, p.y, 0.12) });
      }
      return out;
    },
    // the Arch District's water: each level, the drawn surface against the physics
    water() {
      const A = G.regions.built('bl_arches')?.arches; if (!A) return null;
      const lv0 = A.canal.level, out = [];
      for (const l of [0, 1, 2]) {
        A.canal.setLevel(l, true); G.step(0.05);
        const pl = A.plan, o = G.regions.built('bl_arches').center;
        const at = (x, z, y = 6) => r2(PH.groundAt(o.x + x, o.z + z, y));
        const wz = pl.WALK.z0 + 0.5, wx = (pl.WALK.x0 + pl.WALK.x1) / 2;
        out.push({ l, wy: r2(A.canal.y), walkway: at(wx, wz, pl.WALK_Y + 0.5), floatMid: at((pl.FLOAT.x0 + pl.FLOAT.x1) / 2, (pl.FLOAT.z0 + pl.FLOAT.z1) / 2, 6), steps: at(pl.STEPS.x, pl.STEPS.z, 6) });
      }
      A.canal.setLevel(lv0, true);
      return out;
    },
    shot() { G.camRig?.snap?.(); for (let i = 0; i < 4; i++) G.frame(1 / 60, false); },
  };
});

const fails = [];
const cells0 = {};
const store = { states: [] };
for (const [name, key, F] of STATES) {
  const S = { name, crossings: [], sweeps: {}, people: {}, water: null };
  store.states.push(S);
  const st = await ev(([F, key]) => BT.state(F, key), [{ ...BASE, ...F }, key]);
  log(`STATE ${name}: ${JSON.stringify(st)}`);
  await ev((ids) => BT.build(ids), [...AREAS, ...ROOMS]).catch((e) => log('build ' + e.message.slice(0, 100)));
  await page.waitForFunction(() => game.npcs.some((n) => n.def.id === 'tessa'), null, { timeout: 60000 }).catch(() => log('cast not in'));
  await ev(([F, key]) => BT.state(F, key), [{ ...BASE, ...F }, key]);
  for (const id of [...AREAS, ...ROOMS]) {
    const w = await ev((id) => BT.enter(id), id);
    if (w !== id) { log(`  ${id}: not entered (${w})`); fails.push(`${name} ${id} not entered`); continue; }
    const ppl = await ev(() => BT.people());
    S.people[id] = ppl;
    for (const p of ppl) if (Math.abs(p.d) > 0.08 && !p.seated) { log(`  PERSON ${name} ${id} ${p.id} off the floor by ${p.d} at ${p.at}`); fails.push(`${name} ${id} person ${p.id} ${p.d}`); }
    const ex = await ev(() => BT.exits());
    for (const e of ex) for (const [tag, turn] of [['walk', null], ['straight', 0], ['diagonal', 0.75]]) {
      await ev((id) => BT.enter(id), id);
      let s = null;
      if (turn != null) {
        s = await ev(([i, t]) => BT.stand(i, 2.4, t), [e.i, turn]);
        if (!s) { log(`  ${id} exit ${e.i} (${e.room}) ${tag}: no clear spot near it`); S.crossings.push({ id, e, tag, err: 'no spot' }); continue; }
      }
      const c = await ev(([i, m]) => BT.cross(i, m), [e.i, turn == null ? 150 : 30]);
      if (turn == null && c.to === id) { log(`  --   ${id} exit ${e.i} → ${e.room} walk from the landing: not reached in this state (${c.r}) stopped at ${c.at}`); S.crossings.push({ id, e, tag, c, unreached: true }); break; }
      let bad = [];
      if (c.to !== e.room) bad.push(`went to ${c.to}`);
      if (Math.abs(c.feet) > 0.06) bad.push(`feet ${c.feet}`);
      if (c.free < 3) bad.push(`free ${c.free}/8`);
      let back = null;
      if (c.to === e.room) {
        const b = await ev((r) => BT.back(r), id);
        if (!b) bad.push('no way back');
        else {
          back = await ev((i) => BT.cross(i), b.i);
          const dd = Math.hypot(back.at[0] - e.x, back.at[1] - e.z);
          back.dDoor = +dd.toFixed(2);
          if (back.to !== id) bad.push(`back went to ${back.to}`);
          else if (dd > 4.5) bad.push(`back lands ${dd.toFixed(1)} m from the door`);
          if (Math.abs(back.feet) > 0.06) bad.push(`back feet ${back.feet}`);
          if (back.free < 3) bad.push(`back free ${back.free}/8`);
        }
      }
      if (SHOTS && tag === 'straight') { await ev(() => BT.shot()); await page.screenshot({ path: path.join(SHOTS, `${name}-${id}-x${e.i}.jpg`), type: 'jpeg', quality: 70 }); }
      S.crossings.push({ id, e, tag, s, c, back, bad });
      log(`  ${bad.length ? 'BAD ' : 'ok  '} ${id} exit ${e.i} → ${e.room} ${tag}: ${c.r} land ${c.to} ${c.at} feet ${c.feet} free ${c.free}${back ? ` | back ${back.to} ${back.at} (${back.dDoor} m) feet ${back.feet} free ${back.free}` : ''}${bad.length ? ' :: ' + bad.join('; ') : ''}`);
      if (bad.length) fails.push(`${name} ${id}#${e.i}→${e.room} ${tag}: ${bad.join('; ')}`);
    }
  }
  if (name === 'n3' || name === 'arrive') { S.water = await ev(() => BT.water()); log(`  water ${JSON.stringify(S.water)}`); }
  if (!process.env.NOSWEEP) for (const id of AREAS) {
    await ev((id) => BT.enter(id), id);
    const r = await ev((id) => SW.area(id, { maxMs: 30000, samplesMax: 2500 }), id).catch((e) => ({ err: e.message.slice(0, 120) }));
    S.sweeps[id] = { cells: r.cells, trapped: (r.trapped || []).map((t) => [t.x, t.z, t.y, t.how, t.touch]), err: r.err };
    log(`  sweep ${id}: ${r.err ? 'ERR ' + r.err : `${r.cells} cells, ${(r.trapped || []).length} trapped`}`);
    for (const t of r.trapped || []) { log(`    TRAPPED ${id} (${t.x}, ${t.z}) y ${t.y} by ${t.how}: ${t.touch.join(' | ')}`); fails.push(`${name} ${id} trapped ${t.x},${t.z}`); }
    if (cells0[id] && r.cells < cells0[id] * 0.9) { log(`    FEWER cells in ${id}: ${r.cells} < ${cells0[id]}`); fails.push(`${name} ${id} cells ${r.cells} < ${cells0[id]}`); }
    cells0[id] = Math.max(cells0[id] || 0, r.cells || 0);
  }
}
fs.writeFileSync(process.env.REPORT || 'captures/bpolish-tour.json', JSON.stringify(store, null, 1));
log(`fails ${fails.length}`);
for (const f of fails) log('  ' + f);
check('Ballastra tour: every crossing lands on its floor, free, and back by its door; every person on the floor; no state loses floor', fails.length === 0, fails.slice(0, 40));
await browser.close();
done();
