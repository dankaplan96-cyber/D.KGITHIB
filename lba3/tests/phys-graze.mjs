// PHYS-GRAZE (FEEDBACK-REGISTRY row 348): rounding the corner of a box collider, Twinsen must not walk through a person
// who stands by it. physics.overlapAt read the corner of the box's widened square, where the box has no push on him, as a
// whole radius inside it, and PINCH-1212 (actors.js: never held in a brick by a person) then let him through them.
//   1. the value: a box staged on open ground on Otringal (turned 0.5 rad): overlapAt beside its corner with no push
//      is 0; a real overlap (the corner, a face, the centre) is the push's length, as before
//   2. chapter 17's stall as it was (?ch17gap=old, the one box): the walk to Grumm behind the counter from the front left,
//      and to Ondine from the front right: nobody is passed through, never nearer than 0.6 m to the other keeper
//   3. the staged box, a person 0.95 m behind it as the keepers stand: Twinsen walks at them past its corner from three
//      starts, at two turns of the box: he stops at them (never under 0.5 m, nobody passed)
//   4. a save made in the graze of the stall's corner, loaded (Game.unwedge on load): he is left where he saved, in
//      nothing, and walks off in more than one heading (old: the load moved him, as out of a wedge)
//   5. story/reach.js clearStance, a stance in the staged box's corner graze: kept, the hand's walk (handTo) gets there
//      and the hand meets the thing; a stance 0.25 m from a face is moved clear as before
//      (the same on old: its clearStance found the stance "in a brick", had no push to move it by, and kept it)
// The run obeys the URL: QUERY=physgraze=old must FAIL 1-3 (the defect) and 4's two "not moved", the default must pass.
// Automated runtime only (SwiftShader). SERVE=1 answers this checkout's files.
import { launch, open, menu, checker } from './lib/boot.mjs';
const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
page.setDefaultTimeout(1800000);
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const Q = '?nocine&ch17gap=old';

const load = () => ev(async () => {
  const G = game; G.testFreeze = false; G.startContinue();
  const t0 = performance.now();
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) { await new Promise((r) => setTimeout(r, 200)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
  G.testFreeze = true; for (let i = 0; i < 6; i++) G.step(0.05);
});
const ready = async () => {
  await page.waitForFunction(() => game.scene.getObjectByName('p68kits') && game.scene.getObjectByName('rs17stall0'), null, { timeout: 180000 }).catch(() => {});
  await page.waitForFunction(() => ['mira', 'zmole1'].every((id) => game.npcs.some((n) => n.def.id === id && n.present)), null, { timeout: 120000 }).catch(() => {});
  await ev(() => { const G = game; for (let i = 0; i < 4; i++) { P.settle(); for (let k = 0; k < 20; k++) G.step(0.25); } P.settle(); });
};
// (chapter 17 after the heat, as tests/ch17restore.mjs stages it; here with the list written and the stall built)
const BASE = { prologueDone: true, intro: true, chapter: 16, chapterKey: 'home',
  c1_started: true, c1_done: true, c1_water: true, c1_radio: true, c1_veskGone: true, c1_plan: true, c2_shield: true, c2_veskDown: true,
  c4_pump: true, c4_notebook: true, c4_carving: true, c5_planned: true, c5_vent: true, c5_glider: true,
  c6_trip1: true, c6_trip2: true, c6_up: true, c7_vent: true,
  c8_home: true, c8_gilbert: true, c8_pippa: true, c8_farmer1: true, c8_farmer2: true, c8_farmer3: true, c8_zoeDone: true, c8_vesk: true,
  c9_heard: true, c9_dallan: true, c9_vote: true,
  c10_started: true, c10_okuAsk: true, c10_miraAsk: true, c10_pim: true, c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, c10_done: true,
  c3_turned: true, c3_done: true, c3_veskHelped: false, ep_dinner: true, ep_free: true,
  c17_flare: true, c17_morning: true, c17_letter: true, c17_arrived: true, c17_council_open: true, c17_cat: 1,
  c17_h1: true, c17_hv: 2, c17_h3: true, c17_heat: 4, c17_heat_done: true, c17_heat_told: true };
const stage = (flags) => ev(async (B) => {
  const G = game; P.settle();
  for (const k of Object.keys(G.flags)) if (/^(c17_|p68_)/.test(k) || k === 'wk_awake') delete G.flags[k];
  Object.assign(G.flags, B); G.hero.hasBall = true;
  G.regions.ensure('p68', 'phys-graze');
  for (let i = 0; i < 600 && !G.regions.built('p68'); i++) await new Promise((r) => setTimeout(r, 200));
  G.enterRoom('p68_embassy', null, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
  G.save(false);
}, flags);

await open(page, Q);
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 300000 });
await stage({ ...BASE });
await ready();
await stage({ ...BASE, c17_wl_intro: true, c17_wl_t: 7, c17_wl_done: true, c17_st_heard: true, c17_st_pick: 'a', c17_st_done: true });
await open(page, Q); await load(); await ready();

