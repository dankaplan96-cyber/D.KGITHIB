// LOAD-ROOF (FEEDBACK-REGISTRY row 350, `?loadroof=old`): a save made standing on a floor with something higher over it
// (a roof, a canopy, an upper storey) loaded him on the highest surface there: the save kept x and z only and every load
// asked the ground from infinitely high. Now the save keeps the floor (hero.floor) and the load puts him on it.
//   A  Zeelich, under the mill's roof and under the stall canopy (region rooms: the spot is his own): Save & quit, Continue
//      (a real reload): on the floor, nothing in him, he walks off it by held keys; Continue again: still there.
//      The Hamalayi, under the landing at (4294.3, 58.1): the same (the old build moved him out from under it, saneSpot)
//   B  Citadel: a save there is the last safe spot (stableSpot, level ground a metre round), which now keeps its floor.
//      The one floor under something higher found on Citadel (a scan of the whole town at 0.7 m, its corner at 0.2 m) is
//      the stair under the landing slab at (-101.8, 84.4): never a safe spot, so a save made on it keeps the last safe
//      spot before it, in both builds. Checked: that, and the save loads on the saved floor there
//   C  a save from before the change (no floor): where the old build put it, both builds alike
//   D  a floor that is not there any more (a made-up height): the highest surface, as before, nobody inside a solid
//   E  the Desert's old buildings: an x/z-only save at the middle of one (inside its solid box) — the breaker's case:
//      on the ground beside it (OLDSAVE-IN, row 352); `?oldsavein=old`: on its roof
//   H  `?loadroof=old`: A and B load on the roof (the bug reproduced)
// SERVE=1 node tests/load-roof.mjs    Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker, quitAndKeep } from './lib/boot.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check } = checker({ info: 'always' });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'loadroof-'));
const FIX = (n) => JSON.parse(fs.readFileSync(fileURLToPath(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url)), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// the places (world metres): floor = the floor he stands on, roof = the highest surface over it (scan, this build)
const SPOTS = [
  { id: 'zeelich-mill', fix: 'base-05', room: 'zeelich', x: 2395.0, z: -19.5, floor: 6.0, roof: 14.75 },
  { id: 'zeelich-canopy', fix: 'base-05', room: 'zeelich', x: 2389.4, z: 22.5, floor: 6.0, roof: 8.35 },
  { id: 'hamalayi-landing', fix: 'base-09', room: 'hamalayi', x: 4294.3, z: 58.1, floor: 2.98, roof: 7.21, moved: true },   // (HAMA-POLISH-1's saneSpot took him out from under it)
  { id: 'citadel-stair', fix: 'base-13-cit', room: null, x: -101.8, z: 84.4, floor: 2.78, roof: 6.05, stair: true },
];
const HELP = () => {
  window.lr = {
    // the title's Continue path over the save in localStorage (as p68-saves does), then a second of play
    cont: async () => { const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
      while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 200)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
      G.testFreeze = true; for (let i = 0; i < 10; i++) G.step(0.1); P.settle(); return G.state; },
    // stand him on the floor at (x, z) in room (null: Citadel), then 2 s of standing (Citadel's last safe spot follows him)
    place: (room, x, z, floor) => { const G = game, h = G.hero;
      if ((G.room?.id ?? null) !== room) { if (room) G.enterRoom(room, { x, z, a: 0 }, true, true); else G.exitRoom({ x, z, a: 0 }, true, true); }
      h.pos.set(x, G.physics.groundAt(x, z, floor + 0.1), z); h.angle = 0; h.vy = 0; h.onGround = true; h.prevPos?.copy(h.pos);
      for (let i = 0; i < 20; i++) G.step(0.1); P.settle();
      return { y: +h.pos.y.toFixed(2), stable: G.stableSpot(h.pos), safe: G.lastSafe ? { x: +G.lastSafe.x.toFixed(2), z: +G.lastSafe.z.toFixed(2), y: G.lastSafe.y != null ? +G.lastSafe.y.toFixed(2) : null } : null }; },
    // where he is, how far into anything, and does he walk off: 8 ways by the game's move rule, then (walk) held keys
    look: (x, z, walk = true) => { const G = game, h = G.hero, P_ = G.physics, r = h.radius || 0.4;
      const p = h.pos.clone(); let ways = 0;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, act = { pos: p.clone(), radius: r, onGround: true, vy: 0 }; for (let s = 0; s < 4; s++) P_.move(act, Math.sin(a) * 0.1, Math.cos(a) * 0.1); if (Math.hypot(act.pos.x - p.x, act.pos.z - p.z) > 0.2 && Math.abs(act.pos.y - p.y) < 0.6) ways++; }
      const o = { room: G.room?.id ?? null, at: [+h.pos.x.toFixed(2), +h.pos.y.toFixed(2), +h.pos.z.toFixed(2)], off: +Math.hypot(h.pos.x - x, h.pos.z - z).toFixed(2), overlap: +P_.overlapAt(h.pos.x, h.pos.z, h.pos.y, r).toFixed(3), inside: P_.blockedAt(h.pos.x, h.pos.z, h.pos.y, 0), ways };
      if (!walk) return o;
      let walked = 0;
      for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { if (walked > 0.6) break; const q = h.pos.clone(); h.angle = a; G.input.keys.add('ArrowUp'); for (let i = 0; i < 30; i++) G.step(1 / 30); G.input.keys.delete('ArrowUp'); for (let i = 0; i < 5; i++) G.step(0.1); walked = Math.max(walked, Math.hypot(h.pos.x - q.x, h.pos.z - q.z)); }
      o.walked = +walked.toFixed(2); o.after = +h.pos.y.toFixed(2); return o; },
    saved: () => { const s = JSON.parse(localStorage.getItem('lba3_save_v1')); return { room: s.room, x: s.hero.x, z: s.hero.z, floor: s.hero.floor ?? null }; },
    edit: (f) => { const s = JSON.parse(localStorage.getItem('lba3_save_v1')); f(s); localStorage.setItem('lba3_save_v1', JSON.stringify(s)); },
  };
};
let browser, context, page;
const ev = (f, a) => page.evaluate(f, a);
const boot = async (q, fix) => {
  if (browser) await browser.close();
  ({ browser, context, page } = await launch());
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), FIX(fix)); await open(page, '?nocine' + q); await menu(page, 'continue'); await ev(HELP);
  await ev(() => lr.cont());
};
// one spot: stand there, Save & quit, Continue (the real reload); then Continue again in the same page
const run = async (q, S) => {
  await boot(q, S.fix);
  const placed = await ev(([r, x, z, f]) => lr.place(r, x, z, f), [S.room, S.x, S.z, S.floor]);
  await quitAndKeep(page, context, path.join(TMP, 'k.json')); await open(page, '?nocine' + q); await ev(HELP);
  const saved = await ev(() => lr.saved());
  await menu(page, 'continue'); await ev(() => lr.cont());
  const first = await ev(([x, z]) => lr.look(x, z, false), [S.x, S.z]);
  // the second load: a save made at once after the first (nothing walked), Continue again in the same page; then he walks
  const again = await ev(async ([x, z]) => { game.save(false); const s = lr.saved(); await lr.cont(); return { saved: s, look: lr.look(x, z) }; }, [S.x, S.z]);
  return { placed, saved, first, saved2: again.saved, second: again.look };
};
const onFloor = (S, o, walk = true) => o.room === S.room && (S.stair || o.off < 0.6) && Math.abs(o.at[1] - S.floor) < 0.3 && o.overlap < 0.03 && !o.inside && o.ways >= 6 && (!walk || o.walked > 0.6);
const onRoof = (S, o) => o.at[1] > S.floor + 1.5;

