// CELEB-166 (src/game/celeb166.js; docs/lba-maturity/CELEB-166.md): Celebration like the original. A SHORT test:
//   - from a chapter-12 save of the campaign fixtures (base-12);
//   - ISO (logged): the island is built behind its loading card and entered at its landing by the room switch (the
//     shuttle has its own suite). Walking, turning and the action key are by input (tests/lib/player.js);
//   - the landing → the festival square → the summit portal walked; down into the temple by its door and back up;
//     two of the festival's people talked to; the lantern makers' store's door (in the old temple door's frame) reached;
//   - pass 2: the lava runs laid (and none near a route), the island's own sun;
//   - `?celeb166=old`: the island as it was (the old figure, the portal's dark slab on the plaza, no dais, no lava).
// QS=<query> appended. ONLY=new|old. Evidence wording: automated runtime only (SwiftShader).
import { launch, open, checker, done as verdict } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures/campaign');
const QS = process.env.QS || '', ONLY = process.env.ONLY || '';
const { check } = checker({ info: 'always' });
const fx = (f) => JSON.parse(fs.readFileSync(path.join(FIX, f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const iso = (s) => console.log('ISO  ' + s);

async function boot(old) {
  const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&celeb166=old' : '') + QS);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fx('base-12'));
  const st = await ev(async () => {
    const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    G.testFreeze = false; await G.buildAreas(['isle_celebration', 'celtemple']); G.testFreeze = true;
    const R = G.rooms.isle_celebration; G.enterRoom('isle_celebration', R.spawn, true, true); for (let i = 0; i < 20; i++) G.step(0.05); P.settle();
    const C = await import('/src/game/celeb166.js'), T = await import('/src/game/celtemple.js');
    const o = R.group.position;
    // (local to the island, over the plaza before the portal: the figure's plinth; the portal's top (slab) and its dais'
    //  lower step: new 0.58 and 0.24, old 0.13 and 0.10, the plaza sloping)
    window.L = { o, W: (x, z) => ({ x: o.x + x, z: o.z + z }), PORTAL: T.PORTAL ?? { x: 2.2, z: -9.2 } };
    const gy = (x, z, m = 99) => G.physics.groundAt(o.x + x, o.z + z, m);
    // (ISLES-1912 Celebration: the portal on the figure's dais' south-west edge, facing PORTAL.a: its steps and slab read
    //  along that facing, the figure's plinth on its east-south-east, clear of the portal and the board; a = 0: as before)
    const pa = L.PORTAL.a || 0, px = L.PORTAL.x, pz = L.PORTAL.z, fw = (d) => [px + Math.sin(pa) * d, pz + Math.cos(pa) * d], plaza = gy(...fw(3.2));
    const plinth = pa ? gy(6.0, -1.0) - gy(8.0, -2.0) : gy(2.2, 3.9) - gy(2.2, 6.2);   // (new: on its east-south-east, where the plaza falls away)
    // (pass 2: the lava runs laid, none on a route; the region's own sun)
    const lavaOnRoute = C.LAVA.runs.filter((r) => r.route < 2).length;
    return { room: G.room?.id, on: C.CELEB166, chapter: G.story.cur?.key, plinth: +plinth.toFixed(2), step: +(gy(...fw(1.93)) - plaza).toFixed(2), slab: +(gy(px, pz) - plaza).toFixed(2),
      lava: C.LAVA.runs.length, lavaMesh: !!R.group.getObjectByName('c166-lava'), lavaOnRoute, sunDir: R.env.sunDir || null, under: !!R.terrain.visY?.u166 };
  });
  return { browser, page, ev, st };
}

// the walk: landing → square → portal; down and back; the people; the store's door
async function walk(ev, tag) {
  const w = await ev(() => {
    const G = game, h = G.hero, W = L.W, out = {};
    const go = (x, z, o) => { const p = W(x, z), r = P.go(p.x, p.z, { tol: 0.9, maxT: 120, ...o }); return r.r; };
    out.square = go(1.0, 8.6);                       // the festival square, by the departures board
    const pa = L.PORTAL.a || 0; out.portal = go(L.PORTAL.x + Math.sin(pa) * 2.9, L.PORTAL.z + Math.cos(pa) * 2.9);   // before the portal's steps (along its facing)
    out.at = G.room?.id;
    return out;
  });
  check(`${tag}: landing → the festival square → the summit portal walked (WALK)`, w.square === 'arrived' && w.portal === 'arrived' && w.at === 'isle_celebration', w);
  const d = await ev(() => { const a = P.enter('celtemple'); const inn = P.here(); const b = P.enter('isle_celebration'); const h = game.hero, p = L.W(L.PORTAL.x, L.PORTAL.z); return { down: a.r, inn, up: b.r, back: P.here(), dz: +(h.pos.z - p.z).toFixed(2) }; });
  check(`${tag}: down into the temple by the portal's door and back up on the plaza before it (WALK, door)`, d.inn === 'celtemple' && d.back === 'isle_celebration' && d.dz > 1, d);
  const t = await ev(() => ['ce_steward', 'ce_dancer1'].map((id) => { const r = P.talk(id); return { id, r: r.r, lines: r.lines, room: P.here() }; }));
  check(`${tag}: two of the festival's people answer (WALK, TALK)`, t.every((x) => x.r === 'talked' && x.room === 'isle_celebration'), t);
  const s = await ev(() => { const R = game.rooms.isle_celebration, D = (R.shutDoors || []).find((x) => x.id === 'celebration--9-4'); if (!D) return { r: 'no door' }; const r = P.go(D.sill.x, D.sill.z, { tol: 0.9, maxT: 120 }); const h = game.hero; return { r: r.r, d: +Math.hypot(h.pos.x - D.sill.x, h.pos.z - D.sill.z).toFixed(2), room: P.here() }; });
  check(`${tag}: the lantern makers' store's door (the old temple door) reached (WALK)`, s.r === 'arrived' || s.r === 'transition', s);
}

if (ONLY !== 'old') {
  iso('the island built behind its card and entered at its landing by the room switch (the shuttle: its own suite)');
  const { browser, ev, st } = await boot(false);
  check('new: the island loads at its landing; CELEB-166 on; the figure on its plinth; the portal on its dais, two steps up', st.room === 'isle_celebration' && st.on === true && st.plinth > 0.2 && st.slab > 0.4 && st.step > 0.15, st);
  check('new (pass 2): lava runs laid on the volcanic faces, none within 2 m of a route; the island\'s own sun (from the south side)', st.lava >= 3 && st.lavaMesh && st.lavaOnRoute === 0 && st.sunDir?.[2] > 0, { lava: st.lava, mesh: st.lavaMesh, onRoute: st.lavaOnRoute, sunDir: st.sunDir });
  check('new (underside, 17.12): the rocky foot drawn round the island (tests/edges168.mjs checks its heights)', st.under, { under: st.under });
  await walk(ev, 'new');
  await browser.close();
}
if (ONLY !== 'new') {
  const { browser, ev, st } = await boot(true);
  check('?celeb166=old: the island as it was (switch off, no dais before the portal, no lava, the regions\' sun)', st.room === 'isle_celebration' && st.on === false && st.slab < 0.3 && st.lava === 0 && !st.lavaMesh && !st.sunDir && !st.under, st);
  await walk(ev, 'old');
  await browser.close();
}
verdict();
