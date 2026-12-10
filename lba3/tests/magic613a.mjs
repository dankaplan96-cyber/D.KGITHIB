// MAGIC-1 (src/game/townreact613.js; docs/lba-maturity/MAGIC-613-BUILD.md): the town answers what Twinsen does. One
// small probe on Citadel's street (base-03, chapter 2), 1280x720, deviceScaleFactor 1:
//   1. before (?magic613a=old): the magic ball thrown (MagicBall.launch at a point 0.8 m beside a standing resident; its
//      own flight and bounce) — no reaction, no remark. Picture captures/magic613/a-before.jpg.
//   2. after (default): the same throw — the resident recoils (rig 'hurt') and a ball line goes over its head within
//      0.5 s. Picture captures/magic613/a-after.jpg.
//   3. the cooldown: the same resident, the remark closed and 3 s on, a second throw: nothing; 21 s on, a third throw:
//      it reacts again, with a different line.
//   4. a strike: F3 (Aggressive), the fists equipped, Space by the key, 1.5 m in front of another resident: it recoils, a strike line.
//   5. a creep: F4 (Discreet), walking up behind a third resident by the arrow key: "Hm?" (a sneak line).
// Positions are set directly to stand him by a resident (as tests/overhead-remarks.mjs does). Automated runtime only
// (SwiftShader). SERVE=1 serves this checkout.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const FIX = fileURLToPath(new URL('./fixtures/campaign/', import.meta.url));
const OUT = fileURLToPath(new URL('../captures/magic613/', import.meta.url));
const ORIGIN = new URL(process.env.GAME_URL || 'http://localhost:8123/').origin;
fs.mkdirSync(OUT, { recursive: true });
let browser, page;
const ev = (f, a) => page.evaluate(f, a);
const shot = async (n) => { try { await ev(() => game.renderer.render()); await page.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 86, timeout: 240000 }); console.log('capture ' + n); } catch (e) { console.log('capture FAILED ' + n + ': ' + e.message.split('\n')[0]); } };

async function boot(query) {
  const j = JSON.parse(fs.readFileSync(path.join(FIX, 'base-03.save.json'), 'utf8'));
  for (const o of j.origins || []) o.origin = ORIGIN;
  if (browser) await browser.close();
  ({ browser, page } = await launch({ width: 1280, height: 720, storageState: j }));
  await open(page, query); await menu(page, 'continue');
  await ev(() => {
    P.settle();
    const G = game;
    window.M = {
      // standing minor residents in the street near him (not seated, not the story's)
      list(skip = []) {
        const h = G.hero;
        return G.npcs.filter((n) => n.def.minor && !n.def.indoor && n.present && !n.inside && !n.away && !n.held && n.W && n.st !== 'seated' && n.st !== 'sitin' && !skip.includes(n.def.id))
          .sort((a, b) => Math.hypot(a.pos.x - h.pos.x, a.pos.z - h.pos.z) - Math.hypot(b.pos.x - h.pos.x, b.pos.z - h.pos.z));
      },
      // stand d m from n on the side `side` (0: in front of it, PI: behind it), facing it
      stand(n, d, side = 0) {
        const h = G.hero, a = n.angle + side, x = n.pos.x + Math.sin(a) * d, z = n.pos.z + Math.cos(a) * d;
        h.pos.set(x, G.physics.groundAt(x, z, n.pos.y + 1), z); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); h.onGround = true; h.vy = 0; h.sync();
        if (G.camRig.lba) G.camRig.lba.init = false;
      },
      hold(n) { n.hold = 30; n.st = 'dwell'; n.tmr = 30; },   // (keep it where it stands for the probe)
      throwAt(n) {
        const h = G.hero, B = G.ball; B.state = 'idle';
        const a = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z) + Math.PI / 2, x = n.pos.x + Math.sin(a) * 0.8, z = n.pos.z + Math.cos(a) * 0.8;
        h.mp = Math.max(h.mp, 5);
        B.launch(h, h.behaviour, 1, { target: { x, y: G.physics.groundAt(x, z, n.pos.y + 1) + 0.17, z } });
        B.contacts = [];   // (the ball's own record of its contacts: the first bounce's time)
        const t0 = G.time; let r = null, tb = null;
        for (let i = 0; i < 90 && !r; i++) { G.step(1 / 30, 1 / 30); if (tb == null && B.contacts.length) tb = G.time; const L = G.townReact?.log.at(-1); if (L && L.t >= t0 - 0.01) r = { dt: tb == null ? null : +(L.t - tb).toFixed(2), flight: +(L.t - t0).toFixed(2), ...L }; }
        if (r) G.step(1 / 30, 1 / 30);   // (its pose is chosen on its next update)
        return r;
      },
      state(n) { const R = G.remarks.cur; return { remark: R ? { id: R.n.def.id, text: R.text } : null, anim: n.rig.anim, log: G.townReact?.log.length ?? null }; },
    };
  });
}

