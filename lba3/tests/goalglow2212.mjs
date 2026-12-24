// GOALGLOW-2212 (the owner, 22.12: "make sure in the whole game that things the player needs are marked and clear, well but
// not too much"): the goal's own thing glints softly. In the temple of chapter 4: the cart's lever and the box, the tour bell
// and the latch in the snakes' court; off at the thing itself, in a dialogue and with the old switch; he is not moved and
// nothing is picked by the look for it. Then every saved chapter: at each star of the goal, does anything glint, and never a
// person. SHOTS=dir writes pictures. ?goalglow=old: none. SERVE=1. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch(); const ev = (f, a) => page.evaluate(f, a); const SHOTS = process.env.SHOTS;
const shot = async (n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await ev(() => { for (let q = 0; q < 3; q++) { game.step(1 / 30); game.renderer.render(); } }); await page.screenshot({ path: `${SHOTS}/${n}.png` }); } };
const save = (n) => JSON.parse(fs.readFileSync('tests/fixtures/campaign/' + n, 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const boot = async (n, q = '') => { await open(page, '?nocine&rlens=old&bumaze=old' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save(n)); await open(page, '?nocine&rlens=old&bumaze=old' + q); await menu(page, 'continue'); await ev(() => P.settle()); };
const into = (cell, flags) => ev(async ({ cell, flags }) => { const { cellWorld } = await import('/src/game/temple161plan.js'); const G = game; G.save(false); G.regions?.ensure?.('butemple', 'test');
  const s = JSON.parse(localStorage.getItem('lba3_save_v1')), f = s.flags; f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig'); delete f.c4_done; delete f.c4_carving; f.c4_seals3 = true; f.c4_templeSeen = true;
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k]; Object.assign(f, flags); if (flags.lens) { s.hero.arms = { ...(s.hero.arms || {}), rlens: true }; delete f.lens; }
  const w = cellWorld('butemple', cell[0], cell[1]); s.room = 'butemple'; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); }, { cell, flags });
// him d m from a point (toward where he is), then t seconds: the glint's strength and place
const near = (p, d = 4, t = 2) => ev(([p, d, t]) => { const G = game, h = G.hero; if (p) { let best = null; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, y = G.physics.groundAt(x, z, h.pos.y + 1.5); if (Number.isFinite(y) && Math.abs(y - (p.y ?? h.pos.y)) < 1.2 && !G.physics.blockedAt(x, z, y, 0.4)) { best = { x, z, y }; break; } } if (best) h.pos.set(best.x, best.y, best.z); }
  const at = [h.pos.x, h.pos.z]; for (let i = 0; i < t * 30; i++) G.step(1 / 30); const g = G.goalGlow; return { k: +(g?.k ?? 0).toFixed(2), vis: !!g?.a?.visible, at: g?.at && [g.at.x, g.at.z], y: g?.at && +(g.at.y + 0.5).toFixed(2), foot: +h.pos.y.toFixed(2), what: g?.at?.what, moved: Math.hypot(h.pos.x - at[0], h.pos.z - at[1]), state: G.state, d: g?.at ? Math.hypot(h.pos.x - g.at.x, h.pos.z - g.at.z) : null }; }, [p, d, t]);
const T = () => ev(() => { const t = game.story.t163, T = t.T, y = T.arena.y, B = T.arena.B; return { cart: { x: t.cart.wx, z: t.cart.wz }, lever: { x: T.cx + T.leverLying.position.x, z: T.cz + T.leverLying.position.z }, box: { x: T.split.box.x, z: T.split.box.z }, bell: { x: B.x, z: B.z, y }, pipe: { ...T.arena.pipe } }; });
const on = (r, p, tol = 1.1) => r.vis && r.k > 0.8 && Math.hypot(r.at[0] - p.x, r.at[1] - p.z) < tol;

