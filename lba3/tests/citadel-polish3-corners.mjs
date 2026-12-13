// CITADEL-POLISH-3: the stuck sweep's listed corners of 60-75° on Citadel (chapter 1), each judged by walking into it
// with the game's own input (Classic controls: Up held walks where he faces, Left/Right turn, Down backs), from eight
// sides, 1.4 m out. Where he comes to rest within 0.8 m of the corner, each way out is tried from that rest: a turn of
// 30°, 60° and 90° either way (Left/Right held until turned) then Up for 1.5 s, and Down for 1.5 s. Freed: 0.8 m away.
//   HOLDS   from some side, no turn up to 60° either way frees him (he must turn right round or back out)
//   SNAGS   from some side a 30° turn does not free him, a 60° one does
//   FREE    every side: a 30° turn frees him (or he never comes to rest in it)
// CORNERS='x,z,y;...' other spots; QUERY=citadelpolish2=old the old build. Automated runtime only (SwiftShader).
// SERVE=1 node tests/citadel-polish3-corners.mjs
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { check } = checker();
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const DEF = '-32.77,4.45,2.3;-31.58,19.57,2.3;-66.55,44.1,2.3;-56.86,51.63,2.3;-42.93,60.74,2.3;-64.33,-72.16,15.93;-87.23,-51.81,13.59;-117.5,-63,13.75;-120.45,-62.48,12.61;-13.5,33.43,2.33;-104.4,84.13,4.97;-100.78,34.95,2.31';
const CORNERS = (process.env.CORNERS || DEF).split(';').filter(Boolean).map((s) => s.split(',').map(Number));
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, Q);
await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(process.env.SAVE || 'base-01'));
await open(page, Q);
await page.click('[data-act="continue"]', { timeout: 60000 });
await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
await ev(() => { const G = game; G.testFreeze = true; G.settings.controls = 'classic'; G.settings.autoControls = 'off'; G.applySettings(); if (G.room) G.exitRoom({ x: -36, z: -10, a: 0 }, true, true); G.step(0.5); P.settle(); });
const rows = [];
for (const [cx, cz, cy] of CORNERS) {
  const r = await ev(({ cx, cz, cy }) => { const G = game, h = G.hero, PH = G.physics, I = G.input, f = (v) => +(+v).toFixed(2);
    const put = (x, z, y, a) => { if (G.state !== 'play') P.settle(); h.pos.set(x, y, z); h.angle = a; h.vy = 0; if (h.vel) h.vel.set?.(0, 0, 0); h.sync?.(); G.step(1 / 30); };
    const hold = (key, n) => { I.keys.add(key); for (let i = 0; i < n; i++) G.step(1 / 30); I.keys.delete(key); G.step(1 / 30); };
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const turn = (key, deg) => { const a0 = h.angle; I.keys.add(key); for (let i = 0; i < 90 && Math.abs(wrap(h.angle - a0)) < deg * Math.PI / 180; i++) G.step(1 / 30); I.keys.delete(key); G.step(1 / 30); return Math.abs(wrap(h.angle - a0)) * 180 / Math.PI; };
    const sides = [];
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; let sx, sz, sy, ok = false;
      // (the start: 1.4 m out, or 1.0 or 1.9 m where something stands there; on the corner's own level)
      for (const d of [1.4, 1.0, 1.9]) { sx = cx + Math.sin(a) * d; sz = cz + Math.cos(a) * d; sy = PH.groundAt(sx, sz, cy + 0.7); if (Number.isFinite(sy) && Math.abs(sy - cy) <= 0.7 && !PH.blockedAt(sx, sz, sy, 0.4)) { ok = true; break; } }
      if (!ok) { sides.push({ k, skip: 'no start' }); continue; }
      put(sx, sz, sy, a + Math.PI); hold('ArrowUp', 75);
      if (G.state !== 'play') { sides.push({ k, skip: 'state ' + G.state }); P.settle(); continue; }
      const rest = { x: h.pos.x, y: h.pos.y, z: h.pos.z, a: h.angle }, dC = Math.hypot(rest.x - cx, rest.z - cz), went = Math.hypot(rest.x - sx, rest.z - sz);
      if (went < 0.05) { sides.push({ k, skip: 'did not move', at: [f(rest.x), f(rest.z)] }); continue; }
      if (dC > 0.8 || went > 2.6) { sides.push({ k, at: [f(rest.x), f(rest.z)], dC: f(dC), went: f(went), through: true }); continue; }
      const out = {}; let turned = 0;
      for (const [nm, key, deg] of [['L30', 'ArrowLeft', 30], ['R30', 'ArrowRight', 30], ['L60', 'ArrowLeft', 60], ['R60', 'ArrowRight', 60], ['L90', 'ArrowLeft', 90], ['R90', 'ArrowRight', 90], ['back', null, 0]]) {
        put(rest.x, rest.z, rest.y, rest.a);
        if (key) { turned = Math.max(turned, turn(key, deg)); hold('ArrowUp', 45); } else hold('ArrowDown', 45);
        out[nm] = f(Math.hypot(h.pos.x - rest.x, h.pos.z - rest.z)); }
      sides.push({ k, at: [f(rest.x), f(rest.z)], dC: f(dC), out, turned: f(turned) }); }
    return { c: [cx, cz, cy], sides }; }, { cx, cz, cy });
  const got = r.sides.filter((s) => s.out), F = 0.8;
  const holds = got.filter((s) => ['L30', 'R30', 'L60', 'R60'].every((n) => s.out[n] < F)), snags = got.filter((s) => s.out.L30 < F && s.out.R30 < F && !holds.includes(s));
  const noWay = got.filter((s) => Object.values(s.out).every((v) => v < F));
  r.verdict = noWay.length ? 'TRAPS' : holds.length ? 'HOLDS' : snags.length ? 'SNAGS' : 'FREE';
  rows.push(r);
  console.log(`CORNER ${r.c.join(', ')}: ${r.verdict} (rested in it from ${got.length} of 8 sides, ${r.sides.filter((s) => s.through).length} walked past, ${r.sides.filter((s) => s.skip).length} no start: ${[...new Set(r.sides.filter((s) => s.skip).map((s) => s.skip))].join('/')}; holds ${holds.length}, snags ${snags.length})` + [...holds, ...snags].slice(0, 3).map((s) => ` side${s.k}@${s.at}:${JSON.stringify(s.out)}`).join(''));
}
const OUT = process.env.REPORT; if (OUT) fs.writeFileSync(OUT, JSON.stringify(rows, null, 1));
check('the Left/Right keys turned him in the escapes (the input is live)', rows.some((r) => r.sides.some((s) => s.turned >= 29)) || rows.every((r) => r.sides.every((s) => !s.out)), null);
check('no corner traps him (some key always takes him 0.8 m away)', rows.every((r) => r.verdict !== 'TRAPS'), rows.filter((r) => r.verdict === 'TRAPS').map((r) => r.c));
check(process.env.ALLOW_HOLDS ? 'INFO corners that hold him listed' : 'no corner holds him against every turn up to 60°', !!process.env.ALLOW_HOLDS || rows.every((r) => r.verdict !== 'HOLDS'), rows.filter((r) => r.verdict === 'HOLDS').map((r) => r.c));
await browser.close();
done();