// ---------------------------------------------------------------- 1. before
await boot('?nocine&magic613a=old');
const before = await ev(() => {
  const n = M.list()[0]; if (!n) return null;
  M.stand(n, 3.2); M.hold(n); game.step(0.4, 1 / 30);
  const r = M.throwAt(n); const s = M.state(n);
  return { id: n.def.id, reacted: !!r, ...s, bounced: game.ball.contacts?.length ?? null };
});
check('before (?magic613a=old): a ball bounced by a resident: no reaction, no remark', before && !before.reacted && !before.remark, before);
await shot('a-before');

// ---------------------------------------------------------------- 2-5. after
await boot('?nocine');
const after = await ev(() => {
  const n = M.list()[0]; if (!n) return null;
  M.stand(n, 3.2); M.hold(n); game.step(0.4, 1 / 30);
  const r = M.throwAt(n); const s = M.state(n);
  return { id: n.def.id, r, ...s };
});
check('after: the ball bounced by a resident: it recoils and a ball line is over its head within 0.5 s',
  after?.r?.verb === 'ball' && after.r.id === after.id && after.r.dt != null && after.r.dt <= 0.5 && after.remark?.id === after.id && /^mg_ball_/.test(after.r.key) && after.anim === 'hurt', after);
await shot('a-after');
const cool = await ev((id) => {
  const G = game, n = G.npcs.find((m) => m.def.id === id);
  G.remarks.close('key'); G.step(3, 1 / 30);
  M.stand(n, 3.2); M.hold(n); G.step(0.3, 1 / 30);
  const second = M.throwAt(n);
  for (let i = 0; i < 21; i++) G.step(1, 1 / 30);
  G.remarks.close('key'); M.stand(n, 3.2); M.hold(n); G.step(0.3, 1 / 30);
  const third = M.throwAt(n);
  return { second, third, first: G.townReact.log[0]?.key };
}, after?.id);
check('cooldown: the same resident 3 s later: no second reaction; 21 s later: a reaction with a different line',
  cool && !cool.second && cool.third?.id === after?.id && cool.third.key !== cool.first, cool);
const strike = await ev((skip) => {
  const G = game, n = M.list(skip)[0]; if (!n) return null;
  G.remarks.close('key'); G.step(2, 1 / 30);
  if (G.hero.behaviour !== 'aggressive') P.tap('F3', 0.1);
  G.hero.weapon = 'fists';   // (the fists equipped, as the weapon swap does: with the ball equipped Space throws it)
  M.stand(n, 1.5); M.hold(n); G.step(0.3, 1 / 30);
  const n0 = G.townReact.log.length;
  P.tap('Space', 0.05); G.step(0.3, 1 / 30);
  const L = G.townReact.log.slice(n0);
  return { id: n.def.id, beh: G.hero.behaviour, log: L, st: M.state(n) };
}, [after?.id]);
check('strike: a punch in Aggressive mode 1.5 m in front of a resident: it recoils with a strike line',
  strike?.log?.some((l) => l.verb === 'strike' && l.id === strike.id && /^mg_strike_/.test(l.key)) && strike.st.remark?.id === strike.id, strike);
const sneak = await ev((skip) => {
  const G = game, n = M.list(skip)[0]; if (!n) return null;
  G.remarks.close('key'); G.step(2, 1 / 30);
  P.tap('F4', 0.1);
  M.hold(n); M.stand(n, 2.4, Math.PI); G.step(0.2, 1 / 30);
  const n0 = G.townReact.log.length;
  let L = [];
  for (let i = 0; i < 50 && !L.length; i++) { P.holdFor(['ArrowUp'], 0.1); L = G.townReact.log.slice(n0); }
  return { id: n.def.id, beh: G.hero.behaviour, log: L, d: +Math.hypot(n.pos.x - G.hero.pos.x, n.pos.z - G.hero.pos.z).toFixed(2), st: M.state(n) };
}, [after?.id, strike?.id]);
check('creep: walking up behind a resident in Discreet mode: a sneak line', sneak?.log?.some((l) => l.verb === 'sneak' && /^mg_sneak_/.test(l.key)), sneak);
await browser.close();
done();
