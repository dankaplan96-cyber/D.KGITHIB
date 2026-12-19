// ROOMWARM-1712 (the owner, 17.12: "entering rooms the characters stand oddly, and then go into action"): through a door's
// fade the world is frozen, so a room's people took up their seat, work or round only once the picture was back. Now they
// get 0.6 s of their life behind the black. Here, for a few rooms with people: the door's fade is stepped through, and on the
// first frame the room is seen each person's action is read, then again 1 s later. Counted: people who change from
// standing to an action (sit, work, ...) after the room is in view. The same with ?roomwarm1712=old for comparison.
// Automated runtime only (SwiftShader). SERVE=1 node tests/roomwarm1712.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const Q = process.env.QUERY || '';
const ROOMS = ['tavern', 'bazoo', 'school', 'nellhouse', 'terminal', 'mayor', 'shop', 'museum'];
const run = async (extra) => {
  const { browser, page, errs } = await launch();
  await open(page, '?nocine' + (Q ? '&' + Q.replace(/^[?&]/, '') : '') + extra); await menu(page, 'new');
  const r = await page.evaluate((ROOMS) => {
    const G = game, out = { rooms: [] };
    for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    P.settle();
    const ids = ROOMS.filter((id) => G.rooms[id]).concat(Object.keys(G.rooms).filter((id) => !ROOMS.includes(id) && !G.rooms[id].outdoor)).slice(0, 14);
    const still = (a) => !a || a === 'idle' || a === 'listen' || a === 'talk';
    for (const id of ids) {
      if (out.rooms.length >= 5) break;
      if (G.room) { G.exitRoom(G.story.chapters[0].exitTo('outdoor'), true); P.settle(); }
      G.enterRoom(id, null, false);
      let k = 0; for (; k < 600 && !G.trans; k++) G.step(1 / 60);   // (the fade starts)
      for (k = 0; k < 900 && G.trans; k++) G.step(1 / 60);          // (and ends: the room is in view)
      if (G.room?.id !== id || G.state !== 'play') continue;
      const h = G.hero.pos, people = G.npcs.filter((n) => n.present && n.pos && !n.away && Math.hypot(n.pos.x - h.x, n.pos.z - h.z) < 40);
      if (people.length < 2) continue;
      const a0 = new Map(people.map((n) => [n, n.rig.anim]));
      for (let i = 0; i < 60; i++) G.step(1 / 60);
      const late = people.filter((n) => still(a0.get(n)) && !still(n.rig.anim) && n.rig.anim !== 'walk').map((n) => `${n.def.id}:${a0.get(n)}>${n.rig.anim}`);
      out.rooms.push({ id, n: people.length, late, acts: people.filter((n) => !still(n.rig.anim)).length });
    }
    return out;
  }, ROOMS);
  await browser.close();
  return { r, errs };
};
const { check, done } = checker({ info: 'always' });
const NEW = await run('&roomwarm1712=new');
console.log('INFO new', JSON.stringify(NEW.r));
const OLD = await run('&roomwarm1712=old');
console.log('INFO old', JSON.stringify(OLD.r));
const lateN = (R) => (R.rooms || []).reduce((s, x) => s + x.late.length, 0);
console.log('INFO late new', lateN(NEW.r), 'old', lateN(OLD.r));
check('rooms with people were entered through a fade', (NEW.r.rooms || []).length >= 2, NEW.r);
check('nobody goes from standing into their action after the room is in view', lateN(NEW.r) === 0, NEW.r.rooms);
check('no page errors', NEW.errs.length === 0 && OLD.errs.length === 0, [...NEW.errs, ...OLD.errs].slice(0, 5));
const fails = done();
process.exit(fails ? 1 : 0);
