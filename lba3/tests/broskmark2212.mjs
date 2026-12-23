// DESERTHOUSES-2212 (desert1812/kesh.js BROSK22): Brosk's mark 0.9 m east of his counter's middle, so that Baldino's window
// (desertpolish4.js 'baldwin') is read while he is at his stall. Short, chapter 4 (base-07-dig), Twinsen by the keys:
//   1  Brosk at his mark: facing his customers, behind the counter, on free ground
//   2  Baldino's window: with Brosk held at the mark, then at his wares, Twinsen walks to it, looks at it and reads it
//   3  the talk: from the front, before the middle of the counter and before him, he answers and turns to Twinsen
//   4  his round: mark, wares, the look across the water and back, twice; nobody else within a metre of the mark meanwhile
//   5  saves: made on his mark, and on the old one: loaded, Twinsen stands free of him and walks away
//   6  why he moved: the places round the read's spot from which looking at the window reads it, with him at his mark now and
//      at the counter's middle (?deserthouses2212=old)
//   7  AWNING-HEAD-2212 (desert.js): in his talk from the front and from both front corners, the stall's canvas is more than
//      half solid over his head for no longer than its own fade at the start (0.10 s; 0.15 allowed), and at the talk's end
//      it is not over it; with ?awninghead2212=old it comes back solid over his head from the front-east corner
//      (measured 23.12, 15 talks a side: up to 0.43 s from the front, 0.25 s front-west, 0.57 s front-east)
//   8  COUNTERWEST-2312 (row 458): his Talk at both ends of the counter on the customers' side, with him at his mark and at his
//      wares; not from behind it where he is out of reach, nor before it once he looks across the water; with ?counterwest=old
//      none at the west end
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function session(q, save = SAVE) {
  const { browser, page } = await launch(); const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test'); const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero, r2 = (v) => +v.toFixed(2);
    window.BT = { o, D, h, r2, B: () => G.npcs.find((n) => n.def.id === 'dtrader'),
      put: (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); h.pos.set(o.x + x, G.physics.terrain.heightAt(o.x + x, o.z + z), o.z + z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      hold: (x, z) => { const b = BT.B(); b.placeAt({ x: o.x + x, z: o.z + z, a: 0 }); b.track = null; b.controlled = true; },
      at: (e) => [r2(e.pos.x - o.x), r2(e.pos.z - o.z)] }; });
  return { browser, page, ev };
}
const WINDOW = [-44.7, -2.12];
// from the terrace's paving, north of the stall, to where the window is read; what looking at the window offers
const READ = ([W, hold]) => { const G = game, D = BT.D, R = D.reads.find((e) => e.id === 'baldwin'); BT.put(-42.4, -5.2); BT.hold(...hold); const g = P.go(R.x, R.z, { tol: 0.4, maxT: 20 }); BT.h.angle = Math.atan2(BT.o.x + W[0] - BT.h.pos.x, BT.o.z + W[1] - BT.h.pos.z); G.step(0.1); const it = G.findInteractable(), id = it?.id || it?.npc?.def.id || it?.label || null; let said = null; if (id === 'baldwin') { P.tap('KeyE', 0.1); said = G.state; P.settle(); } const out = { r: g.r, at: BT.at(BT.h), brosk: BT.at(BT.B()), it: id, said }; BT.B().controlled = false; return out; };

// every free place within 1.6 m of the spot, 0.2 m apart, Twinsen looking at the window: how many offer the read
const SWEEP = ([W, hold]) => { const G = game, R = BT.D.reads.find((e) => e.id === 'baldwin'), h = BT.h, keep = h.pos.clone(), ka = h.angle; BT.put(-38, -5.5); BT.hold(...hold); let free = 0, reads = 0, talks = 0; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const x = R.x + i * 0.2, z = R.z + j * 0.2, y = G.physics.terrain.heightAt(x, z); if (Math.hypot(i, j) > 8 || G.physics.blockedAt(x, z, y, 0.38) || G.npcs.some((n) => n.present && Math.hypot(n.pos.x - x, n.pos.z - z) < 0.7)) continue; free++; h.pos.set(x, y, z); h.angle = Math.atan2(BT.o.x + W[0] - x, BT.o.z + W[1] - z); const it = G.findInteractable(); if (it?.id === 'baldwin') reads++; else if (it?.npc) talks++; } h.pos.copy(keep); h.angle = ka; BT.B().controlled = false; return { free, reads, talks }; };