// ============================================================ A, B: the new build
const res = {};
for (const S of SPOTS) {
  res[S.id] = await run('', S);
  console.log('INFO', S.id, JSON.stringify(res[S.id]));
  const R = res[S.id];
  if (S.stair) {
    const sv = R.saved, f = sv.floor, at = (o) => ({ ...S, x: sv.x, z: sv.z, floor: f?.y ?? -99 });
    check(`B ${S.id}: the stair under the landing is no safe spot (the save keeps the last one before it, with its floor)`, !R.placed.stable && f && Math.hypot(sv.x - S.x, sv.z - S.z) > 1 && f.x === sv.x && f.z === sv.z, R.placed);
    check(`B ${S.id}: Save & quit, Continue: on the saved floor at the saved spot, nothing in him, 6+ ways off`, onFloor(at(), R.first, false) && R.first.off !== undefined, { saved: sv, first: R.first });
    check(`B ${S.id}: saved at once after that load, Continue again: the same, and he walks off it by held keys`, R.saved2.floor && Math.abs(R.saved2.floor.y - f.y) < 0.05 && onFloor(at(), R.second), { saved: R.saved2, look: R.second });
    continue;
  }
  check(`A ${S.id}: the save keeps his floor (${S.floor} m, the roof over it ${S.roof} m)`, R.saved.floor && Math.abs(R.saved.floor.y - S.floor) < 0.05, R.saved);
  check(`A ${S.id}: Save & quit, Continue: on that floor, not on the roof; nothing in him; 6+ ways off it`, onFloor(S, R.first, false), R.first);
  check(`A ${S.id}: saved at once after that load, Continue again: still on the floor, and he walks off it by held keys`, R.saved2.floor && onFloor(S, R.second), { saved: R.saved2, look: R.second });
}

