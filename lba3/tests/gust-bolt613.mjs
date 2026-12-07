// SPELLS-613 (its open risk 4: "bolt reflection by the gust is code only, no test fires a bolt at it"): a bolt fired
// straight at Twinsen, the gust cast as it comes (2.0, 1.0 and 0.7 m off): it goes back the way it came, harmless, and
// the cast costs its 2 magic. Automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch({ width: 960, height: 540 });
await open(page, '?nocine' + (process.env.Q || '')); await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' && !game.cine, null, { timeout: 180000 });
const r = await page.evaluate(() => {
  const G = game, h = G.hero, c = h.combat; P.settle();
  const W = G.world.well; G.exitRoom({ x: W.x + 6, z: W.z + 6, a: 0 }, true, true); P.settle();
  h.arms.wind = true; h.mp = h.mpMax;
  for (let i = 0; i < 16 && c.weapon !== 'wind'; i++) P.tap('KeyR', 0.12);
  const out = [];
  for (const near of [2.0, 1.0, 0.7]) {
    h.angle = 0; h.invuln = 0; for (let i = 0; i < 30; i++) G.step(1 / 30);
    let calls = 0; const od = h.damage.bind(h); h.damage = (n, f, hv) => { calls++; return od(n, f, hv); };
    const fx = Math.sin(h.angle), fz = Math.cos(h.angle), V = h.pos.constructor;
    const from = new V(h.pos.x + fx * 5, h.pos.y + 1.1, h.pos.z + fz * 5);
    G.bolts.fire(from, new V(-fx, 0, -fz), 6, 1);
    const b = G.bolts.list[G.bolts.list.length - 1];
    for (let i = 0; i < 200 && Math.hypot(b.m.position.x - h.pos.x, b.m.position.z - h.pos.z) > near; i++) G.step(1 / 60);
    const hp0 = h.hp, mp0 = h.mp; c.shotCool = 0; P.tap('KeyK', 0.02);
    for (let i = 0; i < 40; i++) G.step(1 / 60);
    const alive = G.bolts.list.includes(b);
    out.push({ near, refl: !!b.reflected, d: +Math.hypot(b.m.position.x - h.pos.x, b.m.position.z - h.pos.z).toFixed(2), alive, hpLost: +(hp0 - h.hp).toFixed(2), dmgCalls: calls, mp: +(mp0 - h.mp).toFixed(1), w: c.weapon });
    h.damage = od; h.hp = h.maxHp;
  }
  return out;
});
for (const o of r) check(`a bolt ${o.near} m off: the gust sends it back, no harm, 2 magic`, o.refl && o.alive && o.d > 5 && o.hpLost === 0 && o.dmgCalls === 0 && o.mp === 2 && o.w === 'wind', JSON.stringify(o));
await browser.close();
process.exit(done() ? 1 : 0);
