// #68 stage 6, step 4 (the island on by default): saves made before the island was on load into the game as it is now,
// nobody stuck. For each campaign fixture (tests/fixtures/campaign/*.save.json, all made with the island off):
//   loads to play by the title's Continue path; the hero stands on the ground (whether he can walk off it is feedback-guard's STUCK check, chapter by chapter); the island's people (all
//   that the island being on adds to a save's cast) stand on walkable ground where they are out; no page error.
// From chapter 8 on the ferry to the island is offered, before it is not; from three of the saves the hero goes to the
// island (its people are out, he stands at the pier) and comes back to where he was.
// And the way back: a save made ON the island loads with ?principal68=old (the game without it) and by default.
//   SERVE=1 node tests/p68-saves.mjs      ONLY=base-12,base-13-cit for some.  Automated runtime only (SwiftShader).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, open, checker, done } from './lib/boot.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), FIX = path.join(HERE, 'fixtures/campaign');
const { check } = checker();
const ALL = fs.readdirSync(FIX).filter((f) => /^base-.*\.save\.json$/.test(f)).map((f) => f.replace('.save.json', ''));
const LIST = process.env.ONLY ? process.env.ONLY.split(',') : ALL;
const VISIT = ['base-09', 'base-12', 'base-15'];
const saveOf = (name) => JSON.parse(fs.readFileSync(path.join(FIX, name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page, errs } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || ''));   // (QS='&principal68=old': the same saves in the game without the island, to compare)
// the title's Continue path over the save in hand; then what stands where
const load = () => ev(async () => {
  const G = game; G.testFreeze = false; G.startContinue();
  const t0 = performance.now(); let read = 0;
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) {
    await new Promise((r) => setTimeout(r, 200));
    if (G.state === 'dialog' && !G._loadingAreas && !G.trans && read < 40) { G.input.taps.add('KeyE'); read++; }
  }
  G.testFreeze = true; for (let i = 0; i < 20; i++) G.step(0.05);
  return { state: G.state, held: [G._loadingAreas && 'areas', G.state !== 'play' && 'state:' + G.state, G.trans && 'trans'].filter(Boolean).join(',') };
});
const look = () => ev(async () => {
  const G = game, h = G.hero, nav = G.walkers?.nav, T = await import('/src/game/travel.js');
  const gnd = G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 2);
  let free = 0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (!nav || (G.room && !G.room.outdoor) /* (a room indoors has no walkers' map) */ || nav.walkable(h.pos.x + Math.sin(a) * 0.7, h.pos.z + Math.cos(a) * 0.7)) free++; }
  const out = G.npcs.filter((n) => /^p68/.test(n.def.id) && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 80 && n.present && !n.away && !n.inside && n.rig?.root?.visible);   // (the island's own people: all that the island being on adds to a save)
  const bad = nav && (!G.room || G.room.outdoor) ? out.filter((n) => !nav.walkable(n.pos.x, n.pos.z) && ![0.5, 1, 1.5].some((r) => [0, 1, 2, 3, 4, 5, 6, 7].some((k) => nav.walkable(n.pos.x + Math.sin(k * 0.785) * r, n.pos.z + Math.cos(k * 0.785) * r)))).map((n) => n.def.id) : [];
  const key = G.flags.chapterKey, n = G.story.number?.(key) ?? null;
  let ferry = null; try { const p = G.travel?.points?.citadel_ferry; ferry = p ? T.destinations(G, p).some((q) => q.point.id === 'p68_pier') : null; } catch { ferry = null; }
  return { key, n, room: G.room?.id ?? 'citadel', y: +h.pos.y.toFixed(2), gnd: +gnd.toFixed(2), free, out: out.length, bad, ferry, pos: [h.pos.x, h.pos.y, h.pos.z, h.angle] };
});
for (const name of LIST) {
  const e0 = errs.length;
  await ev((v) => localStorage.setItem('lba3_save_v1', v), saveOf(name));
  const L = await load(), s = await look();
  // (three saves open into a scene of the story's, with the island off as well (QS='&principal68=old'): a film, a radio line)
  const scene = { 'base-11': ['cutscene'], 'base-14': ['dialog'], 'base-14-deep': ['dialog'] }[name] || [];
  check(`${name} (chapter ${s.n}, ${s.key}, in ${s.room}): loads to play${scene.length ? ' or into its scene (' + scene + '), as with the island off' : ''}`, (L.state === 'play' && !L.held) || scene.includes(L.state), L);
  check(`${name}: the hero stands on the ground`, Math.abs(s.y - s.gnd) < 0.6, { y: s.y, gnd: s.gnd });
  check(`${name}: the island's people who are out where he is stand on walkable ground (${s.out} out)`, s.bad.length === 0, s.bad);
  if (s.ferry != null && s.n != null && !s.room.startsWith('p68') && !process.env.QS) check(`${name}: Citadel's ferry ${s.n >= 8 ? 'offers' : 'does not offer'} the island (from chapter 8 on)`, s.ferry === (s.n >= 8), { n: s.n, ferry: s.ferry });
  if (VISIT.includes(name) && !process.env.QS) {
    const v = await ev(async (pos) => {
      const G = game, room0 = G.room?.id ?? null;
      G.regions.ensure('p68', 'p68-saves'); G.enterRoom('p68', null, true, true); for (let i = 0; i < 40; i++) G.step(0.05);
      let w = 0; while (w < 40 && !G.npcs.some((q) => q.def.id === 'p68_corvel')) { await new Promise((r) => setTimeout(r, 1000)); G.step(0.2); w++; }
      for (let i = 0; i < 40; i++) G.step(0.05);
      const h = G.hero, nav = G.walkers.nav, on = G.room?.id, cast = G.npcs.filter((q) => q.def.area === 'p68' && (q.present || q.inside)).length;
      const walk = nav.walkable(h.pos.x, h.pos.z), gnd = G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 2);
      if (room0) { G.regions.ensure(room0, 'p68-saves'); G.enterRoom(room0, null, true, true); } else G.exitRoom({ x: pos[0], z: pos[2], a: pos[3] }, true, true);
      for (let i = 0; i < 20; i++) G.step(0.05);
      return { on, cast, walk, dy: +(h.pos.y - gnd).toFixed(2), back: G.room?.id ?? 'citadel', state: G.state };
    }, s.pos);
    check(`${name}: to the island and back (its people out, the hero on walkable ground, play goes on)`, v.on === 'p68' && v.cast >= 15 && v.walk && v.back === s.room && v.state === 'play', v);
  }
  check(`${name}: no page error`, errs.length === e0, errs.slice(e0, e0 + 3));
}
// a save made on the island: by default, and with the island off
if (!process.env.QS) {
  await ev((v) => localStorage.setItem('lba3_save_v1', v), saveOf('base-12')); await load();   // (from a save in play, whichever was last above)
  const made = await ev(async () => {
    const G = game; G.regions.ensure('p68', 'p68-saves'); G.enterRoom('p68', null, true, true); for (let i = 0; i < 40; i++) G.step(0.05);
    G.hero.pos.set(5200 - 6, G.physics.groundAt(5200 - 6, -2400 + 66, 40), -2400 + 66); G.hero.prevPos.copy(G.hero.pos); for (let i = 0; i < 20; i++) G.step(0.05);
    G.save(false); return { room: G.room?.id, v: localStorage.getItem('lba3_save_v1') };
  });
  check('a save is made on the island', made.room === 'p68' && !!made.v, made.room);
  for (const [qs, label] of [['', 'by default'], ['&principal68=old', 'with ?principal68=old (the island off)']]) {
    const e0 = errs.length;
    await open(page, '?nocine' + qs);
    await ev((v) => localStorage.setItem('lba3_save_v1', v), made.v);
    const L = await load();
    const s = await ev(() => { const G = game, h = G.hero, gnd = G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 2); return { room: G.room?.id ?? 'citadel', y: +h.pos.y.toFixed(2), gnd: +gnd.toFixed(2), x: +(h.pos.x - 5200).toFixed(1), z: +(h.pos.z + 2400).toFixed(1) }; });
    check(`the island's save loads ${label}: in play, the hero on the island's ground`, L.state === 'play' && !L.held && s.room === 'p68' && Math.abs(s.y - s.gnd) < 0.6 && s.y > 0.2, { ...L, ...s });
    check(`the island's save ${label}: no page error`, errs.length === e0, errs.slice(e0, e0 + 3));
  }
}
await browser.close();
done();