// the talk from `ang` round him (0 the front, - west), walking at him by the keys; the canvas over his head joint, 60 a second
const AWNING = async (angs) => { const THREE = await import('three'), G = game, h = BT.h, b = BT.B(), S = BT.D.npcSpots.trader, cam = G.camera, ray = new THREE.Raycaster(), aw = G.scene.getObjectByName('stall awning'), out = {};
  for (const ang of angs) { P.settle(); BT.hold(S.x - BT.o.x, S.z - BT.o.z); BT.put(S.x - BT.o.x + Math.sin(ang) * 5, S.z - BT.o.z + Math.cos(ang) * 5); P.face(b.pos.x, b.pos.z); G.step(0.4);
    for (let i = 0; i < 60 && !(P.target()?.id === 'dtrader' && Math.hypot(h.pos.x - b.pos.x, h.pos.z - b.pos.z) < 2.5); i++) { P.face(b.pos.x, b.pos.z); P.holdFor(['ArrowUp'], 1 / 20); }
    b.controlled = false; P.tap('KeyE', 1 / 60); const st = G.state; let solid = 0, over = false;
    for (let i = 0; i < 150 && G.state === 'dialog'; i++) { G.step(1 / 60); cam.updateMatrixWorld(); aw.updateMatrixWorld(); const d = b.rig.j.head.getWorldPosition(new THREE.Vector3()).sub(cam.position), L = d.length(); ray.set(cam.position, d.divideScalar(L)); ray.near = 0.05; ray.far = L - 0.1; over = ray.intersectObject(aw, false).length > 0; if (over && (!aw.material.transparent || aw.material.opacity > 0.5)) solid += 1 / 60; }
    out[ang] = { st, solid: BT.r2(solid), over }; P.settle(); G.step(0.3); }
  return out; };

// what Twinsen, looking at Brosk, is offered from each place (the counter's middle is 0, 0), Brosk held at [mark, wares, water]
const COUNTER = () => { const G = game, S = BT.D.npcSpots.trader, mx = S.x - BT.o.x, mz = S.z - BT.o.z, at = { mark: [mx, mz], wares: [mx + 0.2, mz + 0.55], water: [mx + 1.6, mz - 3.1] }, out = {};
  for (const [k, [bx, bz]] of Object.entries(at)) for (const [w, x, z] of [['west', -1.85, 0.48], ['east', 1.85, 0.48], ['behind', -0.6, -3.8]]) { BT.put(-43.1 + x, -1 + z); BT.hold(bx, bz); P.face(BT.B().pos.x, BT.B().pos.z); G.step(0.1); out[k + ' ' + w] = P.target()?.id === 'dtrader'; }
  return out; };
const N = await session('');
const m = await N.ev(() => { const G = game, S = BT.D.npcSpots.trader, y = G.physics.terrain.heightAt(S.x, S.z); BT.put(-38, -5.5); BT.B().placeAt({ x: S.x, z: S.z, a: S.a }); return { mark: [BT.r2(S.x - BT.o.x), BT.r2(S.z - BT.o.z), S.a], blocked: G.physics.blockedAt(S.x, S.z, y, 0.4), wares: G.physics.blockedAt(S.x + 0.2, S.z + 0.55, y, 0.2) }; });
check('1 his mark 0.9 m east of the counter\'s middle, behind it, facing his customers, on free ground', m.mark[0] === -42.2 && m.mark[1] === -2.4 && m.mark[2] === 0 && !m.blocked, m);
const rMark = await N.ev(READ, [WINDOW, [-42.2, -2.4]]), rWares = await N.ev(READ, [WINDOW, [-42.0, -1.85]]);
check('2 with Brosk at his mark, Twinsen walks to Baldino\'s window, looks at it and reads it', rMark.r === 'arrived' && rMark.it === 'baldwin' && rMark.said === 'dialog', rMark);
check('2 the same with Brosk at his wares', rWares.r === 'arrived' && rWares.it === 'baldwin' && rWares.said === 'dialog', rWares);
const sweep = await N.ev(SWEEP, [WINDOW, [-42.2, -2.4]]);
const talk = await N.ev(() => { const G = game, out = {}; for (const [id, x] of [['before the middle of the counter', -43.1], ['before him', -42.2]]) { BT.put(x, 1.6, Math.PI); BT.hold(-42.2, -2.4); const g = P.go(BT.o.x + x, BT.o.z + 0.3, { tol: 0.2, maxT: 10 }); BT.h.angle = Math.PI; P.holdFor(['ArrowUp'], 0.6); const b = BT.B(); G.step(0.1);   // (up to the counter, looking straight over it)
    const tg = P.target(); b.controlled = false; P.tap('KeyE', 0.1); const st = G.state; for (let i = 0; i < 20; i++) G.step(1 / 20); const to = Math.atan2(BT.h.pos.x - b.pos.x, BT.h.pos.z - b.pos.z), off = Math.abs(((b.rig?.root?.rotation?.y ?? b.angle) - to + Math.PI * 3) % (Math.PI * 2) - Math.PI); out[id] = { r: g.r, at: BT.at(BT.h), tg: tg?.id, st, off: BT.r2(off), angle: BT.r2(b.angle) }; P.settle(); } return out; });
