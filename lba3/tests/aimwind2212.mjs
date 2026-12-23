// STUTTER-2212: the aim's search asks only the fences on the throw's way (combat.js ballReaches, physics.js ballFencesAlong):
// same answer as before when things change during the wind-up. Two real enemies of the dig's save, held still on a clear deck,
// one ahead and one a little to the side; he throws by INPUT, and between the press and the release
//   none   nothing changes            → the ball goes at the one ahead
//   dies   the one ahead dies         → the ball goes at the other
//   shuts  a chain-link door shuts    → the one behind it is not offered: the ball goes at the other
//   wall   a solid door shuts         → the same
//   opens  a chain-link door opens    → the one behind it is offered again
// each with a tap and a charge, in Classic and Modern, on the keyboard and on a pad. Every frame's target, the ball's own
// target and state and what it hit are compared with ?stutter2212=old-aim. Fixed steps: no timing is judged.
import fs from 'node:fs';
import { launch, open, checker, menu } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const { browser, page, context } = await launch({ width: 640, height: 360 });
await context.addInitScript((v) => { try { localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save);
const PADBALL = 3;   // (Y: input.js PADMAP)
const leg = async (q) => {
  await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.waitForFunction(() => window.game && !window.game.preparing && window.game.state !== 'title', null, { timeout: 300000 });
  await page.evaluate(() => { game.testFreeze = true; });
  return page.evaluate(async (padBall) => {
    const G = game, h = G.hero, P2 = G.physics, out = {};
    for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    if (G.state !== 'play' || !h.hasBall) return { err: `state ${G.state}, ball ${h.hasBall}, chapter ${G.flags.chapterKey}, room ${G.room?.id}` };
    // (the stage: a flat deck of 14 x 20 m over his own spot, clear of everything but what the test adds; the search among
    //  real fences and walls is compared elsewhere: tests/gearaim2212.mjs and the task's 21,000 random placements)
    const at = { x: h.pos.x, y: Math.round(h.pos.y) + 14, z: h.pos.z }; P2.add({ type: 'box', x: at.x, z: at.z + 4, hw: 7, hd: 10, rot: 0, bottom: at.y - 1, top: at.y });
    if (Math.abs(P2.groundAt(at.x, at.z + 6, at.y + 2) - at.y) > 0.01) return { err: 'no deck: ' + P2.groundAt(at.x, at.z + 6, at.y + 2) };
    const E = G.enemies.filter((e) => e.alive).slice(0, 2); if (E.length < 2) return { err: 'enemies ' + E.length };
    for (const e of G.enemies) if (!E.includes(e)) e.present = false;
    const D0 = 6, spot = [0, 0.16].map((a, i) => ({ x: at.x + Math.sin(a) * (D0 + i), z: at.z + Math.cos(a) * (D0 + i) }));
    let hits = []; E.forEach((e, i) => { e.update = () => {}; e.damage = () => { hits.push(i); }; });
    let seed = 1; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const PAD = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), connected: true, mapping: 'standard', id: 'pad', index: 0 };
    const idOf = (t) => (E.includes(t) ? E.indexOf(t) : t ? 'x' : -1);
    for (const scheme of ['classic', 'modern']) for (const dev of ['keys', 'pad']) for (const how of ['tap', 'charge']) for (const what of ['warm', 'none', 'dies', 'shuts', 'wall', 'opens']) {
      G.settings.controls = scheme; G.applySettings(); navigator.getGamepads = () => (dev === 'pad' ? [PAD] : []); seed = 7;
      E.forEach((e, i) => { e.state = 'idle'; e.present = true; e.hp = 99; e.pos.set(spot[i].x, at.y, spot[i].z); });
      const door = P2.add({ type: 'box', x: at.x, z: at.z + 3.6, hw: 0.3, hd: 0.2, rot: 0, bottom: at.y - 1, top: at.y + 6, seeThrough: what !== 'wall', noStand: true, enabled: what === 'opens' });
      for (let i = 0; i < 200 && G.ball.state !== 'idle'; i++) G.step(1 / 30);
      h.pos.set(at.x, at.y, at.z); h.vy = 0; h.onGround = true; h.mp = h.mpMax; h.hp = h.maxHp; h.combat.equip?.('ball', true); G.targeting.release(); G.targeting.soft = null; h.rig.t = 0; h.rig.phase = 0; for (let i = 0; i < 240; i++) { h.angle = 0; G.step(1 / 60); }
      h.rig.t = 0; h.rig.phase = 0; G.time = 100; h.combat.now = 100; G.input.prev?.clear?.();   // (the pose's clocks: the two pages idled for different times)
      hits = []; const tr = [], down = (b) => { if (dev === 'keys') { if (b) { G.input.keys.add('KeyF'); G.input.taps.add('KeyF'); } else G.input.keys.delete('KeyF'); } else { const B = PAD.buttons[padBall]; B.pressed = b; B.value = +b; } };
      down(true); const stood = Math.hypot(h.pos.x - at.x, h.pos.z - at.z) < 0.3 && !(h.hurtT > 0); let let0 = null, flew = null, dbg = [];
      for (let s = 0; s < 150; s++) {
        if (s === 4) { if (what === 'dies') E[0].state = 'dead'; if (what === 'shuts' || what === 'wall') door.enabled = true; if (what === 'opens') door.enabled = false; }
        if (s === (how === 'tap' ? 2 : 70)) down(false);
        G.step(1 / 60); if (s < 2 || s === 20) dbg.push(JSON.stringify({ g: G.state, b: G.ball.state, t: !!h.combat.throwing, act: h.actT, hurt: h.hurtT, hide: !!h.hiding, tr: !!G.trans, wh: !!G.wheelOpen, now: [...G.input.now].join(), hp: h.hp, y: +(h.pos.y - at.y).toFixed(2), d: +Math.hypot(h.pos.x - at.x, h.pos.z - at.z).toFixed(2) }));
        const t = idOf(G.targeting.throwTarget({ x: Math.sin(h.angle), z: Math.cos(h.angle) }));
        if (let0 == null && G.ball.state === 'fly') { let0 = s; flew = idOf(G.ball.aimT); }
        tr.push(`${t}${idOf(G.targeting.current)}${G.ball.state[0]}${G.ball.state === 'fly' ? [G.ball.pos.x - at.x, G.ball.pos.y - at.y, G.ball.pos.z - at.z].map((v) => v.toFixed(3)).join() : ''}`);
      }
      down(false); P2.remove(door);
      if (what !== 'warm') out[[scheme, dev, how, what].join(' ')] = { let: let0, at: flew, hit: hits[0] ?? -1, stood, dbg, tr: tr.join('|') };
    }
    return out;
  }, PADBALL);
};
const N = await leg(process.env.NEW ?? ''), O = await leg('&stutter2212=old-aim');
if (N.err || O.err) check('the stage is set', false, N.err || O.err);
else {
  // The picks (his aim's, the ball's own), the ball's state and what it hit: exactly the old ones, in every frame. The flight
  // is compared to a few centimetres only: his hand is not at the same point of its idle twice, so the old search against
  // itself (NEW='&stutter2212=old-aim') starts the ball up to 1 cm off too; printed, so that the two can be put side by side.
  const cut = (s) => s.split('|').map((f) => { const m = f.match(/^(-?\d|x)(-?\d|x)([a-z])(.*)$/); return { who: m[1] + ' ' + m[2] + ' ' + m[3], p: m[4] ? m[4].split(',').map(Number) : null }; });
  const K = Object.keys(N), diff = [], far = {};
  for (const k of K) {
    const a = cut(N[k].tr), b = cut(O[k].tr), n = a.filter((f, i) => f.who !== b[i].who).length; far[k] = 0;
    a.forEach((f, i) => { if (f.p && b[i].p) far[k] = Math.max(far[k], Math.hypot(...f.p.map((v, q) => v - b[i].p[q]))); });
    if (n || N[k].at !== O[k].at || N[k].hit !== O[k].hit || N[k].let !== O[k].let) diff.push(`${k}: ${n} frames; at ${N[k].at} for ${O[k].at}, hit ${N[k].hit} for ${O[k].hit}`);
  }
  console.log('flights apart, at most (m):', Math.max(...Object.values(far)).toFixed(3), 'cases over 0.02:', K.filter((k) => far[k] > 0.02).map((k) => k + ' ' + far[k].toFixed(3)).join('; ') || 'none', '| frames compared', K.reduce((n, k) => n + N[k].tr.split('|').length, 0));
  for (const w of ['none', 'dies', 'shuts', 'wall', 'opens']) console.log(w, K.filter((k) => k.endsWith(' ' + w)).map((k) => `${k.replace(' ' + w, '')}: let go at ${N[k].let}, at ${N[k].at}, hit ${N[k].hit}`).join('; '));
  check('1 every throw left his hand (2 schemes, keys and pad, tap and charge, 5 cases)', K.length === 40 && K.every((k) => N[k].stood && O[k].stood && N[k].let != null), K.filter((k) => N[k].let == null).map((k) => k + ': ' + N[k].dbg.join(' ')).slice(0, 6));
  check('2 the picks, the ball\'s state and the hit as with the old search, in every frame', K.every((k) => N[k].let != null && O[k].let != null) && !diff.length, diff.slice(0, 6));
  const want = { none: 0, dies: 1, shuts: 1, wall: 1, opens: 0 }, off = K.filter((k) => N[k].let != null && N[k].at !== want[k.split(' ')[3]]);
  check('3 the ball goes at the one who can be hit when he lets go', K.every((k) => N[k].let != null) && !off.length, off.map((k) => `${k} at ${N[k].at} (old ${O[k].at})`));
}
await browser.close();
process.exit(done() ? 1 : 0);
