// The Temple of Bù after the owner's remarks of 23.12 (registry rows 474, 477, 478, 482). Short, from base-07:
//   1  TEMPLELIGHT-2312: walking through the ship hall and the great hall, no light that is lit jumps to another place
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
await open(page, '?nocine'); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine'); await menu(page, 'continue'); await ev(() => { P.settle(); });
const DONE = { t163_brake: true, t163_lever: true, t163_fit: true, t163_ticket: true, t163_ride: true, t163_ladder: true, t163_cart: 'FP', t163_read: true, t163_door: true, t163_cata: true, t163_room: true, t163_rem: true };
const into = (room, cell, flags, lens = false, saved = null) => ev(async ({ room, cell, flags, lens, saved }) => {
  const { cellWorld } = await import('/src/game/temple161plan.js'), G = game; G.save(false); G.regions?.ensure?.('butemple', 'test');
  const s = JSON.parse(localStorage.getItem('lba3_save_v1')), f = s.flags; f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig'); delete f.c4_done; delete f.c4_carving; f.c4_seals3 = true; f.c4_templeSeen = true;
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  Object.assign(f, flags); s.hero.arms = { ...(s.hero.arms || {}) }; delete s.hero.arms.rlens; if (lens) { s.hero.arms.rlens = true; s.hero.weapon = 'rlens'; }
  const w = cellWorld(room, cell[0], cell[1]); s.room = saved || room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
  return { room: G.room?.id, state: G.state, goal: (G.story.objective?.() || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() }; }, { room, cell, flags, lens, saved });
let r;
// ---------------------------------------------------------------- 1 and 6
for (const [room, cell, to] of [['bu_ship', [36.5, 36], [30, 36]], ['butemple', [28, 25], [20, 25]]]) {
  const at = await into(room, cell, { ...DONE, t163_demo: true });
  r = await ev(async (to) => { const { cellWorld } = await import('/src/game/temple161plan.js'), G = game, h = G.hero, w = cellWorld(G.room.id, to[0], to[1]), L = []; G.room.group.traverse((o) => { if (o.isPointLight || o.userData?.ld) L.push(o); });
    let last = null, max = 0; const p0 = h.pos.clone(); G.input.keys.add('ArrowUp');
    for (let i = 0; i < 240; i++) { h.angle = Math.atan2(w.x - h.pos.x, w.z - h.pos.z); G.step(1 / 30); const now = L.map((l) => [l.position.x, l.position.z, l.intensity]); if (last) now.forEach((a, k) => { const b = last[k]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.5) max = Math.max(max, b[2], a[2]); }); last = now; }
    G.input.keys.delete('ArrowUp'); game.renderer.render(); return { lights: L.length, brightestMoved: +max.toFixed(2), walked: +h.pos.distanceTo(p0).toFixed(1) }; }, to);
  check(`1 ${room}: he walks, and no light that is lit jumps`, at.room === room && r.lights > 3 && r.brightestMoved < 0.1 && r.walked > 2, r);
  if (room === 'bu_ship') check('6 in the ship hall the next step is the way back, in words', /ladder|stair/i.test(at.goal), at);
}
// ---------------------------------------------------------------- 2
const at2 = await into('bu_old', [10, 8], DONE);
r = await ev(() => { const G = game, O = G.rooms.bu_old.t163, m = O.mount, goal = () => G.story.objective().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); const g0 = goal(), a = P.use(m.x, m.z, { kind: 't163' }); P.settle(); for (let i = 0; i < 90; i++) G.step(1 / 30); P.settle();
  const again = P.use(m.x, m.z, { kind: 't163' }); P.settle(); return { g0, g1: goal(), demo: !!G.flags.t163_demo, has: !!G.hero.arms?.rlens, owns: !!G.weapons?.owns?.('rlens'), stands: m.lens.visible, lines: a?.lines, again: again?.lines?.length ?? 0 }; });
check('2 the old room: the stand turned to the wall opens the next step; nothing carried, it stays on its stand', at2.room === 'bu_old' && r.demo && !r.has && !r.owns && r.stands && r.g1 !== r.g0 && !!r.g1, r);
// ---------------------------------------------------------------- 3
const at3 = await into('bu_old', [10, 8], { ...DONE, t163_demo: true }, true);
r = await ev(() => { const G = game, h = G.hero, seen = []; for (let k = 0; k < 24; k++) { P.tap('KeyR', 0.15); seen.push(h.combat.weapon); } return { inHand: h.combat.weapon, seen: [...new Set(seen)], owns: !!G.weapons.owns('rlens'), stands: G.rooms.bu_old.t163.mount.lens.visible }; });
check('3 an old save with the lens in his hand: not on the wheel, back on its stand; the goal goes on', at3.state === 'play' && at3.goal && !r.owns && !r.seen.includes('rlens') && r.stands, { goal: at3.goal, ...r });
// ---------------------------------------------------------------- 4
const at4 = await into('bu_old', [10, 8], { ...DONE, t163_demo: true }, false, 'bumaze');
r = await ev(() => { const G = game, h = G.hero, p = h.pos.clone(); let far = 0; for (let a = 0; a < 4; a++) { h.angle = a * Math.PI / 2; G.input.keys.add('ArrowUp'); for (let i = 0; i < 30; i++) { G.step(1 / 30); far = Math.max(far, h.pos.distanceTo(p)); } G.input.keys.delete('ArrowUp'); } P.settle();
  const to = []; for (const id of Object.keys(G.rooms)) for (const e of G.rooms[id]?.exits || []) if (e.room === 'bumaze') to.push(id); return { far: +far.toFixed(1), to }; });
check('4 a save inside the spiked maze: the old room, and he walks; no door leads to the maze', at4.room === 'bu_old' && at4.state === 'play' && r.far > 1 && !r.to.length, { ...at4, ...r });
// ---------------------------------------------------------------- 5
await into('butemple', [35.0, 47.0], { ...DONE, t163_demo: true, t163_guardA: true });
r = await ev(() => { const G = game, t = G.story.t163, S = t.guard, g = t.T.guardian, j = () => [g.legs[0].rotation.x, g.legs[1].rotation.x, g.torso.rotation.x, g.arms[0].rotation.x, g.arms[1].rotation.x]; let p = j(), max = 0; const st = new Set(), hp = G.hero.hp;
  for (let i = 0; i < 60 * 25; i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); const q = j(); max = Math.max(max, ...q.map((a, k) => Math.abs(a - p[k]))); p = q; st.add(S.st); } return { states: [...st], jointStep: +max.toFixed(3), hp: [hp, G.hero.hp], dead: !!G.hero.dead }; });
check('5 the guardian: standing still for 25 s costs health, and its joints never jump', r.hp[1] < r.hp[0] && r.states.includes('charge') && r.states.includes('smash') && r.jointStep < 0.35, r);
check('7 every wall and floor of the temple compiled', !bad.length, bad.slice(0, 3));
await browser.close(); process.exit(done() ? 1 : 0);
