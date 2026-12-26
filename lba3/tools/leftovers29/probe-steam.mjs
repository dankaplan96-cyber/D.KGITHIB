// LEFTOVERS-29 / P171 probe (reads only): chapter 5 after the vent (fixture new-08-routed, the later flags set), the bot's
// talk to Tarra from where segment 08 leaves him (west of the post), the rooms it enters on the way, and how close the
// steam chapter's people come to Kesh's door triggers. SERVE=1 node tools/leftovers29/probe-steam.mjs
import { launch, open, menu } from '../../tests/lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { browser, page } = await launch({ width: 960, height: 540, storageState: fileURLToPath(new URL('../../tests/fixtures/campaign/new-08-routed.save.json', import.meta.url)) });
await open(page, '?nocine');
await menu(page, 'continue');
const r = await page.evaluate(() => {
  const G = game; G.testFreeze = true; P.settle();
  Object.assign(G.flags, { c5_dallanOK: true, c5_relief: true, c5_vent: true, dt_wire: true, dt_divert: true, dt_sent: true, dt_log: true });
  G.story.applyFlags(); G.story.refreshCast(); for (let i = 0; i < 20; i++) G.step(0.1); P.settle();
  const doors = G.story.doors().filter((d) => d.region === 'desert');
  const near = (x, z) => doors.map((d) => ({ room: d.room, d: +(Math.hypot(d.x - x, d.z - z) - d.r).toFixed(2) })).sort((a, b) => a.d - b.d)[0];
  // the people over 90 s of their rounds: the closest each comes to a door trigger
  const ids = ['tarra', 'hesk', 'dtrader', 'dkid', 'ilka', 'dallan', 'weaver'], close = {};
  for (let s = 0; s < 900; s++) { G.step(0.1); for (const id of ids) { const n = P.npc(id); if (!n?.present) continue; const q = near(n.pos.x, n.pos.z); if (!close[id] || q.d < close[id].d) close[id] = { ...q, at: [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)] }; } }
  // the bot's talk to Tarra, from where the vent step leaves him
  const Post = G.rooms.desert.post, rooms = [], e0 = G.enterRoom.bind(G);
  G.enterRoom = (id, ...a) => { rooms.push(id); return e0(id, ...a); };
  const h = G.hero; h.pos.set(Post.x0 - 8, G.physics.groundAt(Post.x0 - 8, (Post.z0 + Post.z1) / 2), (Post.z0 + Post.z1) / 2); G.step(0.2);
  const tarraAt = [+P.npc('tarra').pos.x.toFixed(1), +P.npc('tarra').pos.z.toFixed(1)];
  const t = P.talk('tarra', { run: true });
  G.enterRoom = e0;
  return { doors: doors.length, close, tarraAt, talk: t.r, to: t.to, rooms, here: P.here(), clover: !!G.flags.c5_clover, radio: !!G.flags.c5_radio };
});
console.log(JSON.stringify(r, null, 1));
await browser.close();
