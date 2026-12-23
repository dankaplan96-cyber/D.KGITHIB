// ISLES-1912 Under Celebration (docs/lba-maturity/ISLES-1912.md): the gas works' door on the original's spot, its pump
// engine on free ground, the cooled channels. Chapter 4 (base-07-dig), on Under Celebration, as it is and with
// ?isles1912undergas=old (the island before this branch):
//   - the switch both ways (?isles1912=old and ?isles1912undergas=old turn the branch off; ?isles1912mosquibee=old
//     leaves it on);
//   - the shuttle lands where it did;
//   - the doors: every story door and shut door of before still there (same ids, no new one); the gauge room's door on
//     the original's door's wall (the east), within 2 m of it (scene 131's one door, to 129); with the switch off on the
//     north as before; the ground before it level;
//   - the pump engine within 8 m of its old spot on free, level ground, the fitter's spot with it; the second engine cut;
//   - the channels: the crust on the original's layout (the terrain's colour there darker than before, the same off it),
//     the cooled lava one sheet that casts no shadow, lying on the ground, with a dim emissive (no light added), the stone
//     rims at the three ways where people cross, no collider (the walked ground under a rim the terrain's), the banks
//     there no steeper than he can walk straight up; none of it with the switch off;
//   - paving: as before (the same paved cells and paving pieces);
//   - what moved, listed old -> new; nothing else: every piece the planner deals compared (planters, lamps and bins too),
//     and the story's old mine and its seam (story/arsenal.js, story/wave5.js) where they stood;
//   - INPUT (the harness's walk): from the arrival to the gauge room's door, in, out; over each crossing, both ways; to the pump engine; his feet on the floor at each stop.
// Also one frame's draw calls from the arrival, both ways. SERVE=1 answers this checkout. Two loads.
// Automated runtime only (SwiftShader).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const save = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'campaign', 'base-07-dig.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// the original's one door on Under Celebration (SOUSCELB's outdoor scene 131 and its twin 219: their change to scene 129,
// island-local x, z, measured)
const ORIG = [10.70, -38.95], GAUGE = 'undergas-8--39', ROOM = 'ih_undergas_8_m39';

// ---------------------------------------------------------------- the switch, read as the page reads it
{
  const sw = {};
  for (const [k, q] of Object.entries({ now: '', old: '?isles1912=old', und: '?isles1912undergas=old', mos: '?isles1912mosquibee=old' })) {
    globalThis.location = { search: q };
    const C = await import(pathToFileURL(path.join(HERE, '..', 'src', 'game', 'isles1912', 'common.js')).href + '?' + k);
    sw[k] = C.isle1912('undergas');
  }
  delete globalThis.location;
  check('the switch: Under Celebration\'s new state by default and with ?isles1912mosquibee=old, the old with ?isles1912=old and with ?isles1912undergas=old', sw.now === true && sw.mos === true && sw.old === false && sw.und === false, sw);
}

