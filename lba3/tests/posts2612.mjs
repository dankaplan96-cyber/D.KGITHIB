// POSTS-2612 (docs/lba-maturity/POSTS-2612.md): rails and ropes hold him, walked at by keys; posts reach what they stand
// on; what floated is down or gone; the way through the field fence is open.
//   SERVE=1 node tests/posts2612.mjs        (OLD=1: with ?posts2612=old, where every fault must be found as it was)
import { launch, open, menu } from './lib/boot.mjs';
const OLD = !!process.env.OLD, { browser, page } = await launch({ width: 320, height: 180 }); page.setDefaultTimeout(600000);
await open(page, '?nocine' + (OLD ? '&posts2612=old' : '')); await menu(page, 'new');
await page.evaluate(() => { for (let i = 0; i < 200 && game.state !== 'play'; i++) { game.input.taps.add('KeyE'); game.step(0.05); } });
let bad = 0; const check = (n, v, d, both) => { const p = OLD && !both ? !v : v; if (!p) bad++; console.log(p ? 'PASS' : 'FAIL', n, OLD && !both ? '(old: the fault is there)' : '', JSON.stringify(d ?? '')); };
let last; const go = async (room) => { if (room !== last) await page.evaluate((room) => { const G = game; G.regions.ensure(room, 't'); G.enterRoom(room, null, true, true); G.step(0.1); }, room); last = room; };
// walked at by keys: [area, what, from x, z, near height, the way he walks, how far on he may get; open: he must get through]
const WALKS = [
  ['c3core', 'the deck\'s rail, one side', 'deck', 1], ['c3core', 'the deck\'s rail, other side', 'deck', -1], ['c3core', 'down the deck\'s steps', 'deck', 0, 'open'],
  ['c3gallery', 'the first tape', 1993.7, 5.2, 3.2, 1, 0, 0.9], ['c3gallery', 'the second tape', 1993.7, -2, 3.2, 1, 0, 0.9],
  ['office', 'the rope, from the west', 1210.5, 12.8, 0.2, 1, 0, 0.9], ['office', 'the rope, from the east', 1212.3, 14.6, 0.2, -1, 0, 0.9],
  ['p68', 'the field fence, west part', 5098, -2347.2, 3, 0, 1, 1.2], ['p68', 'the field fence, east part', 5108.6, -2344.8, 3, 0, -1, 1.2],
  ['p68', 'the path through it', 5104.6, -2347.6, 3, 0, 1, 2.6, 'open']];
for (const [room, what, x, z, y, nx, nz, off, open] of WALKS) {
  await go(room);
  const r = await page.evaluate(([x, z, y, nx, nz]) => { const G = game, h = G.hero; if (x === 'deck') { const s = z, c = G.rooms?.c3core?.console || G.room.console, v = (G.room.npcSpots || G.rooms.c3core.npcSpots).vesk, a = v.a - Math.PI; nx = s ? Math.cos(a) * s : Math.sin(a); nz = s ? -Math.sin(a) * s : Math.cos(a); x = v.x + Math.sin(a) * 0.35; z = v.z + Math.cos(a) * 0.35; y = 1; void c; }
    let d = -9, low = 99; for (const b of [0, 0.35, -0.35]) { h.pos.set(x, G.physics.groundAt(x, z, y + 1) ?? y, z); h.vy = 0; h.onGround = true; G.doorCool = 99; h.angle = Math.atan2(nx, nz) + b; G.input.keys.add('ArrowUp'); for (let i = 0; i < 45; i++) { G.step(1 / 30); } G.input.keys.delete('ArrowUp');
      d = Math.max(d, (h.pos.x - x) * nx + (h.pos.z - z) * nz); low = Math.min(low, h.pos.y); } return { d: +d.toFixed(2), low: +low.toFixed(1) }; }, [x, z, y, nx, nz]);
  if (z === 0 || open) check(`${room}: ${what}: open`, r.d > (off && off !== 'open' ? off : 1.8), r, true); else check(`${room}: ${what}: it holds him`, r.d < (x === 'deck' ? 1.6 : off), r);
}
// something drawn at a point (a ray across it), or nothing
const drawn = (P) => page.evaluate(async ([x, y, z]) => { const T = await import('three'), G = game, out = []; const C = G.camRig.camera || G.renderer.camera || G.camera;
  for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const rc = new T.Raycaster(new T.Vector3(x - dx * 0.45, y, z - dz * 0.45), new T.Vector3(dx, 0, dz), 0, 0.6); rc.camera = C; const h = rc.intersectObject(G.room.group, true).filter((q) => q.object.visible)[0]; out.push(h ? +h.distance.toFixed(2) : null); } return out; }, P);
const DRAWN = [['zeelich', 'the landing\'s leg in the cloud', 2378.72, -3.5, 29.39], ['zeelich', 'the landing\'s other leg', 2380.48, -3.5, 29.39],
  ['isle_celebration', 'the first sapling on the ground', 2867.87, 1.2, 1785.23], ['isle_celebration', 'the second sapling on the ground', 2867.87, 1.2, 1797],
  ...[[2541.41, 1832.1], [2542.64, 1831.76], [2543.39, 1831.16], [2543.61, 1830.09], [2543.61, 1828.81], [2543.2, 1822.65], [2543.95, 1823.4]].map(([x, z], i) => ['isle_mosquibee', `giant flower ${i + 1}: its stem at the cliff's foot`, x, 8.5, z]),
  ['bl_house', 'the scales\' column at the floor', 4001, 0.5, -4603.5], ['bl_kiln', 'the belt\'s pulley at the wheel', 3898.4, 0.4, -4602.32],
  ...[9896.8, 9899.5, 9902.2].map((x, i) => ['zh_nara', `the shelf's post ${i + 1} at the floor`, x, 0.3, -602.15]), ['archive', 'the stair rail\'s post on its tread', 4893, 0.7, -2.54], ['esmerhangar', 'a post under the rail\'s end', 13391.9, 0.4, -0.56]];
for (const [room, what, ...p] of DRAWN) { await go(room); const r = await drawn(p); check(`${room}: ${what}`, r.filter((v) => v != null).length >= 2, r); }
const GONE = [['c3core', 'no rail post beside the deck', 2206.83, 1.35, -0.33], ['isle_celebration', 'no sapling in the air', 2867.87, 3.7, 1785.23], ['isle_platform', 'no rail over the dome', 3855.47, 17, 1772.57],
  ...[[3264.09, 1843.23], [3265.8, 1845.8], [3263.23, 1846.66], [3265.94, 1844.3]].map(([x, z], i) => ['isle_undergas', `no lamp ${i + 1} in the open cloud`, x, 1.2, z])];
for (const [room, what, ...p] of GONE) { await go(room); const r = await drawn(p); check(`${room}: ${what}`, r.every((v) => v == null), r); }
// the isles' other pieces stand where they stood (the same with and without the switch)
for (const n of ['undergas', 'platform', 'celebration', 'mosquibee']) { await go('isle_' + n); console.log('PIECES', n, await page.evaluate(() => { const s = JSON.stringify(game.room.items.map((i) => [i.kind, +i.x.toFixed(2), +i.z.toFixed(2)])); let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return game.room.items.length + ':' + h; })); }
await browser.close(); console.log('VERDICT:', bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