if (!process.env.ONLY || process.env.ONLY === 'temple') {
  await boot('base-07.save.json'); await into([12.0, 17.4], {}); let P0 = await T();
  let r = await near(P0.cart); check('1 the station: the cart glints', on(r, P0.cart, 1.6), r); check('2 and he is not moved by it', r.moved < 0.05, r.moved); await shot('1-cart');
  await into([12.0, 17.4], { t163_brake: true }); P0 = await T(); r = await near(P0.lever, 3.5); check('3 the brake off: the lever glints', on(r, P0.lever), r); await shot('2-lever');
  r = await near(P0.lever, 1.0); check('4 at the lever itself: no glint (E\'s prompt is there)', !r.vis, r);
  await into([12.0, 17.4], { t163_brake: true, t163_lever: true }); r = await near(P0.box, 4); check('5 the lever taken: the box', on(r, P0.box), r); await shot('3-box');
  const BEFORE = { t163_brake: true, t163_lever: true, t163_fit: true, t163_ticket: true, t163_ride: true, t163_ladder: true, t163_cart: 'FP', t163_read: true, t163_door: true, t163_cata: true, t163_room: true, t163_rem: true, t163_demo: true, lens: true };
  await into([35.0, 47.0], { ...BEFORE, t163_guardA: true }); P0 = await T();
  const goal = () => ev(() => String(game.story.objective?.() || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  r = await near(null, 0, 2.5); check('6 the snakes\' court: the tour bell glints, and the goal says to throw the ball at it', on(r, P0.bell) && /tour bell/.test(await goal()), { r, goal: await goal() }); await shot('4-bell');
  await into([35.0, 47.0], { ...BEFORE, t163_guardA: true, t163_guardB: true }); r = await near(null, 0, 2.5); check('7 both buttresses down: the latch on the pipe, and the goal names it', on(r, P0.pipe) && /latch on the pipe/.test(await goal()), { r, goal: await goal() }); await shot('5-latch');
  r = await ev(() => { const G = game; G.story.t163.chain([['hero', 't163_tw_lens']], () => {}); for (let i = 0; i < 45; i++) G.step(1 / 30); return { state: G.state, vis: !!G.goalGlow.a?.visible }; }); check('8 while someone speaks: no glint', r.state === 'dialog' ? !r.vis : true, r);
  // (GLINTAT-2312: where on the thing: the brake's knob, the ticket on the board, the top of the arch behind the lane's wall, over the bench, the console's screen; it lay 0.5 m over the floor, inside or behind them)
  const EAST = { ...BEFORE }; delete EAST.t163_read; delete EAST.t163_door; for (const k of ['t163_cata', 't163_room', 't163_rem', 't163_demo', 'lens']) delete EAST[k]; const high = (q, lo, hi) => q.vis && q.k > 0.8 && q.y - q.foot > lo && q.y - q.foot < hi;
  await into([12.0, 17.4], {}); P0 = await T(); r = await near(P0.cart, 3.4); const knob = await ev(() => { const v = game.hero.pos.clone().set(0, 0.8, 0); game.story.t163.T.cart.brake.localToWorld(v); return [v.x, v.y, v.z]; });
  check('11 the cart braked: the glint is on the brake\'s knob', r.vis && Math.hypot(r.at[0] - knob[0], r.y - knob[1], r.at[1] - knob[2]) < 0.05, { r, knob });
  await into([51.5, 21], EAST); const FR = await ev(() => { const f = game.story.t163.T.frame, v = f.g.getWorldPosition(game.hero.pos.clone()); return { x: v.x, y: v.y, z: v.z, fx: f.x, fz: f.z }; }); await near({ x: FR.fx, z: FR.fz }, 3.5); await ev(() => P.settle()); r = await near(null, 0, 2);   // (his remark on the ball run heard out)
  check('12 the route board: on the ticket', r.vis && r.what === 'frame' && Math.hypot(r.at[0] - FR.x, r.y - FR.y, r.at[1] - FR.z) < 0.25, { r, FR });
  await into([44, 34.5], { ...EAST, t163_read: true }); r = await near(null, 0, 3); check('13 the arch: at its top, over the wall before it', r.what === 'door' && high(r, 1.6, 2.1), r);
  await boot('base-07.save.json', '&goalglow=old'); r = await ev(() => { for (let i = 0; i < 60; i++) game.step(1 / 30); return game.goalGlow === undefined; }); check('9 ?goalglow=old: none', r, r);
}
if (!process.env.ONLY || process.env.ONLY === 'chapters') {
  await boot('base-05.save.json'); { const C = await ev(() => { const G = game, Z = G.rooms.zeelich, f = G.flags; Object.assign(f, { c2_started: true, c2_plan: true, c2_planBack: true, c2_cog: true, c2_cyl: true, c2_key: true }); for (const m of Z.mills) f['c2_mill_' + m.id] = true; if (G.room?.id !== 'zeelich') G.enterRoom('zeelich', null, true, true); const c = Z.platform.console; G.hero.pos.set(c.x - 3.4, G.hero.pos.y, c.z + 1.2); for (let i = 0; i < 20; i++) G.step(1 / 30); P.settle(); G.hero.pos.set(c.x - 3.4, G.physics.groundAt(c.x - 3.4, c.z + 1.2), c.z + 1.2); return { x: c.x, z: c.z }; }); const r = await near(null, 0, 3);
    check('14 Zeelich\'s platform console: on its screen', r.what === 'c2console' && on(r, C, 0.5) && r.y - r.foot > 1.4 && r.y - r.foot < 1.7, r); }
  const seen = []; let people = [];
  for (const n of ['base-01', 'base-03', 'base-04', 'base-05', 'base-06', 'base-07', 'base-09', 'base-10', 'base-11', 'base-12', 'base-13', 'base-14', 'base-15']) {
    await boot(n + '.save.json');
    const q = await ev(() => { const G = game, g = G.goalGlow, h = G.hero, out = []; for (let i = 0; i < 30; i++) G.step(1 / 30);
      for (const m of G.story.markers() || []) { if (m.kind !== 'star' || m.quiet) continue; const p0 = h.pos.clone(), a0 = h.angle, p = g.thing(m); const near = [...(G.npcs || G.world?.npcs || [])].filter((q) => q.present !== false && !q.away && q.pos && p && Math.hypot(q.pos.x - p.x, q.pos.z - p.z) < 0.4).length; out.push({ m: [+m.x.toFixed(1), +m.z.toFixed(1)], d: +Math.hypot(m.x - h.pos.x, m.z - h.pos.z).toFixed(1), what: p?.what || null, npc: near, still: h.pos.distanceTo(p0) === 0 && h.angle === a0 }); }
      return { ch: G.story.cur?.key, room: G.room?.id || 'out', out }; });
    seen.push(`${n} ${q.ch} ${q.room}: ${q.out.map((o) => `${o.what || '-'}@${o.d}`).join(' ') || 'no star'}`); people = people.concat(q.out.filter((o) => o.npc)); if (q.out.some((o) => !o.still)) people.push('moved ' + n);
  }
  check('10 every saved chapter: never a person, he is never moved by the look', !people.length, { people, seen });
}
await browser.close(); done();
