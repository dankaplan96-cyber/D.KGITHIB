// CITADEL-POLISH-1: the game camera's view at named spots of Citadel Island (Twinsen put at the spot, facing `a`, the
// follow camera settled), for the before/after sheets (tools/citadel-polish1-sheet.py), and what E offers there.
// CH=<chapter 1|2|8|10> (default 1); OUT=<dir under captures/citadel-polish1> (default 'shots'); QUERY=citadelpolish1=old;
// SPOTS='name:x,z,a[,y[,zoom[,tx,tz]]];...' (y NaN: the ground) (default: the list below); TAG=<suffix of each file>. Automated runtime only (SwiftShader).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = fileURLToPath(new URL('../captures/citadel-polish2/' + (process.env.OUT || 'shots') + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker();
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const FX = { 1: 'base-01', 2: 'base-03', 8: 'base-11', 9: 'base-12' };
const n = +(process.env.CH || 1), TAG = process.env.TAG || '';
const DEF = 'ticket:-88.8,34.5,3.14;bugst:-53.2,-13.4,-1.57;shop:-36.6,-1.1,1.57;pink:-35.0,21.6,1.57;lighthouse:-107.5,97.6,3.14;office:-62.0,11,-1.57;lulu:-47.7,6.2,3.14;brix:-36.4,4.4,3.14;ume:-34.6,46.0,3.14;dov:-3.5,37.4,3.14;rail:-83.6,-82.85,1.57,14.2;crates:7.6,45.0,0.6;tralu:-80.7,-83.4,0,12.9';
const SPOTS = (process.env.SPOTS || DEF).split(';').filter(Boolean).map((s) => { const [nm, v] = s.split(':'); const [x, z, a, y, zoom, tx, tz] = v.split(',').map(Number); return { nm, x, z, a, y, zoom, tx, tz }; });
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const BASE = (() => { const src = fs.readFileSync(path.join(HERE, 'exp-survey.mjs'), 'utf8'); const a = src.indexOf('const BASE = {'), b = src.indexOf('\nconst helpers'); return new Function(src.slice(a, b) + '\nreturn BASE;')(); })();
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, Q);
await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(process.env.SAVE || FX[n === 10 ? 9 : n]));
await open(page, Q);
await page.click('[data-act="continue"]', { timeout: 60000 });
await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
if (n === 10 && !process.env.SAVE) await ev((flags) => { const G = game; P.settle(); G.scene323?.reset(); const i = G.story.chapters.findIndex((x) => x.key === 'throttle');
  for (const k of Object.keys(G.flags)) delete G.flags[k]; Object.assign(G.flags, flags, { exp: 1, chapter: i, chapterKey: 'throttle' });
  G.hero.hasBall = true; G.hero.hasSword = true; G.story.applyFlags(); G.step(0.5); P.settle(); }, BASE);
