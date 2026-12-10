// NOTCH-613: can he get onto the asylum store's low south and east rims (top 1.30, 0.87 m over the store's floor; beyond
// the south one the dark under the room, 7 m down) and walk off? The stuck sweep's model jumps onto any low wall's top;
// the game does not (WALL512: a `wall` brick stops a jump whose feet left more than a step under its top). Here the
// hero's own Hero.update, Athletic and Normal, jumps at the rims from the store's floor along their whole length, at each
// of 7 headings and 3 run-ups, and every stand the store offers that is higher than the floor (none is meant to be:
// its stacks are never stood on) is listed. PASS: no jump ends on a rim's top or under the store's floor.
// QS='&wall512=old' shows what the sweep's model shows (he clears the rim). Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker();
const QS = process.env.QS || '';
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(0.5); P.settle(); });
await ev(() => game.regions.buildAsync(['asylum'], 'notch613'));
const r = await ev(() => {
  const G = game, H = G.hero, PH = G.physics, DT = 1 / 30;
  G.enterRoom('asylum', null, true, true); G.doorCool = 999; G.step(0.2);
  const fake = { mv: { x: 0, y: 1 }, act: false, move() { return this.mv; }, down() { return false; }, pressed(k) { return k === 'action' && this.act; }, padAction: false, lastDevice: 'keyboard' };
  const place = (x, y, z, a) => {
    if (H.dead) { H.dead = false; H.deathT = 0; } H.hp = Math.max(H.hp, 4); G.heroHold = null; H.knock = null;
    H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion(); H.vy = 0; H.onGround = true; H.gravity = null;
    H.rescue = null; H.slideAnchor = null; H.slideSide = 0; H.sliding = false; H.slideT = 0; H.actT = 0; H.actCb = null; H.actNext = null; H.steer = null; H.coyote = 0; H.jumpBuf = 0; H.hurtT = 0; H.passing = null;
  };
  const FLOOR = 0.43, TOP = 1.30;
  // the rims (world): south z 21.18..22.18, x 6973.9..6985.3; east x 6984.33..6985.33, z 12.5..21.3. Spots on the floor
  // in front of them, facing them (± 0.5 and 0.9 rad), 0.5 / 0.9 / 1.4 m off
  const tries = [];
  for (let x = 6974.5; x <= 6984; x += 0.5) for (const d of [0.5, 0.9, 1.4]) tries.push({ x, z: 21.18 - d, a: 0 });
  for (let z = 12.8; z <= 21; z += 0.5) for (const d of [0.5, 0.9, 1.4]) tries.push({ x: 6984.33 - d, z, a: Math.PI / 2 });
  const out = { tries: 0, free: 0, onRim: [], below: [], maxY: -9, stands: [] };
  const beh = H.behaviour;
  for (const t of tries) for (const da of [0, 0.5, -0.5, 0.9, -0.9, 0.25, -0.25]) for (const b of ['athletic', 'normal']) {
    const y = PH.groundAt(t.x, t.z, FLOOR + 0.6);
    if (!(Math.abs(y - FLOOR) < 0.05) || PH.blockedAt(t.x, t.z, y, H.radius)) continue;
    out.free++;
    H.behaviour = b; place(t.x, y, t.z, t.a + da); out.tries++;
    for (let s = 0; s < 2.4; s += DT) {
      fake.act = s > 0.05 && s < 0.15;
      H.update(DT, fake);
      out.maxY = Math.max(out.maxY, H.pos.y);
      if (H.onGround && H.pos.y > TOP - 0.1) { out.onRim.push([+H.pos.x.toFixed(2), +H.pos.y.toFixed(2), +H.pos.z.toFixed(2), b, +(t.a + da).toFixed(2)]); break; }
      if (H.pos.y < FLOOR - 1) { out.below.push([+H.pos.x.toFixed(2), +H.pos.y.toFixed(2), +H.pos.z.toFixed(2), b]); break; }
    }
  }
  H.behaviour = beh; fake.act = false;
  // what in the store can be stood on (the solids over the floor within the store's box that are not noStand)
  for (const c of PH.colliders) if (c.enabled && !c.noStand && !c.fill && c.x > 6973 && c.x < 6986 && c.z > 12 && c.z < 23 && c.top > FLOOR + 0.3 && c.top < FLOOR + 3) out.stands.push(`${c.type} @${c.x.toFixed(2)},${c.z.toFixed(2)} top ${c.top.toFixed(2)}${c.wall ? ' wall' : ''}${c.stair ? ' stair' : ''}`);
  return out;
});
console.log(JSON.stringify({ ...r, onRim: r.onRim.slice(0, 12), below: r.below.slice(0, 12), onRimN: r.onRim.length, belowN: r.below.length }));
check(`no jump from the store's floor (${r.tries} tries) ends on the south or east rim's top`, r.onRim.length === 0, r.onRim.slice(0, 8));
check('none ends under the store\'s floor', r.below.length === 0, r.below.slice(0, 8));
await browser.close();
done();
