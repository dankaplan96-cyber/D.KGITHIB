// CH1416-POLISH (docs/world-polish.md "Chapters 14-16"; src/game/ch1416polish.js): the pass's placements in the states of
// chapters 14-16 (campaign fixtures loaded by Continue), and the old build under ?ch1416polish=old.
//   YARD    the station yard's crates stand in one row against the east wall: no strip behind them
//   POSTS   the galleries' survey posts G1 and G3 stand clear of the slots that held him; each is still solid
//   LIFT    the pit lift: with the cart on the deck at the terrace, the two gaps beside it are closed; not otherwise
//   LID     Esmer's shaft puts him on the lid facing away from the hole he climbed out of
//   HATCH   the water office's trapdoor: shut and silent before Mira's talk; open after it, E takes him down to the
//           valve room, and the valve room's way out puts him beside it, clear of every trigger, facing the room
//   SIGNS   the lighthouse's lantern signals once its station is set, the dome's answer light shows once the dome is
//   FEET    nobody stands under the support below them
//   LINKS   the deep rooms' links (shaft, deep hall, galleries, Sendell's hall, the core) both ways: each landing on the
//           floor, clear of the triggers, staying put, and walked back by input into the doorway he came from
//   OLD     ?ch1416polish=old: all of them as they were; the same save loads
// Automated runtime only (SwiftShader). SERVE=1 node tests/ch1416-polish.mjs   (PARTS=a,b,c,old)
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { check } = checker();
const PARTS = (process.env.PARTS || 'a,b,c,old').split(',');
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
async function load(save, q = '') {
  await open(page, '?nocine' + q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(save));
  await open(page, '?nocine' + q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  return ev(() => { const G = game; G.testFreeze = true; P.settle(); G.step(0.5); P.settle(); return { key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', state: G.state }; });
}
// the placements that can be read anywhere: the yard, the posts, the lid, the signs
const statics = () => ev(async () => { const G = game, W = G.world, PH = G.physics, f = (v) => +(+v).toFixed(2);
  if (G.room) G.exitRoom({ x: W.well.x + 5, z: W.well.z + 5 }, true, true); G.step(0.4); P.settle();
  const { BRACKETS } = await import('/src/game/story/relays.js'), { EB } = await import('/src/game/esmer202.js');
  // the yard: the four spots that held him behind the crates (tests/stuck-sweep.mjs, before): now inside the row or open
  const spots = [[-17.95, -65.81], [-16.31, -68.44], [-18.02, -68.99], [-16.61, -69.42]];
  const y0 = PH.groundAt(-20.5, -66, 30);   // (the yard's paving, west of the crates)
  const yard = spots.map(([x, z]) => { const y = PH.groundAt(x, z, 30), crate = y > y0 + 0.5; return { x, z, y: f(y), crate, open: !crate && !PH.blockedAt(x, z, y + 0.3, 0.3) }; });
  const C = G.story.cur, L = W.lighthouse, D = C?.domeSign;
  return { yard, posts: Object.fromEntries(BRACKETS.map((b) => [b.id, b.z])), lid: { a: EB.hatchOut.a, away: f(Math.cos(Math.atan2(EB.hatchOut.dx - EB.hatch.dx, EB.hatchOut.dz - EB.hatch.dz) - EB.hatchOut.a)) },
    signal: L ? !!L.signal : null, dome: D ? { visible: !!D.visible, inScene: !!D.parent } : null, flags: { light: !!G.flags.c10_light, dome: !!G.flags.c10_dome, mira: !!G.flags.c10_miraAsk } }; });
// the office and its hatch, as the story has it now
const office = () => ev(async () => { const G = game, S = G.story, PH = G.physics, h = G.hero, f = (v) => +(+v).toFixed(2);
  G.regions.ensure?.('office', 'cp16'); G.enterRoom('office', null, true, true); G.step(0.4); P.settle(); G.step(0.2);
  const R = G.room, H = R.valveHatch; if (!H) return { hatch: null, out: S.cur.exitTo?.('valves-out') ?? null, spawn: { x: R.spawn.x, z: R.spawn.z } };
  const at = (x, z) => { h.pos.set(x, PH.groundAt(x, z, h.pos.y + 1), z); h.angle = Math.atan2(H.x - x, H.z - z); h.resetMotion?.(); G.step(0.05); const it = G.findInteractable(); return it ? it.kind : null; };
  const row = { open: !!H.open, prompt: at(H.x, H.z + 0.8), over: !!PH.blockedAt(H.x, H.z, h.pos.y + 0.3, 0.2) };
  const out = S.cur.exitTo?.('valves-out'); row.out = out ? { room: out.room, x: f(out.x), z: f(out.z), a: f(out.a) } : null;
  if (out) { row.clear = f(Math.min(...R.exits.map((q) => Math.hypot(out.x - q.x, out.z - q.z) - q.r))); row.blocked = !!PH.blockedAt(out.x, out.z, h.pos.y + 0.3, 0.4);
    row.faces = f(Math.cos(Math.atan2(out.x - H.x, out.z - H.z) - out.a)); row.dHatch = f(Math.hypot(out.x - H.x, out.z - H.z)); }
  return row; });
const feet = (scenes) => ev(async (scenes) => { const G = game, PH = G.physics, f = (v) => +(+v).toFixed(2), out = [];
  for (const sc of scenes) { if (sc === 'citadel') { if (G.room) G.exitRoom({ x: G.world.well.x + 5, z: G.world.well.z + 5 }, true, true); } else { G.regions.ensure(sc, 'cp16'); G.enterRoom(sc, null, true, true); }
    G.story.refreshCast?.(); G.story.cur?.setupRoom?.(); G.step(0.4); P.settle(); G.step(0.4); P.settle();
    const h = G.hero; for (const p of G.npcs || []) { if (!p.present || !p.pos || Math.hypot(p.pos.x - h.pos.x, p.pos.z - h.pos.z) > 400) continue;
      out.push({ sc, id: p.def?.id ?? p.name, off: f(p.pos.y - PH.groundAt(p.pos.x, p.pos.z, p.pos.y + 1.2)) }); } }
  return out; }, scenes);

if (PARTS.includes('a')) {   // chapter 14, all five stations set, on Citadel
  const L = await load('new-13-five'); check('A: new-13-five loads, chapter 14, in play', L.key === 'network' && L.state === 'play', L);
  const s = await statics();
  check('A YARD: the four spots that held him behind the crates are under the row or open (free at his width)', s.yard.every((p) => p.crate || p.open), s.yard);
  // (SUITE-1912b moved G1 again, to (-10.0, -0.5): at -4.5 the start shelf saw the old arch past the pillar and its relay
  //  opened the far door (chapter3.mjs H-1). The slot rule stays C POSTS's below; ?suite1912b=old gives -4.5)
  check('A POSTS: G1 at z -0.5 (SUITE-1912b; -4.5 under ?suite1912b=old), G3 at z -9.14', s.posts.G1 === -0.5 && s.posts.G3 === -9.14, s.posts);
  check('A LID: Esmer\'s shaft leaves him facing away from the hole (a 0)', s.lid.a === 0 && s.lid.away > 0.5, s.lid);
  check('A SIGNS: the lighthouse signals and the dome\'s answer light shows (both stations set)', s.flags.light && s.flags.dome && s.signal === true && s.dome?.visible === true && s.dome.inScene, s);
  const o = await office();
  check('A HATCH: open after Mira\'s talk, E offers the way down, the well is fenced', o.hatch !== null && o.open && o.prompt === 'c10hatch' && o.over, o);
  check('A HATCH: the valve room\'s way out lands beside the hatch, facing away from it, clear of the triggers, on free floor', o.out?.room === 'office' && o.dHatch > 0.9 && o.dHatch < 1.6 && o.faces > 0.9 && o.clear > 0.3 && !o.blocked, o);
  const down = await ev(async () => { const G = game, R = G.room, H = R.valveHatch, h = G.hero, PH = G.physics; h.pos.set(H.x, PH.groundAt(H.x, H.z + 0.8, h.pos.y + 1), H.z + 0.8); h.angle = Math.PI; h.resetMotion?.(); G.step(0.05);
    const it = G.findInteractable(); if (it?.kind !== 'c10hatch') return { it: it?.kind ?? null }; G.tryInteract();
    for (let i = 0; i < 80 && (G.trans || G.room?.id !== 'valves'); i++) G.step(0.1); const went = G.room?.id; P.settle();
    // and up again by the valve room's own way out
    const e = G.room.exits.find((q) => q.to === 'valves-out'); let back = null;
    if (e) { const to = G.story.exitTo(e.to); G.enterRoom(to.room, to, true, true); G.doorCool = 0; G.step(2.5); back = { room: G.room?.id, d: +Math.hypot(h.pos.x - to.x, h.pos.z - to.z).toFixed(2), open: !!G.room.valveHatch?.open }; P.settle(); }
    return { went, back }; });
  check('A HATCH: E at the hatch goes down to the valve room; up again he stands by the open hatch and stays in the office', down.went === 'valves' && down.back?.room === 'office' && down.back.d < 0.3 && down.back.open, down);
  // the pit lift on Zeelich: the cart on the deck at the terrace
  const lift = await ev(async () => { const G = game, PH = G.physics; G.regions.ensure('zeelich', 'cp16'); await new Promise((r) => G.regions.whenBuilt('zeelich', r)); const Z = G.regions.built('zeelich'), A = Z.lift; if (!A) return null;
    const fills = () => PH.near(2388.91, 22.8).filter((c) => c.fill && c.enabled !== false && Math.abs(c.x - 2388.9) < 1.5 && Math.abs(c.z - 22.8) < 1.2 && c.hw < 0.06).length;
    const y0 = A.deckY, k0 = A.cartK, top = Math.max(...PH.near(2388.91, 22.8).filter((c) => c.fill && c.hw < 0.06 && Math.abs(c.z - 22.8) < 1.2).map((c) => c.bottom ?? 0), 0);
    const r = {}; A.setCart(0); A.setDeck(top); r.top = fills(); A.setDeck(top - 2); r.low = fills(); A.setDeck(top); A.setCart(1); r.pushed = fills(); A.setCart(k0); A.setDeck(y0); r.now = fills(); r.topY = +top.toFixed(2); return r; });
  check('A LIFT: the two gaps beside the cart are closed with the cart on the deck at the terrace, and only then', lift && lift.top === 2 && lift.low === 0 && lift.pushed === 0, lift);
  const ft = await feet(['citadel', 'office', 'lighttop', 'workshop']); const sunk = ft.filter((p) => p.off < -0.06);
  check(`A FEET: nobody under the support below them (${ft.length} read: Citadel, office, lantern room, workshop)`, ft.length > 0 && sunk.length === 0, sunk);
}
if (PARTS.includes('b')) {   // chapter 14, one station set: Mira not yet asked
  const L = await load('base-13-cit'); check('B: base-13-cit loads, chapter 14, in play', L.key === 'network' && L.state === 'play', L);
  const s = await statics();
  check('B SIGNS: neither sign before its station is set', !s.flags.light && !s.flags.dome && s.signal === false && !s.dome?.visible, s);
  const o = await office();
  check('B HATCH: shut and silent before Mira\'s talk, walkable over', o.hatch !== null && !s.flags.mira && !o.open && o.prompt !== 'c10hatch' && !o.over, o);
}
if (PARTS.includes('c')) {   // chapter 15, the deep rooms
  const L = await load('base-14'); check('C: base-14 loads, chapter 15, in play', L.key === 'shell' && L.state === 'play', L);
  // (walked back: the story answering at the doorway, a hall not yet balanced, counts as the doorway reached)
  const links = await ev(async () => { const G = game, S = G.story, PH = G.physics, h = G.hero, I = G.input, f = (v) => +(+v).toFixed(2);
    const ROOMS = ['c3shaft', 'c3deep', 'c3gallery', 'c3sendell', 'c3core']; for (const r of ROOMS) G.regions.ensure(r, 'cp16'); const out = [];
    for (const id of ROOMS) { const R = G.rooms[id];
      for (const e of R.exits) { G.enterRoom(id, null, true, true); G.step(0.1);
        const to = S.exitTo(e.to); if (!to || !to.room) continue;
        G.enterRoom(to.room, to, true, true); const T = G.room, L = { x: h.pos.x, z: h.pos.z, a: h.angle, y: h.pos.y };
        const row = { from: id, to: e.to, room: T.id, floor: f(L.y - PH.groundAt(L.x, L.z, L.y + 0.5)), clear: f(Math.min(...T.exits.map((q) => Math.hypot(L.x - q.x, L.z - q.z) - q.r))), blocked: !!PH.blockedAt(L.x, L.z, L.y + 0.3, 0.4) };
        const back = T.exits.find((q) => S.exitTo(q.to)?.room === id); row.back = back ? back.to : null;
        G.doorCool = 0; G.step(2.5); row.stays = (G.room?.id) === T.id; P.settle();
        if (back && G.room?.id === T.id) { h.pos.set(L.x, L.y, L.z); h.angle = Math.atan2(back.x - L.x, back.z - L.z); h.resetMotion?.(); G.doorCool = 99; G.settings.controls = 'classic';
          I.keys.add('ArrowUp'); let t = 0, hit = false; while (t < 4 && !hit) { G.step(0.05); t += 0.05; G.doorCool = 99; hit = Math.hypot(h.pos.x - back.x, h.pos.z - back.z) < back.r; if (G.state !== 'play') break; } I.keys.delete('ArrowUp'); row.walkBack = hit; if (!hit) { const d = Math.hypot(h.pos.x - back.x, h.pos.z - back.z) - back.r; row.short = f(d) + ':' + G.state; row.answered = G.state === 'dialog' && d < 1; } P.settle(); }
        out.push(row); } }
    return out; });
  const badL = links.filter((r) => Math.abs(r.floor) > 0.06 || r.clear <= 0 || r.blocked || !r.stays || (r.back && !r.walkBack && !r.answered));
  check(`C LINKS: the deep rooms' ${links.length} links: each landing on the floor, clear of the triggers, staying put, walked back into its doorway (or to the story's word at it)`, links.length >= 8 && badL.length === 0, badL.length ? badL : links.map((r) => r.from + '>' + r.room).join(' '));
  const posts = await ev(async () => { const G = game, PH = G.physics; const { BRACKETS } = await import('/src/game/story/relays.js'); G.regions.ensure('c3gallery', 'cp16'); G.enterRoom('c3gallery', null, true, true); G.step(0.4); P.settle();
    const R = G.room, ox = R.spawn.x - (R.spawnLocal?.x ?? 0); const out = {};
    for (const id of ['G1', 'G3']) { const b = BRACKETS.find((q) => q.id === id), x = 2000 + b.x, z = b.z; out[id] = { x, z, solid: !!PH.blockedAt(x, z, b.y + 0.3, 0.05) };
      // the narrowest free width beside the post, to the four sides
      out[id].gaps = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => { let d = 0.2; while (d < 1.5 && !PH.blockedAt(x + dx * d, z + dz * d, b.y + 0.3, 0.02)) d += 0.02; let e = d; while (e < 1.5 && PH.blockedAt(x + dx * e, z + dz * e, b.y + 0.3, 0.02)) e += 0.02; return +d.toFixed(2); }); }
    return out; });
  check('C POSTS: G1 and G3 solid where they stand; no side of either leaves a slot between 0.3 and 0.76 m (he is 0.8 wide)', ['G1', 'G3'].every((id) => posts[id].solid && posts[id].gaps.every((d) => d <= 0.5 || d >= 0.96)), posts);
  const ft = await feet(['c3shaft', 'c3deep', 'c3gallery', 'c3sendell']); const sunk = ft.filter((p) => p.off < -0.06);
  check(`C FEET: nobody under the support below them in the deep rooms (${ft.length} read)`, sunk.length === 0, sunk);
}
if (PARTS.includes('old')) {
  const L = await load('new-13-five', '&ch1416polish=old'); check('OLD: the same save loads, chapter 14, in play', L.key === 'network' && L.state === 'play', L);
  const s = await statics(), o = await office();
  check('OLD: the yard\'s strip, the posts, the lid\'s facing as they were', s.yard.filter((p) => p.crate || p.open).length <= 1 && s.posts.G1 === -3.2 && s.posts.G3 === -8.6 && Math.abs(s.lid.a - 2.356) < 1e-6, { yard: s.yard, posts: s.posts, lid: s.lid });
  check('OLD: no signs, no hatch; the valve room\'s way out lands at the office door', !s.signal && !s.dome?.visible && o.hatch === null && o.out && Math.hypot(o.out.x - o.spawn.x, o.out.z - o.spawn.z) < 0.01, { s: { signal: s.signal, dome: s.dome }, o });
  const lift = await ev(async () => { const G = game, PH = G.physics; G.regions.ensure('zeelich', 'cp16'); await new Promise((r) => G.regions.whenBuilt('zeelich', r)); return PH.near(2388.91, 22.8).filter((c) => c.fill && c.hw < 0.06 && Math.abs(c.x - 2388.9) < 1.5 && Math.abs(c.z - 22.8) < 1.2).length; });
  check('OLD: the pit lift has no fills beside the cart', lift === 0, lift);
}
await browser.close();
done();
