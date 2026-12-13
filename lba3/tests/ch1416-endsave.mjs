// CH1416-POLISH follow-up (docs/world-polish.md "Chapters 14-16"): VESK-CHOICE's two branches (pulled clear / left for
// the guards) and a load after the end card: where Twinsen and Vesk are, and whether each save loads to a sane place.
// From the last act's save (fixture new-15-last, the choice set by its flag), per branch:
//   CORE   the last act as saved → Continue: in the core, in play, Twinsen on free floor, Vesk in the hall on its floor
//   END    the chapter's own finish(), the dinner talked through to the end card; its save (the dinner's) → Continue:
//          at home in free play, on free floor
//   FREE   Keep Exploring, a save → Continue: the same
//   CELL   Vesk in the council house's holding room: at his spot, on its floor; the way out lands free on the street
// A report: it changes nothing. Automated runtime only (SwiftShader). SERVE=1 node tests/ch1416-endsave.mjs
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { check } = checker();
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const cont = async () => { await open(page, '?nocine'); await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state !== 'title' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  await ev(() => { game.testFreeze = true; for (let i = 0; i < 10; i++) game.step(0.1); }); };
// where everyone is: Twinsen (free floor?), Vesk (present, on his floor?), the story's state
const where = () => ev(() => { const G = game, h = G.hero, PH = G.physics, f = (v) => +(+v).toFixed(2), v = G.npcs.find((n) => n.def.id === 'vesk');
  const gy = PH.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.6);
  return { state: G.state, key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', hero: [f(h.pos.x), f(h.pos.z), f(h.pos.y)], floor: f(h.pos.y - gy), blocked: !!PH.blockedAt(h.pos.x, h.pos.z, h.pos.y + 0.3, 0.3),
    clear: G.room ? f(Math.min(...G.room.exits.map((q) => Math.hypot(h.pos.x - q.x, h.pos.z - q.z) - q.r))) : null,
    vesk: v?.present ? { at: [f(v.pos.x), f(v.pos.z), f(v.pos.y)], floor: f(v.pos.y - PH.groundAt(v.pos.x, v.pos.z, v.pos.y + 1.2)), dHero: f(Math.hypot(v.pos.x - h.pos.x, v.pos.z - h.pos.z)) } : null,
    flags: Object.fromEntries(['c3_veskHelped', 'c3_done', 'co_vesk', 'ep_dinner', 'ep_free'].map((k) => [k, G.flags[k] ?? null])) }; });
const sane = (w) => w.state === 'play' && Math.abs(w.floor) < 0.08 && !w.blocked;
for (const helped of [true, false]) { const B = helped ? 'PULLED' : 'LEFT';
  await open(page, '?nocine');
  await ev(({ v, helped }) => { const s = JSON.parse(v); s.flags.c3_veskHelped = helped; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); }, { v: fixtureSave('new-15-last'), helped });
  await cont();
  const core = await where(); console.log('ROW', B, 'core', JSON.stringify(core));
  check(`${B} CORE: the last act's save loads in the core, in play, Twinsen on free floor`, core.key === 'core' && core.room === 'c3core' && sane(core), core);
  check(`${B} CORE: Vesk is in the hall, on its floor`, !!core.vesk && Math.abs(core.vesk.floor) < 0.12, core.vesk);
  // the chapter's own end, the dinner talked through to the card
  const end = await ev(async () => { const G = game; G.story.cur.finish();
    for (let i = 0; i < 400 && G.state !== 'ending'; i++) { if (G.state !== 'play') G.input.taps.add('KeyE'); G.step(0.1); }
    return { state: G.state, key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', card: document.querySelector('#ending p')?.textContent.slice(0, 400), saved: JSON.parse(localStorage.getItem('lba3_save_v1')).flags.ep_dinner === true }; });
  console.log('ROW', B, 'end', JSON.stringify(end));
  check(`${B} END: the chapter's finish and the dinner reach the end card at home; the dinner is saved`, end.state === 'ending' && end.key === 'home' && end.room === 'house' && end.saved, end);
  await cont();
  const l1 = await where(); console.log('ROW', B, 'load at the card', JSON.stringify(l1));
  check(`${B} END: that save (the card not answered) loads at home in free play, on free floor, off the door's trigger`, l1.key === 'home' && l1.room === 'house' && sane(l1) && l1.clear > 0, l1);
  // the card again, Keep Exploring, a save, a load
  const fr = await ev(async () => { const G = game; G.story.cur.showEnd(); document.querySelector('#ending [data-act="explore"]').click(); for (let i = 0; i < 20; i++) G.step(0.1); G.save(false); return { state: G.state, free: !!G.flags.ep_free }; });
  await cont();
  const l2 = await where(); console.log('ROW', B, 'load after Keep Exploring', JSON.stringify(l2));
  check(`${B} FREE: Keep Exploring gives play; its save loads at home in free play, on free floor`, fr.state === 'play' && fr.free && l2.key === 'home' && sane(l2) && l2.flags.ep_free === true, { fr, l2 });
  // Vesk after the ending: the council house's holding room
  const cell = await ev(async () => { const G = game, PH = G.physics, h = G.hero, f = (v) => +(+v).toFixed(2);
    G.regions.ensure('zcell', 'cp16'); G.enterRoom('zcell', null, true, true); G.story.refreshCast?.(); for (let i = 0; i < 10; i++) G.step(0.1);
    const R = G.room, S = R.npcSpots?.vesk, v = G.npcs.find((n) => n.def.id === 'vesk'), gd = G.npcs.find((n) => n.def.id === 'vc_guard');
    const row = { room: R.id, hero: { floor: f(h.pos.y - PH.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.6)), blocked: !!PH.blockedAt(h.pos.x, h.pos.z, h.pos.y + 0.3, 0.3) },
      vesk: v?.present ? { dSpot: f(Math.hypot(v.pos.x - S.x, v.pos.z - S.z)), floor: f(v.pos.y - PH.groundAt(v.pos.x, v.pos.z, v.pos.y + 1.2)) } : null, guard: !!gd?.present, readings: R.readingsShown ?? null };
    const e = R.exits[0], to = G.story.exitTo(e.to); row.out = to ? { room: to.room ?? null, x: f(to.x), z: f(to.z) } : null;
    return row; });
  console.log('ROW', B, 'cell', JSON.stringify(cell));
  check(`${B} CELL: Vesk at his spot in the holding room, on its floor, the guard there; Twinsen in on free floor; a way out`, cell.room === 'zcell' && cell.vesk && cell.vesk.dSpot < 0.5 && Math.abs(cell.vesk.floor) < 0.12 && cell.guard && Math.abs(cell.hero.floor) < 0.08 && !cell.hero.blocked && !!cell.out, cell);
  check(`${B} CELL: the readings pinned up only when he was pulled clear`, cell.readings === helped || cell.readings === null, cell.readings);
}
await browser.close();
done();
