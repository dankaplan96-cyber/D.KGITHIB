// AWNING-304: do the new awning poles (town.js) box Twinsen in anywhere? The colliders within 1.6 m of each pole, then a grid
// of starts round each (0.25 m over 3 x 3 m, each clear of every collider by his radius), 8 headings of 1.2 s each: a start
// from which no heading gets 0.5 m away is boxed in. HP restored per start (starts on roofs fall). Automated runtime only.
//   SERVE=1 node tools/awning304-walk.mjs ; SERVE=1 TAG=before QS='&awning304=old' node tools/awning304-walk.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const QS = process.env.QS || '', TAG = process.env.TAG || 'after';
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.settings.controls = 'classic'; game.step(0.5); P.settle(); P.yardFirst = false; });
await page.addScriptTag({ path: fileURLToPath(new URL('../tests/lib/stucksweep.js', import.meta.url)) });
const out = await ev((REV) => {
  SW.enter('citadel'); game.doorCool = 999;
  for (let i = 0; i < 20; i++) game.step(0.05);
  const PH = game.physics, H = game.hero, DT = 1 / 30;
  const POLES = [[-33.68, -0.56], [-33.68, 2.77], [-51.47, 27.28], [-44.94, 27.28]];
  const near = POLES.map(([x, z]) => PH.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - x, c.z - z) < 1.6)
    .map((c) => `${c.type} ${(+c.x).toFixed(2)},${(+c.z).toFixed(2)} ${c.r ? 'r' + c.r : 'hw' + (c.hw ?? 0).toFixed(2) + ' hd' + (c.hd ?? 0).toFixed(2)}${c.notch ? ' NOTCH' : ''}${c.fill ? ' FILL' : ''}`).sort());
  const fake = { mv: { x: 0, y: 1 }, move() { return this.mv; }, down() { return false; }, pressed() { return false; }, padAction: false, lastDevice: 'keyboard' };
  const walk = (x, z) => {
    const y = PH.groundAt(x, z, 30), r = [];
    for (let k = 0; k < 8; k++) {
      H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = k * Math.PI / 4; H.resetMotion(); H.vy = 0; H.onGround = true;
      let best = 0;
      for (let t = 0; t < 2.0; t += DT) { H.update(DT, fake); best = Math.max(best, Math.hypot(H.pos.x - x, H.pos.z - z)); }
      r.push(+best.toFixed(2));
    }
    return r;
  };
  // a grid of starts round each pole (0.25 m, 3 x 3 m), each clear of every collider by the hero's radius; 8 headings,
  // 1.2 s each: a start from which no heading gets 0.5 m away is boxed in
  const walks = {}, hurt = [];
  (REV ? [...POLES.entries()].reverse() : [...POLES.entries()]).forEach(([i, [px, pz]]) => {
    let n = 0; const boxed = [];
    for (let gx = -1.5; gx <= 1.5; gx += 0.25) for (let gz = -1.5; gz <= 1.5; gz += 0.25) {
      const x = px + gx, z = pz + gz;
      if (PH.near(x, z).some((c) => c.enabled !== false && (c.top ?? 99) > PH.groundAt(x, z, 30) + 0.3 && PH._inside(c, x, z, 0.47))) continue;
      const y = PH.groundAt(x, z, 30); let best = 0; n++;
      for (let k = 0; k < 8 && best < 0.5; k++) {
        H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = k * Math.PI / 4; H.resetMotion(); H.vy = 0; H.onGround = true; H.hp = H.maxHp; H.dead = false; game.state = 'play';
        for (let t = 0; t < 1.2; t += DT) { H.update(DT, fake); best = Math.max(best, Math.hypot(H.pos.x - x, H.pos.z - z)); }
        if (H.hp < H.maxHp) hurt.push([+x.toFixed(2), +z.toFixed(2), k, H.hp]);
      }
      if (best < 0.5) boxed.push([+x.toFixed(2), +z.toFixed(2), +best.toFixed(2)]);
    }
    walks['pole' + i] = { starts: n, boxed };
  });
  const doors = { room: game.room?.id, state: game.state, hp: H.hp, dead: H.dead, mode: H.mode, beh: H.behaviour, swim: H.swimming, ko: H.ko, keys: Object.keys(H).filter((k) => /stun|ko|dead|fall|hurt|lock|frozen|busy/i.test(k)).map((k) => k + '=' + String(H[k]).slice(0, 20)) };
  return { near, walks, doors, hurt: hurt.slice(0, 20) };
}, process.env.ORDER === 'rev');
console.log(TAG, JSON.stringify(out, null, 0));
await browser.close();
