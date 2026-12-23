// WARDCAVE-2212 (src/game/wardcave2212.js, story/wardcave2212.js; docs/lba-maturity/WARDCAVE-2212.md): the islet's cave.
// By the keys, from the game's own saves: chapter 4 (base-07-dig), and the same save set on chapters 6 and 10:
//   1  the door from the cove, in and out again; no way out but the door; nothing over or round the spur, jumping too
//   2  without the ward: thrown back at each try, one life point at most, never below 1, no try through (walking, running,
//      jumping, 12 tries); what he says
//   3  with the ward: through; the ward ending in the jets: out by the nearer side; the valve: shut for good, and back out
//   4  the stone: his Protection 20 s, saved; taken before the spell, it counts after it
//   5  saves: in each half, in the throat (the entry side), an old save of the sand in the cave's place
//   6  the dead traps: walked into from every side, never held, no harm    7  ?wardcave=old: no door
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => {
  window.CV = { X: 11200 - 5.3, Z: 2600 - 6.2 };
  window.AT = () => { const h = game.hero, o = game.room?.id === 'desert' ? game.room.group.position : { x: CV.X, z: CV.Z }; return [+(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)]; };
  window.QUIET = (n = 40) => { for (let i = 0; i < n && (game.state !== 'play' || game.trans); i++) { if (game.state === 'dialog' || game.state === 'dialogue') { game.input.pressed?.add?.('interact'); P.settle(); } game.step(1 / 30); } };
  window.PUT = (x, z, a = Math.PI) => { const h = game.hero, o = game.room.id === 'desert' ? game.room.group.position : { x: CV.X, z: CV.Z }; h.pos.set(o.x + x, 0, o.z + z); h.pos.y = game.physics.groundAt(h.pos.x, h.pos.z, 1.6); h.vy = 0; h.onGround = true; h.kb.set(0, 0); h.angle = a; for (let i = 0; i < 8; i++) game.step(1 / 30); };
  window.GO = (pts, max = 6, keys = ['ArrowUp']) => { const G = game, h = G.hero, out = [], rid = G.room.id; for (const [x, z] of pts) { let d = 9, t = 0; for (; t < max; t += 1 / 30) { if (G.room.id !== rid) break; if (G.state !== 'play') P.settle(); const o = rid === 'desert' ? G.room.group.position : { x: CV.X, z: CV.Z }, dx = o.x + x - h.pos.x, dz = o.z + z - h.pos.z; d = Math.hypot(dx, dz); if (d < 0.4) break; h.angle = Math.atan2(dx, dz); for (const k of keys) G.input.keys.add(k); G.step(1 / 30); } for (const k of keys) G.input.keys.delete(k); out.push(d < 0.4); } for (let i = 0; i < 6; i++) G.step(1 / 30); return { ok: out, at: AT(), room: game.room?.id, hp: h.hp, st: G.state }; };
  window.USE = (id) => { const g = game, it = { kind: 'wardcave', id }; let seen = false; g.story.interactables((d, r, i) => { if (i.kind === 'wardcave' && i.id === id && d < r) seen = true; }, (x, z) => Math.hypot(g.hero.pos.x - x, g.hero.pos.z - z)); if (seen) g.story.interactRest(it); return seen; };
});
const load = async (v, q = '') => { await page.addInitScript((x) => localStorage.setItem('lba3_save_v1', x), typeof v === 'string' ? v : JSON.stringify(v)); await open(page, '?nocine' + q); await menu(page, 'continue'); await ev(async () => { P.settle(); await game.regions?.ensure?.('desert', 'test'); }); };
await load(SAVE);
const a = await ev(async () => {
  const g = game, h = g.hero, r = {}, o = g.rooms.desert.group.position; if (g.room !== g.rooms.desert) g.enterRoom('desert', { x: o.x + 107, z: o.z - 120.8, a: 0 }, true); P.settle();
  PUT(107, -120.8); r.in = GO([[112, -120.7], [118.4, -120.8]]); for (let i = 0; i < 60 && (g.trans || g.room.id !== 'wardcave'); i++) g.step(1 / 30); await new Promise((f) => setTimeout(f, 300)); for (let i = 0; i < 60; i++) g.step(1 / 30); r.inside = [g.room.id, ...AT()];
  h.maxHp = Math.max(h.maxHp, 5); h.hp = 12; h.maxHp = 12; h.arms.protect = true; h.mp = 20;
  // no ward: 12 tries at the throat, from both feet and jumps; the spur's ends and tops too
  const say0 = g.say, said = []; g.say = function (w, l, ...q) { said.push(...l); return say0.call(this, w, l, ...q); };
  r.tries = []; for (let i = 0; i < 12; i++) { h.behaviour = i % 3 === 2 ? 'athletic' : 'normal'; h.invuln = 0; PUT(4.7 + (i % 4) * 0.4, 9.3); const hp = h.hp; const w = GO([[4.7 + (i % 4) * 0.4, 4.6]], 3, i % 3 === 2 ? ['ArrowUp', ' '] : ['ArrowUp']); P.settle(); r.tries.push([+(hp - h.hp).toFixed(2), AT()[2], h.hp, g.state]); }
  h.behaviour = 'normal'; r.said = [...new Set(said)]; r.minHp = h.hp;
  r.spur = []; for (const x of [1.3, 2.4, 3.6, 6.9, 8.2, 9.5]) for (const m of ['normal', 'athletic']) { h.behaviour = m; PUT(x, 7.7); r.spur.push(GO([[x, 4.8]], 2, m === 'athletic' ? ['ArrowUp', ' '] : ['ArrowUp']).at[2]); } h.behaviour = 'normal';
  // the dead traps, from eight sides
  h.hp = 5; r.traps = []; for (const [cx, cz] of [[2.7, 8.15], [9.0, 8.15]]) for (let k = 0; k < 8; k++) { const q = k * Math.PI / 4, x = cx + Math.sin(q) * 1.5, z = cz + Math.cos(q) * 1.1; if (x < 1.3 || x > 9.4 || z < 7.4) continue; PUT(x, z); GO([[cx, cz]], 1); const w = GO([[5.6, 8.6]], 5); r.traps.push(w.ok[0]); } r.trapHp = h.hp;
  // with the ward: through, and back; the ward ending in the jets, from each side
  PUT(5.3, 8.3); g.gadgets.castProtect(); r.dur15 = +g.gadgets.protectT.toFixed(1); r.through = GO([[5.3, 4.8]]); r.backT = GO([[5.3, 8.2]]); g.gadgets.protectT = 0;
  r.end = []; for (const [z, to] of [[6.7, 1], [5.95, -1]]) { h.hp = 4; h.invuln = 0; g.gadgets.protectT = 9; for (let i = 0; i < 3; i++) g.step(1 / 30); PUT(5.3, z); g.gadgets.protectT = 0; for (let i = 0; i < 40; i++) { if (g.state !== 'play') P.settle(); g.step(1 / 30); } r.end.push([to, AT()[2], h.hp, +g.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius).toFixed(3)]); }
  // one life left: never the last
  h.hp = 1; h.invuln = 0; PUT(5.3, 8.2); GO([[5.3, 4.8]], 1.5); P.settle(); r.one = [h.hp, h.dead, g.state];
  g.save(false); r.saveFront = localStorage.getItem('lba3_save_v1');
  PUT(5.3, 4.6); g.save(false); r.saveBack = localStorage.getItem('lba3_save_v1');
  // the valve, the stone
  r.valveAt = GO([[2.0, 4.3]], 5); r.valve = USE('valve'); for (let i = 0; i < 60; i++) g.step(1 / 30); r.shut = [!!g.flags.wc_shut, g.room.wc.wall.enabled, g.room.wc.jets.visible];
  r.stoneAt = GO([[3.5, 3.4], [3.5, 2.05]], 5); r.stone = USE('stone'); P.settle(); for (let i = 0; i < 30; i++) g.step(1 / 30); r.stoneGone = !g.room.wc.stone.visible; h.mp = 20; g.gadgets.castProtect(); r.dur20 = +g.gadgets.protectT.toFixed(1); g.gadgets.protectT = 0;
  r.out = GO([[3.5, 3.4], [5.3, 4.8], [5.3, 8.0], [8.2, 10.4]], 6); r.saw = (PUT(2.7, 9.0), USE('saw')); P.settle(); g.save(false); r.saveDone = localStorage.getItem('lba3_save_v1'); PUT(8.2, 10.6); GO([[8.2, 12.2]], 3); for (let i = 0; i < 90; i++) g.step(1 / 30); await new Promise((f) => setTimeout(f, 300)); for (let i = 0; i < 40; i++) g.step(1 / 30); r.outside = [g.room?.id, ...AT()]; r.walkAway = GO([[107, -120.7], [107, -123.2]], 8);
  let t = 0, n = 0; g.rooms.wardcave.group.traverse((m) => { if (m.isMesh) { n++; const q = m.geometry; t += (q.index ? q.index.count : q.attributes.position.count) / 3; } }); r.cost = { tris: Math.round(t), meshes: n };
  g.enterRoom('wardcave', null, true); { let hole = 0; const Q = g.physics; for (let z = 1.9; z < 11.9; z += 0.0333) for (let x = 0.95; x < 9.85; x += 0.047) { const y = Q.groundAt(CV.X + x, CV.Z + z, 3), y2 = Q.groundAt(CV.X + x, CV.Z + z + 0.0333, 3); if (y < 2 && y2 < 2 && Math.abs(y - y2) > (z < 3.2 ? 0.62 : 0.32)) hole++; } r.holes = hole; }
  return r; });
