// The Temple of Bù after the owner's remarks of 23.12 (registry rows 474, 477, 478, 482). Short, from base-07:
//   1  TEMPLELIGHT-2312: walking through the ship hall and the great hall, no lit light jumps to another place or changes its
//      strength in a step; ?templelight=old, the same walk: they do
//   2  NOLENS-2312: the old room's stand is turned to the wall and that is all: nothing carried, the next step is the guardian
//   3  … an old save with the lens in his hand: another tool in hand, no lens on the wheel, the way on open
//   4  MAZESHUT: a save inside the spiked maze loads in the old room and he walks; nothing in the hall leads there
//   5  GUARDIAN-2312: standing still in front of it costs health; its joints turn without a jump
//   6  WAYBACK-2312: in the ship hall the goal's next step says the way back
//   7  no wall or floor of the temple fails to compile
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch(); const ev = (f, a) => page.evaluate(f, a);
const bad = []; page.on('console', (m) => { if (/Shader Error|not compiled|undeclared/i.test(m.text())) bad.push(m.text().slice(0, 160)); });
const v = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const DONE = { t163_brake: true, t163_lever: true, t163_fit: true, t163_ticket: true, t163_ride: true, t163_ladder: true, t163_cart: 'FP', t163_read: true, t163_door: true, t163_cata: true, t163_room: true, t163_rem: true };
const into = (room, cell, flags, lens = false, saved = null) => ev(async ({ room, cell, flags, lens, saved }) => {
  const { cellWorld } = await import('/src/game/temple161plan.js'), G = game; G.save(false); G.regions?.ensure?.('butemple', 'test');
  const s = JSON.parse(localStorage.getItem('lba3_save_v1')), f = s.flags; f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig'); delete f.c4_done; delete f.c4_carving; f.c4_seals3 = true; f.c4_templeSeen = true;
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  Object.assign(f, flags); s.hero.arms = { ...(s.hero.arms || {}) }; delete s.hero.arms.rlens; if (lens) { s.hero.arms.rlens = true; s.hero.weapon = 'rlens'; }
  const w = cellWorld(room, cell[0], cell[1]); s.room = saved || room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
  return { room: G.room?.id, state: G.state, goal: (G.story.objective?.() || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() }; }, { room, cell, flags, lens, saved });
let r; const PART = (process.env.PART || '1,2,3,4,5').split(',');
// ---------------------------------------------------------------- 1 and 6
const start = async (q = '') => { await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue'); await ev(() => { P.settle(); }); };
// the lamps on a walk: the furthest a lit one moved in a step, and the biggest change of strength in a step (the lamps' own
// flicker is small and even: 8 % of the strongest)
const lamps = (to) => ev(async (to) => { const { cellWorld } = await import('/src/game/temple161plan.js'), G = game, h = G.hero, w = cellWorld(G.room.id, to[0], to[1]), L = []; G.room.group.traverse((o) => { if (o.isPointLight || o.userData?.ld) L.push(o); });
  let last = null, moved = 0, step = 0, top = 0; const p0 = h.pos.clone(); G.input.keys.add('ArrowUp');
  for (let i = 0; i < 240; i++) { h.angle = Math.atan2(w.x - h.pos.x, w.z - h.pos.z); if (Math.hypot(w.x - h.pos.x, w.z - h.pos.z) < 0.5) G.input.keys.delete('ArrowUp'); G.step(1 / 30); if (G.state !== 'play') P.settle(); const now = L.map((l) => [l.position.x, l.position.z, l.intensity]); top = Math.max(top, ...now.map((n) => n[2]));
    if (last) now.forEach((a, k) => { const b = last[k]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.5) moved = Math.max(moved, b[2], a[2]); else step = Math.max(step, Math.abs(a[2] - b[2])); }); last = now; }
  G.input.keys.delete('ArrowUp'); G.renderer.render(); return { lamps: L.length, movedLit: +moved.toFixed(2), step: +step.toFixed(2), strongest: +top.toFixed(2), walked: +h.pos.distanceTo(p0).toFixed(1) }; }, to);
await start();
const WALKS = [['bu_ship', [40.5, 38], [40.5, 52]], ['butemple', [28, 25], [20, 25]]], fresh = [];
if (PART.includes('1')) for (const [room, cell, to] of WALKS) {
  const at = await into(room, cell, { ...DONE, t163_demo: true }); r = await lamps(to); fresh.push(r);
  check(`1 ${room}: he walks, and no lit lamp jumps or blinks`, at.room === room && r.lamps > 3 && r.movedLit < 0.1 && r.step < 0.08 * r.strongest && r.walked > 4, r);
  if (room === 'bu_ship') check('6 in the ship hall the next step is the way back, in words', /ladder|stair/i.test(at.goal), at);
}
// ---------------------------------------------------------------- 2
if (PART.includes('2')) {
const at2 = await into('bu_old', [10, 8], DONE);
r = await ev(() => { const G = game, O = G.rooms.bu_old.t163, m = O.mount, goal = () => G.story.objective().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); const g0 = goal(), a = P.use(m.x, m.z, { kind: 't163' }); P.settle(); for (let i = 0; i < 90; i++) G.step(1 / 30); P.settle();
  const again = P.use(m.x, m.z, { kind: 't163' }); P.settle(); return { g0, g1: goal(), demo: !!G.flags.t163_demo, has: !!G.hero.arms?.rlens, owns: !!G.weapons?.owns?.('rlens'), stands: m.lens.visible, lines: a?.lines, again: again?.lines?.length ?? 0 }; });
check('2 the old room: the stand turned to the wall opens the next step; nothing carried, it stays on its stand', at2.room === 'bu_old' && r.demo && !r.has && !r.owns && r.stands && r.g1 !== r.g0 && !!r.g1, r);
// ---------------------------------------------------------------- 3
const at3 = await into('bu_old', [10, 8], { ...DONE, t163_demo: true }, true);
r = await ev(() => { const G = game, h = G.hero, seen = [], atLoad = h.weapon; for (let k = 0; k < 24; k++) { P.tap('KeyR', 0.15); seen.push(h.combat.weapon); } return { atLoad, inHand: h.combat.weapon, seen: [...new Set(seen)], owns: !!G.weapons.owns('rlens'), stands: G.rooms.bu_old.t163.mount.lens.visible }; });
check('3 an old save with the lens in his hand: not on the wheel, back on its stand; the goal goes on', at3.state === 'play' && at3.goal && !r.owns && r.atLoad && r.atLoad !== 'rlens' && !r.seen.includes('rlens') && r.stands, { goal: at3.goal, ...r });
}
// ---------------------------------------------------------------- 5
if (PART.includes('5')) {
await into('butemple', [35.0, 47.0], { ...DONE, t163_demo: true, t163_guardA: true });
r = await ev(() => { const G = game, t = G.story.t163, S = t.guard, g = t.T.guardian, j = () => [g.legs[0].rotation.x, g.legs[1].rotation.x, g.torso.rotation.x, g.arms[0].rotation.x, g.arms[1].rotation.x]; let p = j(), max = 0; const st = new Set(), hp = G.hero.hp;
  for (let i = 0; i < 60 * 25; i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); const q = j(); max = Math.max(max, ...q.map((a, k) => Math.abs(a - p[k]))); p = q; st.add(S.st); } return { states: [...st], jointStep: +max.toFixed(3), hp: [hp, G.hero.hp], dead: !!G.hero.dead }; });
