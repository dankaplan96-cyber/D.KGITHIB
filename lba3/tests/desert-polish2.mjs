// DESERT-POLISH-2 (docs/world-polish.md "Desert Island"): the rest of the island's tours, by the game's own movement
// (the player harness steers with the keys; a start spot is placed, every route check after it is walked):
//   1 first route    the pier → the pool bridge → the dorm garden (read) → Temple-Park's old gate, the kiosk (read) → the
//                    temple's upper hall, in and out → the Hacienda's east path → the telescope (read) → the bar, in and
//                    out → the old wise man on its roof
//   2 perimeter      round the garden's shelf (into both gaps at the wall's foot: the wall's collider at its face), round
//                    the kiosk and its queue, round the Hacienda's two houses and through its yard
//   3 doorways       the upper hall and the Hacienda's bar, in and out, straight and on a slant; Save & quit, Continue
//                    inside each
//   4 second visit   chapter 5 (the campaign fixture base-07, the dig behind us): the garden, the kiosk and the telescope
//                    still there and read; the upper hall on into the temple and back, both ways; an old save standing
//                    inside the kiosk lands on open ground with its flags; death by the Hacienda and Retry
// and ?desertpolish2=old: none of it, the wall's old collider. A stuck point is input held with no progress for 0.5 s.
// (DESERT-POLISH-3 moves the kiosk to Temple Park in section 67: this suite pins ?desertpolish3=old, so it walks DESERT-
// POLISH-2 as delivered; tests/desert-polish3.mjs walks the moved kiosk.) Automated runtime only (SwiftShader).
// (DESERT-1812 D4 cut the dorm garden, the pool bridge and its stair with the dormitory wall: this suite runs on
//  ?desert1812=old, the island it was written for; desert1812d4.mjs checks the harbour as it is now)
import { launch, open, menu, done, checker, quitAndKeep } from './lib/boot.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check } = checker();
const TMP = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'dp2-'));
let { browser, context, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
// (DESERTTESTS-2112: the Hacienda's east path's waypoint was (57.0, -104.0). The ground there is −1.2 m, an inlet of the
//  sea under the wade floor (actors.js WADE_FLOOR −0.75), the same on both layouts: the walk ended wading at its west
//  edge (56.3, -103.9), and the walks after it began in the water, where the harness's planner found no way out (3a, and
//  CLOUD_ORDERS 19.12's 1e/2c). By held keys he walks out of there west, north and south at full speed: no snag. The
//  waypoint is the inlet's dry west bank, on the path (ground 1.1 m): (53.5, -104.0), in sections 1, 2 and 4)
// (DESERTPOOLS-2112: the original has no inlet there; that was its dry sand path at height 0, and it is dry now. The
//  waypoint stays: it is on dry ground on both)
const CH4 = () => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); };
// the in-page helpers: the stuck watch on the game's step, walks in desert-local metres, the last line said
const HELP = () => {
  const G = game, S = (window.__dp2 = window.__dp2 || { stuck: [], win: [], said: [] });
  if (!G.__dp2say) { const say0 = G.say.bind(G); G.__dp2say = true; G.say = (who, lines, ...r) => { window.__dp2.said.push([].concat(lines || []).join(' ')); return say0(who, lines, ...r); }; }
  if (!G.__dp2step) {
    const step0 = G.step.bind(G); G.__dp2step = true;
    G.step = (dt) => { step0(dt);
      const h = G.hero, up = G.input.keys.has('ArrowUp') && G.state === 'play' && !G.trans;
      if (!up) { S.win.length = 0; return; }
      S.win.push({ t: G.time, x: h.pos.x, z: h.pos.z });
      while (S.win.length > 1 && S.win[S.win.length - 1].t - S.win[0].t > 0.5) S.win.shift();
      const a = S.win[0], b = S.win[S.win.length - 1];
      if (b.t - a.t >= 0.48 && Math.hypot(b.x - a.x, b.z - a.z) < 0.05) { S.stuck.push({ room: G.room?.id, x: +(b.x - (G.room?.id === 'desert' ? 3400 : 0)).toFixed(1), z: +b.z.toFixed(1) }); S.win.length = 0; }
    };
  }
  window.dp = {
    R: () => G.rooms.desert,
    at: () => [+(G.hero.pos.x - (G.room?.id === 'desert' ? 3400 : 0)).toFixed(2), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(2)],
    go: (x, z, o = {}) => { const r = P.go(3400 + x, z, { tol: 0.7, ...o }); P.settle(); return { r: r.r, at: dp.at(), room: G.room?.id }; },
    read: (id) => { const q = G.rooms.desert.reads.find((r) => r.id === id); const n = S.said.length; const r = P.use(q.x, q.z, { near: 0.9, match: 2.0 }); P.settle(); return { r: r.r, said: S.said.slice(n).join(' | ').slice(0, 200), id }; },
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    // through a door from 2.2 m out, straight (s 0) or on a slant (s ±1); back out through the room's way out, likewise
    doorTwice: (room, s) => { const d = G.story.doors().find((q) => q.room === room && q.region === 'desert');
      // (the door's outward way: from the door toward where he lands when he comes out, learnt once by going in and out)
      // (DESERTTESTS-2112: ROOMS-161 step 2, 16.12, gave the upper hall a second way out, the low door to Temple-Park
      //  (temple161.js 'bu161-park', story/bu70.js doors()), even with ?desert1812=old. P.enter('desert') left by it, so the
      //  outward way was learnt from the park's landing 136 m south of the hall's front, and the walk up to the front from
      //  there did not reach the door (section 3 stopped with no room to come out of). The front's own way out now:
      //  'bu70-out', the street door for the bar; and in by the front itself, not the nearest door: from the Hacienda that is
      //  the park's, behind its grille until chapter 4)
      const front = () => G.room.exits.find((e) => e.to === 'bu70-out') || G.room.exits.find((e) => !e.room) || G.room.exits[0];
      const L = (dp._land ||= {});
      if (!L[room]) { P.through(d.x, d.z); if (G.room?.id !== room) return { s, in: G.room?.id, learn: 'not in by ' + room + "'s front", at: dp.at() }; const e = front(); P.through(e.x, e.z); L[room] = { x: G.hero.pos.x, z: G.hero.pos.z }; }
      const ol = Math.hypot(L[room].x - d.x, L[room].z - d.z) || 1, ox = (L[room].x - d.x) / ol, oz = (L[room].z - d.z) / ol, sx = oz, sz = -ox;
      P.go(d.x + ox * 2.2 + sx * s * 1.0, d.z + oz * 2.2 + sz * s * 1.0, { tol: 0.4 }); P.settle();
      const i = P.through(d.x, d.z); const inn = G.room?.id, onIn = dp.onFloor();
      if (G.room?.id === 'desert') return { s, in: inn, onIn, out: null, r: [i.r], at: dp.at() };   // (not in: said, not thrown)
      const ex = front(), cc = G.room.center, el = Math.hypot(cc.x - ex.x, cc.z - ex.z) || 1, ix = (cc.x - ex.x) / el, iz = (cc.z - ex.z) / el;
      P.go(ex.x + ix * 1.6 + iz * s * 0.7, ex.z + iz * 1.6 - ix * s * 0.7, { tol: 0.4 });
      const o = P.through(ex.x, ex.z); return { s, in: inn, onIn, out: G.room?.id, onOut: dp.onFloor(), r: [i.r, o.r], at: dp.at() }; },
  };
};
await open(page, '?nocine&desertpolish3=old&desert1812=old'); await menu(page, 'new');
await ev(CH4); await ev(HELP);