async function load(q) {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.evaluate(() => { P.settle(); const G = game; G.regions.ensure('isle_undergas', 'test'); const R = G.rooms.isle_undergas; G.enterRoom('isle_undergas', R.spawn, true); P.settle(); G.step(0.3); });
  return { browser, page };
}
// everything with a place on the island (island-local), the paving, the ground before the door, the channels, the
// terrain's colour on and off them, one frame's draw calls
const state = (page) => page.evaluate(async () => {
  const G = game, R = G.rooms.isle_undergas, o = R.group.position;
  const r2 = (v) => +v.toFixed(2), loc = (x, z) => [r2(x - o.x), r2(z - o.z)], near = (x, z) => Math.abs(x - o.x) < 120 && Math.abs(z - o.z) < 120;
  const spots = {};
  for (const d of G.story.doors()) if (near(d.x, d.z)) spots['door ' + (d.room || d.house)] = loc(d.x, d.z);
  for (const d of R.shutDoors || []) spots['shut ' + d.id] = loc(d.sill?.x ?? d.x, d.sill?.z ?? d.z);
  (R.givers || []).forEach((q) => { spots['giver ' + q.id] = loc(q.x, q.z); });
  const nk = {}; (R.items || []).forEach((q) => { nk[q.kind] = (nk[q.kind] ?? -1) + 1; spots['item ' + q.kind + ' ' + nk[q.kind]] = loc(q.x, q.z); });
  (R.pois || []).forEach((q) => { spots['sight ' + q.word] = loc(q.x, q.z); });
  const nth = {}; (R.peopleSpots || []).forEach((q) => { if (!q || q.x == null) return; const d = q.near === 'door' && (R.shutDoors || []).find((e) => Math.hypot(e.x + Math.sin(e.ry) - q.x, e.z + Math.cos(e.ry) - q.z) < 0.05); spots['spot ' + (d ? 'before ' + d.id : q.near + ' ' + (nth[q.near] = (nth[q.near] ?? -1) + 1))] = loc(q.x, q.z); });
  spots['pad'] = loc(R.pad.x, R.pad.z); spots['arrival'] = loc(R.spawn.x, R.spawn.z); if (R.board) spots['board'] = loc(R.board.x, R.board.z);
  const doors = (R.shutDoors || []).map((d) => ({ id: d.id, sill: loc(d.sill.x, d.sill.z), y: r2(d.y), ry: r2(d.ry ?? 0), extra: !!d.extra1912 }));
  const ad = G.story.arsenal?.adit; if (ad) { spots['the old mine'] = loc(ad.x, ad.z); spots['the old mine\'s sign'] = loc(ad.sign.x, ad.sign.z); }
  R.group.traverse((m) => { if (m.name === 'wave5 seam') { m.updateWorldMatrix(true, false); spots['the seam'] = loc(m.matrixWorld.elements[12], m.matrixWorld.elements[14]); } });
  const ZI = await import('/src/game/zislands.js'), plan = ZI.planOf('undergas').P.items.map((q) => `${q.kind} ${r2(q.x)} ${r2(q.z)}`);
  const T = R.terrain; let paved = 0; for (let x = -55; x < 55; x += 0.5) for (let z = -55; z < 55; z += 0.5) if (T.paveKind?.(x, z) === 'square') paved++;
  let wa11 = 0; R.group.traverse((m) => { if (/pav/i.test(m.name || '')) wa11++; });
  const front = (R.shutDoors || []).map((d) => { const a = d.ry ?? 0, s = Math.sin(a), c = Math.cos(a), ys = [];
    for (let u = 0.3; u <= 1.21; u += 0.3) for (let v = -0.6; v <= 0.61; v += 0.3) { const x = d.sill.x + s * u + c * v, z = d.sill.z + c * u - s * v; ys.push(G.physics.groundAt(x, z, d.y + 1.5)); }
    return { id: d.id, lo: r2(Math.min(...ys)), hi: r2(Math.max(...ys)), floor: r2(d.y) }; });
  // (the terrain's vertex colour nearest a point, island-local: its brightness)
  let tm = null; R.group.traverse((m) => { if (m.isMesh && m.name === 'terrain') tm = m; });
  const tcol = (x, z) => { const p = tm.geometry.attributes.position, c = tm.geometry.attributes.color; let best = 1e9, bi = -1; for (let i = 0; i < p.count; i++) { const d = (p.getX(i) + tm.position.x - x) ** 2 + (p.getZ(i) + tm.position.z - z) ** 2; if (d < best) { best = d; bi = i; } } return r2((c.getX(bi) + c.getY(bi) + c.getZ(bi)) / 3); };
  const cols = { on: [[21, -27], [31.7, -5], [34, -20]].map(([x, z]) => tcol(x, z)), track: [[16.3, -27.5], [36, 5]].map(([x, z]) => tcol(x, z)), off: [[21, -20], [5, 5], [-15, -25]].map(([x, z]) => tcol(x, z)) };
  // (the cooled lava's sheet: its height over the walked ground; the lights in the scene)
  const sheet = []; R.group.traverse((m) => { if (!m.isMesh || m.material?.name !== 'undergas-lava') return; const p = m.geometry.attributes.position; let lo = 9, hi = -9;
    for (let i = 0; i < R.channels1912.ground; i += 3) { const d = p.getY(i) - T.heightAt(p.getX(i), p.getZ(i)); lo = Math.min(lo, d); hi = Math.max(hi, d); }
    sheet.push({ tris: m.geometry.index.count / 3, casts: m.castShadow, ei: m.material.emissiveIntensity, over: [r2(lo), r2(hi)] }); });
  let lights = 0; G.scene.traverse((q) => { if (q.isLight) lights++; });
  const ch = R.channels1912 || null;
  // (no collider on a rim: the walked height on each rim stone's line the terrain's)
  const rimGround = ch ? ch.ways.flatMap((w) => [-1.18, 1.18].map((v) => { const x = o.x + w.x - w.dz * v, z = o.z + w.z + w.dx * v; return r2(G.physics.groundAt(x, z, 80) - T.heightAt(x - o.x, z - o.z)); })) : [];
  // (the ways: the steepest metre of walked ground along each, from 5 m before the channel to 5 m past it)
  const steep = ch ? ch.ways.map((w) => { let m = 0; for (let u = w.u0 - 5; u < w.u1 + 4; u += 0.25) { const at = (q) => T.heightAt(w.x + w.dx * q, w.z + w.dz * q); m = Math.max(m, Math.abs(at(u + 1) - at(u))); } return r2(m); }) : [];
  // (the crew's stops: the fitter's at the pump engine, the foreman's)
  const IL = await import('/src/game/islandlife.js'), crew = {};
  for (const p of IL.ISLE_PEOPLE.undergas.people) for (const q of p.rounds.ord || []) crew[q.id] = [q.ax, q.az];
  const rr = G.renderer.renderer; rr.info.autoReset = false; rr.info.reset(); G.renderer.render(); const calls = rr.info.render.calls;
  // (and from the middle of the channel, the yard out of the picture: the sheet and the way there, no engine to weigh against)
  const h = G.hero, was = h.pos.clone(), an = h.angle; h.pos.set(o.x + 31, G.physics.groundAt(o.x + 31, o.z + 2, 80), o.z + 2); h.angle = Math.PI; G.camRig.snap(); for (let i = 0; i < 40; i++) G.frame(1 / 30, false); G.camRig.snap(); G.frame(1 / 30, false);
  rr.info.reset(); G.renderer.render(); const callsCh = rr.info.render.calls; rr.info.autoReset = true; h.pos.copy(was); h.angle = an; G.camRig.snap(); G.step(0.1);
  return { spots, doors, paved, wa11, front, cols, sheet, lights, plan, goods: (R.leftOut || []).filter((q) => /PLACE-325/.test(q.why || '')).map((q) => { const [x, z] = loc(q.x, q.z); return `${q.shape} ${x} ${z}`; }), steep, ch: ch && { rims: ch.rims, ways: ch.ways }, rimGround, calls, callsCh, crew };
});

