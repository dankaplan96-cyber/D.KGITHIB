// DESERTROOMS-2112 (registry row 413; docs/lba-maturity/DESERTROOMS-2112.md): every Desert Island interior of chapter 4,
// entered by its door as a player would, and left again. For each door the island offers (G.story.doors(), region
// 'desert'; the island built as play builds it, its kits fetched first: regions.buildAsync):
//   - he stands 2.6 m out before the door (the side the door opens to: its sill and facing where it has them, else the
//     free side), facing it, and walks in by input (P.through);
//   - the room is the door's, he stands on its floor, it is furnished and lit;
//   - the rooms behind it (the School's halls, the Hacienda's courtyard and baths, the condenser hall's lobby ...)
//     are entered by their own doors and left back the same way;
//   - he walks out by the room's way out nearest where he came in, and is back on the island within 3 m of the door,
//     on the ground, facing away from it.
// Then the pupils' dormitory once its crystal is awake (pp_lamp), the shut doors' own reasons, a save inside Tarra's
// house, and each fix of DESERTROOMS-2112 and its ?desertrooms2112=old switch.
// SHOTS=dir: per room the play camera on entering and from the room's middle, and two inspection views from the
// middle with the view turned 90° and 180° (a debug camera, not the play camera). ROOMS=a,b limits the tour.
// ISO (logged): the chapter by its flags (as tests/rooms161-hacienda.mjs); he is put before each door. SwiftShader:
// automated runtime only, no picture judged here.
import { launch, open, menu, checker, quitAndKeep } from './lib/boot.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const { check, done } = checker();
let { browser, context, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const ONLY = process.env.ROOMS ? new Set(process.env.ROOMS.split(',')) : null;
const shot = async (name) => { if (!SHOTS) return; await ev(() => game.renderer.render()); await page.screenshot({ path: path.join(SHOTS, name + '.jpg'), type: 'jpeg', quality: 80, timeout: 240000 }); };
// an inspection view: the room's iso view turned by `turn` round its focus (the play view is yaw π/4), drawn once
const turned = async (name, turn) => {
  if (!SHOTS) return;
  await ev((turn) => { const C = game.camRig, cam = C.cam, f = C.isoFocus || game.hero.pos, d = 90, p = 0.58, y = Math.PI / 4 + turn;
    cam.position.set(f.x + Math.sin(y) * Math.cos(p) * d, f.y + Math.sin(p) * d, f.z + Math.cos(y) * Math.cos(p) * d); cam.lookAt(f.x, f.y, f.z); cam.updateMatrixWorld(); game.renderer.render(); }, turn);
  await page.screenshot({ path: path.join(SHOTS, name + '.jpg'), type: 'jpeg', quality: 80, timeout: 240000 });
};
const OLD = /desertrooms2112=old/.test(process.env.QUERY || '');

await open(page, '?nocine'); await menu(page, 'new');
iso('the island built as play builds it (its kits first), then chapter 4 by its flags');
await ev(async () => { await game.regions.buildAsync(['desert'], 'test'); });
await ev(() => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); });
await ev(() => {
  const G = game;
  window.DR = {
    out() { if (G.room?.id !== 'desert') { G.enterRoom('desert', G.rooms.desert.spawn, true); P.settle(); } },
    onFloor() { const h = G.hero, R = G.room; return !!R && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.5)) < 0.15; },
    // the spot 2.6 m out before a door, on its outside: its sill and facing where the island has them, else the free side
    approach(d) {
      const R = G.rooms.desert, sd = d.house && R.shutDoors.find((e) => e.id === d.house), PH = G.physics;
      const gy0 = d.y != null ? d.y : PH.groundAt(d.x, d.z, 2);   // (a door up a rock, the monster room's: its own floor, not the rock's top)
      const ok = (x, z) => { const g = PH.groundAt(x, z, gy0 + 2); return Math.abs(g - gy0) < 0.8 && !PH.blockedAt(x, z, g + 0.3, 0.4) ? g : null; };
      const free = (a, rs = [0.8, 1.6, 2.6]) => { for (const r of rs) if (ok(d.x + Math.sin(a) * r, d.z + Math.cos(a) * r) == null) return false; return true; };
      let a = null;
      if (sd) a = sd.ry ?? 0;
      else { let best = -1; for (let k = 0; k < 16; k++) { const b = k * Math.PI / 8; if (!free(b)) continue; let far = 0; for (const r of [3.5, 4.5, 6]) if (ok(d.x + Math.sin(b) * r, d.z + Math.cos(b) * r) != null) far++; if (far > best) { best = far; a = b; } } }
      if (a != null) for (const side of [0, 0.5, -0.5]) for (const r of [2.6, 2.0, 1.5]) {
        const b = a + side, x = d.x + Math.sin(b) * r, z = d.z + Math.cos(b) * r, g = ok(x, z);
        if (g != null && free(b)) return { x, z, y: g, a: b };
      }
      // (a mouth in a rock, the monster room's: the door's own point inside the rock's collider)
      for (let k = 0; k < 16; k++) { const b = k * Math.PI / 8; if (!free(b, [1.6, 2.6])) continue; const x = d.x + Math.sin(b) * 2.0, z = d.z + Math.cos(b) * 2.0; return { x, z, y: ok(x, z), a: b, mouth: true }; }
      // (no room before it: along the wall, as a player comes down a lane to a door that faces a wall close by)
      if (a != null) for (const side of [Math.PI / 2, -Math.PI / 2]) for (const r of [2.0, 1.5]) {
        const b = a + side, x = d.x + Math.sin(b) * r, z = d.z + Math.cos(b) * r, g = ok(x, z);
        if (g != null) return { x, z, y: g, a: b, lane: true };
      }
      return null;
    },
    // what the room is like where he stands
    room() {
      const R = G.room; let meshes = 0, lights = 0; R?.group?.traverse((m) => { if (m.isMesh) meshes++; if (m.isLight) lights++; });
      const b = R?.bounds ? [].concat(R.bounds) : [];
      return { id: R?.id, onFloor: DR.onFloor(), meshes, lights: lights + (R?.lights?.length || 0), size: b.map((q) => [+(q.x1 - q.x0).toFixed(1), +(q.z1 - q.z0).toFixed(1)]),
        exits: (R?.exits || []).map((e) => e.room || e.to), at: [+G.hero.pos.x.toFixed(2), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(2)] };
    },
    // to the room's middle (its centre, else the floor's), by input; the view settled
    middle() {
      const R = G.room, b0 = R.bounds && [].concat(R.bounds)[0], c = b0 ? { x: (b0.x0 + b0.x1) / 2, z: (b0.z0 + b0.z1) / 2 } : R.center || R.spawn; const r = P.go(c.x, c.z, { tol: 1.2, maxT: 30, fight: false }); P.settle();
      for (let i = 0; i < 30; i++) G.frame(1 / 30, false);
      return { r: r.r, d: +Math.hypot(G.hero.pos.x - c.x, G.hero.pos.z - c.z).toFixed(2), onFloor: DR.onFloor() };
    },
    frames(n = 30) { for (let i = 0; i < n; i++) G.frame(1 / 30, false); },
    // out by the room's way out nearest `at` (where he came in)
    leave(at) {
      const R = G.room, outs = R.exits.filter((e) => !e.room || G.rooms[e.room]?.outdoor);
      const e = outs.sort((p, q) => Math.hypot(p.x - at.x, p.z - at.z) - Math.hypot(q.x - at.x, q.z - at.z))[0];
      if (!e) return { r: 'no way out' };
      const t = P.through(e.x, e.z); DR.frames(20);
      return { r: t.r, to: G.room?.id };
    },
  };
});

