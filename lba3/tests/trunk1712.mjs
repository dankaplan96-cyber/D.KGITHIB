// TRUNK-1712 (the owner, 17.12: "Baldino's nose goes through Twinsen", in his workshop): a Grobo's trunk reaches out in front
// of the body; Twinsen is now kept out of it, as from a Mosquibee's straw (NOSE-613). A Grobo of chapter 1, Baldino if he is
// about: Twinsen walks straight up to his face from 2.5 m for 3 s; measured, how far the last trunk bone's end is in front of
// Twinsen's chest (> 0: in him). Then the same with ?trunk1712=old. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const Q = process.env.QUERY || '';
const run = async (extra) => {
  const { browser, page, errs } = await launch();
  await open(page, '?nocine' + (Q ? '&' + Q.replace(/^[?&]/, '') : '') + extra); await menu(page, 'new');
  const r = await page.evaluate(() => {
    const G = game, h = G.hero;
    for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    P.settle();
    const grobo = (q) => q.present && q.pos && q.rig?.j?.trunk && !q.away;
    const n = G.npcs.find((q) => q.def?.id === 'baldino' && grobo(q)) || G.npcs.filter(grobo).sort((a, b) => a.distTo(h) - b.distTo(h))[0];
    if (!n) return { none: true };
    const T = n.rig.j.trunk, V = n.rig.root.position.constructor, tip = new V();
    const tipIn = () => {
      T[T.length - 1].getWorldPosition(tip);
      const fx = Math.sin(h.angle), fz = Math.cos(h.angle), cx = h.pos.x + fx * 0.22, cz = h.pos.z + fz * 0.22;   // (his chest ~0.22 m in front of his centre)
      // > 0: the tip is past the chest's front, toward his back (inside him)
      const along = (tip.x - cx) * -fx + (tip.z - cz) * -fz, side = Math.abs((tip.x - h.pos.x) * fz - (tip.z - h.pos.z) * fx);
      return { in: +along.toFixed(3), side: +side.toFixed(2) };
    };
    const a = n.angle, x = n.pos.x + Math.sin(a) * 2.5, z = n.pos.z + Math.cos(a) * 2.5;
    h.pos.set(x, G.physics.groundAt(x, z, n.pos.y + 1), z); h.prevPos.copy(h.pos); h.angle = a + Math.PI; h.resetMotion(); G.step(0.3);
    n.angle = a; n.targetAngle = a;
    const keys = G.input.keys; keys.add('ArrowUp');
    let worst = -9;
    for (let i = 0; i < 180; i++) { h.angle = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z); G.step(1 / 60); const t = tipIn(); if (t.side < 0.3) worst = Math.max(worst, t.in); }
    keys.delete('ArrowUp'); G.step(0.3);
    return { who: n.def.id, room: G.room?.id || 'outdoors', d: +h.distTo(n).toFixed(3), worst: +worst.toFixed(3), last: tipIn() };
  });
  await browser.close();
  return { r, errs };
};
const { check, done } = checker({ info: 'always' });
const NEW = await run('');
console.log('INFO new', JSON.stringify(NEW.r));
const OLD = await run('&trunk1712=old');
console.log('INFO old', JSON.stringify(OLD.r));
check('a Grobo with a trunk found', !NEW.r.none, NEW.r);
check('walking straight at his face, the trunk tip never goes into Twinsen (≤ 3 cm past his chest)', NEW.r.worst <= 0.03, NEW.r);
check('no page errors', NEW.errs.length === 0 && OLD.errs.length === 0, [...NEW.errs, ...OLD.errs].slice(0, 5));
const fails = done();
process.exit(fails ? 1 : 0);
