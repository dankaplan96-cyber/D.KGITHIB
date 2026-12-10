// probe: the Otringal yard plank's shore end, colliders round the wedge, and SW.probe at it
const ROOT = new URL('../../../tests/', import.meta.url).pathname;
const { launch, open } = await import(ROOT + 'lib/boot.mjs');
const QS = process.env.QS || '';
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.settings.controls = 'classic'; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: ROOT + 'lib/stucksweep.js' });
await ev(() => game.regions.buildAsync(['isle_otringal'], 'probe'));
const X = +(process.env.X || 1918.43), Z = +(process.env.Z || 1846);
const r = await ev(([X, Z]) => {
  SW.enter('isle_otringal');
  const PH = game.physics, out = [];
  for (const c of PH.colliders) {
    if (!c.enabled && c.enabled !== undefined) continue;
    const d = Math.hypot(c.x - X, c.z - Z);
    if (d > 2.2) continue;
    const o = { type: c.type, x: +c.x.toFixed(2), z: +c.z.toFixed(2), top: +c.top?.toFixed(2), bottom: c.bottom != null ? +c.bottom.toFixed(2) : null, d: +d.toFixed(2) };
    if (c.type === 'box') Object.assign(o, { hw: +c.hw.toFixed(2), hd: +c.hd.toFixed(2), rot: +(c.rot || 0).toFixed(3) });
    else o.r = +c.r.toFixed(2);
    for (const k of ['fill', 'noStand', 'block', 'seeThrough', 'stair', 'plank613', 'brink', 'off', 'slot']) if (c[k]) o[k] = c[k] === true ? 1 : c[k];
    if (c.par) o.par = c.par.map((q) => `${q.type} @${q.x.toFixed(2)},${q.z.toFixed(2)} top ${q.top.toFixed(2)}${q.plank613 ? ' plank:' + q.plank613 : ''}${q.hw ? ' hw' + q.hw.toFixed(2) + ' hd' + q.hd.toFixed(2) : ' r' + q.r}`);
    out.push(o);
  }
  const far = game.story?.chapters ? null : null;
  const g = (x, z) => +PH.groundAt(x, z, 60).toFixed(2);
  const prof = []; for (let s = -1; s <= 2.01; s += 0.25) prof.push([+(1918.3 + s).toFixed(2), g(1918.3 + s, 1845.23), g(1918.3 + s, 1846.0)]);
  return { cols: out.sort((a, b) => a.d - b.d), prof };
}, [X, Z]);
console.log(JSON.stringify(r.cols, null, 0).replace(/\},\{/g, '},\n{'));
console.log('ground x, z=1845.23 (rail line), z=1846.0:', JSON.stringify(r.prof));
const pr = await ev(([X, Z]) => SW.probe('isle_otringal', [[X, Z]]), [X, Z]);
console.log('probe', JSON.stringify(pr));
const po = await ev(([X, Z]) => SW.probe('isle_otringal', [[X, Z]], { off: true }), [X, Z]);
console.log('probe fills off', JSON.stringify(po));
await browser.close();
