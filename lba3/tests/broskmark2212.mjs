// DESERTHOUSES-2212 (desert1812/kesh.js BROSK22): Brosk's mark 0.9 m east of his counter's middle, so that Baldino's window
// (desertpolish4.js 'baldwin') is read while he is at his stall. Short, chapter 4 (base-07-dig), Twinsen by the keys:
//   1  Brosk at his mark: facing his customers, behind the counter, on free ground
//   2  Baldino's window: with Brosk held at the mark, then at his wares, Twinsen walks to it, looks at it and reads it
//   3  the talk: from the front, before the middle of the counter and before him, he answers and turns to Twinsen
//   4  his round: mark, wares, the look across the water and back, twice; nobody else within a metre of the mark meanwhile
//   5  saves: made on his mark, and on the old one: loaded, Twinsen stands free of him and walks away
//   6  why he moved: the places round the read's spot from which looking at the window reads it, with him at his mark now and
//      at the counter's middle (?deserthouses2212=old)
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
const saves = []; for (const [x, z] of [[-42.2, -2.4], [-43.1, -2.4]]) saves.push(await N.ev(([x, z]) => { P.settle(); BT.put(x + 0, z, 0); BT.h.pos.set(BT.o.x + x, BT.h.pos.y, BT.o.z + z); game.save(false); return localStorage.getItem('lba3_save_v1'); }, [x, z]));
await N.browser.close();
for (const [i, sv] of saves.entries()) { const L = await session('', sv); const q = await L.ev(() => { const G = game, b = BT.B(), h = BT.h; P.settle(); G.step(0.5); P.settle(); const d0 = Math.hypot(h.pos.x - b.pos.x, h.pos.z - b.pos.z), at = BT.at(h), solid = +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); const g = P.go(BT.o.x - 41.4, BT.o.z - 5.0, { tol: 0.4, maxT: 15 }); return { room: G.room?.id, at, brosk: BT.at(b), d: BT.r2(d0), solid, away: g.r }; }); await L.browser.close();
  check(`5 a save made on ${i ? 'the old mark' : 'his mark'}: loaded, he stands free of Brosk (0.6 m) and of the stall, and walks away`, q.room === 'desert' && q.d > 0.6 && q.solid < 0.05 && q.away === 'arrived', q); }
const O = await session('&deserthouses2212=old');
const old = await O.ev(() => { const S = BT.D.npcSpots.trader; return [BT.r2(S.x - BT.o.x), BT.r2(S.z - BT.o.z)]; }), sweepOld = await O.ev(SWEEP, [WINDOW, [-43.1, -2.4]]);
await O.browser.close();
check('6 looking at the window, his Talk comes in its place at one in six places or fewer now; at the counter\'s middle (the old switch) at more than half', old[0] === -43.1 && sweep.talks * 6 <= sweep.free && sweep.reads > sweepOld.reads && sweepOld.talks * 2 > sweepOld.free, { now: sweep, old: sweepOld });
done();