check('3 from the front he answers, before the middle of the counter and before him, and turns to Twinsen', Object.values(talk).every((t) => t.tg === 'dtrader' && t.st === 'dialog' && t.off < 0.6), talk);
const round = await N.ev(() => { const G = game, S = BT.D.npcSpots.trader, b = BT.B(); BT.put(-37.5, -6.5); b.placeAt({ x: S.x, z: S.z, a: S.a }); const seen = []; let last = null, close = 9, who = null, a = null, t = 0, still = 0; const near = (x, z) => Math.hypot(b.pos.x - S.x - x, b.pos.z - S.z - z) < 0.35;
  for (; t < 220 && (seen.filter((s) => s === 'mark').length < 3 || (last === 'mark' && still < 4)); t += 0.25) { G.step(0.25); const at = near(0, 0) ? 'mark' : near(0.2, 0.55) ? 'wares' : near(1.6, -3.1) ? 'water' : null; if (at && at !== last) { seen.push(at); last = at; } if (at === 'mark') { still += 0.25; if (still > 3) a = b.angle; } else still = 0; for (const n of G.npcs) if (n !== b && n.present) { const d = Math.hypot(n.pos.x - S.x, n.pos.z - S.z); if (d < close) { close = d; who = n.def.id; } } }
  return { seen, t, a: BT.r2(a ?? 9), close: BT.r2(close), who }; });
check('4 his round: from his mark to the wares and the look across the water and back to it, twice, facing his customers there', round.seen.filter((s) => s === 'mark').length >= 3 && round.seen.includes('wares') && round.seen.includes('water') && Math.abs(round.a) < 0.35, round);
check('4 nobody else within a metre of his mark meanwhile', round.close > 1.0, round);
const aw = await N.ev(AWNING, [0, -0.6, 0.6, 0.4]);
check('7 his talk from the front and both front corners: the canvas is not solid over his head beyond its own fade (0.15 s), nor over it at the end', Object.values(aw).every((t) => t.st === 'dialog' && t.solid <= 0.15 && !t.over), aw);
const saves = []; for (const [x, z] of [[-42.2, -2.4], [-43.1, -2.4]]) saves.push(await N.ev(([x, z]) => { P.settle(); BT.put(x + 0, z, 0); BT.h.pos.set(BT.o.x + x, BT.h.pos.y, BT.o.z + z); game.save(false); return localStorage.getItem('lba3_save_v1'); }, [x, z]));
const ends = await N.ev(COUNTER);
await N.browser.close();
const C = await session('&counterwest=old'), endsOld = await C.ev(COUNTER); await C.browser.close();
check('8 his Talk at both ends of the counter, with him at his mark and at his wares; not from behind out of reach, nor while he looks across the water', ['mark', 'wares'].every((k) => ends[k + ' west'] && ends[k + ' east'] && !ends[k + ' behind']) && !['west', 'east', 'behind'].some((w) => ends['water ' + w]), ends);
check('8 ?counterwest=old: none at the west end, the rest the same', !endsOld['mark west'] && !endsOld['wares west'] && Object.keys(ends).every((k) => / west$/.test(k) || ends[k] === endsOld[k]), endsOld);
for (const [i, sv] of saves.entries()) { const L = await session('', sv); const q = await L.ev(() => { const G = game, b = BT.B(), h = BT.h; P.settle(); G.step(0.5); P.settle(); const d0 = Math.hypot(h.pos.x - b.pos.x, h.pos.z - b.pos.z), at = BT.at(h), solid = +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); const g = P.go(BT.o.x - 41.4, BT.o.z - 5.0, { tol: 0.4, maxT: 15 }); return { room: G.room?.id, at, brosk: BT.at(b), d: BT.r2(d0), solid, away: g.r }; }); await L.browser.close();
  check(`5 a save made on ${i ? 'the old mark' : 'his mark'}: loaded, he stands free of Brosk (0.6 m) and of the stall, and walks away`, q.room === 'desert' && q.d > 0.6 && q.solid < 0.05 && q.away === 'arrived', q); }
const O = await session('&deserthouses2212=old');
const old = await O.ev(() => { const S = BT.D.npcSpots.trader; return [BT.r2(S.x - BT.o.x), BT.r2(S.z - BT.o.z)]; }), sweepOld = await O.ev(SWEEP, [WINDOW, [-43.1, -2.4]]);
await O.browser.close();
const A = await session('&awninghead2212=old'), awOld = await A.ev(AWNING, [0.6, 0.4]); await A.browser.close();
check('7 ?awninghead2212=old: it is solid over his head for more than 0.2 s from the front-east corner', Object.values(awOld).some((t) => t.st === 'dialog' && t.solid > 0.2), awOld);
check('6 looking at the window, his Talk comes in its place at one in six places or fewer now; at the counter\'s middle (the old switch) at more than half', old[0] === -43.1 && sweep.talks * 6 <= sweep.free && sweep.reads > sweepOld.reads && sweepOld.talks * 2 > sweepOld.free, { now: sweep, old: sweepOld });
done();