const R = await ev(async () => {
  const G = game, PH = G.physics, h = G.hero, r2 = (v) => +v.toFixed(2);
  const { PHYSGRAZE } = await import('/src/engine/physics.js');
  const out = { graze: PHYSGRAZE ? 'new' : 'old', stall: {}, box: [] };
  G.enterRoom('p68', null, true, true); for (let i = 0; i < 30; i++) G.step(0.05); P.settle();
  const reg = G.regions.built('p68'), St = reg.p68.stall17, s = St.site;
  const npc = (id) => G.npcs.find((n) => n.def.id === id), o = npc('p68_hessa'), g = npc('zmole1');
  const rel = (p) => [r2(p.x - s.x), r2(p.z - s.z)];
  out.keepers = { ondine: rel(o.pos), grumm: rel(g.pos), boxes: PH.near(s.x, s.z).filter((c) => c.type === 'box' && Math.hypot(c.x - s.x, c.z - s.z) < 0.3 && Math.abs(c.hw - 1.33) < 0.01).length };
  const stand = (x, z, a) => { const y = PH.groundAt(x, z, reg.H(x, z) + 2.5); h.pos.set(x, y, z); h.prevPos?.copy?.(h.pos); h.vy = 0; h.onGround = true; h.vel?.set?.(0, 0); h.passing = null; if (a != null) h.angle = a; G.camRig?.snap?.(); return y; };
  // --- 2. the stall: the walk to a keeper (P.talk: walked to, E), the other keeper's distance each step
  const walk = (name, from, id, other) => {
    stand(s.x + from[0], s.z + from[1], Math.atan2(-from[0], -from[1])); for (let i = 0; i < 8; i++) G.step(0.05);
    let min = 9, deep = 0; const pass = new Set(), st0 = G.step.bind(G);
    G.step = (dt) => { const r = st0(dt); if (G.state === 'play') min = Math.min(min, Math.hypot(h.pos.x - other.pos.x, h.pos.z - other.pos.z)); deep = Math.max(deep, PH.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius)); if (h.passing) pass.add(h.passing.def.id); return r; };
    const r = P.talk(id); const end = rel(h.pos); P.settle(); G.step = st0; for (let i = 0; i < 6; i++) G.step(0.1); P.settle();
    out.stall[name] = { r: r.r, to: r.to, end, min: r2(min), pass: [...pass], deep: r2(deep) };
  };
  walk('grumm, from the front left', [-2.6, -2.6], 'zmole1', o);
  walk('ondine, from the front right', [2.6, -2.6], 'p68_hessa', g);
  // --- 1, 3. a box staged on open ground: flat (6 cm) and clear of everything for 3 m, nobody within 6 m
  const open = (x, z) => { const g0 = PH.groundAt(x, z, reg.H(x, z) + 2.5); if (!(g0 > 0.2)) return null;
    for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) { const X = x + i, Z = z + k, gy = PH.groundAt(X, Z, g0 + 0.5); if (Math.abs(gy - g0) > 0.06 || PH.overlapAt(X, Z, gy, 0.5) > 0) return null; }
    return G.npcs.some((n) => n.present && Math.hypot(n.pos.x - x, n.pos.z - z) < 6) ? null : g0; };
  let at = null;
  find: for (let d = 6; d <= 60; d += 2) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d, y = open(x, z); if (y != null) { at = { x, z, y }; break find; } }
  out.at = at && { x: r2(at.x), z: r2(at.z), y: r2(at.y), fromStall: r2(Math.hypot(at.x - s.x, at.z - s.z)) };
  if (!at) return out;
  const HW = 1.33, HD = 0.5, r = h.radius;
  const c = PH.add({ type: 'box', x: at.x, z: at.z, hw: HW, hd: HD, rot: 0.5, top: at.y + 0.97, noStand: true });
  const W = (lx, lz) => ({ x: at.x + lx * c.cos + lz * c.sin, z: at.z - lx * c.sin + lz * c.cos });   // (the box's own axes to the world: _push's way back)
  const ov = (lx, lz) => { const p = W(lx, lz); return +PH.overlapAt(p.x, p.z, at.y, r).toFixed(4); };
  out.radius = r;
  out.value = { noPush: ov(HW + 0.3, HD + 0.3), noPushFar: ov(-HW - 0.39, HD + 0.39), corner: ov(HW + 0.2, HD + 0.2), face: ov(0, HD + 0.3), centre: ov(0, 0), clear: ov(HW + 0.5, HD + 0.5) };
  out.want = { corner: +(r - Math.hypot(0.2, 0.2)).toFixed(4), face: +(r - 0.3).toFixed(4), centre: +(HD + r).toFixed(4) };
  // --- 3. Ondine stood 0.95 m behind it; Twinsen walks at her past the corner
  const home = { x: o.pos.x, y: o.pos.y, z: o.pos.z, a: o.angle };
  for (const rot of [0.5, -1.9]) { c.rot = rot; PH.update(c);
    for (const z0 of [0.6, 0.7, 0.8]) {
      const q = W(-0.6, 0.95), f = W(-2.5, z0), pin = () => { o.pos.set(q.x, at.y, q.z); o.prevPos?.copy?.(o.pos); };
      pin(); stand(f.x, f.z, Math.atan2(q.x - f.x, q.z - f.z)); for (let i = 0; i < 4; i++) { pin(); G.step(0.05); }
      let min = 9, deep = 0, passed = false;
      for (let i = 0; i < 90; i++) { pin(); P.holdFor(['ArrowUp'], 1 / 30); min = Math.min(min, Math.hypot(h.pos.x - q.x, h.pos.z - q.z)); deep = Math.max(deep, PH.overlapAt(h.pos.x, h.pos.z, h.pos.y, r)); if (h.passing) passed = true; }
      out.box.push({ rot, z0, min: r2(min), passed, deep: r2(deep), moved: r2(Math.hypot(h.pos.x - f.x, h.pos.z - f.z)), body: r2(o.bodyR ?? o.radius) });
    } }
  // --- 5. reach.js clearStance and the hand's walk (handTo), the stance in the corner's graze; and one 0.15 m into a face
  c.rot = 0.5; PH.update(c); o.pos.set(home.x, home.y, home.z); o.prevPos?.copy?.(o.pos);
  { const RE = await import('/src/game/story/reach.js'), gz = W(-HW - 0.3, -HD - 0.3), cn = W(-HW, -HD), fc = W(0, -HD - 0.25), d = (a, b) => +Math.hypot(a.x - b.x, a.z - b.z).toFixed(3);
    const cs = RE.clearStance(h, { x: gz.x, z: gz.z }), cf = RE.clearStance(h, { x: fc.x, z: fc.z });
    const a = Math.atan2(cn.x - gz.x, cn.z - gz.z), f = W(-HW - 2.2, -HD - 1.6); stand(f.x, f.z, a); for (let i = 0; i < 4; i++) G.step(0.05);
    let done = false, t = 0, endAt = null; RE.handTo(h, { x: cn.x, z: cn.z, a, clip: 'reach', front: { x: gz.x, z: gz.z } }, () => { done = true; endAt = { x: h.pos.x, z: h.pos.z }; });
    for (; t < 10 && !done; t += 0.05) G.step(0.05);
    for (let i = 0; i < 40; i++) G.step(0.05); P.settle();
    out.stance = { ovAt: +PH.overlapAt(gz.x, gz.z, at.y, r).toFixed(3), grazeMovedBy: d(cs, gz), faceMovedBy: d(cf, fc), faceOvAfter: +PH.overlapAt(cf.x, cf.z, at.y, r).toFixed(3), handMet: done, t: r2(t), offStance: endAt && d(endAt, gz), state: G.state };
    // (Game.unwedge asked there, as a load asks it)
    stand(gz.x, gz.z, 0); const un = G.unwedge(); out.unwedge = { moved: un, by: d(h.pos, gz) }; }
  PH.remove(c); h.passing = null; o.pos.set(home.x, home.y, home.z); o.prevPos?.copy?.(o.pos); G.story.refreshCast?.();
  return out;
});
console.log('overlapAt:', R.graze, '(physgraze)', JSON.stringify({ keepers: R.keepers, at: R.at, radius: R.radius }));
check('0. the stall is the one box (?ch17gap=old), the two keepers behind it', R.keepers.boxes === 1 && Math.abs(R.keepers.ondine[1] - 0.95) < 0.1 && Math.abs(R.keepers.grumm[1] - 0.95) < 0.1, R.keepers);
check('0. open flat ground for the staged box, away from the stall', !!R.at && R.at.fromStall >= 6, R.at);
const S5 = R.stance || {};
const V = R.value || {}, Wt = R.want || {}, eq = (a, b) => Math.abs(a - b) < 2e-4;
check('1. beside a box\'s corner with no push on him: overlapAt is 0 (not a whole radius)', V.noPush === 0 && V.noPushFar === 0, V);
check('1. a real overlap is the push\'s length, as before: the corner, a face, the centre; clear of it: 0', eq(V.corner, Wt.corner) && eq(V.face, Wt.face) && eq(V.centre, Wt.centre) && V.clear === 0, { got: V, want: Wt });
for (const [name, w] of Object.entries(R.stall)) check(`2. the stall, to ${name}: talked, nobody passed through, the other keeper never under 0.6 m`, w.r === 'talked' && !w.pass.length && w.min >= 0.6, w);
check('3. the staged box, walked at the person past its corner (2 turns x 3 starts): stopped at them, nobody passed', R.box.length === 6 && R.box.every((b) => !b.passed && b.min >= 0.5 && b.moved > 0.5), R.box);
check('5. a stance in the corner\'s graze: clearStance keeps it, the hand\'s walk gets there and the hand meets the thing; a stance 0.25 m from a face is still moved clear', S5.grazeMovedBy === 0 && S5.handMet && S5.offStance < 0.15 && S5.faceMovedBy > 0.1 && S5.faceOvAfter <= 0.01, S5);
check('4. in the corner\'s graze Game.unwedge finds him in nothing (he is not moved)', R.unwedge && R.unwedge.moved === false && R.unwedge.by === 0, R.unwedge);