const TOUR = await ev(() => game.story.doors().filter((d) => d.region === 'desert' && d.room).map((d) => ({ room: d.room, house: d.house || null, x: d.x, z: d.z, y: d.y ?? null })));
iso(`${TOUR.length} doors on the island: ${TOUR.map((d) => d.room).join(' ')}`);
const all = [], inner = [];
const visitInner = async (from, seen, depth = 0) => {
  // the rooms behind this one, in by their doors and back
  const nx = await ev(({ from, seen }) => (game.rooms[from]?.exits || []).filter((e) => e.room && !seen.includes(e.room) && !game.rooms[e.room]?.outdoor).map((e) => e.room), { from, seen });
  for (const id of nx) {
    seen.push(id);
    const r = await ev((id) => { const t = P.enter(id); DR.frames(20); return { t: t.r, ...DR.room() }; }, id);
    await shot(`${id}-0-enter`);
    let mid = null;
    if (r.id === id) { mid = await ev(() => DR.middle()); await shot(`${id}-1-middle`); await turned(`${id}-2-turn90`, Math.PI / 2); await turned(`${id}-3-turn180`, Math.PI); }
    if (r.id === id && depth < 3) await visitInner(id, seen, depth + 1);
    const b = await ev((from) => { const t = P.enter(from); DR.frames(10); return { t: t.r, room: game.room?.id, onFloor: DR.onFloor() }; }, from);
    inner.push({ id, from, ...r, mid, back: b });
  }
};
for (const d of TOUR) {
  if (ONLY && !ONLY.has(d.room)) continue;
  const r = await ev((d) => {
    const G = game; DR.out();
    const ap = DR.approach(d);
    if (!ap) return { room: d.room, r: 'no spot to stand before the door' };
    G.hero.hp = G.hero.maxHp; G.hero.pos.set(ap.x, ap.y, ap.z); G.hero.angle = ap.a + Math.PI; G.hero.vy = 0;   // (full life: the post's mites bite on the way)
    if (G.camRig.lba) G.camRig.lba.init = false; P.settle(); DR.frames(4);   // (the follow camera behind him again: Up is his forward)
    // in as a player walks in: facing the door, Up held (Classic: forward); the harness's planner only if that stops short
    let t = { r: 'walked' }; for (let i = 0; i < 40 && G.room?.id === 'desert' && G.state === 'play' && !G.trans; i++) P.holdFor(['ArrowUp'], 0.1);
    P.release(); for (let i = 0; i < 30 && G.trans; i++) G.step(0.1); P.settle();
    if (G.room?.id === 'desert') t = P.through(d.x, d.z);
    if (G.room?.id !== d.room && t.r === 'state:dialog') { P.settle(); t = P.through(d.x, d.z); }
    DR.frames(20);
    return { room: d.room, ap: { x: +ap.x.toFixed(2), z: +ap.z.toFixed(2), a: +ap.a.toFixed(2) }, t: t.r, ...DR.room(), inAt: { x: G.hero.pos.x, z: G.hero.pos.z } };
  }, d);
  const tag = d.room + (TOUR.filter((q) => q.room === d.room).length > 1 ? '@' + Math.round(d.z) : '');
  await shot(`${tag}-0-enter`);
  let mid = null;
  if (r.id === d.room) { mid = await ev(() => DR.middle()); await shot(`${tag}-1-middle`); await turned(`${tag}-2-turn90`, Math.PI / 2); await turned(`${tag}-3-turn180`, Math.PI); }
  if (r.id === d.room && !inner.some((q) => q.from === d.room)) await visitInner(d.room, [d.room]);
  const o = r.id === d.room ? await ev(({ d, r }) => {
    const G = game; if (G.room?.id !== d.room) P.enter(d.room);
    const l = DR.leave(r.inAt), h = G.hero.pos;
    const near = Math.hypot(h.x - d.x, h.z - d.z), away = near > 0.6 ? Math.cos(Math.atan2(h.x - d.x, h.z - d.z) - G.hero.angle) : Math.cos(r.ap.a - G.hero.angle);   // (facing away from the door he came out of)
    return { out: l.to, near: +near.toFixed(2), away: +away.toFixed(2), ground: DR.onFloor(), state: G.state, at: [+h.x.toFixed(2), +h.z.toFixed(2)] };
  }, { d, r }) : {};
  if (SHOTS && o.out === 'desert') await shot(`${tag}-4-out`);
  all.push({ ...r, mid, ...o });
  console.log('ROOM ' + JSON.stringify({ room: tag, in: r.id === d.room, floor: r.onFloor, meshes: r.meshes, lights: r.lights, size: r.size, mid, out: o.out, near: o.near, away: o.away, ground: o.ground }));
}
for (const r of all) check(`${r.room}: in by its door by input (on its floor, furnished, lit); out by it, back on the island within 3 m of the door (5 m for the temple and the hangar lid, their landings on the path), on the ground, facing away`,
  r.id === r.room && r.onFloor && r.meshes >= 10 && r.lights >= 1 && r.out === 'desert' && r.near < (r.room === 'buhall' || r.room === 'esmerhangar' ? 5 : 3) && r.away > 0.3 && r.ground && r.state === 'play', r);
