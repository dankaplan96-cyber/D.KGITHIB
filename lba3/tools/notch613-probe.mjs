// NOTCH-613: what stands at a listed notch. For each [area, x, z]: every collider within R m (default 1.6), with its
// size, top, flags and the source line that added it (physics.add wrapped before the area is built).
//   SERVE=1 PTS='[["well",1077.9,-6.75],…]' [R=1.6] [QS='&notch613=old'] [SAVE=base-13] node tools/notch613-probe.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const PTS = JSON.parse(process.env.PTS || '[]');
const R = +process.env.R || 1.6;
const LINES = JSON.parse(process.env.LINES || '[]');
const QS = process.env.QS || '';
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
// (physics.add wrapped as soon as the game exists: the areas built at the start are traced too)
await page.addInitScript(() => {
  let g;
  const wrap = (PH) => { if (!PH || PH.__wrapped) return; PH.__wrapped = true; const add = PH.add.bind(PH); PH.add = (c) => { const r = add(c); try { (r || c).__src = new Error().stack.split('\n').slice(2, 7).map((s) => s.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '').replace(/\?[^:]*/, '')).join(' < '); } catch { /* */ } return r; }; };
  Object.defineProperty(window, 'game', { configurable: true, get() { return g; }, set(v) { g = v; try { wrap(v?.physics); } catch { /* */ } } });
});
if (process.env.DBG) { await page.addInitScript((k) => { globalThis[k] = true; }, process.env.DBG); page.on('console', (m) => { if (/^[A-Z]{4,}\s/.test(m.text())) console.log(m.text()); }); }
await open(page, '?nocine' + QS);
if (process.env.SAVE) {
  const v = JSON.parse(fs.readFileSync(`tests/fixtures/campaign/${process.env.SAVE}.save.json`, 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await ev((v) => localStorage.setItem('lba3_save_v1', v), v);
  await open(page, '?nocine' + QS);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans, null, { timeout: 600000 });
} else {
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
}
await ev(() => {
  game.testFreeze = true;
});
const areas = [...new Set([...PTS, ...LINES].map((p) => p[0]))];
for (const id of areas) {
  if (id !== 'citadel') await ev((id) => game.regions.buildAsync([id], 'probe'), id).catch((e) => console.log(id, 'build', e.message.slice(0, 100)));
  const out = await ev(({ id, pts, R, lines }) => {
    const G = game, PH = G.physics;
    if (id === 'citadel') { if (G.room) G.exitRoom({ x: G.world.well.x + 4, z: G.world.well.z + 4 }, true, true); }
    else { G.regions.ensure(id, 'probe'); G.enterRoom(id, null, true, true); }
    G.doorCool = 999; G.step(0.2);
    const o = [];
    for (const [, x, z] of pts) {
      const y = PH.groundAt(x, z, (pts.find((p) => p[1] === x)[3] ?? 50));
      o.push(`== ${id} (${x}, ${z}) ground ${y?.toFixed?.(2)}`);
      for (const c of PH.colliders) {
        if (c.enabled === false) continue;
        const d = Math.hypot(c.x - x, c.z - z) - (c.type === 'cyl' ? c.r : Math.hypot(c.hw, c.hd));
        if (d > R) continue;
        const flags = Object.keys(c).filter((k) => c[k] === true).join(',');
        o.push(`  ${c.type === 'box' ? `box ${c.hw.toFixed(2)}x${c.hd.toFixed(2)} rot ${(c.rot || 0).toFixed(2)}` : `cyl r${c.r.toFixed(2)}`} @${c.x.toFixed(2)},${c.z.toFixed(2)} top ${c.top?.toFixed?.(2)} bot ${c.bottom?.toFixed?.(2) ?? '-'} [${flags}] ${c.__src || '(built before the wrap)'}`);
      }
    }
    // LINES: the ground under a line, every 0.25 m, read from y0 + 3 down ([area, x0, z0, x1, z1, y0])
    for (const [lid, x0, z0, x1, z1, y0] of lines) {
      if (lid !== id) continue;
      const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.25), row = [];
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; const y = PH.groundAt(x, z, y0 + 3); row.push(`${x.toFixed(2)},${z.toFixed(2)}:${Number.isFinite(y) ? y.toFixed(2) : y}`); }
      o.push(`-- line ${lid} ${row.join(' ')}`);
    }
    return o;
  }, { id, pts: PTS.filter((p) => p[0] === id), R, lines: LINES });
  console.log(out.join('\n'));
}
await browser.close();