// ============================================================ C, D: a save from before the change; a floor that is gone
{ const S = SPOTS[0];
  await boot('', S.fix); await ev(([r, x, z, f]) => lr.place(r, x, z, f), [S.room, S.x, S.z, S.floor]);
  const c = await ev(async ([x, z, f]) => { const G = game, h = G.hero; h.pos.set(x, G.physics.groundAt(x, z, f + 0.1), z); h.onGround = true; for (let i = 0; i < 20; i++) G.step(0.1); G.save(false);
    lr.edit((s) => { delete s.hero.floor; }); await lr.cont(); const noFloor = lr.look(x, z);
    h.pos.set(x, G.physics.groundAt(x, z, f + 0.1), z); h.onGround = true; for (let i = 0; i < 20; i++) G.step(0.1); G.save(false);
    lr.edit((s) => { s.hero.floor.y = f - 2.5; }); await lr.cont(); const gone = lr.look(x, z);
    h.pos.set(x, G.physics.groundAt(x, z, f + 0.1), z); h.onGround = true; for (let i = 0; i < 20; i++) G.step(0.1); G.save(false);
    lr.edit((s) => { s.hero.x += 3; }); await lr.cont(); const moved = lr.look(x + 3, z);   // (a spot moved since: its floor goes)
    return { noFloor, gone, moved }; }, [S.x, S.z, S.floor]);
  res.C = c; console.log('INFO C/D', JSON.stringify(c));
  check('C a save without a floor (before the change): the highest surface there, as the old build (on the roof here), loads to play', onRoof(S, c.noFloor), c.noFloor);
  check('D a saved floor that is not there (2.5 m under it): the highest surface, nothing in him', c.gone.at[1] > S.floor - 0.3 && c.gone.overlap < 0.03 && !c.gone.inside, c.gone);
  check('D a spot moved after it was saved (3 m on): its floor is not used (the highest surface there), nothing in him', c.moved.overlap < 0.03 && !c.moved.inside, c.moved);
}

