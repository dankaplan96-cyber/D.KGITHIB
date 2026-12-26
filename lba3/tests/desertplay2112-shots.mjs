// DESERTPLAY-2112: pictures of the chapter 4 stops on Desert Island from the follow camera (behind him, then turned
// 90° and 180°). node tests/desertplay2112-shots.mjs <outdir> [names,...]   QUERY=desertplay2112=old  SAVE=base-06
// W=1280 H=720. One browser, the island built as in play (regions.buildAsync). Pictures only, no verdict.
import fs from 'node:fs';
import path from 'node:path';
import { launch, open, menu } from './lib/boot.mjs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.argv[3] ? process.argv[3].split(',') : null;
const Q = process.env.QUERY ? '&' + process.env.QUERY : '';
const W = +(process.env.W || 960), Hh = +(process.env.H || 540);
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: W, height: Hh });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + Q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save((process.env.SAVE || 'base-07-dig') + '.save.json'));
await open(page, '?nocine' + Q); await menu(page, 'continue');
await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test'); });
// [name, x, z, a (radians, the way he faces), turns]  desert-local metres
const SPOTS = JSON.parse(process.env.SPOTS || 'null') || [
  ['01-landing', -82.4, -50.0, Math.PI],
  ['02-board', -83.0, -70.6, 0],
  ['03-quay-n', -66.0, -69.8, -Math.PI / 2],
  ['04-plaza', -58.0, -74.0, 0],
  ['05-port-ludo', -59.5, -33.6, Math.PI],
  ['06-square', -49.0, -25.0, Math.PI],
  ['07-bazaar', -51.1, -31.2, Math.PI],
  ['08-cafe', -65.6, -1.6, Math.PI],
  ['09-lane-end', -62.5, 0.9, Math.PI / 2],
  ['10-baldino', -44.4, -4.0, -Math.PI / 2],
  ['11-lane', -56.0, -12.0, 0],
  ['12-oasis', -63.0, 47.0, -Math.PI / 2],
  ['13-pump', -54.0, 36.0, 0],
  ['14-school', 4.1, -3.4, 0],
  ['15-crater', 0.0, -12.0, Math.PI],
  ['16-cemetery', -6.0, -11.5, Math.PI],
  ['17-flight', 2.0, -28.0, Math.PI],
  ['18-camp', -11.5, -43.0, Math.PI],
  ['19-baldmtn', -12.6, -76.0, Math.PI],
  ['20-hacienda', 45.0, -112.0, Math.PI],
  ['21-park-gate', 53.5, -50.0, Math.PI],
  ['22-temple', 50.0, -60.0, Math.PI],
  ['23-post', 83.0, -30.0, 0],
  ['24-dig', 64.0, 8.0, 0],
  ['25-dig-in', 64.0, 22.0, 0],
  ['26-hall', -14.2, 15.0, 0],
];
const turns = (process.env.TURNS || '0,1,2').split(',').map(Number);
for (const [name, x, z, a] of SPOTS) {
  if (ONLY && !ONLY.some((o) => name.startsWith(o))) continue;
  for (const t of turns) {
    const ang = a + t * Math.PI / 2;
    const r = await ev(({ x, z, ang }) => { const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero;
      if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a: ang }, true);
      h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = ang; h.vy = 0;
      G.camRig.lba && (G.camRig.lba.init = false); G.step(0.5); P.settle(); G.step(1.2); G.renderer.render();
      return { y: +h.pos.y.toFixed(2), x: +(h.pos.x - o.x).toFixed(2), z: +(h.pos.z - o.z).toFixed(2) }; }, { x, z, ang });
    const f = path.join(OUT, `${name}-${t * 90}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 85, timeout: 180000 });
    console.log(f, JSON.stringify(r));
  }
}
await browser.close();