// ---------------------------------------------------------------- before (?isles1912undergas=old)
let old;
// the three ways where people cross (isles1912/undergas.js CROSS1912): from the lookout to the gauge room's door, from the
// lookout to the east shore, to the south-east pool; each walked there and back, from 3 m before the channel to 3 m past it
const WAYS = [[16.27, -27.5, 0, 1, -3.4, 3.0], [34.0, 5.14, 1, 0, -6.8, 6.2], [36.8, 30.82, 1, 0, -1.0, 1.0]];
const across = (page) => page.evaluate((WAYS) => {
  const G = game, R = G.rooms.isle_undergas, o = R.group.position, h = G.hero, out = [];
  for (const [x, z, dx, dz, u0, u1] of WAYS) {
    const A = [o.x + x + dx * (u0 - 3), o.z + z + dz * (u0 - 3)], B = [o.x + x + dx * (u1 + 3), o.z + z + dz * (u1 + 3)];
    h.pos.set(A[0], G.physics.groundAt(A[0], A[1], 80), A[1]); G.step(0.3);
    for (const [q, back] of [[B, false], [A, true]]) {
      const g = P.go(q[0], q[1], { tol: 0.6, maxT: 40 });
      out.push({ back, r: g.r, t: +(g.t || 0).toFixed(1), left: +Math.hypot(h.pos.x - q[0], h.pos.z - q[1]).toFixed(2), feet: +(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.3)).toFixed(3) });
    }
  }
  return out;
}, WAYS);
{ const { browser, page } = await load('&isles1912undergas=old'); old = await state(page); old.across = await across(page); await browser.close(); }

