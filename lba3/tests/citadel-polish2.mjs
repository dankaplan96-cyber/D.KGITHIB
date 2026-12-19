// CITADEL-POLISH-2 (docs/world-polish.md "Citadel"; src/game/citadelpolish2.js): the second pass's placements, in the
// chapter 1, 8, 10 and 14 states (saves base-01, base-11-town and base-13-cit: real save points outdoors on Citadel,
// none of which steps into a cutscene; chapter 10 by its flags over base-12), and the old build under ?citadelpolish2=old.
//   FEET    nobody stands under the support below them
//   BENCH   Twinsen's bench stands 0.12 m further from his wall (its back was in the window's flower box)
//   STOCK   the ending's delivery by Pippa's stall (wave7 stall stock, shown from chapter `home`): each piece's
//           footprint on one level, off the square's ring of steps; shown, they are solid; hidden, they are not
//   BROOM   no slot between the shop's broom and bucket and its awning's south pole
//   (the barge's crate and the mooring bitt have no solid to read: tests/place-scan.mjs ONLY=citadel judges them)
//   STONES  once the plateau's stepping stones have risen, the three pockets between their columns are filled
//   BOARD   the harbour office's board hangs across its arm (facing the quay), the other five along theirs
//   OLD     ?citadelpolish2=old: all of them as they were; the same save loads
// Automated runtime only (SwiftShader). SERVE=1 node tests/citadel-polish2.mjs   (CH=1,8,10,14; NOOLD=1)
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { check } = checker();
const FX = { 1: 'base-01', 8: 'base-11-town', 10: 'base-12', 14: 'base-13-cit' };
// (chapter 10, `throttle`, has no save outdoors on Citadel: base-12 with tests/exp-survey.mjs's BASE flags set, as tests/citadel-polish1.mjs stages it)
const BASE = (() => { const src = fs.readFileSync(path.join(HERE, 'exp-survey.mjs'), 'utf8'); const a = src.indexOf('const BASE = {'), b = src.indexOf('\nconst helpers'); return new Function(src.slice(a, b) + '\nreturn BASE;')(); })();
const WANT = (process.env.CH || '1,8,10,14').split(',').map(Number);
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
async function load(n, q = '') {
  await open(page, '?nocine' + q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(FX[n]));
  await open(page, '?nocine' + q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  if (n === 10) await ev((flags) => { const G = game; P.settle(); G.scene323?.reset(); const i = G.story.chapters.findIndex((x) => x.key === 'throttle');
    for (const k of Object.keys(G.flags)) delete G.flags[k]; Object.assign(G.flags, flags, { exp: 1, chapter: i, chapterKey: 'throttle' });
    G.hero.hasBall = true; G.hero.hasSword = true; G.story.applyFlags(); G.step(0.5); P.settle(); }, BASE);
  return ev(() => { const G = game; G.testFreeze = true; if (G.room) G.exitRoom({ x: -36, z: -10, a: 0 }, true, true); G.step(0.5); P.settle(); G.step(0.5); P.settle(); return { key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', state: G.state }; });
}
const probe = () => ev(async () => { if (typeof W7 === 'undefined') window.W7 = (await import('/src/game/wave7world.js')).W7; const G = game, W = G.world, PH = G.physics, f = (v) => +(+v).toFixed(2);
  const feet = (G.npcs || []).filter((p) => p.present && p.pos && Math.abs(p.pos.x) < 400 && Math.abs(p.pos.z) < 400 && (!p.region || p.region === 'citadel'))
    .map((p) => ({ id: p.def?.id ?? p.name, x: f(p.pos.x), z: f(p.pos.z), off: f(p.pos.y - PH.groundAt(p.pos.x, p.pos.z, p.pos.y + 1.2)) }));
  const tw = W.houses.find((h) => h.id === 'twinsen'), seat = (W.seats || []).find((s) => s.own === 'twinsen');
  const benchOut = tw && seat ? f((seat.x - tw.x) * Math.sin(tw.ry) + (seat.z - tw.z) * Math.cos(tw.ry) - tw.d / 2) : null;
  const S = typeof W7 !== 'undefined' ? W7.stallStock : null;
  const level = (c, r) => { const ys = [[0, 0], [r, r], [r, -r], [-r, r], [-r, -r]].map(([dx, dz]) => PH.groundAt(c.x + dx, c.z + dz)); return f(Math.max(...ys) - Math.min(...ys)); };
  const solidAt = (c) => PH.near(c.x, c.z).some((q) => q.enabled !== false && q.noStand && Math.hypot(q.x - c.x, q.z - c.z) < 0.02);
  let stock = null;
  if (S) { const off = [solidAt(S.at), solidAt(S.cask)]; S.setOn(true); const on = [solidAt(S.at), solidAt(S.cask)]; S.setOn(false);
    stock = { at: [f(S.at.x), f(S.at.z)], cask: [f(S.cask.x), f(S.cask.z)], level: [level(S.at, 0.45), level(S.cask, 0.36)], apart: f(Math.hypot(S.at.x - S.cask.x, S.at.z - S.cask.z)), off, on }; }
  const yT = PH.groundAt(-33.3, 2.55, 4);
  return { feet, benchOut, stock, broomSlot: !PH.blockedAt(-33.3, 2.55, yT, 0.12), yT: f(yT), stones: { risen: !!W.stonesRisen, plugs: (W.stonePlugs || []).length }, plates: (W.cp1?.plates || []).map((p) => [p.id, !!p.across]) }; });

for (const n of WANT) {
  const L = await load(n);
  check(`ch${n}: the save loads, outdoors on Citadel, in play`, L.room === 'citadel' && L.state === 'play', L);
  const r = await probe();
  const sunk = r.feet.filter((p) => p.off < -0.06);
  check(`ch${n} FEET: nobody stands under the support below them (${r.feet.length} out)`, sunk.length === 0, sunk);
  check(`ch${n} BENCH: Twinsen's bench 0.12 m further from his wall`, r.benchOut != null && Math.abs(r.benchOut - 0.72) < 0.02, r.benchOut);
  check(`ch${n} STOCK: the stall's delivery pieces each on one level, apart, solid only when shown`, !!r.stock && r.stock.level.every((v) => v < 0.02) && r.stock.apart > 0.64 && r.stock.off.every((v) => !v) && r.stock.on.every((v) => v), r.stock);
  check(`ch${n} BROOM: no slot between the shop's broom and bucket and the awning's pole`, !r.broomSlot, { slot: r.broomSlot, y: r.yT });
  check(`ch${n} STONES: the plateau's stepping stones' nooks are closed once they have risen (risen ${r.stones.risen})`, r.stones.plugs === (r.stones.risen ? 3 : 0), r.stones);
  check(`ch${n} BOARD: the harbour office's board across its arm, the other five along theirs`, r.plates.length === 6 && r.plates.every(([id, a]) => a === (id === 'baggage')), r.plates);
}
if (!process.env.NOOLD) {
  const L = await load(1, '&citadelpolish2=old'), r = await probe();
  check('OLD: the save loads, outdoors on Citadel', L.room === 'citadel' && L.state === 'play', L);
  check('OLD: the bench, the stall\'s delivery, the broom and the board as they were', Math.abs(r.benchOut - 0.6) < 0.02 && r.stock?.level.some((v) => v > 0.1) && r.broomSlot && r.stones.plugs === 0 && r.plates.every(([, a]) => !a), { benchOut: r.benchOut, stock: r.stock, broomSlot: r.broomSlot, plates: r.plates });
}
await browser.close();
done();
