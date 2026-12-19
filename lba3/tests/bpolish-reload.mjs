// BPOLISH (WORLD-POLISH §2 tours 3-4, Ballastra): a save in each story state at a place on Ballastra, the page reloaded
// and Continue: he is back where he saved, on his floor, free to walk, and the ways the state has opened are still open
// (the district gate, the causeway to the House, the keepers' door; a later chapter does not take them away). Then the
// chapter-13 soup scene (story/balances.js bringFood): he leaves the Cradle Hall while Wenna crosses it; her lines are
// not said while he is out, and are said when he is back. QS='&bpolish=old' the old build. Automated runtime only.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { BASE, ALL_STATES } from './lib/bpolish-states.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const QS = process.env.QS || '';
const S = Object.fromEntries(ALL_STATES.map(([n, k, F]) => [n, { key: k, F: { ...BASE, ...F } }]));
const CASES = [
  // [state, room, where (an expression over H, A, GD, R), the exits that must be there: [region, handle path]]
  ['n1', 'ballastra', 'H.spawns.districtEdge', [['ballastra', 'H.exits.toArches']]],
  ['n3', 'bl_mags', 'R.spawn', [['ballastra', 'H.exits.toArches']]],
  ['house', 'bl_house', 'R.spawn', [['bl_gardens', 'GD.exits.toHouse']]],
  ['asleep', 'bl_cradles', 'R.spawn', [['bl_arches', 'A.exits.toCradles'], ['bl_gardens', 'GD.exits.toHouse']]],
  ['after', 'bl_arches', 'A.spawns.steps', [['bl_arches', 'A.exits.toCradles'], ['bl_gardens', 'GD.exits.toHouse'], ['ballastra', 'H.exits.toArches']]],
];
const setState = (name) => ev(async ([F, key]) => {
  const G = game, f = G.flags;
  for (const k of Object.keys(f)) if (/^(bl_|bh_|wk_|nwb_|ep_bl|fx_wl)/.test(k)) delete f[k];
  Object.assign(f, F, { chapterKey: key }); delete f.exp_base; G.hero.hasBall = true;
  G.story.applyFlags(); G.step(0.2); P.settle();
  await G.regions.buildAsync(['ballastra', 'bl_arches', 'bl_gardens', 'bl_house', 'bl_cradles', 'bl_mags'], 'bpolish');
  G.story.applyFlags(); G.step(0.2); P.settle();
}, [S[name].F, S[name].key]);
const look = (exp) => ev((exp) => {
  const G = game, PH = G.physics, h = G.hero, here = G.room?.id ?? 'citadel';
  const g = PH.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.6);
  let free = 0; const pr = { pos: h.pos.clone(), radius: h.radius, onGround: true, vy: 0 };
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; pr.pos.copy(h.pos); PH.move(pr, Math.sin(a) * 0.8, Math.cos(a) * 0.8); if (Math.hypot(pr.pos.x - h.pos.x - Math.sin(a) * 0.8, pr.pos.z - h.pos.z - Math.cos(a) * 0.8) < 0.1) free++; }
  const ex = exp.map(([reg, path]) => {
    const R = G.regions.built(reg); if (!R) return [reg, path, 'not built'];
    const H = G.regions.built('ballastra')?.harbor, A = G.regions.built('bl_arches')?.arches, GD = G.regions.built('bl_gardens')?.gardens;
    const e = new Function('H', 'A', 'GD', 'return ' + path)(H, A, GD);
    return [reg, path, R.exits.includes(e)];
  });
  return { room: here, at: [h.pos.x, h.pos.y, h.pos.z].map((v) => +v.toFixed(2)), feet: +(h.pos.y - g).toFixed(3), free, exits: ex, state: G.state, key: G.flags.chapterKey };
}, exp);
const reload = async () => {
  await open(page, '?nocine' + QS);
  await page.click('#btn-continue', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans, null, { timeout: 300000 });
  await ev(() => { game.step(0.2); P.settle(); for (let i = 0; i < 10; i++) game.step(0.1); P.settle(); });
  await ev(() => game.regions.buildAsync(['ballastra', 'bl_arches', 'bl_gardens'], 'bpolish')).catch(() => {});
  await ev(() => { game.step(0.2); P.settle(); });
};

await open(page, '?nocine' + QS);
await menu(page, 'new');
for (const [name, room, where, exp] of CASES) {
  await setState(name);
  const before = await ev(([room, where]) => {
    const G = game, PH = G.physics, h = G.hero;
    G.enterRoom(room, null, true, true); G.step(0.2); P.settle();
    const H = G.regions.built('ballastra')?.harbor, A = G.regions.built('bl_arches')?.arches, GD = G.regions.built('bl_gardens')?.gardens, R = G.room;
    const p = new Function('H', 'A', 'GD', 'R', 'return ' + where)(H, A, GD, R);
    h.pos.set(p.x, PH.groundAt(p.x, p.z, h.pos.y + 3), p.z); h.vy = 0; h.onGround = true; G.lastSafe = { x: p.x, z: p.z };
    G.step(0.3); P.settle(); G.save(false);
    return [h.pos.x, h.pos.z].map((v) => +v.toFixed(2));
  }, [room, where]);
  await reload();
  const a = await look(exp);
  const d = Math.hypot(a.at[0] - before[0], a.at[2] - before[1]);
  console.log(`${name} ${room}: saved at ${before} → ${JSON.stringify(a)} (${d.toFixed(2)} m)`);
  check(`${name}: a save in ${room} loads there (${d.toFixed(1)} m), on its floor, free to walk, and the state's ways are open`, a.room === room && d < 2.5 && Math.abs(a.feet) < 0.06 && a.free >= 3 && a.exits.every((e) => e[2] === true), a);
}

// the soup scene: Jory awake, he goes out of the hall while Wenna crosses it, and comes back
await setState('awake');
const soup = await ev(() => {
  const G = game, said = []; const say0 = G.say.bind(G);
  G.say = (name, text, cb, sp, col) => { said.push({ room: G.room?.id, name, text: Array.isArray(text) ? text.join(' ') : text }); return say0(name, text, cb, sp, col); };
  G.enterRoom('bl_cradles', null, true, true); G.step(0.2); G.story.refreshCast(); P.settle();
  const ch = G.story.cur;
  let t = 0; while (!(ch.walks?.length) && t < 15) { G.step(0.1); t += 0.1; }
  const walking = !!ch.walks?.length;
  const n0 = said.length;
  const e = G.room.exits[0]; P.through(e.x, e.z, { maxT: 20 });
  const out = G.room?.id;
  for (let i = 0; i < 200; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); }
  const whileOut = said.slice(n0).filter((s) => s.room !== 'bl_cradles');
  const food = !!G.flags.wk_food;
  // back in
  const b = G.room.exits.find((x) => x.room === 'bl_cradles'); if (b) P.through(b.x, b.z, { maxT: 30 });
  for (let i = 0; i < 60; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); }
  P.settle();
  const inHall = said.slice(n0).filter((s) => s.room === 'bl_cradles').map((s) => s.text.slice(0, 40));
  return { walking, out, food, whileOut: whileOut.map((s) => `${s.room}: ${s.text.slice(0, 40)}`), back: G.room?.id, inHall };
});
console.log('soup:', JSON.stringify(soup));
check('chapter 13, the soup: he left the hall while Wenna crossed it; nothing of hers said while he is out; her lines when he is back in the hall', soup.walking && soup.out === 'bl_arches' && soup.food && soup.whileOut.length === 0 && soup.back === 'bl_cradles' && soup.inHall.some((s) => /soup/i.test(s)), soup);
await browser.close();
done();