// ---------------------------------------------------------------- as it is
const { browser, page } = await load('');
const s = await state(page);
check('the shuttle lands where it did (the pad and his arrival within 5 cm of before)', Math.hypot(s.spots.pad[0] - old.spots.pad[0], s.spots.pad[1] - old.spots.pad[1]) < 0.05 && Math.hypot(s.spots.arrival[0] - old.spots.arrival[0], s.spots.arrival[1] - old.spots.arrival[1]) < 0.05, { now: [s.spots.pad, s.spots.arrival], old: [old.spots.pad, old.spots.arrival] });
console.log('draw calls, one frame from the arrival: now ' + s.calls + ', ?isles1912undergas=old ' + old.calls);

// ---------------------------------------------------------------- the doors
const nOld = (re) => Object.keys(old.spots).filter((k) => re.test(k)).length, nNow = (re) => Object.keys(s.spots).filter((k) => re.test(k)).length;
const gone = Object.keys(old.spots).filter((k) => /^(door|shut) /.test(k) && !(k in s.spots));
check(`every story door and shut door of before still there, same ids, none added (${nOld(/^door /)} story door, ${nOld(/^shut /)} shut door; now ${nNow(/^door /)} and ${nNow(/^shut /)})`, gone.length === 0 && nNow(/^door /) === nOld(/^door /) && nNow(/^shut /) === nOld(/^shut /) && !s.doors.some((d) => d.extra), gone);
const g = s.doors.find((d) => d.id === GAUGE), go0 = old.doors.find((d) => d.id === GAUGE);
const dOrig = g ? +Math.hypot(g.sill[0] - ORIG[0], g.sill[1] - ORIG[1]).toFixed(2) : null, dOld = go0 ? +Math.hypot(go0.sill[0] - ORIG[0], go0.sill[1] - ORIG[1]).toFixed(2) : null;
check(`the gauge room's door on the original's door's wall (the east) and within 2 m of it (${dOrig} m; before ${dOld} m, on the north)`, !!g && dOrig <= 2.0 && Math.abs(Math.sin(g.ry) - 1) < 0.01 && !!go0 && Math.abs(Math.cos(go0.ry) + 1) < 0.01, { now: g, old: go0 });
check('the ground before the door level (0.3-1.2 m out, 1.2 m across: within 5 cm, and within 10 cm of its floor)', s.front.every((f) => f.hi - f.lo <= 0.05 && Math.abs(f.lo - f.floor) <= 0.1), s.front);

// ---------------------------------------------------------------- the pump engine
const pNow = s.spots['item pump 0'], pOld = old.spots['item pump 0'];
check(`the pump engine within 8 m of its old spot (${pOld} -> ${pNow}: ${pNow && pOld ? Math.hypot(pNow[0] - pOld[0], pNow[1] - pOld[1]).toFixed(1) : '?'} m); the second engine cut (pump engines: ${nNow(/^item pump /)} now, ${nOld(/^item pump /)} before)`, !!pNow && Math.hypot(pNow[0] - pOld[0], pNow[1] - pOld[1]) <= 8 && nNow(/^item pump /) === 1 && nOld(/^item pump /) === 2, { pNow, pOld });

const fi = s.crew.fi_pump, fiOld = old.crew.fi_pump;
check(`the fitter tends the engine where it stands (his stop ${fi} -> the engine ${pNow}; before ${fiOld} -> ${pOld}); the foreman, whose engine is cut, reads the shuttle's board (${s.crew.uf_board ?? '-'}; before by the cut engine ${old.crew.uf_pump ?? '-'})`, !!fi && Math.hypot(fi[0] - pNow[0], fi[1] - pNow[1]) < 0.05 && Math.hypot(fiOld[0] - pOld[0], fiOld[1] - pOld[1]) < 0.05 && !s.crew.uf_pump && !!s.crew.uf_board && Math.hypot(s.crew.uf_board[0] - s.spots.board[0], s.crew.uf_board[1] - s.spots.board[1]) < 0.05 && !!old.crew.uf_pump, { now: s.crew, old: old.crew });