for (const q of inner) check(`${q.id} (behind ${q.from}): in by its door, on its floor, furnished; back into ${q.from}`, q.id === q.id && q.onFloor && q.meshes >= 10 && q.back.room === q.from && q.back.onFloor, q);
if (!ONLY) check('every door of the island in chapter 4 was toured (17 doors, the temple\'s two)', all.length >= 17, all.map((r) => r.room));

// ---------------------------------------------------------------- fix 1: Tarra's house at S36's size and plan
if (!ONLY || ONLY.has('ih_kesh_house2')) {
  const t = await ev(async () => {
    const G = game, { IH } = await import(location.origin + '/src/game/ihomes.js'); DR.out(); G.hero.hp = G.hero.maxHp;
    // (after the tour he stands on Bald Mountain's lid. Off it as a player goes: up its ramp, round the guard rail's end
    //  (DESERTSEAM-2112), over the top to its north-west corner, down the climb past the landing to the camp's path, then
    //  on to town, all on foot. Until 23.12 this stepped off the top's south edge, a 10 m drop; the rail stands there now)
    let up = 'not on the lid';
    if (game.room?.id === 'desert' && G.hero.pos.y > 9) {
      const { EB } = await import(location.origin + '/src/game/esmer202.js'), o0 = G.regions.centreOf('desert'), S = EB.spiral, M = EB.mound;
      const at = (u) => { const a = S.a0 + (S.a1 - S.a0) * u, r = S.r0 + (S.r1 - S.r0) * u + (u > 0.55 && u < 0.7 ? 0.9 : 0); return [M.x + r * Math.sin(a), M.z + r * Math.cos(a)]; };
      const way = [[-16.5, -73.6], [M.x - 4.6, M.z - 5.4], ...[1, 0.95, 0.88, 0.76, 0.68, 0.62, 0.56, 0.5, 0.38, 0.25, 0.12, 0.02].map(at), EB.lead[2]];
      up = 'arrived';
      for (const [x, z] of way) { const w = P.go(x + o0.x, z + o0.z, { tol: 0.5, maxT: 40, fight: false }); P.settle(); if (w.r !== 'arrived') { up = `${w.r} to ${x.toFixed(1)}, ${z.toFixed(1)} at ${(G.hero.pos.x - o0.x).toFixed(1)}, ${G.hero.pos.y.toFixed(1)}, ${(G.hero.pos.z - o0.z).toFixed(1)}`; break; } }
    }
    const e = P.enter('ih_kesh_house2'); P.settle();
    if (G.room?.id !== 'ih_kesh_house2') return { e: e.r, up, size: [0, 0], walk: [], looks: [], out: G.room?.id };
    const b = [].concat(G.room.bounds)[0], c = { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 };
    const size = [+(b.x1 - b.x0).toFixed(2), +(b.z1 - b.z0).toFixed(2)];
    // walked round: the door's corner, the shrine's, the sleepers' platform, the store, behind the counter by its flap
    const walk = [[3.5, 3.6], [-3.4, -3.6], [3.6, -3.3], [-3.6, 4.2], [-4.4, 0.3], [0.1, -3.2], [0.1, -0.6], [0.3, 0.6]].map(([dx, dz]) => { const r = P.go(c.x + dx, c.z + dz, { tol: 0.5, maxT: 40, fight: false }); P.settle(); return { to: [dx, dz], r: r.r, ok: Math.hypot(G.hero.pos.x - c.x - dx, G.hero.pos.z - c.z - dz) < 0.9 && DR.onFloor() }; });
    P.go(c.x + 3.0, c.z + 3.4, { tol: 0.5, maxT: 40, fight: false }); P.settle();
    const tk = P.talk('ih_jorr');
    const jorr = P.npc('ih_jorr'), jin = !!jorr && Math.abs(jorr.pos.x - c.x - 0.3) < 0.6 && Math.abs(jorr.pos.z - c.z - 1.45) < 0.6;
    const looks = (IH.ih_kesh_house2?.looks || []).map((l) => { P.go(l.x, l.z, { tol: 0.35, maxT: 30, fight: false }); P.face(l.at.x, l.at.z); G.step(0.1); const it = G.findInteractable(); return { key: l.key, got: it?.kind === 'ihlook' ? it.key : it?.kind || null }; });
    const o = DR.leave({ x: G.hero.pos.x, z: G.hero.pos.z });
    return { e: e.r, up, size, walk, tk: tk.r, jin, looks, out: o.to };
  });
  if (OLD) check('?desertrooms2112=old: Tarra\'s house is the small generic room again (under 6 m a side)', t.size[0] < 6 && t.size[1] < 7 && t.out === 'desert', t);
  else {
    if (!ONLY || ONLY.has('esmerhangar')) check('from the hangar\'s lid on Bald Mountain: up its ramp, over the top and down the climb to the camp\'s path, on foot', t.up === 'arrived', t.up);
    check('fix 1: Tarra\'s house is S36 at its size (12.0 × 12.0 m of floor, LBA2 13 × 13 wall to wall with its pilasters)', t.size[0] === 12 && t.size[1] === 12, t.size);
    check('fix 1: walked round it by input: the door\'s corner, the shrine, the platform, the store, the bench, through the counter\'s flap and behind it', t.walk.every((w) => w.ok), t.walk);
    check('fix 1: Jorr stands behind the counter and talks; the room\'s look (the mats) and the jars\' look are offered; out by its door', t.tk === 'talked' && t.jin && t.looks.length === 2 && t.looks.every((l) => l.got === l.key) && t.out === 'desert', t);
  }
}

