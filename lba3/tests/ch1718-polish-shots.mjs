// CH1718-POLISH (tests/ch1416-polish-shots.mjs for chapters 17-18): the game camera's view at named spots of one scene in one story state (a campaign fixture loaded by
// Continue; Twinsen put at the spot, facing `a`, the follow camera settled), for the before/after sheets
// (tools/ch1718-polish-sheet.py), and what E offers there.
// SAVE=<fixture> (default staged-c17-mid; the staged fixtures of tests/ch1718-fixtures.mjs); SCENE=<room or region id | citadel> (default: where the save is);
// HOME=1: the epilogue's free roam staged by its flags over the save (no fixture has it);
// SPOTS='name:x,z,a[,y[,zoom[,tx,tz[,ty]]]];...' (y NaN: the ground; zoom: the camera moved that share of the way to him or
// to tx,tz (at height ty), looking at it); OUT=<dir under captures/ch1718-polish> (default 'shots'); TAG=<suffix>;
// QUERY=ch1718polish=old; NAMES=1 prints the chapter's named places (stations, landings, doors) in world metres;
// DUMP='x,z,r;...' the solids near a point; FLAGS='{"k":1}' set over the save's. Automated runtime only (SwiftShader).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = fileURLToPath(new URL('../captures/ch1718-polish/' + (process.env.OUT || 'shots') + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker();
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const SAVE = process.env.SAVE || 'staged-c17-mid', TAG = process.env.TAG || '', SCENE = process.env.SCENE || null;
const SPOTS = (process.env.SPOTS || '').split(';').filter(Boolean).map((s) => { const [nm, v] = s.split(':'); const [x, z, a, y, zoom, tx, tz, ty] = v.split(',').map(Number); return { nm, x, z, a, y, zoom, tx, tz, ty }; });
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, Q);
await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(SAVE));
await open(page, Q);
await page.click('[data-act="continue"]', { timeout: 60000 });
await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
const head = await ev(({ scene, home, flags }) => { const G = game, S = G.story; G.testFreeze = true; P.settle(); G.step(0.5); P.settle();
  if (home) { const i = S.chapters.findIndex((c) => c.key === 'home'); Object.assign(G.flags, { c3_done: true, ep_dinner: true, chapter: i, chapterKey: 'home' }); S.applyFlags(); }
  if (flags) { Object.assign(G.flags, flags); S.applyFlags(); }
  if (scene === 'citadel') { if (G.room) G.exitRoom({ x: G.world.well.x + 5, z: G.world.well.z + 5 }, true, true); }
  else if (scene) { G.regions.ensure(scene, 'shots'); if (G.room?.id !== scene) G.enterRoom(scene, null, true, true); }
  S.refreshCast?.(); S.cur?.setupRoom?.(); G.step(0.4); P.settle(); G.step(0.4); P.settle();
  return { key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', state: G.state }; }, { scene: SCENE, home: !!process.env.HOME1 || process.env.HOME === '1', flags: process.env.FLAGS ? JSON.parse(process.env.FLAGS) : null });
console.log('HEAD', JSON.stringify(head));
check('the save loads into the scene, in play', head.state === 'play' && (!SCENE || head.room === SCENE), head);
if (process.env.NAMES) console.log('NAMES', JSON.stringify(await ev(async () => { const G = game, S = G.story, C = S.cur, f = (v) => +(+v).toFixed(2), p = (o) => (o && Number.isFinite(o.x) ? [f(o.x), f(o.z), ...(Number.isFinite(o.a) ? [f(o.a)] : [])] : null);
  const out = { W: {}, room: {} }, W = G.world, R = G.room;
  for (const k of ['well', 'station', 'lighthouse', 'spaceport', 'depot']) if (W[k]) out.W[k] = p(W[k]) || Object.keys(W[k]).slice(0, 30);
  const isl = await import('/src/game/island.js'); out.SHAFT_TOP = p(isl.SHAFT_TOP);
  if (R) for (const k of Object.keys(R)) { const v = R[k]; if (v && typeof v === 'object' && Number.isFinite(v.x) && Number.isFinite(v.z)) out.room[k] = p(v); else if (v && typeof v === 'object' && !Array.isArray(v) && !v.isObject3D && k !== 'group') { const sub = {}; for (const j of Object.keys(v).slice(0, 40)) if (v[j] && Number.isFinite(v[j].x) && Number.isFinite(v[j].z)) sub[j] = p(v[j]); if (Object.keys(sub).length) out.room[k] = sub; } }
  try { out.landing = Object.fromEntries(['citadel', 'desert', 'hamalayi', 'zeelich'].map((r) => { try { return [r, p(C.landing(r))]; } catch { return [r, null]; } })); } catch { /* */ }
  out.npcs = G.npcs.filter((n) => n.present).map((n) => [n.def.id, f(n.pos.x), f(n.pos.z), f(n.pos.y)]).filter(([, x, z]) => Math.hypot(x - G.hero.pos.x, z - G.hero.pos.z) < 400);
  return out; })));
if (process.env.EVAL) console.log('EVAL', JSON.stringify(await ev(new Function('return (' + process.env.EVAL + ')'))));   // EVAL='<expression>': printed (a probe)
const rows = [];
for (const s of SPOTS) {
  const r = await ev((s) => { const G = game, h = G.hero, PH = G.physics; G.doorCool = 99;
    const y = PH.groundAt(s.x, s.z, Number.isFinite(s.y) ? s.y + 1.2 : (G.room && !G.room.outdoor ? h.pos.y + 1.5 : 80));
    h.pos.set(s.x, y, s.z); h.angle = s.a; h.vy = 0; h.onGround = true; h.resetMotion?.(); G.camRig.snap?.();
    for (let i = 0; i < 12; i++) G.step(0.25); G.doorCool = 99; for (let i = 0; i < 20; i++) G.frame(1 / 30, false); G.perf?.beginFrame?.(); G.frame(1 / 30, true);
    if (s.zoom > 0) { const c = G.camera, t = Number.isFinite(s.tx) ? { x: s.tx, y: Number.isFinite(s.ty) ? s.ty : PH.groundAt(s.tx, s.tz, h.pos.y + 1.5) + 0.8, z: s.tz } : { x: h.pos.x, y: h.pos.y + 1, z: h.pos.z };
      c.position.set(c.position.x + (t.x - c.position.x) * s.zoom, c.position.y + (t.y - c.position.y) * s.zoom, c.position.z + (t.z - c.position.z) * s.zoom); c.lookAt(t.x, t.y, t.z); c.updateMatrixWorld(true); G.renderer.render(); }
    const it = G.findInteractable();
    return { nm: s.nm, at: [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2), +h.pos.y.toFixed(2)], prompt: it ? { kind: it.kind, id: it.id ?? it.npc?.def?.id ?? null, label: it.label } : null, state: G.state, room: G.room?.id ?? 'citadel' };
  }, s);
  await page.screenshot({ path: path.join(OUT, `${s.nm}${TAG}.png`), timeout: 120000 });
  rows.push(r); console.log('SPOT', JSON.stringify(r));
}
for (const q of (process.env.DUMP || '').split(';').filter(Boolean)) { const [x, z, r] = q.split(',').map(Number);
  console.log('DUMP', q, JSON.stringify(await ev(({ x, z, r }) => { const PH = game.physics, f = (v) => +(+v).toFixed(2); const seen = new Set(), out = [];
    for (let i = -r; i <= r; i += 1) for (let j = -r; j <= r; j += 1) for (const c of PH.near(x + i, z + j)) { if (seen.has(c) || Math.hypot(c.x - x, c.z - z) > r + 1) continue; seen.add(c);
      out.push({ t: c.type, x: f(c.x), z: f(c.z), ...(c.type === 'cyl' ? { r: f(c.r) } : { hw: f(c.hw), hd: f(c.hd), rot: f(c.rot || 0) }), top: f(c.top), bot: c.bottom == null ? null : f(c.bottom), on: c.enabled !== false, flags: Object.keys(c).filter((k) => c[k] === true).join(',') }); }
    return { ground: f(PH.groundAt(x, z, 80)), hero: f(game.hero.pos.y), solids: out }; }, { x, z, r }))); }
check('every spot taken in play, in the scene', rows.every((r) => r.state === 'play' && (!SCENE || r.room === SCENE)), rows.filter((r) => r.state !== 'play'));
await browser.close();
done();