// ---------------------------------------------------------------- the channels
check(`the crust on the original's channels: the terrain darker there than before (${s.cols.on} now, ${old.cols.on} before), the same off them (${s.cols.off} now, ${old.cols.off} before); the ways' trodden earth lighter than the crust (${s.cols.track})`, s.cols.track.every((v) => v > Math.max(...s.cols.on) + 0.1) && s.cols.on.every((v, i) => v < old.cols.on[i] - 0.05) && s.cols.off.every((v, i) => Math.abs(v - old.cols.off[i]) < 0.01), { now: s.cols, old: old.cols });
const sh = s.sheet[0];
check(`the cooled lava: one sheet (${s.sheet.length}; ${sh?.tris} triangles), no shadow of its own, lying on the ground (${sh?.over} m over it), its embers dim (${sh?.ei}), no light added (${s.lights} lights, ${old.lights} before); none with the switch off`, s.sheet.length === 1 && !sh.casts && sh.over[0] >= 0 && sh.over[1] <= 0.05 && sh.ei <= 0.7 && s.lights <= old.lights && old.sheet.length === 0 && !old.ch, { now: s.sheet, old: old.sheet });
check(`the stone rims at the three ways people cross by (${s.ch?.rims} stones), where the test walks them; no collider (the walked ground on their lines the terrain's: ${s.rimGround})`, s.ch?.ways.length === 3 && s.ch.ways.every((w, i) => w.x === WAYS[i][0] && w.z === WAYS[i][1] && w.dx === WAYS[i][2]) && s.ch.rims >= 12 && s.rimGround.every((v) => Math.abs(v) <= 0.02), { ch: s.ch, rimGround: s.rimGround });
check(`the banks of the ways no steeper than he walks straight up (1.1; the steepest metre of each: ${s.steep})`, s.steep.length === 3 && s.steep.every((v) => v < 1.1), s.steep);
console.log('draw calls (the channels and the cut engine): now ' + s.calls + ', before ' + old.calls);
check(`no draw call added, from the arrival (${s.calls} now, ${old.calls} before) in the channel no more than the shadow of the door's props, which now stand on this side of the house (${s.callsCh} now, ${old.callsCh} before)`, s.calls <= old.calls && s.callsCh <= old.callsCh + 1, { now: [s.calls, s.callsCh], old: [old.calls, old.callsCh] });

// ---------------------------------------------------------------- paving
check(`paving as before (paved cells: ${s.paved} now, ${old.paved} before; paving pieces: ${s.wa11} now, ${old.wa11} before)`, s.paved === old.paved && s.wa11 === old.wa11);

// ---------------------------------------------------------------- what moved
const moved = Object.keys(s.spots).filter((k) => k in old.spots && Math.hypot(s.spots[k][0] - old.spots[k][0], s.spots[k][1] - old.spots[k][1]) > 0.3).map((k) => ({ k, old: old.spots[k], now: s.spots[k], d: +Math.hypot(s.spots[k][0] - old.spots[k][0], s.spots[k][1] - old.spots[k][1]).toFixed(1) }));
const newOnes = Object.keys(s.spots).filter((k) => !(k in old.spots)), goneAll = Object.keys(old.spots).filter((k) => !(k in s.spots));
console.log('MOVED (island-local m, old -> new):'); for (const m of moved) console.log(`  ${m.k}: (${m.old}) -> (${m.now})  ${m.d} m`);
console.log('NEW: ' + newOnes.map((k) => k + ' (' + s.spots[k] + ')').join(', '));
console.log('GONE: ' + goneAll.map((k) => k + ' (' + old.spots[k] + ')').join(', '));
const allowed = new RegExp(`^(door ${ROOM}|shut ${GAUGE}|spot before ${GAUGE}|item pump 0)$`);
check('nothing moved but the gauge room\'s door, its trigger, the resident\'s place before it and the pump engine; no giver, sign, sight, pad, board, nor the story\'s old mine and seam; gone only the second engine; nothing new', moved.every((m) => allowed.test(m.k)) && newOnes.length === 0 && goneAll.length === 1 && goneAll[0] === 'item pump 1' && 'the old mine' in s.spots && 'the seam' in s.spots, { moved, newOnes, goneAll });
const cut = old.plan.filter((k) => !s.plan.includes(k)), put = s.plan.filter((k) => !old.plan.includes(k));
check(`every piece the planner deals where it was (${s.plan.length} now, ${old.plan.length} before) but the two engines, the pipe to the first and the bin that stood on the crust`, cut.length === 4 && put.length === 3 && [...cut, ...put].every((k) => /^(pump|pipe|bin) /.test(k)), { cut, put });

