// GEARAIM-2212 (src/game/gearaim2212.js): in chapter 4, a throw the game aims at one of the wind-pump's three gears is
// answered by that gear, not by a neighbour the ball passes on its way.
// The chapter is reached as tests/chapter4.mjs's jump does (ISO: flags to the pump). For each spot he is put down (ISO),
// turned to a gear, and when the game's own aim is on that gear the ball is thrown by INPUT; what answered is read, and
// nothing is changed by it (freeGear and soundGear only note the call). Run with the switch on (the default) and off
// (?gearaim2212=old: the fault must show there).
import { launch, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check, done } = checker();
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const log = (...a) => console.log(...a);
const BASE = (process.env.GAME_URL || 'http://localhost:8123/') + '?nocine&closeup613w1=old&temple163=old';
const boot = async (query, mode) => {
  await page.goto(BASE + query, { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 480000 });
  await ev(() => { game.testFreeze = true; });
  if (mode) await page.click(`[data-act="${mode}"]`, { timeout: 180000 });
  await page.waitForFunction(() => window.game && !window.game.preparing, null, { timeout: 300000 });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => { game.testFreeze = true; game.step(0.3); });
};
const talkAll = () => ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3); });

// ---- ISO: a save at the dig's floor (chapter 4, the gate open, the discs seen), as tests/chapter4.mjs's jump
await boot('', 'new');
await talkAll();
await ev(() => { const G = game; Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); });
await talkAll();
await ev(() => { const G = game; Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); });
for (let i = 0; i < 40; i++) { const r = await ev(() => { const G = game; for (let k = 0; k < 40 && G.state !== 'play'; k++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.5); return [G.flags.chapterKey, G.state, !!G.preparing]; }); if (r[0] !== 'zeelich' && r[1] === 'play' && !r[2]) break; }
await ev(() => { const G = game; Object.assign(G.flags, { c4_started: true, c4_pumpTask: true, c4_brosk: true, c4_sani: true, c4_listened: true }); G.save(false); });

const leg = async (query) => {
  await boot(query, 'continue');
  await talkAll();
  return ev(() => {
    const G = game, h = G.hero, C = G.story.cur, gears = G.rooms.desert.pump.gears, Y = G.physics;
    const T = G.room.ballTargets.filter((t) => t.gear != null || t.gearOk != null), idx = (t) => t?.gear ?? t?.gearOk ?? -1;
    for (const e of G.enemies) e.present = false;
    let evs = [];
    C.freeGear = () => { evs.push(G.rooms.desert.pump.jam); for (const t of T) t.done = false; };
    C.soundGear = (t) => { evs.push(t.gearOk); };
    const out = [];
    for (const i of [0, 1, 2]) for (const r of [3.2, 4.2, 5.4]) for (const deg of [-60, -40, -20, 0, 20, 40, 60]) {
      const g = gears[i], a = Math.atan2(g.nz, g.nx) + deg * Math.PI / 180, x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r, y = Y.groundAt(x, z, h.pos.y + 2);
      for (let w = 0; w < 150 && G.ball.state !== 'idle'; w++) G.step(1 / 30);
      if (Y.blockedAt?.(x, z, y, 0.35)) continue;
      h.pos.set(x, y, z); h.vel?.set(0, 0); h.vy = 0; h.onGround = true; h.mp = h.mpMax; h.hp = h.maxHp; G.step(0.1);
      P.face(g.x, g.z); G.step(1 / 30);
      const want = T.find((t) => idx(t) === i);
      if (G.targeting.throwTarget({ x: Math.sin(h.angle), z: Math.cos(h.angle) }) !== want) continue;   // (the marker is on another: not this throw's question)
      evs = []; G.ball.aimT = undefined; P.tap('KeyF', 0.05);
      for (let s = 0; s < 90 && !(G.ball.state === 'idle' && s > 10); s++) G.step(1 / 30);
      out.push({ want: i, r, deg, aimed: idx(G.ball.aimT), hit: evs[0] ?? 'none' });
    }
    return out;
  });
};
let oldNone = [];
for (const [label, query] of [['old', '&gearaim2212=old'], ['new', '']]) {
  const R = (await leg(query)).filter((x) => x.aimed === x.want), other = R.filter((x) => x.hit !== 'none' && x.hit !== x.want), none = R.filter((x) => x.hit === 'none');
  log(label, 'throws', R.length, 'answered by another gear', other.length, 'by none', none.length, JSON.stringify(other), JSON.stringify(none));
  check(`${label}: enough throws with the marker on the wanted gear, all three gears`, R.length >= 30 && [0, 1, 2].every((i) => R.filter((x) => x.want === i).length >= 6), R.length);
  if (label === 'new') {
    check('new: no throw is answered by a gear it was not aimed at', other.length === 0, other);
    // (a few throws fall short or strike the tower's frame on the way: they did before too, and those are the player's to throw again)
    const k = (x) => [x.want, x.r, x.deg].join(), more = none.filter((x) => !oldNone.includes(k(x)));
    check('new: no throw misses its gear that did not miss before', more.length === 0, more);
  } else { oldNone = none.map((x) => [x.want, x.r, x.deg].join()); check('old: the fault shows: some throws are answered by a neighbour', other.length > 0, other); }
}
await browser.close();
done();