// ---------------------------------------------------------------- 1 first route
const r1 = await ev(() => { const G = game, out = {};
  G.enterRoom('desert', (R) => R.spawn, true); G.step(0.5); P.settle(); window.__dp2R = G.rooms.desert;
  out.bridgeFoot = dp.go(-59.4, -72.7, { maxT: 400 });
  out.garden = dp.go(-65.8, -72.7, { tol: 0.4 });
  out.gardenY = dp.at()[1];
  out.gardenRead = dp.read('garden');
  out.down = dp.go(-58.5, -72.7);
  const k = dp.R().dp2.kiosk; out.gate = dp.go(37.0, 23.5, { maxT: 400 });
  out.kiosk = dp.read('kiosk');
  out.hallFront = dp.go(35.0, 51.5);
  out.hallIn = P.enter('buhall'); out.inHall = G.room?.id;
  // (DESERTTESTS-2112: out by the hall's front, as this route was written; since ROOMS-161 step 2 P.enter('desert') takes
  //  the hall's other way out, the low door to Temple-Park, and 1e began on the park's landing instead)
  { const e = G.room?.exits?.find((x) => x.to === 'bu70-out'); out.hallOut = e ? P.through(e.x, e.z) : P.enter('desert'); if (out.hallOut.r !== 'entered' && G.room?.id === 'desert') out.hallOut = { r: 'entered', via: out.hallOut.r }; }
  out.outAt = dp.at();
  out.eastPath = dp.go(53.5, -104.0, { maxT: 400 });
  out.scope = dp.read('scope');
  out.barIn = P.enter('ih_hacienda'); out.inBar = G.room?.id;
  out.barOut = P.enter('desert');
  out.sage = P.talk('wiseman');
  return out; });