// (goods stand only against something (PLACE-325): the crate that leaned on the engine's old side is the one that goes with it)
const lost = s.goods.filter((k) => !old.goods.includes(k)), back = old.goods.filter((k) => !s.goods.includes(k));
check(`of the goods the build leaves out for standing alone, one more than before: the crate that stood by the engine (${lost})`, lost.length <= 1 && lost.every((k) => /^crates /.test(k)) && back.length === 0, { lost, back });

// ---------------------------------------------------------------- INPUT
const walk = await page.evaluate(({ GAUGE, ROOM }) => {
  const G = game, R = G.rooms.isle_undergas, o = R.group.position, h = G.hero, out = [];
  const at = () => [+(h.pos.x - o.x).toFixed(1), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(1)];
  const feet = () => +(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.3)).toFixed(3);
  const leg = (k, r, extra = {}) => { out.push({ k, r, room: G.room?.id, at: G.room?.id === 'isle_undergas' ? at() : null, feet: G.room?.id === 'isle_undergas' ? feet() : null, ...extra }); return r; };
  const go = (k, x, z, tol = 0.9) => { let g = P.go(o.x + x, o.z + z, { tol, maxT: 200 }); for (let n = 0; n < 2 && g.r === 'state:dialog'; n++) { P.settle(); g = P.go(o.x + x, o.z + z, { tol, maxT: 200 }); } return leg(k, g.r); };
  h.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 60), R.spawn.z); G.step(0.2);
  const sd = R.shutDoors.find((e) => e.id === GAUGE), a = sd.ry ?? 0, d = G.story.doors().find((q) => q.house === GAUGE);
  go('before the gauge room', sd.sill.x - o.x + Math.sin(a) * 2.0, sd.sill.z - o.z + Math.cos(a) * 2.0, 0.6);
  const t = P.through(d.x, d.z); P.settle(); G.step(0.5); const room = G.room?.id;
  const e = G.room?.exits?.find((x) => /-out$/.test(x.to)) || G.room?.exits?.[0]; if (e) { P.through(e.x, e.z); P.settle(); G.step(0.3); }
  leg('the gauge room', t.r, { inside: room, out: G.room?.id, fromSill: G.room?.id === 'isle_undergas' ? +Math.hypot(h.pos.x - sd.sill.x, h.pos.z - sd.sill.z).toFixed(2) : null });
  const pump = R.items.find((q) => q.kind === 'pump');
  go('to the pump engine', pump.x - o.x - 2.6, pump.z - o.z, 1.0);
  return out;
}, { GAUGE, ROOM });
for (const w of walk) console.log('  leg', w.k, w.r, JSON.stringify(w.at), 'feet', w.feet, w.inside ? 'inside ' + w.inside + ' out ' + w.out + ' ' + w.fromSill + ' m from the sill' : '');
const L = (k) => walk.find((w) => w.k === k) || {};
check('INPUT: from the arrival to the gauge room\'s door on the east; in (its room), out (within 2.8 m of its sill)', L('before the gauge room').r === 'arrived' && L('the gauge room').inside === ROOM && L('the gauge room').out === 'isle_undergas' && L('the gauge room').fromSill <= 2.8, walk.slice(0, 2));
check('INPUT: to the pump engine (reachable)', L('to the pump engine').r === 'arrived', walk.slice(2));
const ac = await across(page);
for (const [i, w] of ac.entries()) console.log(`  crossing ${(i >> 1) + 1}${w.back ? ' back' : ''}: ${w.r}, ${w.t} s, ${w.left} m short (before: ${old.across[i].r}, ${old.across[i].t} s), feet ${w.feet}`);
check('INPUT: over each of the three crossings, there and back', ac.length === 6 && ac.every((w) => w.r === 'arrived' && w.left <= 0.65), { now: ac, old: old.across });
check('INPUT: his feet on the floor at every stop on the island (within 3 cm)', [...walk, ...ac].every((w) => w.feet == null || Math.abs(w.feet) <= 0.03), [...walk, ...ac].filter((w) => w.feet != null && Math.abs(w.feet) > 0.03));
await browser.close();
done();