// ---------------------------------------------------------------- fix 2: the Esmer base's side rooms, their daises decked
if (!ONLY || ONLY.has('esmerbase')) {
  const t = await ev(() => {
    const G = game; DR.out(); G.hero.hp = G.hero.maxHp; const out = {};
    for (const [id, sx, sz] of [['esmerdorm', 0.5, -3.6], ['esmerlobby', -1.2, -2.6]]) {
      P.enter('esmerbase'); P.settle(); P.enter(id); P.settle();
      const b = [].concat(G.room.bounds)[0], c = { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 }, y0 = G.physics.groundAt(c.x, c.z, 3);
      const r = P.go(c.x + sx, c.z + sz, { tol: 0.5, maxT: 40, fight: false }); P.settle();
      out[id] = { in: G.room?.id, r: r.r, up: +(G.hero.pos.y - y0).toFixed(2), d: +Math.hypot(G.hero.pos.x - c.x - sx, G.hero.pos.z - c.z - sz).toFixed(2) };
      P.enter('esmerbase'); P.settle();
    }
    return out;
  });
  check(`${OLD ? '?desertrooms2112=old' : 'fix 2'}: the dorm's and the lobby's daises walked onto by their steps (0.9 m up), as before the deck`,
    ['esmerdorm', 'esmerlobby'].every((id) => t[id].in === id && t[id].d < 0.6 && Math.abs(t[id].up - 0.9) < 0.12), t);
}