check('1a from the pier to the pool bridge, over it onto the garden shelf (on the shelf, not under it)', r1.bridgeFoot.r === 'arrived' && r1.garden.r === 'arrived' && r1.gardenY > 1.2, { foot: r1.bridgeFoot, garden: r1.garden });
check('1b the dorm garden read (the drought line while the pump is seized)', /pupils' garden/i.test(r1.gardenRead.said) && /drought/.test(r1.gardenRead.said), r1.gardenRead);
check("1c on to Temple-Park's old gate; the kiosk read", r1.gate.r === 'arrived' && /TOURS EVERY HOUR/.test(r1.kiosk.said), { gate: r1.gate, kiosk: r1.kiosk });
check("1d the temple's upper hall, in and out", r1.inHall === 'buhall' && r1.hallOut.r === 'entered', { in: r1.hallIn, out: r1.hallOut, at: r1.outAt });
check("1e on to the Hacienda; its telescope read, trained on the islet", r1.eastPath.r === 'arrived' && /telescope/.test(r1.scope.said), { path: r1.eastPath, scope: r1.scope });
check("1f the Hacienda's bar, in and out; the wise man on its roof talked to from below", r1.inBar === 'ih_hacienda' && r1.barOut.r === 'entered' && r1.sage.r === 'talked', { barIn: r1.barIn, barOut: r1.barOut, sage: r1.sage });

// ---------------------------------------------------------------- 2 perimeter
const r2 = await ev(() => { const out = {}, R = dp.R();
  // the garden shelf: its corners, and into both gaps at the wall's foot (between the beds and the bench)
  out.garden = [];
  for (const [x, z, tol] of [[-58.5, -72.7, 0.6], [-65.4, -72.7, 0.5], [-65.6, -74.9, 0.4], [-65.6, -70.5, 0.4], [-67.05, -73.95, 0.15], [-67.05, -71.45, 0.15], [-65.4, -72.7, 0.5], [-58.5, -72.7, 0.6]]) {
    out.garden.push(dp.go(x, z, { tol }));
    // (in a gap: walk on into the wall for a second; the nearest he gets to its face, x −67.6)
    if (x < -67) { P.face(3400 - 70, z); const G = game; G.input.keys.add('ArrowUp'); G.step(1.0); G.input.keys.delete('ArrowUp'); G.step(0.2); (out.wallX ||= []).push(+(G.hero.pos.x - 3400).toFixed(2)); }
  }
  // the kiosk and its queue (track frame: posts at across 4.0, the kiosk at 6.1)
  out.kiosk = [];
  for (const [x, z] of [[36.2, 23.0], [34.6, 27.5], [35.9, 31.4], [39.3, 32.0], [41.0, 30.6], [40.2, 27.0], [36.2, 23.0]]) out.kiosk.push(dp.go(x, z, { tol: 0.6 }));
  // the Hacienda: round both houses, through the yard's gate and back
  out.hac = [];
  // (DESERTTESTS-2112: from the kiosk to the east path, 165 m, as 1e walks it (maxT 400): by the temple's forecourt
  //  (55, -86), the way every walk from the north took, not along the inlet's shallows east of it)
  out.hac.push(dp.go(55.0, -86.0, { tol: 0.6, maxT: 400 }));
  for (const [x, z] of [[53.5, -104.0], [55.6, -113.6], [57.6, -118.0], [55.6, -122.9], [50.0, -123.2], [44.0, -123.4], [36.0, -123.8], [35.8, -114.8], [41.0, -113.6], [45.5, -113.8], [45.5, -117.5], [45.5, -113.8], [53.5, -104.0]]) out.hac.push(dp.go(x, z, { tol: 0.6 }));
  return out; });
check('2a round the garden shelf, and into both gaps at the wall\'s foot; walking on, the wall stops him at its face (x −67.6 less his girth), not 0.5 m out', r2.garden.every((q) => q.r === 'arrived') && r2.wallX.every((x) => x < -67.0 && x > -67.6), { garden: r2.garden, wallX: r2.wallX });
check('2b round the kiosk and its queue', r2.kiosk.every((q) => q.r === 'arrived'), r2.kiosk);
check("2c round the Hacienda's two houses and through its yard's gate", r2.hac.every((q) => q.r === 'arrived'), r2.hac);

// ---------------------------------------------------------------- 3 doorways, straight and on a slant; reloads
const r3 = await ev(() => { const out = [];
  for (const room of ['buhall', 'ih_hacienda']) for (const s of [0, 1, -1]) out.push({ room, ...dp.doorTwice(room, s) });
  return out; });
check('3a the upper hall and the bar: in and out, straight and on both slants, landing on the floor each way', r3.every((w) => w.in === w.room && w.out === 'desert' && w.onIn && w.onOut), r3);
const reloads = [];
for (const id of ['buhall', 'ih_hacienda']) {
  await ev((id) => { P.enter(id); const R = game.room, c = R.center; P.go(c.x + 0.5, c.z + 0.6, { tol: 0.6 }); P.settle(); }, id);
  await quitAndKeep(page, context, path.join(TMP, 'k.json')); await open(page, '?nocine&desertpolish3=old&desert1812=old'); await menu(page, 'continue');
  await ev(HELP);
  reloads.push(await ev((id) => { const G = game; P.settle(); const at = G.room?.id, onF = dp.onFloor(), r = P.enter('desert'); return { id, at, onF, out: r.r, now: G.room?.id, onOut: dp.onFloor() }; }, id));
}
check('3b Save & quit and Continue inside each: back in the same room, on its floor, and out of its door', reloads.every((q) => q.at === q.id && q.onF && q.now === 'desert' && q.onOut), reloads);
const stuck1 = await ev(() => window.__dp2.stuck.splice(0));
await browser.close();

// ---------------------------------------------------------------- 4 second visit: chapter 5 (base-07)
({ browser, context, page } = await launch());
{ const v = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await open(page, '?nocine&desertpolish3=old&desert1812=old'); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine&desertpolish3=old&desert1812=old'); await menu(page, 'continue'); }
await ev(HELP);
const r4 = await ev(() => { const G = game, out = {}; P.settle();
  out.chapter = G.story.cur?.key;
  if (G.room?.id !== 'desert') { G.regions?.ensure?.('desert', 't'); G.enterRoom('desert', (R) => R.spawn, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); G.step(1); P.settle(); }
  out.go = dp.go(-65.6, -72.7, { maxT: 400 }); out.garden = dp.read('garden');
  out.gate = dp.go(37.0, 23.5, { maxT: 400 }); out.kiosk = dp.read('kiosk');
  out.hall = P.enter('buhall');
  out.temple = P.enter('butemple'); out.inTemple = G.room?.id, out.onT = dp.onFloor();
  out.back = P.enter('buhall'); out.inHall = G.room?.id; out.onH = dp.onFloor();
  out.out = P.enter('desert'); out.outRoom = G.room?.id;
  out.path = dp.go(53.5, -104.0, { maxT: 400 }); out.scope = dp.read('scope');
  return out; });
check('4a chapter 5: the garden, the kiosk and the telescope still there and read; the garden\'s line no longer the drought\'s', r4.chapter === 'steam' && /pupils' garden/i.test(r4.garden.said) && !/drought/.test(r4.garden.said) && /TOURS/.test(r4.kiosk.said) && /telescope/.test(r4.scope.said), r4);
check('4b chapter 5: the upper hall on into the temple and back to the hall, both ways, on the floor; out to the island', r4.inTemple === 'butemple' && r4.onT && r4.inHall === 'buhall' && r4.onH && r4.outRoom === 'desert', { hall: r4.hall, temple: r4.temple, back: r4.back, out: r4.out });
const r5 = await ev(() => { const G = game, s = G.snapshot(), k = G.rooms.desert.dp2, sol = k.solids.find((q) => q.hw > 0.8 && q.hd > 0.6 && q.x < 45 && q.z > 20);
  s.room = 'desert'; s.hero.x = 3400 + sol.x; s.hero.z = sol.z; s.flags.dp2_marker = 9;
  G.applySave(s); G.step(0.5); P.settle(); const h = G.hero, lx = h.pos.x - 3400, lz = h.pos.z;
  const inside = k.solids.some((q) => Math.abs(lx - q.x) < q.hw && Math.abs(lz - q.z) < q.hd);
  return { room: G.room?.id, at: [+lx.toFixed(1), +lz.toFixed(1)], inside, flag: G.flags.dp2_marker, done: !!G.flags.c4_done, onF: dp.onFloor(), walk: dp.go(37.0, 23.5).r }; });
check('4c an old save standing inside the kiosk loads on open ground nearby, its flags kept, and walks on', r5.room === 'desert' && !r5.inside && r5.onF && r5.flag === 9 && r5.done && r5.walk === 'arrived', r5);
await ev(() => { const G = game; dp.go(57.0, -112.0); G.save(false); const h = G.hero; h.clovers = 0; h.invuln = 0; h.damage(99); for (let i = 0; i < 120 && G.state === 'play'; i++) G.step(1 / 30); });
const dead = await ev(() => game.state);
const reloaded = page.waitForEvent('load', { timeout: 300000 });
await page.click('#gameover [data-act="retry"]', { timeout: 60000 }); await reloaded;
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state === 'play', null, { timeout: 300000 });
await page.evaluate(() => { game.testFreeze = true; });
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/player.js', import.meta.url)) });
await ev(HELP);
const r6 = await ev(() => { const G = game; P.settle(); const h = G.hero; return { dead: h.dead, room: G.room?.id, at: dp.at(), onF: dp.onFloor(), walk: dp.go(57.6, -118.0).r }; });
check('4d death by the Hacienda, then Retry: back on the island at the save, alive, walking', dead === 'gameover' && r6.room === 'desert' && !r6.dead && r6.onF && r6.walk === 'arrived', { dead, r6 });
const stuck2 = await ev(() => window.__dp2.stuck.splice(0));
check('no stuck point on any walk (Up held, under 5 cm of progress in 0.5 s)', stuck1.length + stuck2.length === 0, { stuck1, stuck2 });
await browser.close();

// ---------------------------------------------------------------- ?desertpolish2=old: none of it; the wall's old collider
({ browser, context, page } = await launch());
await open(page, '?nocine&desertpolish2=old&desertpolish3=old&desert1812=old'); await menu(page, 'new');
await ev(CH4);
const r7 = await ev(() => { const G = game; G.enterRoom('desert', { x: 3400 - 50, z: 2, a: 0 }, true); G.step(0.5); P.settle();
  const R = G.rooms.desert, PH = G.physics;
  return { dp2: !!R.dp2, reads: R.reads.filter((q) => ['garden', 'scope', 'kiosk'].includes(q.id)).length, boards: !!R.group.getObjectByName('dp2 boards'), wall: +PH.groundAt(3400 - 67.3, -73.95, 20).toFixed(2) }; });
check('?desertpolish2=old: no garden, telescope, kiosk or their reads; the wall\'s collider 0.5 m out from its face as before', !r7.dp2 && r7.reads === 0 && !r7.boards && r7.wall > 9, r7);
await browser.close();
fs.rmSync(TMP, { recursive: true, force: true });
done();