const here = () => ev(() => { P.settle(); game.step(0.3); const h = game.hero; return { room: game.room?.id, at: AT(), ov: +game.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3), st: game.state, wall: game.room?.wc?.wall.enabled, jets: game.room?.wc?.jets.visible, stone: game.room?.wc?.stone.visible, flags: [!!game.flags.wc_shut, !!game.flags.wc_stone] }; });
const S = {}; for (const [k, v] of [['front', a.saveFront], ['back', a.saveBack], ['done', a.saveDone]]) { await load(v); S[k] = await here(); if (k === 'back') S.backOut = await ev(() => { GO([[2.0, 4.3]], 5); const v = USE('valve'); for (let i = 0; i < 60; i++) game.step(1 / 30); return { v, w: GO([[5.3, 4.8], [5.3, 8.2]], 6) }; }); if (k === 'done') S.dur = await ev(() => { game.hero.arms.protect = true; game.hero.mp = 20; game.gadgets.castProtect(); return +game.gadgets.protectT.toFixed(1); }); }
{ const v = JSON.parse(a.saveFront); v.hero.x = 11200; v.hero.z = 2600.1; delete v.hero.floor; await load(v); S.throat = await here(); }
{ const v = JSON.parse(SAVE); v.room = 'desert'; Object.assign(v.hero, { x: 3518.2, z: -120.8 }); delete v.hero.floor; await load(v); S.sand = await here(); }
const ch = {}; for (const key of ['pass', 'network']) { const v = JSON.parse(SAVE); v.flags.chapterKey = key; v.room = 'desert'; Object.assign(v.hero, { x: 3512, z: -120.7 }); delete v.hero.floor; await load(v); ch[key] = await ev(async () => { P.settle(); const c = game.story.cur?.key; if (game.room?.id !== 'desert') { const o = game.rooms.desert.group.position; game.enterRoom('desert', { x: o.x + 112, z: o.z - 120.7, a: 0 }, true); } P.settle(); GO([[118.4, -120.8]], 5); for (let i = 0; i < 60; i++) game.step(1 / 30); await new Promise((f) => setTimeout(f, 300)); for (let i = 0; i < 40; i++) game.step(1 / 30); const i1 = game.room?.id; GO([[8.2, 12.2]], 3); for (let i = 0; i < 90; i++) game.step(1 / 30); await new Promise((f) => setTimeout(f, 300)); for (let i = 0; i < 30; i++) game.step(1 / 30); return [c, i1, game.room?.id]; }); }
await load(SAVE, '&wardcave=old'); const old = await ev(() => { const o = game.rooms.desert.group.position; if (game.room !== game.rooms.desert) game.enterRoom('desert', { x: o.x + 112, z: o.z - 120.7, a: 0 }, true); P.settle(); PUT(112, -120.7); const w = GO([[118.4, -120.8]], 4); return [w.room, w.at, game.story.doors().some((d) => d.room === 'wardcave')]; });
await browser.close();
check('1 from the cove by the keys, in at the door, and out again into the cove', a.inside[0] === 'wardcave' && a.outside[0] === 'desert' && a.walkAway.ok.every(Boolean), { in: a.inside, out: a.outside, away: a.walkAway });
check('1 nobody over or round the spur, jumping too', a.spur.every((z) => z > 6.9), a.spur);
check('2 no ward: thrown back every time, one life point at most each, never below 1', a.tries.some(([d]) => d === 1) && a.tries.every(([d, z, hp, st]) => d <= 1.001 && z > 7.0 && hp >= 1 && st === 'play') && a.one[0] >= 1 && !a.one[1], { tries: a.tries, one: a.one });
check('2 he says what it would take', a.said.some((l) => /ward/.test(l)), a.said);
check('3 the ward: through and back', a.through.ok[0] && a.backT.ok[0], { t: a.through, b: a.backT });
check('3 the ward ending in the jets: out by the nearer side, alive, nothing on him', a.end.every(([to, z, hp, ov]) => (to > 0 ? z > 7.0 : z < 5.6) && hp >= 1 && ov < 0.03), a.end);
check('3 the valve beyond them shuts them for good, and he walks out', a.valve && a.shut[0] && !a.shut[1] && !a.shut[2] && a.out.ok.every(Boolean), { shut: a.shut, out: a.out });
check('4 the stone: taken from before the pedestal, Protection 15 s before and 20 s after, and after a load', a.stone && a.stoneAt.ok.every(Boolean) && a.stoneGone && a.dur15 === 15 && a.dur20 === 20 && S.dur === 20, { at: a.stoneAt, d: [a.dur15, a.dur20, S.dur] });
check('5 no hole and no step over 0.32 m anywhere on the floor', a.holes === 0, a.holes);
check('5 saves: each half where he stood; the throat on the entry side; done stays done', S.front.room === 'wardcave' && S.front.ov < 0.03 && S.back.at[2] < 5.6 && S.back.ov < 0.03 && S.backOut.v && S.backOut.w.ok.every(Boolean) && S.throat.at[2] > 7 && S.throat.ov < 0.03 && S.done.flags.every(Boolean) && !S.done.wall && !S.done.stone && S.done.stone !== undefined, S);
check('5 an old save where the cave\'s front stands now: free, in play', S.sand.st === 'play' && S.sand.at[1] < 0 && S.sand.ov < 0.03, S.sand);
check('6 the dead traps hold nobody and hurt nobody', a.traps.length > 5 && a.traps.every(Boolean) && a.trapHp === 5 && a.saw, { n: a.traps.length, hp: a.trapHp });
check('1 in and out in chapters 6 and 10 too', Object.values(ch).every(([c, i, o]) => i === 'wardcave' && o === 'desert'), ch);
check('7 ?wardcave=old: no door, he stops before the cave', old[0] === 'desert' && !old[2], old);
console.log('INFO cost', JSON.stringify(a.cost)); done();