// --- 4. a save made in the graze of the stall's front-left corner, loaded
const SV = await ev(() => { const G = game, PH = G.physics, h = G.hero, s = G.regions.built('p68').p68.stall17.site;
  if (G.room?.id !== 'p68') { G.enterRoom('p68', null, true, true); for (let i = 0; i < 30; i++) G.step(0.05); } P.settle();
  const c = PH.near(s.x, s.z).find((c) => c.type === 'box' && Math.hypot(c.x - s.x, c.z - s.z) < 0.3 && Math.abs(c.hw - 1.33) < 0.01);
  const lx = -c.hw - 0.3, lz = -c.hd - 0.3, x = c.x + lx * c.cos + lz * c.sin, z = c.z - lx * c.sin + lz * c.cos, y = PH.groundAt(x, z, s.y + 1);
  h.pos.set(x, y, z); h.prevPos?.copy?.(h.pos); h.vy = 0; h.onGround = true; G.step(0.05);
  const snap = G.snapshot(); snap.hero.x = x; snap.hero.z = z; if ('y' in snap.hero) snap.hero.y = y; localStorage.setItem('lba3_save_v1', JSON.stringify(snap));
  return { x, z, y, room: snap.room ?? null, ov: +PH.overlapAt(x, z, y, h.radius).toFixed(3), push: !!PH._push(c, x, z, h.radius) }; });
