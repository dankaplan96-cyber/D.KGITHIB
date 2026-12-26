// probe (not a suite): the epilogue ('home'), in the house by its front door, then down to the cellar (arsenal.mjs w5 fails here)
import { launch, open, menu } from './lib/boot.mjs';
const { browser, page } = await launch();
await open(page, '?nocine'); await menu(page, 'new');
const r = await page.evaluate(() => {
  const G = game, h = G.hero, out = {};
  for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  P.settle();
  const i = G.story.chapters.findIndex((c) => c.key === 'home'); G.flags.chapter = i; G.flags.chapterKey = 'home'; G.story.applyFlags();
  G.exitRoom(G.story.chapters[0].exitTo('outdoor'), true); P.settle();
  out.e1 = P.enter('house').r; out.room1 = G.room?.id;
  const c = G.room?.center || { x: 0, z: 0 };
  out.at1 = [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2)];
  out.exits = (G.room?.exits || []).map((e) => ({ room: e.room || null, x: +(e.x - c.x).toFixed(2), z: +(e.z - c.z).toFixed(2), r: e.r }));
  out.people = G.npcs.filter((n) => n.present && n.pos && Math.hypot(n.pos.x - c.x, n.pos.z - c.z) < 20).map((n) => [n.def.id, +(n.pos.x - c.x).toFixed(2), +(n.pos.z - c.z).toFixed(2), n.forceAnim || '']);
  const e = G.room?.exits.find((x) => x.room === 'cellar');
  if (e) { out.thr = P.through(e.x, e.z); out.room2 = G.room?.id; out.at2 = [+(h.pos.x - c.x).toFixed(2), +(h.pos.y).toFixed(2), +(h.pos.z - c.z).toFixed(2)]; out.notes = (P.notes || []).slice(-6); }
  return out;
});
console.log('INFO', JSON.stringify(r));
await browser.close();