// ============================================================ E: the Desert's old buildings (the breaker's case)
const desertCase = async (q) => {
  await boot(q, 'base-13-desert');
  return ev(async () => { const G = game, P_ = G.physics;
    // the old buildings: tall solid boxes on the island (not the polish passes' solids), the first three by size
    // (on dry land: since the harbour was rebuilt (DESERT-1812) its quay's blocks stand as tall over the sea bed, and one walks on them)
    const R = G.rooms.desert, mine = new Set([R.dp1, R.dp2, R.dp3, R.dp4].flatMap((L) => L?.solids || []).map((s) => `${s.x.toFixed(1)},${s.z.toFixed(1)}`));
    const old = P_.colliders.filter((c) => c.enabled && !c.noStand && c.type === 'box' && Math.abs(c.x - 3400) < 160 && Math.abs(c.z) < 160 && c.hw > 2 && c.hd > 2 && P_.terrain.heightAt(c.x, c.z) > 0 && c.top - P_.terrain.heightAt(c.x, c.z) > 3 && !mine.has(`${(c.x - 3400).toFixed(1)},${c.z.toFixed(1)}`)).sort((a, b) => b.hw * b.hd - a.hw * a.hd).slice(0, 3);
    const out = [];
    for (const c of old) { G.save(false); lr.edit((s) => { s.room = 'desert'; s.hero.x = c.x; s.hero.z = c.z; delete s.hero.floor; }); await lr.cont();
      const h = G.hero, land = P_.terrain.heightAt(c.x, c.z);
      out.push({ at: [+(c.x - 3400).toFixed(1), +c.z.toFixed(1)], top: +c.top.toFixed(2), land: +land.toFixed(2), y: +h.pos.y.toFixed(2), off: +Math.hypot(h.pos.x - c.x, h.pos.z - c.z).toFixed(2), walkTop: !!c.walkTop, size: +Math.hypot(c.hw, c.hd).toFixed(2), under: +(h.pos.y - P_.terrain.heightAt(h.pos.x, h.pos.z)).toFixed(2), inside: P_.blockedAt(h.pos.x, h.pos.z, h.pos.y, 0.4) }); }
    return out; });
};
res.E = await desertCase('');
console.log('INFO E new', JSON.stringify(res.E));

// ============================================================ H: ?loadroof=old (the bug)
res.H = {};
for (const S of SPOTS) { res.H[S.id] = await run('&loadroof=old', S); console.log('INFO H', S.id, JSON.stringify(res.H[S.id])); }
const ZS = SPOTS.filter((S) => !S.stair), CS = SPOTS.find((S) => S.stair);
const lost = (S, o) => onRoof(S, o) || (S.moved && o.off > 0.5);
check('H ?loadroof=old: the same saves are not where he was: the Zeelich ones on the roof, the Hamalayi one moved out from under the landing, the first load and the second (the bug)', ZS.every((S) => lost(S, res.H[S.id].first) && lost(S, res.H[S.id].second) && !res.H[S.id].saved.floor), Object.fromEntries(ZS.map((S) => [S.id, [res.H[S.id].first.at, res.H[S.id].first.off, res.H[S.id].second.at]])));
check('H ?loadroof=old: Citadel\'s save at the stair loads where the new build loads it (no floor kept, the same spot and height)', !res.H[CS.id].saved.floor && res.H[CS.id].saved.x === res[CS.id].saved.x && Math.abs(res.H[CS.id].first.at[1] - res[CS.id].first.at[1]) < 0.05, { old: res.H[CS.id].first.at, new: res[CS.id].first.at });
res.Eold = await desertCase('&oldsavein=old');
console.log('INFO E old', JSON.stringify(res.Eold));
// (OLDSAVE-IN, row 352: such a save now loads on the ground beside that building, nothing in him; a roof somebody stands
//  on, walkTop, keeps it; `?oldsavein=old`: on the roof, as before)
check('E the Desert\'s old buildings, an x/z-only save inside one: on the ground beside it, not on its roof (OLDSAVE-IN, row 352)', res.E.length > 0 && res.E.every((q) => q.walkTop ? Math.abs(q.y - q.top) < 0.1 : (q.y < q.top - 1.5 && Math.abs(q.under) < 0.5 && !q.inside && q.off < q.size + 13)), res.E);
check('E ?oldsavein=old: at least one of the same saves on its roof (the bug)', res.Eold.length > 0 && res.Eold.some((q) => Math.abs(q.y - q.top) < 0.1), res.Eold);
fs.mkdirSync(fileURLToPath(new URL('../captures/load-roof/', import.meta.url)), { recursive: true });
fs.writeFileSync(fileURLToPath(new URL('../captures/load-roof/load-roof.json', import.meta.url)), JSON.stringify(res, null, 1));
await browser.close();
done();
