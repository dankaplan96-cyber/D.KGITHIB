// LBA1's rooms rebuilt from their layouts (src/game/lba1places.js): FunFrock's asylum under its block-house on
// Citadel (in through the door, its guards are posted after the prologue, the old register in the office, out by
// the stair-well), and the Temple of Bù's maze and halls (down the stair from our temple, through the maze to the
// halls with their crystal mites, and back up at the far end).
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { watch, checker, skipSetup248 } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
await skipSetup248(page);   // (SETUP-248: no Quick Setup before a fresh profile's New Game: tests/lib/boot.mjs)
const errs = watch(page);
const { check, done } = checker({ info: 'fail' });
await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine', { waitUntil: 'load', timeout: 180000 });
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 240000 });
await page.evaluate(() => { localStorage.clear(); game.testFreeze = true; });
await page.click('[data-act="new"]', { timeout: 180000 });
const r = await page.evaluate(() => {
  const G = game, h = G.hero; G.testFreeze = true;
  const talkAll = () => { for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3); };
  const stand = (x, z, y = 99) => { h.pos.set(x, G.physics.groundAt(x, z, y), z); h.onGround = true; G.doorCool = 0; for (let i = 0; i < 90 && !G.trans; i++) G.step(1 / 30); G.step(2.5); talkAll(); return G.room?.id ?? 'citadel'; };
  talkAll(); h.hasBall = true; G.flags.prologueDone = true; G.story.refreshCast();
  const out = {};
  G.exitRoom({ x: -6, z: -65, a: 0 }); G.step(2);
  const d = G.story.doors().find((x) => x.room === 'asylum');
  out.enter = d && stand(d.x, d.z, 20);
  out.floor = h.pos.y > 0.5 && h.onGround;
  const A = G.enemies.filter((e) => e.group === 'asylum');
  out.guards = A.filter((e) => e.present).length; out.kinds = [...new Set(A.map((e) => e.def.kind))].sort();
  for (const e of A) e.setPresent(false);   // (search in peace)
  const R = G.rooms.asylum, s = R.searches[0], c0 = h.clovers, k0 = h.coins;
  h.pos.set(s.x + 0.6, G.physics.groundAt(s.x + 0.6, s.z, 30), s.z); h.onGround = true; G.step(0.5);
  G.input.taps.add('KeyE'); G.step(0.1); out.search = G.state; talkAll(); out.clover = h.clovers > c0; out.kashes = h.coins - k0;
  out.out = stand(R.exits[0].x, R.exits[0].z, 10);
  G.enterRoom('butemple'); G.step(2);
  const st = G.rooms.butemple.exits.find((e) => e.room === 'bumaze');
  out.maze = stand(st.x, st.z, 5); out.mazeFloor = h.onGround && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.3;
  out.chest = G.rooms.bumaze.givers.some((v) => v.id === 'bu_halls'); out.hallsGone = !G.rooms.buhalls;
  out.back = stand(G.rooms.bumaze.goal.x, G.rooms.bumaze.goal.z, 5);
  return out;
});
check('the asylum: in through the block-house on Citadel, standing on its floor', r.enter === 'asylum' && r.floor, r);
check("the asylum's guards are posted (ASYLUM-2: Vesk's two on his store, a Quetch and a Grobo)", r.guards === 2 && r.kinds.join() === 'guard,guardG', r);
check('the old register in the office: a search, 10 kashes (no clover: CLOVER-BALANCE A)', r.search === 'dialog' && !r.clover && r.kashes === 10, r);
check('out by the stair-well, back on Citadel', r.out === 'citadel', r);
check("the Temple of Bù: down the stair into the maze", r.maze === 'bumaze' && r.mazeFloor, r);
check("DECLUTTER: the dark halls are merged into the maze: the halls' chest stands at the maze's far end", r.chest && r.hallsGone, r);
check('the far end of the maze leads back up to the temple', r.back === 'butemple', r);
// WORLD-AUDIT: the block-house can be walked to. It stands on a terrace round the fort, above the plateau; the stair
// up the ledge west of the fort (lba1places.js ASYLUM_STEPS) is the way. By input: the harness's A* over the game's
// collision and the keys, from the plateau below the ledge, in through the door and out again.
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/player.js', import.meta.url)) });
const w = await page.evaluate(() => {
  const G = game;
  G.exitRoom({ x: -40.5, z: -46.5, a: 0 }, true, true); G.step(0.3); P.settle();
  const r = P.enter('asylum'), here = P.here();
  if (here === 'asylum') { const e = G.room.exits.find((x) => x.to); P.through(e.x, e.z); }
  return { r: r.r, here, back: P.here(), pos: [G.hero.pos.x, G.hero.pos.y, G.hero.pos.z].map((v) => +v.toFixed(1)) };
});
check("the asylum can be walked to: from the plateau up the stair onto the fort's terrace, in and out (input)", w.here === 'asylum' && w.back === 'citadel', w);
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
