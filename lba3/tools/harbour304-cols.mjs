// HARBOUR-304: the colliders in a box of the harbour (AREA=x0,x1,z0,z1), with their flags. SERVE=1 node tools/harbour304-cols.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const [x0, x1, z0, z1] = (process.env.AREA || '-122,-104,46,60').split(',').map(Number);
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/stucksweep.js', import.meta.url)) });
const r = await ev(([x0, x1, z0, z1]) => {
  SW.enter('citadel');
  const PH = game.physics;
  return PH.colliders.filter((c) => c.x > x0 && c.x < x1 && c.z > z0 && c.z < z1).map((c) => ({ t: c.type, x: +c.x.toFixed(2), z: +c.z.toFixed(2), hw: c.hw && +c.hw.toFixed(2), hd: c.hd && +c.hd.toFixed(2), r: c.r && +c.r.toFixed(2), top: +(+c.top).toFixed(2), bottom: c.bottom != null ? +(+c.bottom).toFixed(2) : null, rot: c.rot && +c.rot.toFixed(2), f: Object.keys(c).filter((k) => c[k] === true || (typeof c[k] === 'string' && k !== 'type')).map((k) => c[k] === true ? k : k + '=' + c[k]).join(','), on: c.enabled !== false && !c.off }));
}, [x0, x1, z0, z1]);
for (const c of r) console.log(JSON.stringify(c));
const g = await ev(([x0, x1, z0, z1]) => { const PH = game.physics, rows = []; for (let z = z1; z >= z0; z -= 1) { let s = ''; for (let x = x0; x <= x1; x += 0.5) { const h = PH.groundAt(x, z, 6); s += h < 0.5 ? '~' : h < 1.5 ? '1' : h < 2.0 ? '2' : h < 2.5 ? '3' : '#'; } rows.push(z.toFixed(0).padStart(4) + ' ' + s); } return rows; }, [x0, x1, z0, z1]);
console.log(g.join('\n'));
await browser.close();