await ev(() => { const G = game; G.testFreeze = true; if (G.room) G.exitRoom({ x: -36, z: -10, a: 0 }, true, true); G.step(0.5); P.settle(); });
console.log('CP1', JSON.stringify(await ev(() => ({ plates: game.world.cp1?.plates?.map((p) => [p.id, +p.lx.toFixed(2), +p.x.toFixed(2), +p.z.toFixed(2)]) ?? null, heat: game.world.houses.map((h) => [h.id, h.doorLx, h.heat?.map((v) => +v.toFixed(2)), (h.front || []).map((e) => [e.kind, +e.x0.toFixed(2), +e.x1.toFixed(2), +e.y0.toFixed(2), +e.y1.toFixed(2), e.box ? 1 : 0].join(':')).join(' ')]) }))));
// STOCKON=1 (a test hook, not a played state): the ending's delivery by Pippa's stall shown, as story/wave7.js shows it in chapter `home`
if (process.env.STOCKON) await ev(async () => { const W7 = (await import('/src/game/wave7world.js')).W7; W7.stallStock?.setOn(true); W7.stall?.setOn(true); });
const rows = [];
for (const s of SPOTS) {
  const r = await ev((s) => { const G = game, h = G.hero, PH = G.physics;
    G.exitRoom({ x: s.x, z: s.z, a: s.a }, true, true);
    if (Number.isFinite(s.y)) { h.pos.set(s.x, PH.groundAt(s.x, s.z, s.y + 1.2), s.z); h.angle = s.a; h.vy = 0; h.sync?.(); }
    for (let i = 0; i < 12; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false); G.perf?.beginFrame?.(); G.frame(1 / 30, true);
    // zoom (a nearer look for the sheet, the game camera's own direction kept unless a target tx,tz is given): the camera moved that share of the way to him / the target
    if (s.zoom > 0) { const c = G.camera, t = Number.isFinite(s.tx) ? { x: s.tx, y: PH.groundAt(s.tx, s.tz, h.pos.y + 1.5) + 0.8, z: s.tz } : { x: h.pos.x, y: h.pos.y + 1, z: h.pos.z };
      c.position.set(c.position.x + (t.x - c.position.x) * s.zoom, c.position.y + (t.y - c.position.y) * s.zoom, c.position.z + (t.z - c.position.z) * s.zoom); c.lookAt(t.x, t.y, t.z); c.updateMatrixWorld(true); G.renderer.render(); }
    const it = G.findInteractable();
    return { nm: s.nm, at: [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2), +h.pos.y.toFixed(2)], prompt: it ? { kind: it.kind, id: it.id ?? it.npc?.def?.id ?? null, label: it.label } : null, state: G.state, room: G.room?.id ?? 'citadel' };
  }, s);
  await page.screenshot({ path: path.join(OUT, `${s.nm}-ch${n}${TAG}.png`), timeout: 120000 });
  rows.push(r); console.log('SPOT', JSON.stringify(r));
}
// DUMP='x,z,r;...': the solids near a point (for a notch's cause), and the support under it
for (const q of (process.env.DUMP || '').split(';').filter(Boolean)) { const [x, z, r] = q.split(',').map(Number);
  console.log('DUMP', q, JSON.stringify(await ev(({ x, z, r }) => { const PH = game.physics, f = (v) => +(+v).toFixed(2); const seen = new Set(), out = [];
    for (let i = -r; i <= r; i += 1) for (let j = -r; j <= r; j += 1) for (const c of PH.near(x + i, z + j)) { if (seen.has(c) || Math.hypot(c.x - x, c.z - z) > r + 1) continue; seen.add(c);
      out.push({ t: c.type, x: f(c.x), z: f(c.z), ...(c.type === 'cyl' ? { r: f(c.r) } : { hw: f(c.hw), hd: f(c.hd), rot: f(c.rot || 0) }), top: f(c.top), bot: c.bottom == null ? null : f(c.bottom), on: c.enabled !== false, flags: Object.keys(c).filter((k) => c[k] === true).join(',') }); }
    return { ground: f(PH.groundAt(x, z, 40)), solids: out }; }, { x, z, r }))); }
// PROBE='x,z,r;...': the drawn objects near a point: name, ancestors, shown or hidden (for a hidden prop's owner)
for (const q of (process.env.PROBE || '').split(';').filter(Boolean)) { const [x, z, r] = q.split(',').map(Number);
  console.log('PROBE', q, JSON.stringify(await ev(({ x, z, r }) => { const out = [], v = new (game.camera.position.constructor)(); const T = game.world.root.parent || game.world.root;
    T.traverse((o) => { if (!o.isMesh && !o.isGroup) return; o.getWorldPosition(v); if (Math.hypot(v.x - x, v.z - z) > r || o.isInstancedMesh || o.isBatchedMesh) return;
      const chain = []; let vis = true; for (let p = o; p; p = p.parent) { chain.push(p.name || p.type); if (!p.visible) vis = false; }
      out.push({ at: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)], vis, chain: chain.slice(0, 6).join(' < '), kids: o.children.length, ud: Object.keys(o.userData).slice(0, 6).join(',') }); });
    return out.slice(0, 40); }, { x, z, r }))); }
// NAMES='cargoLift,...': where the objects of those names stand in the world
if (process.env.NAMES) console.log('NAMES', JSON.stringify(await ev((ns) => { const out = [], v = new (game.camera.position.constructor)(); const T = game.world.root.parent || game.world.root;
  T.traverse((o) => { if (!ns.some((n) => o.name && o.name.includes(n))) return; o.getWorldPosition(v); o.updateWorldMatrix(true, false); const e = o.matrixWorld.elements; out.push({ name: o.name, at: [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)], m: [e[0], e[2], e[8], e[10], e[12], e[14]].map((q) => +q.toFixed(2)), par: o.parent?.name || o.parent?.type }); });
  return out.slice(0, 30); }, process.env.NAMES.split(','))));
fs.writeFileSync(path.join(OUT, `spots-ch${n}${TAG}.json`), JSON.stringify(rows, null, 1));
check('every spot taken outdoors in play', rows.every((r) => r.room === 'citadel' && r.state === 'play'), rows.filter((r) => r.room !== 'citadel' || r.state !== 'play'));
await browser.close();
done();