await open(page, Q); await load(); await ready();
const L = await ev((SV) => { const G = game, PH = G.physics, h = G.hero, r2 = (v) => +v.toFixed(2); P.settle();
  const x0 = h.pos.x, z0 = h.pos.z, y0 = h.pos.y, out = { room: G.room?.id ?? null, movedByLoad: r2(Math.hypot(x0 - SV.x, z0 - SV.z)), ov: +PH.overlapAt(x0, z0, y0, h.radius).toFixed(3), walked: [] };
  for (let k = 0; k < 8; k++) { h.pos.set(x0, y0, z0); h.prevPos?.copy?.(h.pos); h.vy = 0; h.onGround = true; h.vel?.set?.(0, 0); h.passing = null; h.angle = k * Math.PI / 4; G.step(0.05);
    for (let i = 0; i < 30; i++) P.holdFor(['ArrowUp'], 1 / 30); out.walked.push(r2(Math.hypot(h.pos.x - x0, h.pos.z - z0))); P.release?.(); P.settle(); }
  out.free = out.walked.filter((d) => d >= 0.5).length; return out; }, SV);
check('4. the save is in the corner\'s graze: inside the widened box, no push on him', SV.push === false, SV);
check('4. loaded from that save: on the island, in nothing, and he walks off in more than one heading (0.5 m in 1 s)', L.room === 'p68' && L.ov < 0.03 && L.free >= 2, L);
check('4. the load leaves him where the save was made (a graze is not a wedge to be moved out of)', L.movedByLoad <= 0.05, L);
await browser.close();
done();
