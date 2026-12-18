// BANK-512 (GEN-323 plan P-D; FEEDBACK-REGISTRY row 100): no bank of drawn ground stands in front of a wall face, in
// any outdoor area. Visits Citadel and every outdoor region (the list is the game's own: regions.centreOf(id).outdoor),
// and scans each with tests/lib/bankface.js: every drawn static, textured, upright face over the terrain, sampled every
// 0.1 m; a sample hidden by a thin, steep skin of drawn ground in front of it is a bank (see bankface.js for the rule).
// Also: no two surfaces in one place (a bank drawn twice: they flicker) and no terrain triangle taken out with nothing in
// its place (a hole), and the masonry costs no draw call of its own. Plain-colour faces set in the ground (the
// Desert's School mask in its rock wall) are listed, not judged.
//   SERVE=1 node tests/bank-face.mjs                     (PASS: no bank, no fight, no hole)
//   SERVE=1 QS='&bank512=old' node tests/bank-face.mjs   (the geometry as before BANK-512: FAILs, a bank per area listed)
//   ONLY=desert,isle_platform   N=<hits listed per area, 8>
import { launch, open, checker, done } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check } = checker();
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(0.5); });
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/bankface.js', import.meta.url)) });
const all = await ev(() => ['citadel', ...game.regions.of.keys()].filter((id) => id === 'citadel' || !!game.regions.centreOf(id)?.outdoor));
const only = process.env.ONLY ? process.env.ONLY.split(',') : all;
const N = +(process.env.N || 8);
const rows = [];
for (const id of only) {
  const t = Date.now();
  const r = await ev(async (id) => {
    const G = game;
    if (id === 'citadel') { if (G.room) G.exitRoom({ x: G.world.well.x + 4, z: G.world.well.z + 4 }, true, true); }
    else { G.regions.ensure(id, 'bank'); G.enterRoom(id, null, true, true); }
    G.doorCool = 999; G.step(0.2);
    const r = await BF.scan({});
    // (the masonry's own meshes: each must sit in a draw batch, never drawn on its own)
    let own = 0, batched = 0; (G.room?.group || G.world.root).parent.traverse((o) => { if (o.name === 'bank512') { own++; if (o.userData.drawBatched) batched++; } });
    const L = (await import('/src/engine/bank512.js')).BANK_LOG.filter((q) => q.area === id).pop() || null;
    return { census: r.census, hits: r.hits, plain: r.plain, small: r.small || [], fights: r.fights, holes: r.holes, own, batched, log: L && { ms: L.ms, faces: L.faces, tris: L.tris, appended: L.appended, meshes: L.meshes, extra: L.extra, hidden: L.hidden } };
  }, id);
  const s = ((Date.now() - t) / 1000).toFixed(0);
  const c = r.census;
  const what = !c.terrains ? 'no terrain' : !c.faces ? 'no face over the terrain' : `${c.faces} faces, ${c.samples} samples`;
  console.log(`${id}: ${what}; banks ${r.hits.length}, plain-colour ${r.plain.length}, small-face ${r.small.length}, fights ${r.fights.length}, holes ${r.holes.length}; masonry ${JSON.stringify(r.log)} (${s} s)`);
  for (const h of r.hits.slice(0, N)) console.log('   bank', JSON.stringify(h));
  for (const h of r.plain.slice(0, 3)) console.log('   plain', JSON.stringify(h));
  for (const h of r.small.slice(0, 3)) console.log("   small", JSON.stringify(h));
  for (const h of r.fights.slice(0, 3)) console.log('   fight', JSON.stringify(h));
  for (const h of r.holes.slice(0, 3)) console.log('   hole', JSON.stringify(h));
  rows.push([id, r.hits.length, r.fights.length, r.holes.length]);
  check(`${id}: no bank of ground in front of a wall face`, r.hits.length === 0, r.hits.slice(0, 3));
  check(`${id}: no surface lying in the drawn ground (flicker)`, r.fights.length === 0, r.fights.slice(0, 3));
  check(`${id}: no terrain triangle taken out with nothing in its place`, r.holes.length === 0, r.holes.slice(0, 3));
  check(`${id}: the masonry adds no draw call (appended, or in a draw batch)`, (r.log?.extra || 0) === 0 && r.batched === r.own, { own: r.own, batched: r.batched, extra: r.log?.extra });
}
console.log('--- per area: banks / fights / holes');
for (const [id, h, f, o] of rows) console.log(`${id.padEnd(18)} ${h} / ${f} / ${o}`);
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