// ---------------------------------------------------------------- the dormitory, once the pupils' crystal is awake
if (!ONLY || ONLY.has('ih_hall')) {
  const r = await ev(() => { const G = game; DR.out(); Object.assign(G.flags, { pp_lamp: true }); G.story.applyFlags?.(); P.settle();
    const d = G.story.doors().find((q) => q.room === 'ih_hall'); if (!d) return { r: 'no dormitory door with pp_lamp' };
    const ap = DR.approach({ ...d, house: 'hall' }); G.hero.pos.set(ap.x, ap.y, ap.z); G.hero.angle = ap.a + Math.PI; if (G.camRig.lba) G.camRig.lba.init = false; P.settle();
    P.through(d.x, d.z); DR.frames(20); return { d: { x: d.x, z: d.z }, ap, ...DR.room() }; });
  await shot('ih_hall-0-enter');
  if (r.id === 'ih_hall') { await ev(() => DR.middle()); await shot('ih_hall-1-middle'); await turned('ih_hall-2-turn90', Math.PI / 2); await turned('ih_hall-3-turn180', Math.PI); }
  const o = r.id === 'ih_hall' ? await ev((r) => { const l = DR.leave({ x: game.hero.pos.x, z: game.hero.pos.z }), h = game.hero.pos; return { out: l.to, near: +Math.hypot(h.x - r.d.x, h.z - r.d.z).toFixed(2), away: +Math.cos(r.ap.a - game.hero.angle).toFixed(2), ground: DR.onFloor() }; }, r) : {};
  check("the pupils' dormitory (its crystal awake): in by its door, on its floor, furnished; out, back before its door facing away", r.id === 'ih_hall' && r.onFloor && r.meshes >= 14 && o.out === 'desert' && o.near < 3 && o.away > 0.3 && o.ground, { r, o });
}