check('5 the guardian: standing still for 25 s costs health, and its joints never jump', r.hp[1] < r.hp[0] && r.states.includes('charge') && r.states.includes('smash') && r.jointStep < 0.35, r);
// (the owner: "one can get past easily, without any effort": straight to the arch at a run, the guardian awake or not)
for (const A of [false, true]) {
  await into('butemple', [35.0, 51.0], { ...DONE, t163_demo: true, ...(A ? { t163_guardA: true } : {}) });
  r = await ev(() => { const G = game, h = G.hero, T = G.story.t163.T, to = T.archway, arch = { x: to.x ?? T.arena.hold.x, z: (to.z ?? T.arena.hold.z) }; let near = 99, past = false, where = null; h.behaviour = 'athletic'; const zone0 = G.story.t163.zone();
    for (let i = 0; i < 30 * 14; i++) { const dx = arch.x - h.pos.x, dz = arch.z - 2.5 - h.pos.z; h.angle = Math.atan2(dx, dz) + (i % 90 > 60 ? 0.6 : 0); G.input.keys.add('ArrowUp'); if (i % 25 === 0) G.input.taps.add('Space'); G.step(1 / 30); if (G.state === 'dialog') P.settle(); near = Math.min(near, Math.hypot(arch.x - h.pos.x, arch.z - h.pos.z)); if (!past && (G.story.t163.zone() !== zone0 || G.room?.id !== 'butemple')) { const R0 = G.regions.built('butemple'); past = true; where = { t: +(i / 30).toFixed(1), zone: G.story.t163.zone(), room: G.room?.id, i: +((h.pos.x - R0.t163.cx) / 0.8672 + R0.t161.NI / 2).toFixed(1), j: +((h.pos.z - R0.t163.cz) / 0.8672 + R0.t161.NJ / 2).toFixed(1), y: +h.pos.y.toFixed(2), floor: +to.y.toFixed(2) }; } if (past) break; }
    G.input.keys.delete('ArrowUp'); h.behaviour = 'normal'; return { near: +near.toFixed(1), past, where, open: !!to.open, dead: !!h.dead, hp: h.hp }; });
  if (process.env.OUT) { await ev(() => { const G = game, A = G.story.t163.T.archway, C = G.renderer.camera || G.camera; C.position.set(A.x + 2.2, A.y + 3.4, A.z + 6.5); C.lookAt(A.x, A.y + 1.4, A.z - 1); C.updateMatrixWorld(true); G.renderer.render(); }); await page.screenshot({ path: `${process.env.OUT}/arch-${A ? 1 : 0}.jpg`, type: 'jpeg', quality: 88 }); }
  check(`5 ${A ? 'the first buttress down' : 'the first time in'}: running straight at the arch does not get him past`, !r.past && !r.open, r);
}
}
// ---------------------------------------------------------------- 4 a save made inside the maze itself (as the owner's may be)
if (PART.includes('1') || PART.includes('4')) await start('&bumaze=old&templelight=old');
if (PART.includes('1')) {
const old = []; for (const [room, cell, to] of WALKS) { await into(room, cell, { ...DONE, t163_demo: true }); old.push(await lamps(to)); }
check('1 ?templelight=old, the same walks: lit lamps jump or blink, as the owner saw', old.some((o, i) => o.movedLit >= 0.1 || o.step > 2 * fresh[i].step), { old, fresh });
}
if (PART.includes('4')) {
await into('bu_old', [17, 8], { ...DONE, t163_demo: true });
const inMaze = await ev(() => { const G = game, e = G.room.exits.find((x) => x.room === 'bumaze'); if (!e) return null; P.through(e.x, e.z); P.settle(); for (let i = 0; i < 60; i++) G.step(1 / 30); G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); return { room: s.room, x: s.hero.x, z: s.hero.z, v: JSON.stringify(s) }; });
check('4 (the save) made inside the maze, with ?bumaze=old', inMaze?.room === 'bumaze', { room: inMaze?.room });
await open(page, '?nocine'); await ev((v) => localStorage.setItem('lba3_save_v1', v), inMaze?.v ?? v); await open(page, '?nocine'); await menu(page, 'continue'); await ev(() => { P.settle(); });
r = await ev((m) => { const G = game, h = G.hero, p = h.pos.clone(), at = { room: G.room?.id, state: G.state, from: Math.round(Math.hypot(h.pos.x - m.x, h.pos.z - m.z)), floor: +(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.5)).toFixed(2), inside: +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(2) }; let far = 0; for (let a = 0; a < 4; a++) { h.angle = a * Math.PI / 2; G.input.keys.add('ArrowUp'); for (let i = 0; i < 30; i++) { G.step(1 / 30); far = Math.max(far, h.pos.distanceTo(p)); } G.input.keys.delete('ArrowUp'); } P.settle();
  const to = []; for (const id of Object.keys(G.rooms)) for (const e of G.rooms[id]?.exits || []) if (e.room === 'bumaze') to.push(id);
  const e = G.rooms.bu_old.exits.find((x) => x.room === 'butemple'), way = e ? P.through(e.x, e.z) : null; P.settle(); return { ...at, far: +far.toFixed(1), to, out: G.room?.id, way: way?.r ?? way }; }, inMaze ?? { x: 0, z: 0 });
check('4 loaded without the switch: the old room, on its floor, free; he walks and leaves by its stair; no door leads to the maze', r.room === 'bu_old' && r.state === 'play' && Math.abs(r.floor) < 0.1 && r.inside < 0.05 && r.far > 1 && !r.to.length && r.out === 'butemple', r);
}
check('7 every wall and floor of the temple compiled', !bad.length, bad.slice(0, 3));
await browser.close(); process.exit(done() ? 1 : 0);
