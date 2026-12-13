// HAMA-POLISH-1: the game camera's view at named spots of the Hamalayi (Twinsen put at the spot, facing `a`, the follow
// camera settled), for the audit and the before/after sheet (tools/hama-polish1-sheet.py), and what E offers there.
// STATE=<c6-land|c6-trip1|c6-up|c7-start|c7-lit|c7-vent> (default c6-trip1); OUT=<dir under captures/hama-polish1> (default
// 'shots'); QUERY=hamapolish1=old; SPOTS='name:x,z,a[,y];...' local Hamalayi metres (y: the floor under that height);
// TAG=<suffix of each file>; DUMP='x,z,r;...' the solids near a point. Automated runtime only (SwiftShader).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = fileURLToPath(new URL('../captures/hama-polish1/' + (process.env.OUT || 'shots') + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker();
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const VENT7 = { c7_started: true, c7_keeper: true, c7_ice: true, c7_mirrors: true, c7_lit: true, c7_sendell: true, c7_scope: true, c7_droneDown: true, c7_vent: true };
const ALL = { 'c6-land': ['base-09', null], 'c6-trip1': ['base-09-trip1', null], 'c6-up': ['new-09-top', null], 'c7-start': ['base-10', null], 'c7-lit': ['new-10-lit', null], 'c7-vent': ['base-10', VENT7] };
const ST = process.env.STATE || 'c6-trip1', TAG = process.env.TAG || '';
const DEF = 'landing:4,84,3.14;bridge:-6,49,3.14;riverE:30,43,1.57;square:-6,12,3.14;liftfoot:24,-18,3.14;lifttop:24,-30,0;gate:34,-38,3.14;yard:34,-41,0;camp:52,-38,1.57;obsdoor:-18,-70,-1.57;shutter:-12.6,-57,3.14;vent:-46,-44,-2.4;basin:-40,-36,-1.57';
const SPOTS = (process.env.SPOTS || DEF).split(';').filter(Boolean).map((s) => { const [nm, v] = s.split(':'); const [x, z, a, y] = v.split(',').map(Number); return { nm, x, z, a, y }; });
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const [fx, flags] = ALL[ST];
await open(page, Q);
await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(fx));
await open(page, Q);
await page.click('[data-act="continue"]', { timeout: 60000 });
await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
await ev((flags) => { const G = game; P.settle(); if (flags) { Object.assign(G.flags, flags); G.story.applyFlags(); G.step(0.3); P.settle(); } G.testFreeze = true; G.step(0.5); P.settle(); }, flags);
const rows = [];
for (const s of SPOTS) {
  const r = await ev((s) => { const G = game, h = G.hero, PH = G.physics, X = s.x + 4300;
    if (G.room?.id !== 'hamalayi') { G.regions.ensure('hamalayi', 'shots'); G.enterRoom('hamalayi', { x: X, z: s.z, a: s.a }, true, true); }
    h.pos.set(X, PH.groundAt(X, s.z, Number.isFinite(s.y) ? s.y + 1.2 : 80), s.z); h.angle = s.a; h.vy = 0; h.sync?.(); G.camRig?.snap?.();
    for (let i = 0; i < 12; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false); G.perf?.beginFrame?.(); G.frame(1 / 30, true);
    const it = G.findInteractable();
    return { nm: s.nm, at: [+(h.pos.x - 4300).toFixed(2), +h.pos.z.toFixed(2), +h.pos.y.toFixed(2)], prompt: it ? { kind: it.kind, id: it.id ?? it.npc?.def?.id ?? null, label: it.label } : null, state: G.state, room: G.room?.id ?? null };
  }, s);
  await page.screenshot({ path: path.join(OUT, `${s.nm}-${ST}${TAG}.png`), timeout: 120000 });
  rows.push(r); console.log('SPOT', JSON.stringify(r));
}
for (const q of (process.env.DUMP || '').split(';').filter(Boolean)) { const [x, z, r] = q.split(',').map(Number);
  console.log('DUMP', q, JSON.stringify(await ev(({ x, z, r }) => { const PH = game.physics, f = (v) => +(+v).toFixed(2); const X = x + 4300, seen = new Set(), out = [];
    for (let i = -r; i <= r; i += 1) for (let j = -r; j <= r; j += 1) for (const c of PH.near(X + i, z + j)) { if (seen.has(c) || Math.hypot(c.x - X, c.z - z) > r + 1) continue; seen.add(c);
      out.push({ t: c.type, x: f(c.x - 4300), z: f(c.z), ...(c.type === 'cyl' ? { r: f(c.r) } : { hw: f(c.hw), hd: f(c.hd), rot: f(c.rot || 0) }), top: f(c.top), on: c.enabled !== false, flags: Object.keys(c).filter((k) => c[k] === true) }); }
    return { ground: f(PH.groundAt(X, z, 60)), solids: out }; }, { x, z, r }))); }
fs.writeFileSync(path.join(OUT, `spots-${ST}${TAG}.json`), JSON.stringify(rows, null, 1));
check('every spot taken in the Hamalayi in play', rows.every((r) => r.room === 'hamalayi' && r.state === 'play'), rows.filter((r) => r.room !== 'hamalayi' || r.state !== 'play'));
await browser.close();
done();
