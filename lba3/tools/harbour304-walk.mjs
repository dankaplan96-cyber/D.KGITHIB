// HARBOUR-304: walks by the keyboard's Normal walk (fake input, Classic: Up walks where he faces) from given spots and
// headings, for SECS s; where he ends and how far he got. WALKS='[[x,z,angle],...]'. SERVE=1 node tools/harbour304-walk.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const W = JSON.parse(process.env.WALKS || '[]'), SECS = +(process.env.SECS || 3);
const { browser, page, context } = await launch({ width: 640, height: 360 });
if (process.env.EXTRA) await context.addInitScript((e) => { window.__extra = JSON.parse(e); }, process.env.EXTRA);
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.settings.controls = 'classic'; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/stucksweep.js', import.meta.url)) });
const r = await ev(([W, SECS]) => {
  SW.enter('citadel');
  if (window.__extra) for (const c of window.__extra) game.physics.add(c);
  window.__steep = [[-117.3, 53.15], [-117.3, 53.0], [-116, 53.15], [-116, 53.05]].map(([x, z]) => [x, z, !!game.physics.steepAt(x, z, 1.9)]);
  const G = game, PH = G.physics, H = G.hero, DT = 1 / 30, out = [];
  const fake = { mv: { x: 0, y: 1 }, move() { return this.mv; }, down() { return false; }, pressed() { return false; }, padAction: false, lastDevice: 'keyboard' };
  for (const [x, z, a] of W) {
    const y = PH.groundAt(x, z, 2.6);
    H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion(); H.vy = 0; H.onGround = true; H.rescue = null; H.stuckAt = null; H.behaviour = 'normal';
    const path = [];
    for (let t = 0; t < SECS; t += DT) { H.update(DT, fake); if (Math.round(t / DT) % 15 === 0) path.push([+H.pos.x.toFixed(2), +H.pos.z.toFixed(2)]); }
    const blockers = PH.near(H.pos.x, H.pos.z).filter((c) => c.enabled !== false && PH.stops?.(c, H.pos.y) && PH._inside(c, H.pos.x + Math.sin(H.angle) * 0.5, H.pos.z + Math.cos(H.angle) * 0.5, 0.35)).map((c) => ({ x: +c.x.toFixed(2), z: +c.z.toFixed(2), hw: c.hw, hd: c.hd, r: c.r, top: c.top, f: Object.keys(c).filter((k) => c[k] === true).join(',') }));
    out.push({ from: [x, z, +a.toFixed(2)], to: [+H.pos.x.toFixed(2), +H.pos.y.toFixed(2), +H.pos.z.toFixed(2)], got: +Math.hypot(H.pos.x - x, H.pos.z - z).toFixed(2), path, blockers });
  }
  return out;
}, [W, SECS]);
for (const o of r) console.log(JSON.stringify(o));
console.log('steep', JSON.stringify(await ev(() => window.__steep)));
await browser.close();