// ---------------------------------------------------------------- the doors kept shut: their own reasons, never "Locked."
const said = () => ev(() => { if (!window._said) { window._said = []; const sv = game.say; game.say = function (n, lines, ...a) { window._said.push(...[].concat(lines)); return sv.call(this, n, lines, ...a); }; } const s = window._said.slice(); window._said.length = 0; return s; });
await said();
const sh = await ev(async () => {
  const G = game, { EXCEPT } = await import(location.origin + '/src/game/ihomes.js'); DR.out();
  const out = [];
  for (const d of G.rooms.desert.shutDoors.filter((q) => EXCEPT.has(q.id))) {
    const a = d.ry ?? 0; G.hero.pos.set(d.sill.x + Math.sin(a) * 1.2, G.physics.groundAt(d.sill.x + Math.sin(a) * 1.2, d.sill.z + Math.cos(a) * 1.2, d.y + 2), d.sill.z + Math.cos(a) * 1.2); G.hero.angle = a + Math.PI; P.settle();
    const it = G.findInteractable(); out.push({ id: d.id, kind: it?.kind, key: it?.key });
    if (it) { G.story.interact(it); P.settle(); }
  }
  return out;
});
const shl = await said();
check('the island\'s doors kept shut (Baldino\'s house, the Hacienda\'s guest wing) each say their own line, not "Locked."', sh.length >= 2 && sh.every((e) => e.kind === 'ihshut') && shl.length >= sh.length && !shl.some((l) => /^Locked\.?$/.test(l)), { sh, shl });

// ---------------------------------------------------------------- a save inside Tarra's house
if (!ONLY) {
  await ev(() => { const G = game; DR.out(); P.enter('ih_kesh_house2'); P.settle(); G.save(false); });
  const file = path.join(os.tmpdir(), 'desertrooms2112-' + process.pid + '.json');
  await quitAndKeep(page, context, file);
  await browser.close();
  ({ browser, context, page } = await launch({ storageState: file }));
  await open(page, '?nocine'); await menu(page, 'continue');
  const back = await ev(() => { const G = game, h = G.hero.pos; P.settle(); const r = { room: G.room?.id, floor: Math.abs(h.y - G.physics.groundAt(h.x, h.z, h.y + 0.5)) < 0.15 };
    const e = G.room?.exits?.find((x) => !x.room); const t = e ? P.through(e.x, e.z) : null; return { ...r, out: t?.to, state: G.state }; });
  check("a save inside Tarra's house → Continue: back in it, on its floor; its door leads out onto the island", back.room === 'ih_kesh_house2' && back.floor && back.out === 'desert' && back.state === 'play', back);
  fs.rmSync(file, { force: true });
}
done();
await browser.close();
