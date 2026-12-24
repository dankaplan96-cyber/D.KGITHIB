// GARBAGE-2412 (registry row 503, src/engine/garbage2412.js): the frame's garbage cured by using lists again must change no answer.
// One page, the new way on; in real play (a walk on Citadel by key, the wheel turning the view; a talk on the street and one in a room; a fight on the
// desert) every call of the changed functions is asked twice in the same frame, the old way and the new, with the game's own arguments:
//   the ground's height, the ground under a figure (with its brick and its stair wall), the sight lines, the fence on a throw's way,
//   the camera's two gatherings of what may stand in a view (the same things in the same order, compared one by one),
//   and what the shadow pass walks. Then, beside the play: a mooring rope's tube against three's own, number for number; the tufts'
//   lists as copied; every filler off when either of its two solids changes and on again; heights at 40 000 places on and off every patch, and 60 routes
//   of the walkers' planner, the same points and the same number of cells opened.
// Also counted: whether one gathering ever runs inside another (each has its own number, but the lists are shared).
import fs from 'node:fs';
import { launch, open, checker, menu } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
import * as THREE from '../vendor/three/build/three.module.min.js';
import { RopeTube } from '../src/game/ropetube2412.js';
const rope = { numbers: 0, other: 0 }; {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, T = new RopeTube(14, 20, 0.022, 5), pos = new Float32Array(378), nor = new Float32Array(378);
  for (let q = 0; q < 400; q++) {
    const a = new THREE.Vector3(rnd() * 40 - 20, rnd() * 4, rnd() * 40 - 20), b = a.clone().add(new THREE.Vector3(q % 11 ? rnd() * 6 - 3 : 0, rnd() * 2 - 1, q % 13 ? rnd() * 6 - 3 : 0)), sag = q % 7 ? rnd() * 1.5 : 0;
    const pts = Array.from({ length: 14 }, (_, i) => { const u = i / 13, v = a.clone().lerp(b, u); v.y -= Math.sin(u * Math.PI) * sag; return v; }), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.022, 5, false).attributes;
    T.write(pts, pos, nor); for (let i = 0; i < 378; i++) { rope.numbers += 2; rope.other += !Object.is(g.position.array[i], pos[i]) + !Object.is(g.normal.array[i], nor[i]); }
  }
}
const { browser, page, context } = await launch({ width: 640, height: 360 });
await context.addInitScript((v) => { try { localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save);
await open(page, '?nocine'); await menu(page, 'continue');
await page.waitForFunction(() => window.game && !window.game.preparing && window.game.state !== 'title', null, { timeout: 300000 });
const R = await page.evaluate(async () => {
  const G = game, h = G.hero, P = G.physics, T = P.terrain, C = G.camRig, B = window.__garbage2412, S = {}, bad = [], wait = (ms) => new Promise((r) => setTimeout(r, ms));
  G.testFreeze = true;
  for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(5); }
  let part = '', depth = 0; const deep = { most: 0 };
  const count = (k, same, info) => { const o = ((S[part] ??= {})[k] ??= { asked: 0, other: 0, yes: 0 }); o.asked++; if (info) o.yes++; if (!same) { o.other++; if (bad.length < 6) bad.push(`${part} ${k}`); } };
  // one call both ways: `read` gives what must be equal; the new way's answer is the game's
  const twice = (obj, name, key, read) => {
    const f = obj[name];
    obj[name] = function (...a) {
      if (!B.on) return f.apply(this, a);
      B.on = false; const o = f.apply(this, a), ro = read(o, this); B.on = true;
      const n = f.apply(this, a), rn = read(n, this);
      count(key, ro.length === rn.length && ro.every((v, i) => Object.is(v, rn[i])), !!rn[0]);
      return n;
    };
  };
  twice(P, 'lineOfSight', 'sight', (v) => [v]); twice(P, 'ballFenceBetween', 'fence', (v) => [v]);
  twice(P, '_ground', 'ground', (v, p) => [v, p._brick, p._stairWall]);
  const lists = (v) => { const [c, q] = C.segLists; return [c.length, q.length, ...c, ...q, v]; };
  for (const [name, key] of [['_segCands', 'line list'], ['_solidAt', 'solid list']]) {
    twice(C, name, key, name === '_solidAt' ? (v) => [v, ...C.segLists[1]] : lists);
    const f = C[name]; C[name] = function (...a) { depth++; deep.most = Math.max(deep.most, depth); try { return f.apply(this, a); } finally { depth--; } };
  }
  // the marks of the camera's other queries: a gathering made while one of them is under way leaves theirs alone
  const cams = P.colliders.filter((_, i) => i % 50 === 0); let touched = 0; { const f = C._segCands; C._segCands = function (...a) { const was = cams.map((c) => c._cam); const r = f.apply(this, a); if (cams.some((c, i) => c._cam !== was[i])) touched++; return r; }; }
  const SC = G.shadowCache, live = SC.live; SC.live = function (l, scene, ...a) {
    const go = (on) => { B.on = on; const r = this.walkRoot(scene, null); return r === scene ? [scene] : [...r.children]; }, o = go(false), n = go(true);
    if (n[0] !== scene) count('shadow walk', o.length === n.length && o.every((v, i) => v === n[i]), n.length); return live.call(this, l, scene, ...a);
  };
  const play = async (s, each) => { for (let i = 0; i < s * 60; i++) { each?.(i); G.frame(1 / 60, i % 6 === 0); if (i % 30 === 0) await wait(0); } };
  // a walk on Citadel
  part = 'walk'; G.exitRoom({ x: -42, z: 2, a: 0 }, false, true); for (let i = 0; i < 200 && (G.state !== 'play' || G.trans); i++) { G.step(0.05); await wait(5); }
  const Lp = [[-42, 2], [-46, 20], [-45, 74], [-30, 40], [-10, 10], [-36, -8]]; let li = 1; G.input.keys.add('KeyW');
  for (const mode of ['follow', 'free', 'original']) { C.setMode(mode); await play(8, (i) => { const [x, z] = Lp[li % Lp.length]; if (Math.hypot(x - h.pos.x, z - h.pos.z) < 2 || i % 240 === 239) li++; h.hp = h.maxHp; h.angle = Math.atan2(x - h.pos.x, z - h.pos.z); if (mode === 'free') C.yaw += 0.03; }); }
  C.setMode('follow'); G.input.keys.delete('KeyW');
  // the planner, on the town's streets
  const W = G.walkers?.nav, routes = { asked: 0, other: 0, cells: 0, found: 0 };
  if (W) { let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, spot = () => { for (;;) { const x = -60 + rnd() * 70, z = -20 + rnd() * 100; if (W.walkable(x, z)) return { x, z }; } };
    for (let i = 0; i < 60; i++) { const a = spot(), b = spot(), avoid = i % 3 ? null : [{ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, r: 1.5 }], one = (on) => { B.on = on; W.cache.clear(); const j = W.request(a, b, { avoid }); W.jobs = W.jobs.filter((x) => x !== j); while (!j.done) W._run(j, 150); return JSON.stringify([j.ok, j.n, j.pts]); }, o = one(false), n = one(true); routes.asked++; if (o !== n) routes.other++; const J = JSON.parse(n); routes.cells += J[1]; if (J[0]) routes.found++; }
    // (two at once, turn about: each has lists of its own)
    const a = spot(), b = spot(), c = spot(), solo = [[a, b], [b, c]].map(([p, q]) => { W.cache.clear(); const j = W.request(p, q); W.jobs = W.jobs.filter((x) => x !== j); while (!j.done) W._run(j, 1e4); return JSON.stringify([j.n, j.pts]); }), js = [W.request(a, b, { key: 'x1' }), W.request(b, c, { key: 'x2' })]; W.jobs = W.jobs.filter((x) => !js.includes(x));
    while (js.some((j) => !j.done)) for (const j of js) W._run(j, 7); routes.two = js.every((j, i) => JSON.stringify([j.n, j.pts]) === solo[i]); }
  // the tufts' lists, filled both ways; every filler against its two solids
  const tufts = { lists: 0, other: 0, tufts: 0 }, fillers = { asked: 0, wrong: 0 };
  for (const p of G.world.smallPools || []) if (p.im) { const fill = (on) => { B.on = on; p.im.instanceMatrix.array.fill(0); p.dirty = true; G.world.fillPools(); return [p.im.count, ...p.im.instanceMatrix.array.subarray(0, p.im.count * 16), ...(p.im.instanceColor?.array.subarray(0, p.im.count * 3) || [])]; }, o = fill(false), n = fill(true); tufts.lists++; tufts.tufts += p.im.count; if (o.length !== n.length || o.some((v, i) => v !== n[i])) tufts.other++; }
  for (const c of P.colliders) if (c.fill && c.par && Object.getOwnPropertyDescriptor(c, 'enabled')?.get && c.enabled) for (const s of c.par) for (const k of ['x', 'z', 'rot', 'top', s.type === 'cyl' ? 'r' : 'hw']) { const v = s[k]; s[k] = (v || 0) + 0.25; fillers.asked++; if (c.enabled && !(k === 'rot')) fillers.wrong++; s[k] = v; if (!c.enabled) fillers.wrong++; }
  // a talk on the street, then one in a room (whose own camera asks for no sight lines today: whatever it asks is compared)
  const talked = { street: 0, room: 0 }, talk = async () => {
    let t = 0; const who = G.npcs.filter((n) => n.present && n.pos).sort((a, b) => a.pos.distanceTo(h.pos) - b.pos.distanceTo(h.pos)).slice(0, 5);
    for (const w of who) { for (let k = 0; k < 6 && !t; k++) { const a = k * Math.PI / 3; h.pos.set(w.pos.x + Math.sin(a) * 1.3, w.pos.y, w.pos.z + Math.cos(a) * 1.3); h.vy = 0; h.angle = a + Math.PI; await play(0.3); G.input.taps.add('KeyE'); await play(0.3); if (G.state === 'dialog') t = 1; } if (t) break; }
    if (t) await play(8, (i) => { if (i % 120 === 119) G.input.taps.add('KeyE'); if (G.state === 'dialog') t++; });
    for (let i = 0; i < 100 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.1); await wait(2); } return t;
  };
  part = 'street talk'; talked.street = await talk();
  part = 'talk'; G.enterRoom('house', null, true); for (let i = 0; i < 200 && (G.state !== 'play' || G.trans); i++) { G.step(0.05); await wait(5); }
  talked.room = await talk(); await play(3);
  // a fight on the desert
  part = 'fight'; for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.1); await wait(5); }
  const foe = G.enemies.find((e) => (e.def?.id || e.id) === 'pgdog1'); G.exitRoom({ x: 3479.2, z: -18.9, a: 0 }, false, true); for (let i = 0; i < 300 && (G.state !== 'play' || G.trans); i++) { G.step(0.05); await wait(5); }
  h.pos.set(3479.2, P.groundAt(3479.2, -18.9, 3), -18.9); h.vy = 0; h.hasBall = true; let throws = 0;
  await play(20, (i) => { h.hp = h.maxHp = 999; for (const e of G.enemies) if (/^p(gdog1|drone[12])$/.test(e.def?.id || e.id)) { e.hp = Math.max(e.hp, 50); }
    if (foe) h.angle = Math.atan2(foe.pos.x - h.pos.x, foe.pos.z - h.pos.z); const k = i % 90; if (k === 5) { G.input.keys.add('KeyF'); G.input.taps.add('KeyF'); } if (k === 45) { G.input.keys.delete('KeyF'); throws++; } });
  // heights, on and off every patch
  let hs = 7, hn = 0, ho = 0, lands = new Set(); const rnd = () => (hs = (hs * 16807) % 2147483647) / 2147483647;
  for (const p of [null, ...(T.patches || [])]) for (let i = 0; i < 40000 / (1 + (T.patches || []).length); i++) { const r = (p ? p.t.half : T.half) * 1.05, x = (p?.cx || 0) + (rnd() * 2 - 1) * r, z = (p?.cz || 0) + (rnd() * 2 - 1) * r, a = T.heightOld(x, z), b = T.heightAt(x, z); hn++; if (!Object.is(a, b)) ho++; lands.add(p); }
  return { S, bad, tufts, fillers, deep: deep.most, touched, routes, talked, throws, foe: !!foe, heights: { asked: hn, other: ho, patches: lands.size - 1 }, fill: P.colliders.filter((c) => c.fill).length, on: B.on };
});
console.log(JSON.stringify(R));
const all = (k) => Object.entries(R.S).filter(([, o]) => o[k]).map(([p, o]) => [p, o[k]]), ok = (k, parts, least) => parts.every((p) => R.S[p]?.[k]?.asked >= least) && all(k).every(([, o]) => !o.other), say = (k) => all(k).map(([p, o]) => `${p} ${o.asked} asked, ${o.other} other`).join('; ');
check('the new way is on', R.on);
check('the ground\'s height: the same number everywhere', R.heights.asked > 30000 && !R.heights.other, JSON.stringify(R.heights));
check('the ground under a figure, its brick and its stair wall: the same', ok('ground', ['walk', 'talk', 'fight'], 1000), say('ground'));
check('the sight lines: the same', ok('sight', ['fight'], 500), say('sight'));
check('the fence on a throw\'s way: the same', ok('fence', ['fight'], 100), say('fence'));
check('the camera\'s things on a line: the same, in the same order', ok('line list', ['walk', 'street talk', 'fight'], 200), say('line list'));
check('the camera\'s things round a spot: the same, in the same order', ok('solid list', ['walk', 'street talk', 'fight'], 100), say('solid list'));
check('no gathering runs inside another, and none touches the other queries\' marks', R.deep === 1 && R.touched === 0, `deepest ${R.deep}, touched ${R.touched}`);
check('what the shadow pass walks: the same, in the same order', ok('shadow walk', ['walk'], 50), say('shadow walk'));
check('the walkers\' routes: the same points and the same cells opened; two at once as one by one', R.routes.asked === 60 && !R.routes.other && R.routes.found > 40 && R.routes.two, JSON.stringify(R.routes));
check('a mooring rope\'s tube: three\'s own numbers', rope.numbers === 302400 && !rope.other, JSON.stringify(rope));
check('the tufts\' lists: the same', R.tufts.lists > 3 && R.tufts.tufts > 100 && !R.tufts.other, JSON.stringify(R.tufts));
check('every filler is off when either solid changes, and on again with it', R.fillers.asked > 500 && !R.fillers.wrong, JSON.stringify(R.fillers));
check('there were two talks and a fight', R.talked.street > 60 && R.talked.room > 60 && R.throws >= 10 && R.foe, `talked ${R.talked.street} and ${R.talked.room} frames, ${R.throws} throws`);
await browser.close(); process.exit(done() ? 1 : 0);
