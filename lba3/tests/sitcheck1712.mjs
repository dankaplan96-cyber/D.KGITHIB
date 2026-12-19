// SITCHECK-1712 (the owner's photo, 17.12: a resident sat in the air in the terminal; "fixed several times and still"):
// every room's round, lived for a while in each room: nobody seated without a seat under them (a collider at the seat's
// height under the sitter's middle), and the stops whose seat has nothing under it listed (they stand by it now).
// Then with ?sitcheck1712=old the same count, to show what the rule changed. A report and a check.
// Automated runtime only (SwiftShader). SERVE=1 node tests/sitcheck1712.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const { browser, page, errs } = await launch();
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  await open(page, '?nocine' + q); await menu(page, 'new');
  return page.evaluate(async () => {
    const G = game, RL = await import('/src/game/roomlife.js');
    for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    Object.assign(G.flags, { prologueDone: true, intro: true });
    const out = { rooms: {}, air: [], noSeat: [] };
    const P0 = G.physics;
    const under = (r) => {   // the sitter's middle: something solid whose top is within 0.25 m under its bottom
      const x = r.pos.x, z = r.pos.z, yb = r.pos.y + (r.sit?.bottom ?? 0);
      for (const c of P0.near(x, z)) if (c.enabled && P0._inside(c, x, z, 0.15) && c.top <= yb + 0.12 && c.top >= yb - 0.25 && c.bottom < yb - 0.05) return true;
      return false;
    };
    for (const room of Object.keys(RL.ROOMS)) {
      G.regions?.ensure?.(room, 'test');
      if (!G.rooms[room]) continue;
      const e = P.enter(room); if (P.here() !== room) { out.rooms[room] = 'not entered: ' + e.r; continue; }
      for (let i = 0; i < 60; i++) G.step(0.5);
      const here = (G.roomWalkers?.res || []).filter((r) => r.def.room === room && r.present && !r.away);
      let seated = 0;
      for (const r of here) {
        if (r._noSeat) out.noSeat.push(room + ':' + r.def.id);
        if (r.st !== 'seated') continue; seated++;
        if (!under(r)) out.air.push({ room, id: r.def.id, at: [+(r.pos.x - G.room.center.x).toFixed(2), +(r.pos.z - G.room.center.z).toFixed(2), +r.pos.y.toFixed(2)] });
      }
      out.rooms[room] = { here: here.length, seated };
      if (G.room) G.exitRoom(G.story.chapters[0].exitTo('outdoor'), true);
      P.settle();
    }
    return out;
  });
};
const now = await run('');
console.log('INFO new', JSON.stringify(now));
const old = await run('&sitcheck1712=old');
console.log('INFO old', JSON.stringify({ air: old.air, rooms: old.rooms }));
check('rooms entered and lived in', Object.values(now.rooms).filter((v) => typeof v === 'object').length >= 10, now.rooms);
check('nobody seated in the air in any room (a seat under every sitter)', now.air.length === 0, now.air);
check('people still sit where there is a seat (some seated across the rooms)', Object.values(now.rooms).reduce((n, v) => n + (v.seated || 0), 0) > 0, now.rooms);
console.log('INFO stops with no seat under them (they stand by it):', JSON.stringify(now.noSeat));
check('no page errors', errs.length === 0, errs.slice(0, 5));
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
